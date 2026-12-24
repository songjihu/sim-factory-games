/* 《冲超》引擎
 * 纯状态机：不碰 DOM、不读时钟、不写 storage（读写存档由 UI 调 save/load）。
 * 所有数值进 CFG；所有文本进 data.js / events.js。
 */
const ENGINE = (() => {
"use strict";

const D = (typeof DATA !== "undefined") ? DATA : require("./data.js");
const TV=typeof MATCHDAY!=="undefined"?MATCHDAY:require("./duels.js");
const EVB = (typeof EVENTS !== "undefined") ? EVENTS : require("./events.js");

const CFG = {
  ver: 1, key: "G224-chongchao-v2",
  weeks: 32,            // 0..31
  rounds: 30,           // 双循环 30 轮（第 0..29 周）
  cupWeeks: [4, 8, 12, 16, 20, 24],
  aclWeeks: [25, 27, 28, 30],
  playoffWeek: 31,
  cupNames: ["第一轮", "第二轮", "1/8 决赛", "1/4 决赛", "半决赛", "决赛"],
  aclNames: ["亚冠·八强赛", "亚冠·四强赛", "亚冠·东亚区决赛", "亚冠·决赛"],
  startCash: [130, 200, 420, 900],
  startRep: [18, 28, 40, 55],
  squadMax: 30,
  xi: 11,
  foreignMax: [0, 3, 4, 4],       // 场上外援上限
  foreignReg: [0, 3, 6, 6],       // 注册外援上限
  u21Min: [0, 1, 1, 2],           // 每场至少登场的 U21
  u21Age: 21,
  baseSponsor: [15, 45, 110, 260],
  capMax: [8000, 16000, 32000, 60000],   // 各级别球场容量上限
  youthIntake: 2,
  youthCost: 30,                  // 提升青训等级的花费
  ticketFactor: [[1.22, 0.62], [1.0, 1.0], [0.80, 1.38]],
  tier: [
    { name: "中冠", capMin: 2500, deposit: 30, subsidy: 50, prize: [60, 40, 24, 12], ops: 1.2 },
    { name: "中乙", capMin: 8000, deposit: 80, subsidy: 120, prize: [150, 100, 60, 30], ops: 3.0 },
    { name: "中甲", capMin: 15000, deposit: 200, subsidy: 260, prize: [420, 280, 160, 80], ops: 5.5 },
    { name: "中超", capMin: 30000, deposit: 500, subsidy: 520, prize: [1200, 800, 500, 260], ops: 11.0 }
  ],
  wageCap: [95, 280, 900, 2600],  // 年度工资上限（万元）
  startWageScale: [1, 1, 1, 1]
};

const T = CFG.tier;

/* ---------------- 工具 ---------------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const SUM = a => a.reduce((t, x) => t + x, 0);
const has = (a, x) => a.indexOf(x) >= 0;

/* 确定性随机：状态存在 s.rc，每次调用推进 */
function rand(s) {
  s.rc = (s.rc + 1) | 0;
  let x = (s.seed ^ Math.imul(s.rc, 0x9e3779b1)) >>> 0;
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b) >>> 0;
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
function rngOf(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function poisson(s, lam) {
  const L = Math.exp(-Math.max(0.0001, lam));
  let k = 0, p = 1;
  do { k++; p *= rand(s); } while (p > L && k < 30);
  return Math.min(k - 1, 6);
}

/* ---------------- 球员 ---------------- */
const POS = ["GK", "DF", "MF", "FW"];
const ATTRS = ["spd", "sta", "tec", "pas", "sho", "def", "awa", "men"];

function ovr(p) {
  const a = p.a;
  let v;
  if (p.pos === "GK") v = a[5] * 0.55 + a[6] * 0.22 + a[7] * 0.18 + a[3] * 0.05;
  else if (p.pos === "DF") v = a[5] * 0.40 + a[1] * 0.15 + a[0] * 0.14 + a[7] * 0.14 + a[3] * 0.10 + a[6] * 0.07;
  else if (p.pos === "MF") v = a[3] * 0.25 + a[2] * 0.20 + a[1] * 0.15 + a[6] * 0.15 + a[5] * 0.10 + a[4] * 0.10 + a[0] * 0.05;
  else v = a[4] * 0.34 + a[0] * 0.18 + a[2] * 0.17 + a[6] * 0.15 + a[1] * 0.10 + a[7] * 0.06;
  return Math.round(v);
}
function fitFactor(p) { return 0.80 + 0.20 * clamp(p.fit, 0, 100) / 100; }
function morFactor(p) { return 0.94 + 0.06 * clamp(p.mor, 0, 100) / 100; }
function effOvr(p) { return ovr(p) * fitFactor(p) * morFactor(p); }

function wageFor(ov, tier, foreign, age) {
  const base = [0.03, 0.07, 0.14, 0.30][tier];
  const step = [0.006, 0.012, 0.055, 0.200][tier];
  const floor = [40, 46, 52, 60][tier];
  let w = base + Math.max(0, ov - floor) * step;
  if (foreign) w *= 1.35;
  if (age <= 21) w *= 0.8;
  if (age >= 33) w *= 0.9;
  return Math.round(w * 100) / 100;
}
function valueFor(p, tier) {
  const ov = ovr(p);
  const af = p.age <= 22 ? 1.3 : p.age <= 28 ? 1.15 : p.age <= 31 ? 0.8 : p.age <= 34 ? 0.5 : 0.25;
  const tf = [0.5, 0.8, 1.2, 2.0][tier];
  return Math.round(Math.pow(Math.max(ov - 34, 1), 2.1) / 5 * af * tf);
}
const TRAITS = ["铁人", "玻璃人", "大心脏", "脾气大", "训练狂", "老油条", "闷葫芦", "留洋梦", "头球好", "左脚将", "点球手", "更衣室领袖"];

function genPlayer(s, tier, pos, baseOvr, opts) {
  opts = opts || {};
  const rng = () => rand(s);
  let age = opts.age != null ? opts.age : (rng() < 0.16 ? 15 + Math.floor(rng() * 7) : 18 + Math.floor(rng() * 17));
  age = clamp(age, 16, 37);
  let foreign = !!opts.foreign;
  const target = baseOvr + (opts.bonus != null ? opts.bonus : 0) + (rng() - 0.5) * 8;
  // 年龄对能力的影响
  let cur = target;
  if (age <= 19) cur -= 4 + rng() * 2;
  else if (age >= 33) cur -= (age - 32) * 1.1;
  // 属性围绕 cur 铺开
  const a = ATTRS.map(k => {
    let v = cur + (rng() - 0.5) * 14;
    if (k === "def" && pos === "FW") v = cur - 22 + rng() * 10;
    if (k === "def" && pos === "DF") v = cur + 6 + rng() * 6;
    if (k === "def" && pos === "MF") v = cur - 2 + rng() * 8;
    if (k === "sho" && pos === "FW") v = cur + 7 + rng() * 6;
    if (k === "sho" && pos === "DF") v = cur - 20 + rng() * 8;
    if (k === "sho" && pos === "GK") v = cur - 30 + rng() * 10;
    if (k === "def" && pos === "GK") v = cur + 5 + rng() * 8;
    if (k === "spd" && pos === "GK") v = cur - 12 + rng() * 8;
    if (k === "sta" && pos === "GK") v = cur - 10 + rng() * 8;
    if (k === "pas" && pos === "DF") v = cur - 4 + rng() * 8;
    if (k === "tec" && pos === "DF") v = cur - 5 + rng() * 8;
    if (k === "awa" && pos === "FW") v = cur + 5 + rng() * 6;
    return Math.round(clamp(v, 20, 97));
  });
  let pot = Math.round(clamp(ovrFrom(a, pos) + (age <= 23 ? rng() * 15 : rng() * 4), 30, 99));
  if (age >= 29) pot = Math.max(ovrFrom(a, pos), pot - 2);
  const p = {
    id: opts.id || ("p" + (s.nextPid++)),
    nm: opts.name || (foreign ? D.names.foreign[Math.floor(rng() * D.names.foreign.length)] : (D.names.xing[Math.floor(rng() * D.names.xing.length)] + D.names.ming[Math.floor(rng() * D.names.ming.length)])),
    age, pos, a, pot,
    fit: 80 + Math.floor(rng() * 16), form: 45 + Math.floor(rng() * 15), mor: 55 + Math.floor(rng() * 20),
    inj: 0, ct: 1 + Math.floor(rng() * 3), fr: foreign ? 1 : 0,
    tr: TRAITS[Math.floor(rng() * TRAITS.length)],
    st: { g: 0, ap: 0 },
    yh: opts.youth ? 1 : 0,
    nt: foreign ? D.names.foreignNations[Math.floor(rng() * D.names.foreignNations.length)] : "中国"
  };
  p.wg = wageFor(ovr(p), tier, foreign, age);
  p.val = valueFor(p, tier);
  return p;
}
function ovrFrom(a, pos) { return ovr({ pos, a }); }
function genSquad(s, club, tier) {
  const sq = [];
  const comp = [["GK", 3], ["DF", 9], ["MF", 8], ["FW", 6]];
  const nForeign = Math.min(CFG.foreignReg[tier], Math.floor(rand(s) * (tier === 0 ? 1 : 3)) + (tier >= 2 ? 2 : 0));
  let fLeft = nForeign;
  const base = club.base;
  for (const [pos, n] of comp) {
    for (let i = 0; i < n; i++) {
      let foreign = false;
      if (fLeft > 0 && i >= n - Math.min(2, fLeft) && pos !== "GK") { foreign = true; fLeft--; }
      const bonus = i === 0 ? 4 : i === 1 ? 1 : -1.5 - i * 0.7;
      const p = genPlayer(s, tier, pos, base, { foreign, bonus });
      sq.push(p);
    }
  }
  return sq;
}

/* ---------------- 世界 ---------------- */
function idsOfTier(s, t) { return Object.keys(s.teams).filter(id => s.teams[id].tier === t); }
function tierOf(s) { return s.teams[s.club].tier; }
function clubOf(s, id) { return s.teams[id]; }
function mySquad(s) { return s.squads[s.club]; }
function findPlayer(s, id) { return mySquad(s).find(p => p.id === id); }
function unfit(p) { return p.inj > 0 || (p.sus || 0) > 0; }

function buildSchedule(s, tier) {
  const ids = idsOfTier(s, tier).slice();
  for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  const n = ids.length, half = [];
  let arr = ids.slice();
  for (let r = 0; r < n - 1; r++) {
    const round = [];
    for (let i = 0; i < n / 2; i++) {
      const a = arr[i], b = arr[n - 1 - i];
      round.push(i % 2 === 0 ? [a, b] : [b, a]);
    }
    half.push(round);
    const last = arr.pop(); arr.splice(1, 0, last);
  }
  const all = half.concat(half.map(rd => rd.map(([h, a]) => [a, h])));
  const shuffled = all.map(rd => rd.slice());
  for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
  return shuffled;
}
function buildSeason(s) {
  s.tables = {};
  s.sched = {};
  for (let t = 0; t < 4; t++) {
    s.tables[t] = {};
    idsOfTier(s, t).forEach(id => { s.tables[t][id] = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; });
    s.sched[t] = buildSchedule(s, t);
  }
  s.cup = { alive: Object.keys(s.teams), round: 0, pairs: [], playerWon: false };
  s.playoff = null;
  s.playoffRes = null;
  if (s.aclNext) {
    s.acl = { in: true, alive: true, stage: 0, opps: aclOpps(s) };
    s.aclNext = false;
  } else {
    s.acl = { in: false, alive: false, stage: 0, opps: [] };
  }
  s.week = 0;s.deal=null;s.lastDeal=null;
  s.fx = [];
  s.report = null;
  s.season = (s.season || 0) + 1;
  s.playoff = null;
  s.playoffRes = null;
}
function aclOpps(s) {
  const names = ["横滨水手", "全北现代", "蔚山 HD", "川崎前锋", "浦项制铁", "神户胜利船", "首尔 FC", "墨尔本城"];
  const rng = rngOf(s.seed + s.year * 131 + 7);
  const picked = names.slice().sort(() => rng() - 0.5).slice(0, 4);
  const lv = [80, 83, 85, 88];
  return picked.map((nm, i) => ({ name: nm, att: lv[i] + 1, mid: lv[i], def: lv[i] - 1, gk: lv[i] + 1, players: null }));
}

/* ---------------- 新游戏 / 存档 ---------------- */
function freshSeed() { return (Date.now() % 1000000007) >>> 0; }

function newGame(seed, clubId) {
  const sd = (seed == null ? freshSeed() : seed) >>> 0;
  const s = {
    v: 1, seed: sd, rc: 0, nextPid: 1,
    club: clubId || "t49", year: 1, week: 0, phase: "week", season: 0,
    teams: {}, squads: {}, tables: {}, sched: {},
    cash: 0, rep: 18, mor: 60, board: 60, fa: 50, fan: 48, arrears: 0,
    tac: { formation: "4-4-2", mentality: "balanced", press: "mid", tempo: "normal" },
    lineup: [], training: "fitness", ticket: 1, academy: 2,
    fx: [], evWeek: [], evDone: [], pending: [], report: null, inbox: [],
    hist: [], flags: {}, log: [], market: [],
    cup: { alive: [], round: 0, pairs: [], playerWon: false },
    acl: { in: false, alive: false, stage: 0, opps: [] },
    playoff: null, playoffRes: null, aclNext: false,
    seasonReport: null, ended: false, ending: null, rank: 0, lastRank: 0
  };
  D.teams.forEach(t => { s.teams[t.id] = Object.assign({}, t); });
  // 生成所有球队阵容
  const tiers = [0, 1, 2, 3];
  // 先给本队生成（用种子）
  tiers.forEach(t => {
    idsOfTier(s, t).forEach(id => {
      s.squads[id] = genSquad(s, s.teams[id], t);
    });
  });
  const myTeam = s.teams[s.club];
  const mt = myTeam.tier;
  s.cash = CFG.startCash[mt];
  s.rep = CFG.startRep[mt];
  s.academy = myTeam.youth;
  s.fan = 46; s.board = 62; s.fa = 50;
  buildSeason(s);
  autoLineup(s);
  beginWeek(s);
  genMarket(s);
  return s;
}

function valid(s) {
  if (!s || typeof s !== "object") return "空档";
  if (s.v !== 1) return "版本不对";
  const nums = ["year", "week", "cash", "rep", "mor", "board", "fa", "fan"];
  for (const k of nums) if (typeof s[k] !== "number" || !isFinite(s[k])) return "字段坏了：" + k;
  if (!s.teams || !s.squads) return "世界坏了";
  if (!s.teams[s.club]) return "找不到你的球队";
  if (!s.squads[s.club]) return "找不到你的阵容";
  for (const k of ["tac", "tables", "sched", "fx", "evWeek", "pending", "hist", "market"]) {
    if (!s[k]) return "字段坏了：" + k;
  }
  if (!Array.isArray(s.lineup)) return "首发坏了";
  try {
    if(s.ticket<0||s.ticket>2||s.academy<0||s.academy>5||s.arrears<0||s.cash>1e8||s.cash< -1e8||[s.rep,s.mor,s.board,s.fa,s.fan].some(n=>n<0||n>100))return "资源异常";
    if(!D.starters.includes(s.club)||!["week","seasonEnd","ended"].includes(s.phase)||s.year<1||s.year>10||s.week<0||s.week>=CFG.weeks||![s.year,s.week,s.rc,s.seed,s.nextPid,s.academy,s.arrears,s.ticket].every(Number.isInteger))return "赛季错误";
    if(!D.formations[s.tac.formation]||!D.trainings[s.training]||!D.mentalities[s.tac.mentality]||!D.tempos[s.tac.tempo]||!D.presses[s.tac.press]||!s.flags||!s.acl||!s.cup||!Array.isArray(s.cup.alive))return "配置错误";
    for(const k of ["fx","market","inbox","log","evDone","evWeek","pending","hist"])if(!Array.isArray(s[k]))return "记录损坏";
    for(let t=0;t<4;t++){
      if(idsOfTier(s,t).length!==16||Object.keys(s.tables[t]).length!==16||s.sched[t].length!==30||s.sched[t].some(r=>r.length!==8||r.some(m=>!s.teams[m[0]]||!s.teams[m[1]])))return "赛程错误";
    }
    for(const x of D.teams){
      if(!s.teams[x.id]||!Array.isArray(s.squads[x.id])||s.squads[x.id].length<11)return "缺失阵容";
      for(const p of s.squads[x.id])if(!POS.includes(p.pos)||!p.st||p.a.length!==8||!p.a.every(Number.isFinite)||![p.age,p.wg,p.fit,p.inj,p.mor,p.val].every(Number.isFinite))return "球员数据错误";
    }
    if(s.fx.some(f=>f.tv&&(!Array.isArray(f.calls)||f.calls.length>12||f.calls.some(x=>x!=null&&x!==0&&x!==1))))return "比赛指令错误";
    if(s.evWeek.some(x=>!Array.isArray(x.opts)||!x.opts.length)||s.market.some(p=>!Number.isFinite(p.fee)||!Array.isArray(p.a))||s.pending.some(x=>!Number.isInteger(x.due)))return "无效操作记录";
    if(s.phase==="week"&&(s.week<30&&!s.fx.some(x=>x.comp==="league")||new Set(s.lineup).size!==11||s.lineup.length!==11||s.lineup.some(id=>!findPlayer(s,id))||s.fx.some(f=>!D.weathers[f.weather]||!D.refs[f.ref]||f.done&&!f.res)))return "比赛数据错误";
    if(s.phase==="seasonEnd"&&!s.seasonReport?.admission?.items)return "缺少赛季报告";
    if(s.phase==="ended"&&!D.endings[s.ending])return "结局错误";
  } catch {return "存档结构损坏"}
  return null;
}
function save(s) {
  try { localStorage.setItem(CFG.key, JSON.stringify(s)); return true; }
  catch (e) { return false; }
}
function load() {
  try {
    const raw = localStorage.getItem(CFG.key);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return valid(s) ? null : s;
  } catch (e) { return null; }
}
function wipe() { try { localStorage.removeItem(CFG.key); } catch (e) {} }

/* ---------------- 排兵布阵 ---------------- */
function resyncLineup(s) {
  coverGaps(s);
  const valid = mySquad(s).filter(p => !unfit(p)).map(p => p.id);
  s.lineup = s.lineup.filter(id => valid.indexOf(id) >= 0);
  if (s.lineup.length !== CFG.xi) autoLineup(s);
  else s.lineup = fixLineup(s, s.lineup, D.formations[s.tac.formation]);
}

function autoLineup(s) {
  coverGaps(s);
  const fm = D.formations[s.tac.formation];
  const sq = mySquad(s).filter(p => !unfit(p));
  const need = { GK: 1, DF: fm.df, MF: fm.mf, FW: fm.fw };
  const chosen = [];
  for (const pos of POS) {
    const list = sq.filter(p => p.pos === pos).sort((a, b) => effOvr(b) - effOvr(a));
    chosen.push(...list.slice(0, need[pos]));
  }
  let ids = chosen.map(p => p.id);
  if (ids.length < CFG.xi) {
    const rest = sq.filter(p => ids.indexOf(p.id) < 0).sort((a, b) => effOvr(b) - effOvr(a));
    ids = ids.concat(rest.slice(0, CFG.xi - ids.length).map(p => p.id));
  }
  s.lineup = fixLineup(s, ids, fm);
  return s.lineup;
}

// 急缺时由预备队借调，只随队至下一周，不可卖出。
function coverGaps(s){
  const sq=mySquad(s),t=tierOf(s),healthy=()=>sq.filter(p=>!unfit(p)&&!p.fr);
  function call(pos){const p=genPlayer(s,t,pos,[40,46,52,60][t],{age:18,youth:true});p.loan=true;p.val=0;sq.push(p)}
  if(!healthy().some(p=>p.pos==="GK"))call("GK");
  while(healthy().filter(p=>p.age<=21&&p.pos!=="GK").length<CFG.u21Min[t])call("MF");
  while(healthy().length<11)call("DF");
}
function fixLineup(s,ids,fm){
  const t=tierOf(s),get=id=>findPlayer(s,id),list=ids.slice();
  const count=f=>list.filter(id=>f(get(id))).length;
  for(let n=0;n<12;n++){
    const needsYoung=count(p=>p.age<=21)<CFG.u21Min[t], excess=count(p=>p.fr)>CFG.foreignMax[t];
    if(!needsYoung&&!excess)break;
    const pool=mySquad(s).filter(p=>!p.fr&&!unfit(p)&&!list.includes(p.id));
    let best=-Infinity,swap;
    for(let i=0;i<list.length;i++){
      const out=get(list[i]);
      for(const p of pool){
        if(excess&&!out.fr||!excess&&(out.age<=21||p.age>21))continue;
        if((p.pos==="GK")!==(out.pos==="GK"))continue;
        const score=effOvr(p)-effOvr(out)+(p.pos===out.pos?18:0)+(needsYoung&&p.age<=21?24:0);
        if(score>best){best=score;swap=[i,p.id]}
      }
    }
    if(!swap)break;
    list[swap[0]]=swap[1];
  }
  return list;
}

function setTactic(s, key, val) {
  if (key === "formation") {
    if (!D.formations[val]) throw Error("没有这个阵型");
    s.tac.formation = val; autoLineup(s);
  } else if (key === "mentality") {
    if (!D.mentalities[val]) throw Error("没有这个心态");
    s.tac.mentality = val;
  } else if (key === "press") {
    if (!D.presses[val]) throw Error("没有这个逼抢");
    s.tac.press = val;
  } else if (key === "tempo") {
    if (!D.tempos[val]) throw Error("没有这个节奏");
    s.tac.tempo = val;
  } else throw Error("没有这项战术");
  return s.tac;
}
function setTraining(s, k) {
  if (!D.trainings[k]) throw Error("没有这个训练");
  s.training = k;
}
function setTicket(s, lvl) {
  if (lvl < 0 || lvl > 2) throw Error("没有这个票价");
  s.ticket = lvl;
}

/* 把首发里的 a 号位换成替补席上的 pid；若 pid 已在首发则交换两人位置 */
function swapLineup(s, slot, pid) {
  const p = findPlayer(s, pid);
  if (!p) throw Error("没有这名球员");
  if (p.inj > 0) throw Error("伤员不能上");
  if ((p.sus || 0) > 0) throw Error("停赛中，不能上");
  const idx = s.lineup.indexOf(pid);
  const cur = s.lineup[slot];
  if(findPlayer(s,cur).pos!==p.pos)throw Error("请选择同位置的替补");
  if (idx >= 0) { s.lineup[slot] = pid; s.lineup[idx] = cur; }
  else { s.lineup[slot] = pid; }
  s.lineup = fixLineup(s, s.lineup, D.formations[s.tac.formation]);
  return s.lineup;
}
function lineupCheck(s) {
  if (s.lineup.length !== CFG.xi) return "首发必须是 11 人";
  const ps = s.lineup.map(id => findPlayer(s, id)).filter(Boolean);
  if (ps.length !== CFG.xi) return "首发里有人不在队里";
  const hasGK = mySquad(s).some(p => p.pos === "GK" && !unfit(p));
  if (hasGK && !ps.some(p => p.pos === "GK")) return "首发里必须有门将";
  if (ps.some(p => p.inj > 0)) return "有伤员还在首发里";
  if (ps.some(p => (p.sus || 0) > 0)) return "有停赛球员还在首发里";
  const tier = tierOf(s);
  const f = ps.filter(p => p.fr).length;
  if (f > CFG.foreignMax[tier]) return "场上外援超过 " + CFG.foreignMax[tier] + " 人";
  const u = ps.filter(p => p.age <= CFG.u21Age).length;
  if (u < CFG.u21Min[tier]) return "还差 " + (CFG.u21Min[tier] - u) + " 名 U21 球员";
  return null;
}

/* ---------------- 球队实力 ---------------- */
function groupAvg(list) {
  if (!list.length) return 40;
  return SUM(list.map(effOvr)) / list.length;
}
function ratingFromGroups(gk, df, mf, fw, mods) {
  let att = fw * 0.60 + mf * 0.30 + df * 0.10;
  let mid = mf * 0.55 + df * 0.20 + fw * 0.25;
  let def = df * 0.58 + gk * 0.27 + mf * 0.15;
  att += mods.att; mid += mods.mid; def += mods.def;
  return { att, mid, def, gk };
}
function myRating(s) {
  const tac = s.tac;
  const fm = D.formations[tac.formation];
  const ps = s.lineup.map(id => findPlayer(s, id)).filter(Boolean);
  const by = { GK: [], DF: [], MF: [], FW: [] };
  ps.forEach(p => by[p.pos].push(p));
  const men = D.mentalities[tac.mentality], pr = D.presses[tac.press], tp = D.tempos[tac.tempo];
  const mods = {
    att: fm.att + men.att + pr.att + tp.att,
    mid: fm.mid,
    def: fm.def + men.def + pr.def + tp.def
  };
  // 每完成一级职业化，日常合练和教练组各线增益，梯队对有上场时间的年轻人更有帮助
  const cohesion=tierOf(s)*2+Math.min(4,(s.year-1)*.8)+Math.min(3,ps.filter(p=>p.age<=23).length*.45)*(s.academy-1)/4;
  mods.att+=cohesion;mods.def+=cohesion;mods.mid+=cohesion;
  const r = ratingFromGroups(groupAvg(by.GK), groupAvg(by.DF), groupAvg(by.MF), groupAvg(by.FW), mods);
  r.name = s.teams[s.club].name;
  r.players = ps.map(p => ({ name: p.nm, pos: p.pos, id: p.id }));
  r.side = "me";
  return r;
}
function clubRating(s, clubId) {
  const sq = (s.squads[clubId] || []).filter(p => p.inj <= 0);
  const fm = D.formations["4-4-2"];
  const pick = (pos, n) => {
    const list = sq.filter(p => p.pos === pos).sort((a, b) => ovr(b) - ovr(a));
    return list.slice(0, n);
  };
  const gk = pick("GK", 1), df = pick("DF", fm.df), mf = pick("MF", fm.mf), fw = pick("FW", fm.fw);
  const mkAvg = arr => arr.length ? SUM(arr.map(p => ovr(p) * 0.95)) / arr.length : 40;
  const r = ratingFromGroups(mkAvg(gk), mkAvg(df), mkAvg(mf), mkAvg(fw), { att: 0, mid: 0, def: 0 });
  r.name = s.teams[clubId].name;
  r.players = gk.concat(df, mf, fw).map(p => ({ name: p.nm, pos: p.pos }));
  return r;
}

/* ---------------- 比赛模拟 ---------------- */
const MINS = [3, 12, 21, 30, 39, 45, 54, 63, 72, 81, 88, 92];
const WTS = [0.06, 0.07, 0.08, 0.08, 0.09, 0.09, 0.09, 0.09, 0.09, 0.09, 0.09, 0.08];

function xgOf(s, H, A, fx) {
  const w = fx && fx.weather ? D.weathers[fx.weather] : { att: 0 };
  const wf = Math.pow(2, w.att / 22);
  const adv = fx && fx.neutral ? 0 : 2.0;
  const dH = (H.att + 0.4 * H.mid) - (A.def + 0.4 * A.mid) + adv;
  const dA = (A.att + 0.4 * A.mid) - (H.def + 0.4 * H.mid);
  return {
    h: clamp(1.24 * Math.pow(2, dH / 36), 0.12, 3.9) * wf,
    a: clamp(1.02 * Math.pow(2, dA / 36), 0.10, 3.6) * wf
  };
}

function pickMan(s, team, posW) {
  if (!team.players || !team.players.length) return "球员";
  const ws = team.players.map(p => (posW[p.pos] || 0.3));
  const total = SUM(ws);
  let r = rand(s) * total;
  for (let i = 0; i < team.players.length; i++) {
    r -= ws[i];
    if (r <= 0) return team.players[Math.floor(rand(s) * team.players.length)] ? team.players[i].name : team.players[i].name;
  }
  return team.players[0].name;
}
function pickShooter(s, team) {
  const pw = { FW: 6, MF: 2.6, DF: 0.7, GK: 0.04 };
  return pickWeighted(s, team.players, pw);
}
function pickAssist(s, team, shooter) {
  const list = (team.players || []).filter(p => p.name !== shooter);
  if (!list.length) return "队友";
  const pw = { FW: 2, MF: 4, DF: 1.6, GK: 0.05 };
  return pickWeighted(s, list, pw);
}
function pickWeighted(s, list, pw) {
  if (!list || !list.length) return "球员";
  const ws = list.map(p => pw[p.pos] || 0.5);
  let r = rand(s) * SUM(ws);
  for (let i = 0; i < list.length; i++) {
    r -= ws[i];
    if (r <= 0) return list[i].name;
  }
  return list[list.length - 1].name;
}
function fillTpl(arr, map) {
  let t = arr[Math.floor(rand(map.s) * arr.length)];
  return t.replace(/\{(\w+)\}/g, (m, k) => (map[k] != null ? map[k] : ""));
}

/* 快速模拟（AI 对 AI 或跳过） */
function simFast(s, H, A, fx) {
  const xg = xgOf(s, H, A, fx);
  const hg = Math.min(6, poisson(s, xg.h));
  const ag = Math.min(6, poisson(s, xg.a));
  return { hg, ag };
}

/* 详细模拟：12 节点文字直播 */
function simDetail(s, H, A, fx) {
  const xg = xgOf(s, H, A, fx);
  const ref = fx && fx.ref != null ? D.refs[fx.ref] : { name: "正常", card: 1, pen: 1 };
  let hs = 0, as = 0;
  const nodes = [];
  const scorers = { h: [], a: [] };
  const cards = { h: [], a: [] };
  const injuries = [];
  const push = (min, type, side, text) => nodes.push({ min, type, side, text, hs, as });

  push(0, "info", "", fillTpl(D.talk.kickoff, { s, t: H.name, o: A.name }));
  let htDone = false;

  for (let i = 0; i < MINS.length; i++) {
    const min = MINS[i];
    let any = false;

    for (const side of ["h", "a"]) {
      if (min === 92 && rand(s) < 0.3) continue;
      const team = side === "h" ? H : A;
      const opp = side === "h" ? A : H;
      const xgSide = side === "h" ? xg.h : xg.a;
      const own=team.side==="me";
      const factor=min<=45?1:fx?.order==="push"?(own?1.56:1.35):fx?.order==="hold"?(own?0.52:0.68):1;
      const reds=cards[side].filter(x=>x.red).length;
      const lam = xgSide * WTS[i] * factor * Math.pow(.58,reds);
      let g = Math.min(3, poisson(s, lam));
      if (min === 0 || min <= 3) g = 0;
      for (let k = 0; k < g; k++) {
        if (hs + as >= 11) break;
        if (side === "h") hs++; else as++;
        const sc = pickShooter(s, team);
        const ass = rand(s) < 0.68 ? pickAssist(s, team, sc) : null;
        scorers[side].push(sc);
        const txt = fillTpl(D.talk.goal, { s, p: sc, a: ass || "", t: team.name, o: opp.name, hs, as });
        push(min, "goal", side, txt);
        any = true;
      }
      if (g === 0 && min > 3 && rand(s) < 0.30) {
        const sc = pickShooter(s, team);
        const ass = rand(s) < 0.5 ? pickAssist(s, team, sc) : sc;
        const kind = rand(s) < 0.52 ? "save" : "miss";
        const txt = fillTpl(D.talk[kind], { s, p: sc, a: ass, t: team.name, o: opp.name, hs, as });
        push(min, kind, side, txt);
        any = true;
      }
    }

    // 牌与伤
    if (rand(s) < 0.055 * ref.card * (s.tac?.press==="high"?1.35:1)) {
      const side = rand(s) < 0.5 ? "h" : "a";
      const team = side === "h" ? H : A;
      const pn = pickWeighted(s, team.players, { DF: 3, MF: 3, FW: 1.4, GK: 0.1 });
      const redP = clamp(0.05 * ref.card, 0.02, 0.12);
      if (rand(s) < redP) {
        cards[side].push({ name: pn, red: true });
        push(min, "red", side, fillTpl(D.talk.red, { s, p: pn, t: team.name, o: (side === "h" ? A : H).name, hs, as }));
      } else {
        cards[side].push({ name: pn, red: false });
        push(min, "yellow", side, fillTpl(D.talk.yellow, { s, p: pn, t: team.name, o: (side === "h" ? A : H).name, hs, as }));
      }
      any = true;
    }
    if (rand(s) < 0.018) {
      const side = rand(s) < 0.5 ? "h" : "a";
      const team = side === "h" ? H : A;
      const pn = pickWeighted(s, team.players, { DF: 2, MF: 3, FW: 3, GK: 0.3 });
      const weeks = 1 + Math.floor(rand(s) * 4);
      injuries.push({ side, name: pn, weeks });
      push(min, "injury", side, fillTpl(D.talk.injury, { s, p: pn, t: team.name, o: (side === "h" ? A : H).name, hs, as }));
      any = true;
    }
    if (!any) {
      push(min, "info", "", fillTpl(D.talk.info, { s, t: H.name, o: A.name, hs, as }));
    }
    if (min === 45 && !htDone) {
      htDone = true;
      push(45, "ht", "", fillTpl(D.talk.ht, { s, hs, as }));
    }
  }
  push(92, "ft", "", fillTpl(D.talk.ft, { s, hs, as }));

  const poss = clamp(Math.round(50 + (H.mid - A.mid) * 1.1), 28, 72);
  const shotsH = Math.max(hs+nodes.filter(n=>n.side==="h"&&["save","miss"].includes(n.type)).length,clamp(Math.round(xg.h * 3.4 + rand(s) * 2), 2, 26));
  const shotsA = Math.max(as+nodes.filter(n=>n.side==="a"&&["save","miss"].includes(n.type)).length,clamp(Math.round(xg.a * 3.4 + rand(s) * 2), 2, 26));
  const sotH = clamp(Math.round(hs + (shotsH - hs) * 0.35), hs, shotsH);
  const sotA = clamp(Math.round(as + (shotsA - as) * 0.35), as, shotsA);
  return {
    hg: hs, ag: as, nodes, scorers, cards, injuries,
    stats: { poss, shotsH, shotsA, sotH, sotA, cardsH: cards.h.length, cardsA: cards.a.length }
  };
}

/* ---------------- 赛程与周 ---------------- */
function leaguePair(s, tier, round) {
  const rd = s.sched[tier] && s.sched[tier][round];
  if (!rd) return null;
  return rd.find(([h, a]) => h === s.club || a === s.club) || null;
}
function cupRoundOfWeek(w) { return CFG.cupWeeks.indexOf(w); }
function aclStageOfWeek(w) { return CFG.aclWeeks.indexOf(w); }

function pairUp(s, alive) {
  const arr = alive.slice();
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  const pairs = [];
  for (let i = 0; i + 1 < arr.length; i += 2) pairs.push([arr[i], arr[i + 1]]);
  return pairs;
}

function mkFx(s, comp, home, away, label) {
  const fx = {
    comp, label, home, away, done: false, res: null,
    homeName: s.teams[home].name, awayName: s.teams[away].name,
    weather: Math.floor(rand(s) * D.weathers.length),
    ref: Math.floor(rand(s) * D.refs.length),
    neutral: false
  };
  return fx;
}
function mkAclFx(s, stage) {
  const opp = s.acl.opps[stage];
  return {
    comp: "acl", label: CFG.aclNames[stage], home: s.club, away: "acl_" + stage,
    done: false, res: null,
    homeName: s.teams[s.club].name, awayName: opp.name,
    oppR: { name: opp.name, att: opp.att, mid: opp.mid, def: opp.def, gk: opp.gk, players: null },
    weather: Math.floor(rand(s) * D.weathers.length),
    ref: Math.floor(rand(s) * D.refs.length),
    neutral: stage === 3
  };
}

function rollWeekEvents(s) {
  s.evWeek = [];
  const year = s.year;
  // 前九年揭幕，最后一年收官
  if (s.week === (year===10?31:0)) {
    const node = EVB.NODES.find(n => n.w === year && !has(s.evDone, n.id));
    if (node) s.evWeek.push(node);
  }
  // 随机事件：最多 2 条
  const tier = tierOf(s);
  const eligible = () => EVB.EV.filter(e => {
    if (has(s.evDone, e.id)) return false;
    if(e.id==="ev_locker2" && (s.losses||0)<2)return false;
    if(e.id==="ev_fin1" && s.cash>55 || e.id==="ev_fin3" && s.cash>10)return false;
    if(e.id==="ev_nat1" && (s.flags.naturalizing||!mySquad(s).some(p=>p.fr)))return false;
    if(e.id==="ev2_wea1"&&!s.fx.some(f=>f.weather===3))return false;
    if(e.id==="ev2_big5"&&s.flags.moved)return false;
    if(e.id==="ev2_nat2"&&!mySquad(s).some(p=>p.fr))return false;
    if (e.tier && !has(e.tier, tier)) return false;
    if (e.minYear && year < e.minYear) return false;
    if (s.flags.agentCold && e.id === "ev_tr1") return false;
    return true;
  });
  let pool = eligible();
  if (!pool.length) {
    // 事件池用尽：保留十年节点记录，其余事件重新轮转
    s.evDone = s.evDone.filter(id => String(id).indexOf("nd_") === 0);
    pool = eligible();
  }
  let n = 0;
  if (rand(s) < 0.62) n = 1;
  if (rand(s) < 0.24) n = 2;
  for (let i = 0; i < n && pool.length; i++) {
    let total = SUM(pool.map(e => e.weight || 5));
    let r = rand(s) * total;
    let pick = pool[0];
    for (const e of pool) { r -= (e.weight || 5); if (r <= 0) { pick = e; break; } }
    if (s.evWeek.indexOf(pick) < 0) s.evWeek.push(pick);
    pool.splice(pool.indexOf(pick), 1);
  }
}

function beginWeek(s) {
  const w = s.week, tier = tierOf(s);
  s.fx = [];
  if (w < CFG.rounds) {
    const pair = leaguePair(s, tier, w);
    if (pair) s.fx.push(mkFx(s, "league", pair[0], pair[1], "联赛第 " + (w + 1) + " 轮"));
  }
  const cr = cupRoundOfWeek(w);
  if (cr >= 0 && s.cup.round === cr) {
    if (!s.cup.pairs || !s.cup.pairs.length) s.cup.pairs = pairUp(s, s.cup.alive);
    const pair = s.cup.pairs.find(p => p[0] === s.club || p[1] === s.club);
    if (pair) s.fx.push(mkFx(s, "cup", pair[0], pair[1], "足协杯 · " + CFG.cupNames[cr]));
  }
  const ar = aclStageOfWeek(w);
  if (ar >= 0 && s.acl.in && s.acl.alive && s.acl.stage === ar) {
    s.fx.push(mkAclFx(s, ar));
  }
  if (s.playoff && s.playoff.week === w && s.playoff.club === s.club) {
    const h = s.playoff.home ? s.club : s.playoff.opp;
    const a = s.playoff.home ? s.playoff.opp : s.club;
    s.fx.push(mkFx(s, "playoff", h, a, "升降级附加赛"));
  }
  rollWeekEvents(s);
}

function findFixture(s, idx) {
  const fx = s.fx[idx];
  if (!fx) throw Error("没有这场比赛");
  return fx;
}

function playFixture(s, idx) {
  const fx = s.fx[idx];
  if (!fx) throw Error("没有这场比赛");
  if (fx.done) throw Error("这场已经踢完了");
  const err = lineupCheck(s);
  if (err) throw Error(err);
  const isHome = fx.home === s.club;
  const me = myRating(s);
  const plan=scout(s,fx);
  me.att+=plan.att;me.def+=plan.def;
  mySquad(s).forEach(p=>{if(p.sus)p.sus--});
  let opp;
  if (fx.comp === "acl") opp = fx.oppR;
  else opp = clubRating(s, isHome ? fx.away : fx.home);
  const H = isHome ? me : opp;
  const A = isHome ? opp : me;
  const sim = fx.tv ? TV.run(s,H,A,fx,xgOf(s,H,A,fx)) : simDetail(s, H, A, fx);
  if(fx.tv){fx.manual=sim.manual;fx.cost=sim.cost;rand(s);}
  fx.done = true;
  fx.res = { hg: sim.hg, ag: sim.ag, nodes: sim.nodes, stats: sim.stats, scorers: sim.scorers };

  const myG = isHome ? sim.hg : sim.ag;
  const oppG = isHome ? sim.ag : sim.hg;

  // 记分与赛果
  if (fx.comp === "league") {
    addResult(s, fx.home, fx.away, sim.hg, sim.ag);
  } else if (fx.comp === "cup") {
    let win = myG > oppG;
    if (myG === oppG) win = rand(s) < 0.5;
    s.cup.playerWon = win;
    fx.winner = win ? s.club : (isHome ? fx.away : fx.home);
  } else if (fx.comp === "acl") {
    let win = myG > oppG;
    if (myG === oppG) win = rand(s) < 0.48;
    if (win) {
      s.acl.stage++;
      if (s.acl.stage > 3) { s.acl.alive = false; s.flags.aclWin = true; s.flags.aclWinYear = s.year; }
    } else s.acl.alive = false;
    fx.winner = win ? s.club : "opp";
    if (win && s.acl.stage <= 3) fx.aclAdvance = true;
  } else if (fx.comp === "playoff") {
    let win = myG > oppG;
    if (myG === oppG) win = rand(s) < 0.5;
    fx.winner = win ? s.club : (isHome ? fx.away : fx.home);
    s.playoffRes = { winner: fx.winner };
  }

  // 球员统计 / 体能 / 伤停
  const myScorers = isHome ? sim.scorers.h : sim.scorers.a;
  const myCards = isHome ? sim.cards.h : sim.cards.a;
  const myInj = sim.injuries.filter(x => x.side === (isHome ? "h" : "a"));
  const fat = 12 +(sim.cost||0)+ (fx.order==="push"?7:fx.order==="hold"?-3:0) + (s.tac.press === "high" ? 10 : s.tac.press==="low"?-3:0) + (s.tac.tempo === "fast" ? 3 : 0);
  s.lineup.forEach(id => {
    const p = findPlayer(s, id);
    if (!p) return;
    p.st.ap++;
    p.fit = clamp(p.fit - fat - Math.floor(rand(s) * 5), 8, 100);
    p.mor = clamp(p.mor + (myG > oppG ? 3 : myG === oppG ? 0 : -3), 0, 100);
  });
  myScorers.forEach(nm => {
    const p = mySquad(s).find(x => x.nm === nm);
    if (p) { p.st.g++; p.form = clamp(p.form + 4, 0, 100); }
  });
  myCards.forEach(c => {
    const p = mySquad(s).find(x => x.nm === c.name);
    if (p && c.red) p.sus = (p.sus || 0) + 1;
  });
  myInj.forEach(inj => {
    const p = mySquad(s).find(x => x.nm === inj.name);
    if (p) { p.inj = Math.max(p.inj, inj.weeks+1); inj.name && (fx.inj = fx.inj || []).push(p.nm + " " + inj.weeks + " 周"); }
  });

  // 门票（主场）
  if(isHome && fx.comp!=="acl") s.fan=clamp(s.fan+[2,0,-2][s.ticket],0,100);
  if (isHome && (fx.comp === "league" || fx.comp === "cup")) {
    const gate = gateOf(s, isHome);
    fx.gate = gate;
    s.cash += gate.money;
  }

  // 士气与信任
  const res = myG > oppG ? "win" : myG === oppG ? "draw" : "loss";
  const dm = res === "win" ? 5 : res === "draw" ? 0 : -5;
  s.mor = clamp(s.mor + dm + (fx.comp === "cup" && res === "win" ? 2 : 0), 0, 100);
  s.board = clamp(s.board + (res === "win" ? 2 : res === "loss" ? -2 : 0), 0, 100);
  s.fan = clamp(s.fan + (res === "win" ? 2 : res === "loss" ? -2 : 0), 0, 100);
  s.rep = clamp(s.rep + (fx.comp === "acl" && res === "win" ? 3 : res === "win" && fx.comp === "league" ? 0.4 : res === "loss" ? -0.3 : 0), 0, 100);
  s.losses=res==="loss"?(s.losses||0)+1:0; fx.myG = myG; fx.oppG = oppG; fx.resLabel = res;

  s.log.unshift("第" + s.year + "年 第" + (s.week + 1) + "周 " + fx.label + "：" + fx.homeName + " " + fx.res.hg + ":" + fx.res.ag + " " + fx.awayName);
  if (s.log.length > 80) s.log.length = 80;
  if(fx.comp==="league"&&s.deal){
    const d=s.deal;
    d.value+=[myG,Number(oppG===0),myG>oppG?3:myG===oppG?1:0,s.lineup.filter(id=>findPlayer(s,id).age<=21).length,Number(myG>=oppG),Number(oppG<=1)][d.id];
    if(s.week===d.end){
      const ok=d.value>=d.target;
      applyEff(s,ok?{cash:d.reward,board:4,rep:1}:{board:-6,mor:-4});
      s.lastDeal=d.name+" "+d.value+"/"+d.target+(ok?" 达成，奖金 "+d.reward+" 万，信任 +4":" 未完成，信任 −6，士气 −4");
      s.log.unshift(s.lastDeal);s.deal=null
    }
  }
  if(lineupCheck(s))autoLineup(s);
  return fx.res;
}

function addResult(s, home, away, hg, ag) {
  const tier = s.teams[home].tier;
  const Tb = s.tables[tier];
  if (!Tb) return;
  const H = Tb[home], A = Tb[away];
  if (!H || !A) return;
  H.p++; A.p++; H.gf += hg; H.ga += ag; A.gf += ag; A.ga += hg;
  if (hg > ag) { H.w++; A.l++; H.pts += 3; }
  else if (hg < ag) { A.w++; H.l++; A.pts += 3; }
  else { H.d++; A.d++; H.pts++; A.pts++; }
}

function gateOf(s, isHome) {
  const team = s.teams[s.club], tc = T[team.tier];
  const tf = CFG.ticketFactor[s.ticket];
  const fillBase = [0.36, 0.24, 0.26, 0.26][team.tier] + (s.fan - 50) / 380 + (s.rep - 50) / 420;
  const fill = clamp(fillBase, 0.10, 0.98) * tf[0];
  const attend = Math.floor(clamp(team.cap * fill, 150, team.cap));
  const price = [[12,20,30],[20,35,50],[30,50,70],[40,70,110]][team.tier][s.ticket];
  const money = Math.round(attend * price / 10000);
  return { attend, price, money };
}

/* 联赛积分榜 */
function standings(s, tier) {
  const Tb = s.tables[tier] || {};
  const rows = Object.keys(Tb).map(id => {
    const r = Tb[id];
    return { id, name: s.teams[id].name, p: r.p, w: r.w, d: r.d, l: r.l, gf: r.gf, ga: r.ga, gd: r.gf - r.ga, pts: r.pts };
  });
  rows.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || (a.id < b.id ? -1 : 1));
  rows.forEach((r, i) => r.rank = i + 1);
  return rows;
}
function myRank(s) {
  const tier = tierOf(s);
  const rows = standings(s, tier);
  const me = rows.find(r => r.id === s.club);
  return me ? me.rank : 16;
}

/* ---------------- 下一周 ---------------- */
function allFixturesDone(s) {
  return s.fx.every(f => f.done);
}

function nextWeek(s) {
  if (s.phase !== "week") throw Error("现在不是比赛周");
  if (!allFixturesDone(s)) throw Error("本周还有比赛没踢");
  if (s.evWeek.length) throw Error("本周还有事情没处理");
  const report = { week: s.week, year: s.year, matches: [], finance: null, echoes: [], grew: [], notes: [] };

  // 1. AI 联赛
  const tier = tierOf(s);
  if (s.week < CFG.rounds) {
    for (let t = 0; t < 4; t++) {
      const rd = s.sched[t][s.week];
      if (!rd) continue;
      rd.forEach(([h, a]) => {
        if (h === s.club || a === s.club) return;
        const sim = simFast(s, clubRating(s, h), clubRating(s, a), { weather: 0, neutral: false });
        addResult(s, h, a, sim.hg, sim.ag);
      });
    }
  }
  // 已踢的本队比赛写入战报
  s.fx.forEach(f => {
    report.matches.push({ comp: f.comp, label: f.label, home: f.homeName, away: f.awayName, hg: f.res.hg, ag: f.res.ag, done: true });
  });

  // 2. 足协杯本轮
  const cr = cupRoundOfWeek(s.week);
  if (cr >= 0 && s.cup.round === cr) {
    const winners = [];
    s.cup.pairs.forEach(([h, a]) => {
      if (h === s.club || a === s.club) {
        const fx = s.fx.find(f => f.comp === "cup");
        if (fx && fx.winner) winners.push(fx.winner);
        return;
      }
      const sim = simFast(s, clubRating(s, h), clubRating(s, a), { weather: 0, neutral: false });
      let w;
      if (sim.hg > sim.ag) w = h; else if (sim.hg < sim.ag) w = a; else w = rand(s) < 0.5 ? h : a;
      winners.push(w);
    });
    s.cup.alive = winners;
    s.cup.round++;
    s.cup.pairs = [];
    if (s.cup.alive.length === 1) s.cup.winner = s.cup.alive[0];
    report.notes.push("足协杯：" + CFG.cupNames[cr] + "结束，剩余 " + winners.length + " 队。");
  }
  // 3. 附加赛
  if (s.playoff && s.playoff.week === s.week && s.playoff.club === s.club) {
    const fx = s.fx.find(f => f.comp === "playoff");
    if (fx && fx.winner) s.playoffRes = { winner: fx.winner };
  }
  // 4. 财政周结
  const fin = settleWeek(s);
  report.finance = fin;
  if(s.flags.bust){s.phase="ended";s.ended=true;s.ending="e_bust";return report;}
  // 5. 训练与恢复
  s.squads[s.club]=mySquad(s).filter(p=>!p.loan);
  const tr = trainWeek(s);
  report.grew = tr.grew; report.notes = report.notes.concat(tr.notes);
  // 6. 回响到期
  const due = s.pending.filter(p => p.due <= s.week + 1);
  s.pending = s.pending.filter(p => p.due > s.week + 1);
  due.forEach(p => {
    s.inbox.unshift({ week: s.week + 1, year: s.year, kind: "echo", title: p.title, text: p.text });
    report.echoes.push({ title: p.title, text: p.text, eff: p.eff });
    applyEff(s, p.eff);
  });
  if (s.inbox.length > 40) s.inbox.length = 40;
  // 7. 推进
  if (s.week >= CFG.weeks - 1) {
    finishSeason(s);
    return report;
  }
  s.week++; if(s.week%5===0)s.lastDeal=null;
  resyncLineup(s);
  beginWeek(s);
  s.report = report;
  return report;
}

function settleWeek(s) {
  const team = s.teams[s.club], tier = team.tier, tc = T[tier];
  const wages = SUM(mySquad(s).map(p => p.wg));
  const ops = tc.ops;
  let sponsor = 0, subsidy = 0;
  if (s.week % 4 === 0) {
    sponsor = Math.round(CFG.baseSponsor[tier] * (0.52 + s.rep / 180 + s.board/250) / 8);
    subsidy = Math.round(tc.subsidy * clamp(0.65 + s.fa / 140, 0.4, 1.6) / 8);
    s.cash += sponsor + subsidy;
  }
  s.cash -= wages + ops;
  s.cash = r1(s.cash);
  if (s.cash < 0) s.arrears++;
  else s.arrears = 0;
  if (s.arrears === 8) s.inbox.unshift({ year: s.year, week: s.week, kind: "warn", title: "欠薪警告", text: "俱乐部已连续两个月账上为负，球员开始问什么时候发钱。再不解决，准入会出问题。" });
  if (s.arrears === 16) { s.flags.bust = true; s.inbox.unshift({ year: s.year, week: s.week, kind: "warn", title: "投资人失联", text: "连续四个月发不出工资，俱乐部电话已经没人接了。" }); }
  return { wages: r1(wages), ops, sponsor, subsidy, cash: s.cash, arrears: s.arrears };
}

function trainWeek(s) {
  const tr = D.trainings[s.training];
  const grew = [], notes = [];
  const tier = tierOf(s);
  const young = [];
  mySquad(s).forEach(p => {
    // 恢复
    p.inj = Math.max(0, (p.inj || 0) - 1);

    p.fit = clamp(p.fit + 18 + (tr.fit || 0), 0, 100);
    p.mor = clamp(p.mor + (tr.morale || 0) + (s.mor - 60) * 0.04, 0, 100);
    p.form = clamp(p.form + (p.mor > 60 ? 1 : -1), 0, 100);
    // 小伤风险
    if (rand(s) < tr.risk && p.inj === 0) {
      p.inj = 1 + Math.floor(rand(s) * 2);
      notes.push(p.nm + " 在训练中拉伤，休 " + p.inj + " 周。");
    }
    // 成长
    const ov = ovr(p);
    const youth = p.age <= CFG.u21Age;
    if (p.age <= 23 && ov < p.pot) {
      const pGrow = (youth ? 0.24 : 0.14) * (tr.youth && youth ? tr.youth : 1);
      if (rand(s) < pGrow*(1+s.academy*.12)) {
        const k = tr.attrs.length ? tr.attrs[Math.floor(rand(s) * tr.attrs.length)] : ATTRS[Math.floor(rand(s) * 8)];
        const idx = ATTRS.indexOf(k);
        p.a[idx] = Math.min(99, p.a[idx] + 1);
        grew.push(p.nm + " 的 " + attrName(k) + " +1");
      }
    } else if (p.age >= 32 && rand(s) < 0.12) {
      const idx = Math.floor(rand(s) * 8);
      p.a[idx] = Math.max(20, p.a[idx] - 1);
    }
    if (p.age <= 23) young.push(p);
    p.val = Math.max(1, Math.round(valueFor(p, tier)));
    p.wg = wageFor(ovr(p), tier, !!p.fr, p.age);
  });
  return { grew, notes };
}
const ATTR_CN = { spd: "速度", sta: "体能", tec: "技术", pas: "传球", sho: "射门", def: "防守", awa: "意识", men: "精神" };
function attrName(k) { return ATTR_CN[k] || k; }

function buildPlayoffIfNeeded(s) {
  s.playoff = null;
  if (s.week !== CFG.rounds) return; // 第 30 周（联赛结束）时判断
  const tier = tierOf(s);
  const rows = standings(s, tier);
  const idx = rows.findIndex(r => r.id === s.club);
  // 升级附加赛：3 名 vs 上一级 14 名
  if (idx === 2 && tier < 3) {
    const up = standings(s, tier + 1);
    const opp = up[13].id;
    s.playoff = { week: CFG.playoffWeek, club: s.club, opp, home: true, kind: "up" };
  } else if (idx === 13 && tier > 0) {
    const low = standings(s, tier - 1);
    const opp = low[2].id;
    s.playoff = { week: CFG.playoffWeek, club: s.club, opp, home: false, kind: "down" };
  }
}

/* ---------------- 事件 ---------------- */
function applyEff(s, eff) {
  if (!eff) return;
  if (eff.cash) s.cash = r1(s.cash + eff.cash);
  if (eff.mor) s.mor = clamp(s.mor + eff.mor, 0, 100);
  if (eff.rep) s.rep = clamp(s.rep + eff.rep, 0, 100);
  if (eff.board) s.board = clamp(s.board + eff.board, 0, 100);
  if (eff.fa) s.fa = clamp(s.fa + eff.fa, 0, 100);
  if (eff.fan) s.fan = clamp(s.fan + eff.fan, 0, 100);
  if (eff.flag) s.flags[eff.flag] = true;
  if(eff.flag==="naturalized"){const p=mySquad(s).find(x=>x.fr);if(p){p.fr=0;p.nt="中国";}}
}
function chooseEvent(s, eid, idx) {
  const ei = s.evWeek.findIndex(e => e.id === eid);
  if (ei < 0) throw Error("这条事件不在本周");
  const ev = s.evWeek[ei];
  const opt = ev.opts[idx];
  if (!opt) throw Error("没有这个选择");
  applyEff(s, opt.eff);
  if (opt.echo) {
    s.pending.push({ due: s.week + (opt.echo.after || 3), title: opt.echo.title, text: opt.echo.text, eff: opt.echo.eff || {} });
  }
  s.evWeek.splice(ei, 1);
  if (!has(s.evDone, ev.id)) s.evDone.push(ev.id);
  s.flags["ev_" + ev.id] = opt.t;
  return { title: ev.title, opt: opt.t, x: opt.x, eff: opt.eff || {}, echo: opt.echo || null };
}

/* ---------------- 转会市场 ---------------- */
function marketTier(s) { return tierOf(s); }
function genMarket(s) {
  const tier = tierOf(s);
  const rng = rngOf((s.seed ^ (s.year * 977) ^ (s.season * 31)) >>> 0);
  const list = [];
  const posPool = ["GK", "DF", "DF", "DF", "MF", "MF", "MF", "FW", "FW", "FW", "DF", "MF"];
  for (let i = 0; i < 12; i++) {
    const pos = posPool[i];
    const foreign = tier >= 1 && rng() < (tier >= 2 ? 0.45 : 0.2);
    const age = 18 + Math.floor(rng() * 18);
    const ov = [44, 50, 57, 65][tier] + Math.floor(rng() * 9);
    const p = genPlayer(s, tier, pos, ov, { foreign, age, bonus: (rng() - 0.5) * 2 });
    p.id = "m" + s.year + "_" + s.season + "_" + i;
    p.wg = Math.round(wageFor(ovr(p), tier, foreign, age) * 1.1 * 100) / 100;
    p.fee = Math.round(p.val * (1.15 + rng() * 0.5));
    if (p.fee < 2) p.fee = 2;
    p.from = foreign ? "自由身（" + p.nt + "）" : ["自由身", "中甲降级队", "大学联赛", "地方业余队", "中超预备队"][Math.floor(rng() * 5)];
    list.push(p);
  }
  s.market = list;
}
function marketList(s) {
  if (!s.market) genMarket(s);
  return s.market;
}
function windowOpen(s) {
  return s.week <= 2 || (s.week >= 14 && s.week <= 16);
}
function canSign(s, mi) {
  const p = s.market[mi];
  if (!p) return "没有这名球员";
  if (!windowOpen(s)) return "转会窗口关闭（第 1-3 周、第 15-17 周开放）";
  if (mySquad(s).length >= CFG.squadMax) return "一线队已满 " + CFG.squadMax + " 人";
  if (s.cash < p.fee) return "账上钱不够（需要 " + p.fee + " 万）";
  if (p.fr) {
    const curF = mySquad(s).filter(x => x.fr).length;
    if (curF >= CFG.foreignReg[tierOf(s)]) return "外援注册名额已满（" + CFG.foreignReg[tierOf(s)] + " 人）";
  }
  return null;
}
function signPlayer(s, mi) {
  const err = canSign(s, mi);
  if (err) throw Error(err);
  const p = s.market[mi];
  s.cash = r1(s.cash - p.fee);
  delete p.fee;
  p.ct = 3; p.st = { g: 0, ap: 0 }; p.inj = 0; p.fit = 85; p.mor = 65;
  mySquad(s).push(p);
  s.market.splice(mi, 1);
  s.log.unshift("第" + s.year + "年：签下 " + p.nm + "（" + p.pos + "，" + ovr(p) + "）");
  return p;
}
function sellPlayer(s, pid) {
  const p = findPlayer(s, pid);
  if (!p) throw Error("没有这名球员");
  if(p.loan)throw Error("借调球员不能出售");
  if(p.pos==="GK" && mySquad(s).filter(x=>x.pos==="GK").length<=2) throw Error("至少保留两名门将");
  if (mySquad(s).filter(q=>!q.loan).length <= 18) throw Error("人太少，不能再卖");
  if (s.lineup.indexOf(pid) >= 0 && mySquad(s).filter(x => x.inj <= 0).length <= CFG.xi) throw Error("只剩 11 人能踢，不能卖");
  const fee = Math.max(1, Math.round(p.val * 0.8));
  s.cash = r1(s.cash + fee);
  s.squads[s.club] = mySquad(s).filter(x => x.id !== pid);
  s.lineup = s.lineup.filter(x => x !== pid);
  resyncLineup(s);
  s.log.unshift("第" + s.year + "年：卖出 " + p.nm + "，进账 " + fee + " 万");
  return fee;
}
function investAcademy(s) {
  if (s.academy >= 5) throw Error("青训已经是最高级");
  if (s.cash < CFG.youthCost) throw Error("账上不足 " + CFG.youthCost + " 万");
  s.cash = r1(s.cash - CFG.youthCost);
  s.academy++;
  s.fa = clamp(s.fa + 2, 0, 100);
  s.log.unshift("第" + s.year + "年：青训等级提升到 " + s.academy);
  return s.academy;
}
function expandStadium(s) {
  const team = s.teams[s.club];
  const tier = team.tier;
  const cost = Math.round(team.cap * 0.006);
  const maxCap = CFG.capMax[tier];
  if (team.cap >= maxCap) throw Error("这个级别的球场上限是 " + maxCap + " 座，升级后才能再扩");
  if (s.cash < cost) throw Error("扩建需要 " + cost + " 万");
  s.cash = r1(s.cash - cost);
  team.cap = Math.min(maxCap, team.cap + 2000);
  s.fan = clamp(s.fan + 2, 0, 100);
  return team.cap;
}

/* ---------------- 赛季结束 ---------------- */
function seasonAwards(s) {
  const rows = standings(s, 0).concat();
  return rows;
}

function finishSeason(s) {
  const tier = tierOf(s), team = s.teams[s.club], tc = T[tier];
  const st = {};
  for (let t = 0; t < 4; t++) st[t] = standings(s, t);
  const myRows = st[tier];
  const myRankIdx = myRows.findIndex(r => r.id === s.club);
  const rank = myRankIdx + 1;
  s.lastRank = rank;

  // 奖金
  let prize = 0;
  if (rank <= tc.prize.length) prize += tc.prize[rank - 1];
  else prize += 6;
  if (s.cup.winner === s.club) prize += Math.round(tc.prize[1] * 0.8);
  if (s.flags.aclWinYear === s.year) prize += 300;
  let prizeAcl = 0;
  if (s.acl.in && s.acl.stage >= 1) prizeAcl = 120 * s.acl.stage;
  s.cash = r1(s.cash + prize + prizeAcl);

  // 声望
  let dRep = rank === 1 ? 6 : rank <= 2 ? 4 : rank <= 4 ? 2 : rank >= 15 ? -3 : 0;
  s.rep = clamp(s.rep + dRep, 0, 100);
  s.fan = clamp(s.fan + (rank <= 2 ? 5 : rank >= 15 ? -4 : 0), 0, 100);
  s.board = clamp(s.board + (rank <= 4 ? 4 : rank >= 15 ? -5 : 0), 0, 100);

  // 升降级（先算出去向，再按目标级别做准入）
  const moves = [];
  for (let t = 1; t <= 3; t++) {
    st[t].slice(14).forEach(r => moves.push({ id: r.id, dir: -1 }));
  }
  for (let t = 0; t <= 2; t++) {
    st[t].slice(0, 2).forEach(r => moves.push({ id: r.id, dir: 1 }));
  }
  if (s.playoff && s.playoffRes) {
    const w = s.playoffRes.winner;
    const loser = w === s.playoff.club ? s.playoff.opp : s.playoff.club;
    moves.push({ id: w, dir: s.playoff.kind === "up" ? 1 : -1 });
    moves.push({ id: loser, dir: s.playoff.kind === "up" ? -1 : 1 });
  }
  const finalTier = {};
  Object.keys(s.teams).forEach(id => { finalTier[id] = s.teams[id].tier; });
  const touched = {};
  moves.forEach(m => {
    if (touched[m.id]) return;
    touched[m.id] = 1;
    finalTier[m.id] = clamp(finalTier[m.id] + m.dir, 0, 3);
  });

  // 准入审核 5 项（按下赛季所在级别）
  const target = finalTier[s.club];
  const tgt = T[target];
  const wagesAnnual = Math.round(SUM(mySquad(s).map(p => p.wg)) * CFG.weeks);
  const items = [
    { key: "salary", name: "薪资确认", ok: s.arrears === 0 && s.cash >= 0, note: s.arrears === 0 ? "无欠薪记录" : "欠薪 " + s.arrears + " 周" },
    { key: "youth", name: "梯队建设", ok: s.academy >= 1, note: "青训等级 " + s.academy + "/5" },
    { key: "stadium", name: "主场标准", ok: team.cap >= tgt.capMin, note: "容量 " + team.cap + " / 需要 " + tgt.capMin },
    { key: "deposit", name: "保证金", ok: s.cash >= tgt.deposit, note: "账上 " + s.cash + " / 需要 " + tgt.deposit },
    { key: "cap", name: "工资帽", ok: wagesAnnual <= CFG.wageCap[target], note: "年工资 " + wagesAnnual + " / 上限 " + CFG.wageCap[target] }
  ];
  let pass = items.every(i => i.ok);
  let admissionBlocked = false;
  if (target > team.tier && !pass) {
    admissionBlocked = true;
    finalTier[st[tier][2].id] = target; // 第三名递补，保持每级16队
    finalTier[s.club] = team.tier;
    pass = false;
  }
  const admission = { pass: pass, items: items };

  const before = team.tier;
  const promoted = finalTier[s.club] > before;
  const relegated = finalTier[s.club] < before;
  Object.keys(s.teams).forEach(id => { s.teams[id].tier = finalTier[id]; });

  // 历史
  s.flags.tierLast = finalTier[s.club];
  s.flags.upCount = (s.flags.upCount || 0) + (promoted ? 1 : 0);
  s.flags.downCount = (s.flags.downCount || 0) + (relegated ? 1 : 0);
  if (rank === 1) {
    s.flags.titleCount = (s.flags.titleCount || 0) + 1;
    s.flags.consecTitle = tier===3 ? (s.flags.consecTitle || 0) + 1 : 0;
    if (tier === 3 && s.cup.winner === s.club) s.flags.double = true;
    if (tier === 3 && s.flags.consecTitle >= 3) s.flags.triple = true;
  } else {
    s.flags.consecTitle = 0;
  }
  if (tier === 3 && rank === 1 && s.rep >= 88) s.flags.natcoach = true;
  if (s.cup.winner === s.club) s.flags.cupWon = (s.flags.cupWon || 0) + 1;
  // 青训出品
  const grads = mySquad(s).filter(p => p.yh && ovr(p) >= 60 && p.st.ap >= 10).length;
  s.flags.grads = Math.max(s.flags.grads || 0, grads);
  if (grads >= 3) s.flags.academyOk = true;

  // ACL 资格：中超前二 或 足协杯冠军
  s.aclNext = (tier === 3 && rank <= 2) || s.cup.winner === s.club;

  // 破产 / 搬迁判定
  
  

  const hist = {
    year: s.year, tier, rank, pts: myRows[myRankIdx] ? myRows[myRankIdx].pts : 0,
    cash: s.cash, cup: s.cup.winner === s.club ? "冠军" : (s.cup.alive.indexOf(s.club) >= 0 ? "进行中" : "出局"),
    acl: s.acl.in ? (s.flags.aclWinYear===s.year ? "冠军" : "止步 " + s.acl.stage + " 轮") : "—",
    promoted, relegated, admission: admission.pass
  };
  s.hist.push(hist);

  s.seasonReport = {
    year: s.year, tier, tierName: tc.name, rank, prize, prizeAcl, admission, promoted, relegated,
    admissionBlocked, cash: s.cash, rep: s.rep, hist,
    standing: st, aclWon: s.flags.aclWinYear===s.year
  };
  s.phase = "seasonEnd";
  s.fx = [];
  s.evWeek = [];
}

function nextSeason(s) {
  if (s.phase !== "seasonEnd") throw Error("还没到赛季结束");
  if (s.year >= 10) {
    s.ended = true;
    s.ending = endingOf(s);
    s.phase = "ended";
    return { ended: true, ending: s.ending };
  }
  s.year++;
  s.pending.forEach(x=>x.due-=CFG.weeks);
  const tier = tierOf(s);
  const team = s.teams[s.club];
  // 续约与流失
  const notes = [];
  mySquad(s).forEach(p => {
    p.ct = Math.max(0, (p.ct || 1) - 1);
    if (p.ct === 0) {
      if (s.cash > 0 && mySquad(s).length > 18) {
        p.ct = 3;
        p.wg = Math.round(p.wg * 1.06 * 100) / 100;
        p.mor = clamp(p.mor + 5, 0, 100);
      }
    }
    p.st = { g: 0, ap: 0 };
    p.inj = 0;
    p.fit = 88;
    p.form = 45 + Math.floor(rand(s) * 15);
    p.sus = 0;
    p.val = Math.max(1, Math.round(valueFor(p, tier)));
    p.wg = wageFor(ovr(p), tier, !!p.fr, p.age);
  });
  // 年龄 +1
  mySquad(s).forEach(p => { p.age = Math.min(40, p.age + 1); });
  // 退役
  const retired = mySquad(s).filter(p => p.age >= 38 || (p.age >= 35 && rand(s) < 0.3));
  if (retired.length) {
    retired.forEach(p => notes.push(p.nm + " 宣布退役。"));
    s.squads[s.club] = mySquad(s).filter(p => retired.indexOf(p) < 0);
  }
  // 青训补人
  const intake = Math.min(CFG.squadMax-mySquad(s).length,1 + (s.academy >= 3 ? 1 : 0));
  const tc = T[tier];
  for (let i = 0; i < intake; i++) {
    const pos = ["DF", "MF", "FW", "GK"][Math.floor(rand(s) * 4)];
    const base = [44, 50, 57, 65][tier] + s.academy;
    const p = genPlayer(s, tier, pos, base, { age: 17 + Math.floor(rand(s) * 3), bonus: -4 + s.academy, youth: true });
    mySquad(s).push(p);
    notes.push("青训提拔：" + p.nm + "（" + p.pos + "，" + p.age + " 岁）");
  }
  // 补齐阵容
  while (mySquad(s).length < 22) {
    const pos = ["GK", "DF", "MF", "FW"][Math.floor(rand(s) * 4)];
    const base = [42, 48, 54, 62][tier] - 2;
    mySquad(s).push(genPlayer(s, tier, pos, base));
  }
  // 补回外援名额（若升到更高级别）
  genMarket(s);
  if (s.flags.bust === true) { s.ended = true; s.ending = "e_bust"; s.phase = "ended"; return { ended: true, ending: "e_bust" }; }
  buildSeason(s);
  s.report = null;
  s.training = "fitness";
  resyncLineup(s);
  beginWeek(s);
  s.phase = "week";
  s.yearNotes = notes;
  return { ended: false, notes };
}

/* ---------------- 结局 ---------------- */
function endingOf(s) {
  const f = s.flags;
  if (f.bust) return "e_bust";
  if (f.moved) return "e_move";
  if (f.aclWin) return "e_acl";
  if (f.double) return "e_double";
  if (f.triple) return "e_three";
  if (f.academyOk) return "e_academy";
  if (f.natcoach) return "e_natcoach";
  if (f.naturalized) return "e_natural";
  if (f.capIn && !(f.tierLast >= 2)) return "e_buyout";
  if ((f.upCount || 0) + (f.downCount || 0) >= 4) return "e_yoyo";
  if (f.tierLast >= 3) return "e_mid";
  return "e_ten";
}
function endingText(s) {
  const id = s.ending || endingOf(s);
  return Object.assign({ id }, D.endings[id] || D.endings.e_ten);
}

/* ---------------- 导出 ---------------- */
const plans=[
 ["压上造越位","防线齐步前提，快出球抢身后。","tempo","fast",9,1],
 ["后场短传","门将坚持地面出球，高位抢断能就地反击。","press","high",8,4],
 ["双翼快马","边锋提速很快，低位收口保护禁区。","press","low",1,10],
 ["中路密防","中卫转身慢，用三前锋拉开空隙。","formation","4-3-3",11,0],
 ["长传冲顶","双塔轮番冲击，五后卫争第二落点。","formation","5-3-2",0,12],
 ["绞杀中场","对方中场人数占优，双后腰可以接应。","formation","4-2-3-1",5,6],
 ["孤注一掷","后腰频繁前插，耐心控球消耗他们。","tempo","slow",4,7],
 ["退守禁区","两条线缩在禁区边，进攻心态增加插上。","mentality","attack",11,0],
 ["前腰游弋","十号喜欢在两线之间接球，防守心态压缩空间。","mentality","defend",0,11],
 ["边路空当","对方收窄站位，双前锋配两翼传中。","formation","4-4-2",7,3],
 ["单后腰","中圈接应点少，三五二能包围持球人。","formation","3-5-2",6,5],
 ["直塞渗透","前锋等着反越位，四五一拦住传球线路。","formation","4-5-1",2,10]
];
function scout(s,fx){
 const i=(s.seed+s.year*17+s.week*7+fx.weather+fx.ref*3+fx.away.length+Number((fx.home+fx.away).replace(/[^0-9]/g,"").slice(-2)))%plans.length;
 const [name,note,key,answer,a,b]=plans[i],hit=s.tac[key]===answer;
 const fit=Math.round(SUM(s.lineup.map(id=>findPlayer(s,id).fit))/11);
 const tired=s.tac.press==="high"&&fit<80?8:0;
 const rain=fx.weather===3&&s.tac.tempo==="slow"?6:0;
 return {name,note,key,answer,hit,fit,tired,rain,att:(hit?a:0)-rain,def:(hit?b:0)-tired};
}
function offers(s){
 if(s.deal||s.week>=30||s.week%5||s.fx.some(x=>x.done&&x.comp==="league"))return [];
 const i=(s.year+Math.floor(s.week/5)+s.fx[0].weather)%6, t=tierOf(s);
 return [i,(i+1+s.fx[0].ref)%6,(i+4)%6].map(id=>({
 id,name:["进球数","零封场次","联赛积分","U21 首发人次","不败场次","失球至多一球的场次"][id],
 value:0,target:[7,2,9,10+t*3,4,4][id],end:s.week+4,reward:[12,23,48,100][t]+(id===2?6:0)}));
}
function preview(s,i){
 const fx=s.fx[i],home=fx.home===s.club,me=myRating(s),p=scout(s,fx);
 me.att+=p.att;me.def+=p.def;
 const opp=fx.oppR||clubRating(s,home?fx.away:fx.home);
 const sim=simDetail({...s},home?me:opp,home?opp:me,fx);
 return sim.nodes.slice(0,sim.nodes.findIndex(n=>n.type==="ht")+1);
}
function forecast(s,i){
 const f=s.fx[i],home=f.home===s.club,r=myRating(s),p=scout(s,f)
 r.att+=p.att;r.def+=p.def
 const o=f.oppR||clubRating(s,home?f.away:f.home)
 const H=home?r:o,A=home?o:r
 return TV.run(s,H,A,f,xgOf(s,H,A,f))
}
const API = { forecast,preview,scout,offers,
  CFG, D, rand, rngOf, ovr, effOvr, wageFor, valueFor, attrName,
  newGame, valid, save, load, wipe, freshSeed,
  mySquad, findPlayer, clubOf, tierOf, idsOfTier, myRank, standings,
  autoLineup, swapLineup, lineupCheck, setTactic, setTraining, setTicket,
  myRating, clubRating, simFast, simDetail, xgOf, poisson,
  playFixture, nextWeek, allFixturesDone, beginWeek, gateOf,
  chooseEvent, applyEff,
  genMarket, marketList, canSign, signPlayer, sellPlayer, investAcademy, expandStadium, windowOpen,
  finishSeason, nextSeason, endingOf, endingText,
  ATTRS, ATTR_CN, POS
};
return API;
})();

if (typeof module !== "undefined" && module.exports) module.exports = ENGINE;
