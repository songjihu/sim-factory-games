'use strict'
const E=ENGINE,D=DATA,C=E.CFG,app=document.querySelector('#app'),$=s=>document.querySelector(s),cash=n=>Math.round(n*10)/10+' 万',num=Math.round
const esc=t=>String(t??'').replace(/[<>&"']/g,c=>`&#${c.charCodeAt(0)};`)
let s,page='title',modal='',slot,idx,nodes=[],step=0,timer,flash,out,warning='',known,locked=false
try{known=localStorage.getItem(C.key)}catch{warning='本机存储不可用，请及时导出'}
function stale(){
 try{if(known!==localStorage.getItem(C.key))locked=true}catch{}
 if(locked){clearInterval(timer);app.innerHTML=`<section class="sheet"><h2>另一页更新了存档</h2>已暂停写入。刷新后可读取最新进度。${btn('reload','刷新读取','go')}</section>`}
 return locked
}
window.addEventListener('storage',ev=>{if(ev.key===C.key||ev.key===null)stale()})
function save(){
 if(stale())return
 if(E.save(s)){known=JSON.stringify(s);warning=''}else warning='自动保存失败，请到存档页导出'
}
function toast(text){clearTimeout(flash);$('#toast').textContent=text;$('#toast').className='on';flash=setTimeout(()=>$('#toast').className='',2100)}
const btn=(act,label,cls='',value='',disabled=false)=>`<button class="${cls}" data-act="${act}" data-v="${esc(value)}" ${disabled?'disabled':''}>${label}</button>`
const art=id=>`<div class="art ${id}"></div>`
const head=(name,act='home',right='')=>`<header>${btn(act,'‹ 返回','bare')}<strong>${name}</strong>${right||btn('store','存档','bare')}</header>`
const box=(label,content)=>`<section class="sheet"><h3>${label}</h3>${content}</section>`
const stat=(...items)=>`<div class="stats">${items.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`
const row=(a,b)=>`<div class="line"><span>${a}</span><b>${b}</b></div>`
const me=()=>s.teams[s.club],tier=()=>me().tier,sq=()=>E.mySquad(s),player=id=>E.findPlayer(s,id)
const phase=()=>s.phase==='ended'?'ending':s.phase==='seasonEnd'?'season':'home'
const pos={GK:'门将',DF:'后卫',MF:'中场',FW:'前锋'}
function title(){
 const has=!!E.load()
 return `<div class="cover"><div class="mast"><b>县城足球经理</b><span>2026 — 2035</span></div>
 <div class="headline"><h1>冲超</h1><h2>一支县城球队的十年</h2></div>
 <div class="intro"><div class="kicker">中冠　/　中乙　/　中甲　/　中超</div>
 <p>县体育场的草皮补了又补。老板只留下一句话，<br>“踢进中乙，我再撑一年。”</p>
 <div class="actions">${has?btn('resume','接着带队　→','go'):''}${btn('new',has?'新生涯':'接手球队　→',has?'glass':'go')}</div>
 <footer>${btn('rules','带队指南','bare')}<small>本机存档 · v${D.meta.version}</small>${btn('load','导入存档','bare')}</footer></div></div>`
}
function clubs(){
 return head('接手一支中冠队','backTitle','<small>2026 春</small>')+`<main class="clubs">${art('camp')}<p>起步资金均为 130 万。第一道关，要进联赛前二，还得把球场扩到 8,000 座。</p>${D.starters.map((id,i)=>{
 const t=D.teams.find(t=>t.id===id)
 return btn('club',`<span class="crest c${i}">${t.abbr}</span><div><h2>${t.name} <em>${['推荐','进阶','挑战'][i]}</em></h2><small>${t.cap} 座　·　青训 ${t.youth} 级　·　实力 ${t.base}</small></div><b>›</b>`,'club',id)
 }).join('')}</main>`
}
function admission(){
 const t=Math.min(tier()+1,3),target=C.tier[t],pay=num(sq().reduce((n,p)=>n+p.wg,0)*32)
 return [['薪资确认',!s.arrears&&s.cash>=0,s.arrears?'欠薪 '+s.arrears+' 周':s.cash<0?'资金为负':'正常'],['梯队建设',s.academy>=1,s.academy+' / 5 级'],['主场容量',me().cap>=target.capMin,me().cap+' / '+target.capMin+' 座'],['保证金',s.cash>=target.deposit,num(s.cash)+' / '+target.deposit+' 万'],['年工资帽',pay<=C.wageCap[t],pay+' / '+C.wageCap[t]+' 万']]
}
const duel=(f,m)=>`<div class="duel"><b>${esc(f.homeName)}</b><strong>${m}</strong><b>${esc(f.awayName)}</b></div>`
function home(){
 const t=tier(),team=me(),table=s.tables[t][s.club],todo=s.fx.findIndex(x=>!x.done),f=s.fx[Math.max(0,todo)],d=s.deal,ev=s.evWeek[0],r=s.report
 const due=r?.echoes?.length||0,passed=admission().filter(x=>x[1]).length
 const deal=d?`${d.name}　${d.value} / ${d.target}　至第${d.end+1}轮`:s.lastDeal|| (E.offers(s).length?'选择未来五轮的奖金目标　›':'查看本赛季积分榜　›')
 return `<header><div class="identity"><span class="crest c${D.starters.indexOf(s.club)}">${team.abbr}</span><div><b>${team.name}</b><small>${C.tier[t].name}　${2025+s.year} 赛季</small></div></div><div><b>第 ${s.week+1} 周</b><small>第 ${s.year} / 10 年</small></div>${btn('store','存档','glass')}</header>
 <main class="home">
 ${stat(['可用资金',cash(s.cash)],['排名',table.p?'第 '+E.myRank(s):'未赛'],['积分',table.pts],['士气',num(s.mor)])}
 <div class="grounds">${btn('finance',`看台 · ${team.cap} 座`,'pin stand')}${btn('report',`周报${due?' · '+due+' 封回信':' ›'}`,'pin office')}${btn('training',`训练 · ${D.trainings[s.training].name}`,'pin train')}</div>
 <div class="ticker">${btn('audit',`准入 ${passed}/5`,'tag')}${btn('goals',esc(deal),'news')}</div>
 <section class="fixture"><div class="line"><em>${f?esc(f.label):'休整周'}</em><small>${f?D.weathers[f.weather].name+'　·　'+(f.home===s.club?'主场':'客场')+(s.fx.length>1?'　'+s.fx.filter(x=>x.done).length+'/'+s.fx.length+' 场':''):'第 32 周结束时审核准入'}</small></div>
 ${f?duel(f,f.done?f.res.hg+' : '+f.res.ag:'VS'):'<h2>休息，整理伤病名单</h2>'}
 ${todo>=0?btn('prep','赛前布置　→','go',todo):ev?btn('event','处理事务　·　'+s.evWeek.length+' 件','go'):btn('week',s.week===31?'结算赛季　→':'结束本周　→','go')}</section>
 <div class="dispatch">${ev?btn('event',`<em>待办 ${s.evWeek.length}</em>　${esc(ev.title)}　›`,'notice'):btn('report',`<em>周报</em>　${r?.echoes?.length?esc(r.echoes[0].title):'查看训练、收支和回信'}　›`,'notice')}
 <small>${s.arrears?'连续欠薪 '+s.arrears+' / 16 周，尽快补足现金':E.windowOpen(s)?'转会窗开放中　·　可签下新球员':t<3?'联赛前二并通过五项准入，即可升级。':'联赛前二或足协杯冠军可入围下季亚冠。'}</small></div>
 </main><nav>${[['squad','阵容'],['market','转会'],['finance','财政'],['history','战绩'],['rules','指南']].map(([a,l],i)=>btn(a,`<svg viewBox="0 0 24 24"><path d="${['M4 3h16v18H4zM4 12h16M9 3v4h6V3M9 21v-4h6v4','M3 7h17l-4-4M21 17H4l4 4','M3 6h18v14H3zM3 6l13-3v3M21 11h-6v4h6','M3 20V9h5v11zM10 20V4h5v16zM17 20v-7h4v7z','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'][i]}"/></svg>${l}`,'bare')).join('')}</nav>`
}
function pitch(){
 return `<div class="pitch">${['FW','MF','DF','GK'].map(k=>`<div>${s.lineup.map((id,i)=>{
 const p=player(id)
 return p.pos!==k?'':btn('swap',`<i class="${p.fit<75?'tired':''}">${E.ovr(p)}</i><span>${esc(p.nm.split("·").at(-1))}</span><small>体${num(p.fit)}${p.age<=21?' · 青':''}</small>`,'jersey',i)
 }).join('')}</div>`).join('')}</div>`
}
function prep(){
 const f=s.fx[idx],a=E.scout(s,f),h=E.myRating(s),o=f.oppR||E.clubRating(s,f.home===s.club?f.away:f.home),err=E.lineupCheck(s)
 return head(esc(f.label),'home',btn('auto','自动排阵','glass'))+`<main class="prep">
 ${duel(f,'VS')}<small>${D.weathers[f.weather].name}　·　判罚${D.refs[f.ref].name}　·　${f.neutral?'中立场地':f.home===s.club?'我方主场':'我方客场'}　·　平均体能 ${a.fit}</small>
 <section class="brief"><b>${a.name}</b>　${a.note}<div>${a.hit?'已针对部署':'调整战术可克制'}　进攻 ${a.att>=0?'+':''}${a.att}　防守 ${a.def>=0?'+':''}${a.def}${a.tired?' · 体力不支':''}${a.rain?' · 积水':''}</div></section>
 <div class="tactics">${[['formation',D.formations],['mentality',D.mentalities],['press',D.presses],['tempo',D.tempos]].map(([k,opts])=>`<select aria-label="${k}" data-set="${k}">${Object.entries(opts).map(([v,l])=>`<option value="${v}" ${s.tac[k]===v?'selected':''}>${l.name||v}</option>`).join('')}</select>`).join('')}</div>
 ${pitch()}
 <div class="rating">${['att','mid','def'].map((k,i)=>`<span>${['攻','中','守'][i]}　<b>${num(h[k]+(a[k]||0))}</b> / ${num(o[k])}</span>`).join('')}</div>
 <small>我方 / 对手　·　点球衣换人　·　${err||'高位逼抢更耗体能'}</small>
 ${btn('kick','开球　→','go','',!!err)}</main>`
}
function live(){
 const f=s.fx[idx],n=nodes[step-1],ht=n.type==='ht',end=n.type==='ft'
 return `<main class="live"><div class="broadcast"><em>${ht?'中场休息':end?'全场结束':'● 现场速报'}</em>${esc(f.label)}　${n.min}′</div>
 ${duel(f,`${n.hs} : ${n.as}`)}
 ${art(ht?'talk':'save')}
 <div id="feed">${nodes.slice(0,step).reverse().map(n=>`<div class="play ${n.type}"><b>${n.min}′</b><span>${n.type==='goal'?'进球　':''}${esc(n.text)}</span></div>`).join('')}</div>
 ${ht?`<section class="orders"><h3>下半场指令 <small>首发平均体能 ${E.scout(s,f).fit}</small></h3>${btn('order','全力抢攻　机会大增，防线前移，体能 −7','','push')}${btn('order','保持部署　延续上半场的攻守节奏','','stay')}${btn('order','收缩防守　双方机会减少，节省 3 点体能','','hold')}</section>`:end?btn('after','查看战报　→','go'):btn('skip',f.done?'直接看终场':'直接到中场','glass')}</main>`
}
function play(){
 clearInterval(timer);step=1;page='live';render()
 timer=setInterval(()=>{step++;render();if(step>=nodes.length)clearInterval(timer)},1530)
}
function after(){
 const f=s.fx[idx],r=f.res,t=r.stats
 return head('赛后战报','home','<small>全场结束</small>')+`<main class="result">${art('crowd')}${duel(f,r.hg+' : '+r.ag)}
 <h2>${f.myG===f.oppG?'平局':f.myG>f.oppG?'胜利':'失利'}${f.comp!=='league'?(f.myG===f.oppG?' · 点球决胜':'')+(f.winner===s.club?(['足协杯 · 决赛','亚冠·决赛'].includes(f.label)?' · 夺冠':' · 晋级'):' · 出局'):''}</h2>
 ${box('技术统计　<small>主队 / 客队</small>',[['控球率',t.poss,100-t.poss],['射门',t.shotsH,t.shotsA],['射正',t.sotH,t.sotA],['吃牌',t.cardsH,t.cardsA]].map(([l,a,b])=>`<div class="metric">${a}<span>${l}</span>${b}</div><div class="meter"><i style="width:${100*a/(a+b||1)}%"></i></div>`).join(''))}
 <div class="details">${f.gate?'主场 '+f.gate.attend+' 人　门票 +'+cash(f.gate.money):''}${f.inj?'　伤停 '+esc(f.inj.join('、')):''}<br>${esc(s.lastDeal||'')} ${r.nodes.filter(n=>n.type==='goal').map(n=>`<p>${n.min}′　${esc(n.text)}</p>`).join('')}</div>${btn('home','回到俱乐部　→','go')}</main>`
}
function audit(list){return list.map(([label,ok,n])=>row(`<em class="${ok?'ok':'bad'}">${ok?'通过':'未过'}</em>　${esc(label)}`,esc(n))).join('')}
function standings(list){
 return `<table><tr><th>#</th><th>球队</th><th>胜</th><th>平</th><th>负</th><th>进/失</th><th>分</th></tr>${list.map(x=>`<tr class="${x.id===s.club?'mine':''}"><td>${x.rank}</td><td>${esc(x.name)}</td><td>${x.w}</td><td>${x.d}</td><td>${x.l}</td><td>${x.gf}/${x.ga}</td><td>${x.pts}</td></tr>`).join('')}</table>`
}
function season(){
 const r=s.seasonReport
 return `<header>第 ${s.year} 年　${esc(r.tierName)}${btn('store','存档','glass')}</header><main class="season">${art('crowd')}
 <h2>第 ${r.rank} 名　${r.admissionBlocked?'准入未过，留级':r.promoted?'升入'+C.tier[tier()].name:r.relegated?'降入'+C.tier[tier()].name:r.rank===1?'联赛冠军':'留在'+esc(r.tierName)}</h2>
 ${stat(['积分',r.hist.pts],['奖金',cash(r.prize+r.prizeAcl)],['余额',cash(r.cash)])}
 ${box('赛季准入审核',audit(r.admission.items.map(i=>[i.name,i.ok,i.note])))}
 ${btn('table','查看完整积分榜','glass')}${btn('seasonNext',s.year===10?'查看十年结局':'进入第 '+(s.year+1)+' 年　→','go')}</main>`
}
const book=()=>s.hist.map(x=>row(`第 ${x.year} 年　${C.tier[x.tier].name}第 ${x.rank} 名`,x.pts+' 分　'+(x.promoted?'升级':x.relegated?'降级':x.acl==='冠军'?'亚冠冠军':x.cup==='冠军'?'杯赛冠军':'留级'))).join('')
function ending(){
 const a=E.endingText(s)
 return `<header>${me().name}　·　第 ${s.year} 年${btn('store','存档','glass')}</header><main class="season">${art('crowd')}<h2>${a.name}</h2><div class="details">${a.text.map(l=>`<p>${l}</p>`).join('')}${box('带队记录',book()||'首个赛季尚未结束')}</div>${btn('backTitle','返回首页','glass')}${btn('new','再来一局','go')}</main>`
}
function effect(ef){
 return Object.entries({cash:'资金',rep:'声望',fan:'球迷',fa:'体育局',board:'信任',mor:'士气'}).filter(([k])=>ef?.[k]).map(([k,n])=>`${n} ${ef[k]>0?'+':''}${ef[k]}${k==='cash'?'万':''}`).join('　')
}
function eventPage(){
 const e=s.evWeek[0]
 return head(out?'事务回执':'俱乐部事务','home',`<small>剩余 ${s.evWeek.length} 件</small>`)+`<main class="event">${art('talk')}
 ${out?`<h2>${esc(out.title)}</h2><p>${esc(out.x)}</p><strong>${effect(out.eff)}</strong><small>${out.echo?out.echo.after+' 周后会收到回信。':''}</small>${btn(e?'event':'home',e?'下一件事务　→':'回到俱乐部','go')}`:
 `<em>${esc(e.cat||'赛季来信')}</em><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p><small>资金 ${cash(s.cash)}　·　士气 ${num(s.mor)}　·　信任 ${num(s.board)}</small>${e.opts.map((o,i)=>btn('pick',esc(o.t)+(o.eff?.cash?` <em>${o.eff.cash>0?'+':''}${o.eff.cash}万</em>`:''),'choice',i)).join('')}`}</main>`
}
const roster=p=>`<div class="person"><b>${pos[p.pos]}　${esc(p.nm)}　${E.ovr(p)}</b><small>${p.age}岁 · 潜力${p.pot} · 体${num(p.fit)} · 周薪${p.wg}万${p.fr?' · 外援':''}${p.loan?' · 借调':p.yh?' · 青训':''}${p.inj?' · 伤'+p.inj+'周':p.sus?' · 停赛':''}</small></div>`
function panel(k){
 if(k==='store')return ['存档管理',`<p>进度自动保存在此设备的当前浏览器。主备入口、不同浏览器和主屏幕应用可能各自独立，切换或清理数据前先导出，再到新入口导入。</p>${btn('export','导出存档','go')}${btn('load','导入存档')}${btn('backTitle','返回首页')}${btn('wipe','删除此档','bad')}`]
 if(k==='rules')return ['带队指南',`<p>十年，从中冠带到中超，争取亚冠。每年 32 周，前 30 周踢双循环联赛，胜 3 分，平 1 分。末两名降级，中冠除外。足协杯六轮和亚冠四轮都是淘汰赛，打平由点球决胜。</p><h3>一周怎么过</h3><p>点草坪选训练，看台管财政，办公楼看周报。待办和比赛先后不限。每五轮可签一次目标，失约会影响信任和士气。周末结算训练和工资，每四周收补贴与赞助。</p><h3>临场指挥</h3><p>按情报调整战术，橙色球衣表示疲劳。点球衣换同位置替补。高位逼抢很费体能，平均不足 80 时防守减 8。大雨慢传进攻减 6。中场抢攻提高双方得分机会，收缩则降低。训练在周末生效。</p><h3>升级条件</h3><p>前二还要通过五项准入，否则第三名递补。中乙、中甲、中超分别需要 8 千、1.5 万、3 万座位。连续欠薪 16 周解散。中超前二或足协杯冠军可进下季亚冠。规则为游戏简化设定。</p>`]
 if(k==='swap'){
 const cur=player(s.lineup[slot])
 return ['调整'+pos[cur.pos],`<h3>首发</h3>${roster(cur)}<h3>替补</h3>`+sq().filter(p=>!s.lineup.includes(p.id)&&p.pos===cur.pos).map(p=>btn('sub',roster(p),'choice',p.id,p.inj||p.sus)).join('')+'<small>伤停人员不可用。外援和青年名额超限时自动修正。</small>']
 }
 if(k==='squad')return ['一线队　'+sq().length+' 人',`<p>首发至少 ${C.u21Min[tier()]} 名 U21，外援至多 ${C.foreignMax[tier()]} 名。青字代表 U21。点球衣换人。</p>${btn('auto','自动排阵')}${pitch()}<h3>球员档案</h3>`+sq().map(p=>`<details><summary>${roster(p)}</summary>${E.ATTRS.map((a,i)=>row(E.attrName(a),p.a[i])).join('')}${row('赛季出场 / 进球',p.st.ap+' / '+p.st.g)}</details>`).join('')]
 if(k==='market'||k==='sales'){
 return ['转会中心',`${row('可用 '+cash(s.cash),sq().length+' / 30 人')}${btn(k==='sales'?'market':'sales',k==='sales'?'查看引援':'出售球员','go')}<p>第 1–3 周和第 15–17 周可签约。注册外援上限 ${C.foreignReg[tier()]} 人。</p>`+(k==='sales'?sq().map(p=>row(roster(p),btn('sell','卖 '+Math.max(1,num(p.val*.8))+' 万','',p.id,p.loan))).join(''):s.market.map((p,i)=>`<div>${row(roster(p),btn('buy','签 '+p.fee+' 万','',i,E.canSign(s,i)))}<small>${esc(E.canSign(s,i)||p.from)}</small></div>`).join('')||'本季候选人已签完。')]
 }
 if(k==='finance'){
 const team=me(),t=tier(),price=num(team.cap*.006),cap=Math.min(C.capMax[t],team.cap+2000)
 return ['球场与财政',`<p>资金 ${cash(s.cash)}　周薪 ${cash(sq().reduce((n,p)=>n+p.wg,0))}　运营 ${cash(C.tier[t].ops)}</p>
 ${row('主场 '+team.cap+' 座','准入需 '+C.tier[Math.min(3,t+1)].capMin+' 座')}
 ${btn('expand',team.cap>=cap?'本级别已满':'扩至 '+cap+' 座　−'+price+' 万','go','',team.cap>=cap||s.cash<price)}
 ${btn('invest',`青训 ${s.academy}/5　升级 −30 万`,'','',s.academy>=5||s.cash<30)}
 <p>青训提高年轻人成长机会和新秀实力。三级起每季最多提拔两人，满员时请先腾出位置。</p>
 <h3>主场票价</h3>${[0,1,2].map(i=>{const g=E.gateOf({...s,ticket:i});return btn('price',`${g.price} 元　预计 ${g.attend} 人 · ${g.money} 万　球迷 ${['+2','±0','−2'][i]}`,s.ticket===i?'selected':'',i)}).join('')}${btn('audit','查看准入')}`]
 }
 if(k==='training')return ['本周训练',`<p>周末结算。年轻球员有机会提升专项能力，伤病风险按每名健康球员计算。</p>`+Object.entries(D.trainings).map(([id,t])=>btn('train',`<b>${t.name}</b>　${t.eff}<small>伤病 ${num(t.risk*100)}%　士气 ${t.morale>0?'+':''}${t.morale}　体能 +${18+(t.fit||0)}</small>`,s.training===id?'selected':'',id)).join('')]
 if(k==='audit')return [C.tier[Math.min(tier()+1,3)].name+'准入预审',audit(admission())+'<p>升级需联赛前二且五项达标。以季末发放奖金后的数据为准。</p>'+btn('finance','球场与财政','go')]
 if(k==='report'){
 const r=s.report,f=r?.finance
 return ['教练周报',stat(['董事会',num(s.board)],['体育局',num(s.fa)],['球迷',num(s.fan)],['声望',num(s.rep)])+
 (r?`<h3>上周收支</h3>${row('工资及运营','−'+cash(f.wages+f.ops))}${row('赞助与补贴','+'+cash(f.sponsor+f.subsidy))}${r.matches.map(m=>row(esc(m.home)+' / '+esc(m.away),m.hg+' : '+m.ag)).join('')}<p>${esc(r.notes.concat(r.grew).join('　'))}</p>`:`<p>${esc(s.yearNotes?.join('　')||D.meta.intro.join(' '))}</p>`)+`<h3>收件箱　${s.pending.length} 件待回信</h3>`+s.inbox.map(m=>`<p><b>${esc(m.title)}</b>　${esc(m.text)}</p>`).join('')]
 }
 if(k==='table')return ['最终积分榜',standings(s.seasonReport.standing[s.seasonReport.tier])]
 if(k==='goals'&&E.offers(s).length)return ['五轮合约',`<p>任选一项，从本轮起连续五轮联赛考核。完成加 4 点信任与 1 点声望，失败扣 6 点信任与 4 点士气。也可放弃签约直接比赛。</p>`+E.offers(s).map((d,i)=>btn('deal',`${d.name} ≥ ${d.target}　奖金 ${d.reward} 万`,'',i)).join('')]
 return ['赛季战绩',`<p>${s.deal?`${s.deal.name} ${s.deal.value}/${s.deal.target}　截至第 ${s.deal.end+1} 轮　奖金 ${s.deal.reward} 万`:esc(s.lastDeal||C.tier[tier()].name+'积分榜')}</p>`+standings(E.standings(s,tier()))+book()+s.log.map(m=>`<p>${esc(m)}</p>`).join('')]
}
function render(){
 if(locked)return
 let html=({title,clubs,home,prep,live,after,season,ending,event:eventPage})[page]()
 if(modal){const [name,body]=panel(modal);html+=`<div class="shade"><section class="dialog"><header>${name}${btn('close','完成','glass')}</header><article>${body}</article></section></div>`}
 app.innerHTML=html+(warning?`<aside>${warning}</aside>`:'')
}
const file=document.createElement('input')
file.type='file';file.accept='.json'
file.onchange=async()=>{
 try{
 const f=file.files[0];if(!f)return
 if(f.size>3e6)throw Error()
 const data=JSON.parse(await f.text(),(k,x)=>{if(typeof x==="string"&&/[<>]/.test(x)||["__proto__","constructor","prototype"].includes(k))throw Error();return x}),bad=E.valid(data)
 if(bad||JSON.stringify(data).includes('<'))throw Error()
 if(stale()||known&&!confirm('用导入进度替换本机存档？'))return
 const old=s,oldPage=page
 try{s=data;page=phase();modal='';render();save();toast('存档已导入')}catch(err){s=old;page=oldPage;render();throw err}
 }catch{toast('存档损坏或版本不兼容，原进度已保留')}
}
app.onchange=ev=>{
 if(!ev.target.dataset.set||stale())return
 E.setTactic(s,ev.target.dataset.set,ev.target.value);save();render()
}
app.onclick=ev=>{
 const b=ev.target.closest('button')
 if(!b)return
 const {act:a,v}=b.dataset
 if(a==='reload')return location.reload()
 if(stale())return
 try{
 let dirty=false
 switch(a){
 case 'backTitle':page='title';modal='';break
 case 'new':page='clubs';modal='';break
 case 'club':if(known&&!confirm('开始新生涯将覆盖当前进度，继续吗？'))return
 s=E.newGame(null,v);dirty=true;page='home';break
 case 'resume':s=E.load();page=phase();break
 case 'wipe':if(!confirm('彻底删除本机存档？'))return
 E.wipe();known=null;modal='';page='title';break
 case 'export':{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.download='冲超-第'+s.year+'年.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return}
 case 'load':file.value='';file.click();return
 case 'close':modal='';break
 case 'home':page='home';modal='';break
 case 'week':E.nextWeek(s);page=phase();dirty=true;break
 case 'seasonNext':{const r=E.nextSeason(s);page=phase();dirty=true;break}
 case 'event':out=null;page='event';break
 case 'pick':out=E.chooseEvent(s,s.evWeek[0].id,+v);dirty=true;break
 case 'prep':idx=+v;page='prep';break
 case 'kick':nodes=E.preview(s,idx);return play()
 case 'skip':clearInterval(timer);step=nodes.length;break
 case 'order':{s.fx[idx].order=v;let res=E.playFixture(s,idx);save();nodes=res.nodes;step=nodes.findIndex(n=>n.type==='ht')+2;page='live';clearInterval(timer);timer=setInterval(()=>{step++;render();if(step>=nodes.length)clearInterval(timer)},1530);break}
 case 'after':page='after';break
 case 'swap':slot=+v;modal='swap';break
 case 'auto':E.autoLineup(s);dirty=true;toast('已按体能、能力和出场名额排阵');break
 case 'sub':E.swapLineup(s,slot,v);modal='';dirty=true;toast(s.lineup.includes(v)?'已调整首发':'因名额限制自动修正');break
 case 'deal':s.deal=E.offers(s)[+v];modal='';dirty=true;break
 case 'price':E.setTicket(s,+v);dirty=true;break
 case 'train':E.setTraining(s,v);modal='';dirty=true;break
 case 'expand':toast('看台已扩至 '+E.expandStadium(s)+' 座');dirty=true;break
 case 'invest':toast('青训已升至 '+E.investAcademy(s)+' 级');dirty=true;break
 case 'buy':if(!confirm('签下 '+s.market[+v].nm+'，支付 '+s.market[+v].fee+' 万？'))return
 toast('已签下 '+E.signPlayer(s,+v).nm);dirty=true;break
 case 'sell':if(!confirm('确定出售 '+player(v).nm+'？'))return
 toast('转会收入 '+cash(E.sellPlayer(s,v)));dirty=true;break
 default:modal=a
 }
 if(dirty)save()
 render()
 }catch(err){toast(err.message)}
}
render()
