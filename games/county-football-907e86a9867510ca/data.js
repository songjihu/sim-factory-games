/* 《冲超》基础数据：世界、球队、人名、阵型、解说模板、赞助商、NPC、结局
 * 所有文字与数值都在这里；引擎只读不改。
 */
const DATA = (() => {
"use strict";

const meta = {
  title: "冲超",
  sub: "一支县城球队的十年",
  version: "1.1.0",
  place: "中冠 · 中乙 · 中甲 · 中超 · 亚冠",
  intro: [
    "二零二六年春天，你回到县城。",
    "县体育场的草皮补了又补，看台是九十年代的水泥台阶，上一场正式比赛还是三年前的市运会。",
    "体育局的王科长把一串钥匙拍在桌上：队还在，注册还在，欠着三个月水电，二十六个人的工资按周结。",
    "老板周德发蹲在门口抽烟，只说了一句：踢进中乙，我就把厂里的钱再拿一年。",
    "你翻开账本，第一页写着一行铅笔字——先别散。"
  ],
  rule: "十年，四个级别，六十四个俱乐部。每一周：定训练、排首发、踢比赛、处理人事。升级要过准入，连续欠薪十六周就解散。"
};

/* 联赛层级：0 中冠 1 中乙 2 中甲 3 中超 */
const tiers = [
  { id: 0, name: "中冠", full: "中国足球冠军联赛", short: "中冠", up: 2, down: 0 },
  { id: 1, name: "中乙", full: "中国足球乙级联赛", short: "中乙", up: 2, down: 2 },
  { id: 2, name: "中甲", full: "中国足球甲级联赛", short: "中甲", up: 2, down: 2 },
  { id: 3, name: "中超", full: "中国足球超级联赛", short: "中超", up: 0, down: 2 }
];

/* 64 支球队。tier: 0-3；base: 球队底子（决定球员能力起点）；cap: 球场容量；pop: 城区人口（万） */
const teams = [
  /* ---------- 中超 16 ---------- */
  { id: "t01", name: "上海申城", abbr: "申城", city: "上海", tier: 3, base: 84, cap: 52000, pop: 2480, region: "华东", youth: 5, color: "#1f4f8f" },
  { id: "t02", name: "北京京华", abbr: "京华", city: "北京", tier: 3, base: 83, cap: 50000, pop: 2180, region: "华北", youth: 5, color: "#2b6b3f" },
  { id: "t03", name: "广州南粤", abbr: "南粤", city: "广州", tier: 3, base: 81, cap: 48000, pop: 1870, region: "华南", youth: 5, color: "#b03a2e" },
  { id: "t04", name: "山东齐鲁", abbr: "齐鲁", city: "济南", tier: 3, base: 82, cap: 45000, pop: 940, region: "华东", youth: 5, color: "#d4761a" },
  { id: "t05", name: "成都锦城", abbr: "锦城", city: "成都", tier: 3, base: 79, cap: 42000, pop: 2100, region: "西南", youth: 4, color: "#9b2d20" },
  { id: "t06", name: "武汉江城", abbr: "江城", city: "武汉", tier: 3, base: 76, cap: 40000, pop: 1370, region: "华中", youth: 4, color: "#1e6f8a" },
  { id: "t07", name: "天津津门", abbr: "津门", city: "天津", tier: 3, base: 75, cap: 38000, pop: 1380, region: "华北", youth: 4, color: "#1f5f6b" },
  { id: "t08", name: "重庆山城", abbr: "山城", city: "重庆", tier: 3, base: 74, cap: 42000, pop: 3200, region: "西南", youth: 4, color: "#c0392b" },
  { id: "t09", name: "大连海港", abbr: "海港", city: "大连", tier: 3, base: 73, cap: 36000, pop: 750, region: "东北", youth: 4, color: "#2f5d8a" },
  { id: "t10", name: "深圳鹏城", abbr: "鹏城", city: "深圳", tier: 3, base: 72, cap: 40000, pop: 1760, region: "华南", youth: 4, color: "#2471a3" },
  { id: "t11", name: "浙江钱塘", abbr: "钱塘", city: "杭州", tier: 3, base: 74, cap: 38000, pop: 1240, region: "华东", youth: 4, color: "#2e7d5b" },
  { id: "t12", name: "江苏金陵", abbr: "金陵", city: "南京", tier: 3, base: 71, cap: 36000, pop: 950, region: "华东", youth: 4, color: "#3b4d8f" },
  { id: "t13", name: "河南中州", abbr: "中州", city: "郑州", tier: 3, base: 70, cap: 34000, pop: 1280, region: "华中", youth: 4, color: "#a0522d" },
  { id: "t14", name: "青岛崂山", abbr: "崂山", city: "青岛", tier: 3, base: 69, cap: 32000, pop: 1030, region: "华东", youth: 3, color: "#16637d" },
  { id: "t15", name: "河北燕赵", abbr: "燕赵", city: "石家庄", tier: 3, base: 68, cap: 30000, pop: 1120, region: "华北", youth: 3, color: "#8a3b2e" },
  { id: "t16", name: "长春雪原", abbr: "雪原", city: "长春", tier: 3, base: 67, cap: 30000, pop: 900, region: "东北", youth: 3, color: "#3d6d8f" },

  /* ---------- 中甲 16 ---------- */
  { id: "t17", name: "陕西长安", abbr: "长安", city: "西安", tier: 2, base: 66, cap: 28000, pop: 1300, region: "西北", youth: 4, color: "#b03a2e" },
  { id: "t18", name: "湖南湘江", abbr: "湘江", city: "长沙", tier: 2, base: 65, cap: 26000, pop: 1040, region: "华中", youth: 3, color: "#c0392b" },
  { id: "t19", name: "湖北楚天", abbr: "楚天", city: "武汉", tier: 2, base: 64, cap: 25000, pop: 1370, region: "华中", youth: 4, color: "#1f6f8a" },
  { id: "t20", name: "安徽徽州", abbr: "徽州", city: "合肥", tier: 2, base: 62, cap: 24000, pop: 960, region: "华东", youth: 3, color: "#4a6b3a" },
  { id: "t21", name: "福建闽江", abbr: "闽江", city: "福州", tier: 2, base: 62, cap: 24000, pop: 840, region: "华东", youth: 3, color: "#2b6b8f" },
  { id: "t22", name: "江西赣江", abbr: "赣江", city: "南昌", tier: 2, base: 60, cap: 22000, pop: 640, region: "华东", youth: 3, color: "#8a5a2b" },
  { id: "t23", name: "云南滇池", abbr: "滇池", city: "昆明", tier: 2, base: 61, cap: 23000, pop: 860, region: "西南", youth: 4, color: "#2e7d5b" },
  { id: "t24", name: "贵州黔山", abbr: "黔山", city: "贵阳", tier: 2, base: 59, cap: 22000, pop: 620, region: "西南", youth: 3, color: "#3b7a4a" },
  { id: "t25", name: "山西晋阳", abbr: "晋阳", city: "太原", tier: 2, base: 60, cap: 22000, pop: 540, region: "华北", youth: 3, color: "#8a4b2b" },
  { id: "t26", name: "沈阳奉天", abbr: "奉天", city: "沈阳", tier: 2, base: 63, cap: 25000, pop: 910, region: "东北", youth: 4, color: "#3d5a8a" },
  { id: "t27", name: "延边白山", abbr: "白山", city: "延吉", tier: 2, base: 60, cap: 20000, pop: 68, region: "东北", youth: 4, color: "#2e6b8a" },
  { id: "t28", name: "黑龙江冰城", abbr: "冰城", city: "哈尔滨", tier: 2, base: 58, cap: 20000, pop: 990, region: "东北", youth: 3, color: "#3a6d8f" },
  { id: "t29", name: "广西漓江", abbr: "漓江", city: "南宁", tier: 2, base: 58, cap: 20000, pop: 880, region: "华南", youth: 3, color: "#2e8a6b" },
  { id: "t30", name: "海南琼州", abbr: "琼州", city: "海口", tier: 2, base: 57, cap: 18000, pop: 290, region: "华南", youth: 3, color: "#1f8a8a" },
  { id: "t31", name: "内蒙古青城", abbr: "青城", city: "呼和浩特", tier: 2, base: 56, cap: 18000, pop: 360, region: "华北", youth: 2, color: "#4a7a9f" },
  { id: "t32", name: "甘肃黄河", abbr: "黄河", city: "兰州", tier: 2, base: 56, cap: 18000, pop: 440, region: "西北", youth: 3, color: "#a06a2b" },

  /* ---------- 中乙 16 ---------- */
  { id: "t33", name: "苏州姑苏", abbr: "姑苏", city: "苏州", tier: 1, base: 55, cap: 15000, pop: 1290, region: "华东", youth: 4, color: "#2b6b6b" },
  { id: "t34", name: "无锡太湖", abbr: "太湖", city: "无锡", tier: 1, base: 54, cap: 14000, pop: 750, region: "华东", youth: 3, color: "#2e7d8a" },
  { id: "t35", name: "常州龙城", abbr: "龙城", city: "常州", tier: 1, base: 53, cap: 14000, pop: 540, region: "华东", youth: 3, color: "#4a6b8a" },
  { id: "t36", name: "南通江海", abbr: "江海", city: "南通", tier: 1, base: 53, cap: 13000, pop: 770, region: "华东", youth: 3, color: "#2e6b5b" },
  { id: "t37", name: "徐州彭城", abbr: "彭城", city: "徐州", tier: 1, base: 52, cap: 13000, pop: 900, region: "华东", youth: 3, color: "#8a4b3a" },
  { id: "t38", name: "温州瓯江", abbr: "瓯江", city: "温州", tier: 1, base: 52, cap: 13000, pop: 960, region: "华东", youth: 3, color: "#2b5f8a" },
  { id: "t39", name: "嘉兴南湖", abbr: "南湖", city: "嘉兴", tier: 1, base: 51, cap: 12000, pop: 550, region: "华东", youth: 3, color: "#b03a2e" },
  { id: "t40", name: "绍兴越城", abbr: "越城", city: "绍兴", tier: 1, base: 51, cap: 12000, pop: 530, region: "华东", youth: 3, color: "#3b3b6b" },
  { id: "t41", name: "金华婺州", abbr: "婺州", city: "金华", tier: 1, base: 50, cap: 12000, pop: 710, region: "华东", youth: 2, color: "#6b4b8a" },
  { id: "t42", name: "台州椒江", abbr: "椒江", city: "台州", tier: 1, base: 50, cap: 11000, pop: 660, region: "华东", youth: 2, color: "#2e7a6b" },
  { id: "t43", name: "泉州刺桐", abbr: "刺桐", city: "泉州", tier: 1, base: 51, cap: 12000, pop: 890, region: "华东", youth: 3, color: "#a0522d" },
  { id: "t44", name: "漳州九龙", abbr: "九龙", city: "漳州", tier: 1, base: 49, cap: 10000, pop: 510, region: "华东", youth: 2, color: "#2e6b8a" },
  { id: "t45", name: "赣州客家", abbr: "客家", city: "赣州", tier: 1, base: 49, cap: 11000, pop: 900, region: "华东", youth: 3, color: "#8a5a2b" },
  { id: "t46", name: "九江浔阳", abbr: "浔阳", city: "九江", tier: 1, base: 49, cap: 10000, pop: 460, region: "华东", youth: 2, color: "#2e6b7a" },
  { id: "t47", name: "宜昌三峡", abbr: "三峡", city: "宜昌", tier: 1, base: 50, cap: 11000, pop: 400, region: "华中", youth: 3, color: "#2e7d5b" },
  { id: "t48", name: "襄阳汉水", abbr: "汉水", city: "襄阳", tier: 1, base: 49, cap: 10000, pop: 530, region: "华中", youth: 2, color: "#3b6b8a" },

  /* ---------- 中冠 16（业余，含 3 支可选县城队） ---------- */
  { id: "t49", name: "黔江雄鹰", abbr: "黔江", city: "重庆·黔江", tier: 0, base: 47, cap: 5000, pop: 48, region: "西南", youth: 2, color: "#1f4f8f", start: true },
  { id: "t50", name: "巫山神女", abbr: "巫山", city: "重庆·巫山", tier: 0, base: 46, cap: 4500, pop: 42, region: "西南", youth: 2, color: "#8a2b5a", start: true },
  { id: "t51", name: "城口大巴山", abbr: "城口", city: "重庆·城口", tier: 0, base: 42, cap: 3000, pop: 18, region: "西南", youth: 1, color: "#3b5a2b", start: true },
  { id: "t52", name: "酉阳桃源", abbr: "酉阳", city: "重庆·酉阳", tier: 0, base: 44, cap: 4000, pop: 55, region: "西南", youth: 2, color: "#2e7d5b" },
  { id: "t53", name: "奉节夔门", abbr: "夔门", city: "重庆·奉节", tier: 0, base: 44, cap: 3800, pop: 54, region: "西南", youth: 2, color: "#a0522d" },
  { id: "t54", name: "榕江苗岭", abbr: "苗岭", city: "贵州·榕江", tier: 0, base: 45, cap: 6000, pop: 38, region: "西南", youth: 3, color: "#2e6b3a" },
  { id: "t55", name: "台江姊妹", abbr: "台江", city: "贵州·台江", tier: 0, base: 42, cap: 4000, pop: 17, region: "西南", youth: 2, color: "#b03a2e" },
  { id: "t56", name: "曲靖爨乡", abbr: "爨乡", city: "云南·曲靖", tier: 0, base: 45, cap: 5000, pop: 102, region: "西南", youth: 2, color: "#8a6b2b" },
  { id: "t57", name: "大理风花", abbr: "风花", city: "云南·大理", tier: 0, base: 44, cap: 4500, pop: 77, region: "西南", youth: 2, color: "#2e7a8a" },
  { id: "t58", name: "丽江雪山", abbr: "雪山", city: "云南·丽江", tier: 0, base: 43, cap: 4000, pop: 42, region: "西南", youth: 2, color: "#3b6b9f" },
  { id: "t59", name: "临夏河州", abbr: "河州", city: "甘肃·临夏", tier: 0, base: 42, cap: 3500, pop: 38, region: "西北", youth: 2, color: "#8a5a2b" },
  { id: "t60", name: "榆林驼城", abbr: "驼城", city: "陕西·榆林", tier: 0, base: 45, cap: 5000, pop: 90, region: "西北", youth: 2, color: "#9b6b2b" },
  { id: "t61", name: "信丰橙乡", abbr: "橙乡", city: "江西·信丰", tier: 0, base: 42, cap: 3500, pop: 26, region: "华东", youth: 1, color: "#c07a1a" },
  { id: "t62", name: "五华客家", abbr: "五华", city: "广东·五华", tier: 0, base: 46, cap: 5500, pop: 48, region: "华南", youth: 3, color: "#8a2b2b" },
  { id: "t63", name: "遂溪醒狮", abbr: "醒狮", city: "广东·遂溪", tier: 0, base: 43, cap: 4000, pop: 39, region: "华南", youth: 2, color: "#b0761a" },
  { id: "t64", name: "沛县汉风", abbr: "汉风", city: "江苏·沛县", tier: 0, base: 44, cap: 4500, pop: 44, region: "华东", youth: 2, color: "#6b3b2b" }
];

/* 可选开局队 */
const starters = ["t49", "t50", "t51"];

/* 人名库 */
const names = {
  xing: "王李张刘陈杨黄赵周吴徐孙马朱胡郭何林罗高郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤",
  ming: ["建国", "志强", "海涛", "云飞", "小龙", "文博", "家豪", "子轩", "浩然", "嘉伟", "宇轩", "天宇", "鹏飞", "振华", "立新", "永康", "俊杰", "明辉", "国庆", "卫东", "晓东", "凯", "磊", "涛", "超", "峰", "斌", "强", "刚", "军", "勇", "亮", "伟", "东", "辉", "波", "鹏", "鑫", "昊", "帆", "阳", "晨", "睿", "航", "帅", "宁", "岩", "松", "柏", "楠", "铭", "锐", "杰", "淼", "森", "垚", "犇", "一鸣", "少华", "文轩", "梓豪", "子涵", "思远", "致远", "博文", "建军", "建华", "建平", "国栋", "国梁", "家骏", "家乐", "俊熙", "泽宇", "泽霖", "天佑", "天赐", "世豪", "世杰", "兴国", "兴旺", "来福", "来顺", "德胜", "德明", "有才", "有福", "满仓", "金宝", "银宝", "石头", "铁柱", "栓柱", "大勇", "小勇", "二牛", "三娃", "阿龙", "阿虎", "小胖", "黑子", "大个", "老幺"],
  foreign: [
    "马科斯·席尔瓦", "若昂·佩雷拉", "卢卡斯·桑托斯", "迭戈·罗萨", "卡洛斯·门德斯", "安德森·利马", "布鲁诺·科斯塔",
    "里卡多·阿尔维斯", "费利佩·莫拉", "拉斐尔·多斯", "伊万·彼得罗维奇", "马尔科·约维奇", "米洛什·拉多", "尼古拉·斯托",
    "丹尼尔·奥科耶", "萨穆埃尔·阿德", "伊布拉欣·迪亚洛", "穆萨·卡马拉", "奥马尔·图雷", "易卜拉欣·科内", "阿卜杜·萨利姆",
    "穆罕默德·哈桑", "阿里·侯赛因", "约瑟夫·姆巴", "让·巴蒂斯特", "皮埃尔·恩戈马", "埃马纽埃尔·阿贝", "科菲·阿萨莫阿",
    "夸梅·门萨", "阿齐兹·拉赫曼", "哈维尔·莫雷诺", "塞尔吉奥·卡斯特罗", "巴勃罗·罗梅罗", "安德烈斯·科尔多瓦",
    "马丁·施密特", "托比亚斯·克劳斯", "扬·诺瓦克", "帕维尔·科瓦尔", "托马斯·霍尔姆", "埃里克·林德伯格"
  ],
  foreignNations: ["巴西", "塞尔维亚", "尼日利亚", "塞内加尔", "科特迪瓦", "摩洛哥", "西班牙", "德国", "捷克", "瑞典", "韩国", "日本", "澳大利亚", "喀麦隆", "加纳"]
};

/* 阵型：df/mf/fw 人数；mods 为三线修正；禁止超过 5 后卫/5 中场/3 前锋 */
const formations = {
  "4-4-2": { df: 4, mf: 4, fw: 2, att: 0, mid: 0, def: 0, desc: "两翼齐飞，最稳妥的底子。" },
  "4-3-3": { df: 4, mf: 3, fw: 3, att: 3, mid: -1, def: -2, desc: "三前锋压上，进得多也丢得多。" },
  "4-2-3-1": { df: 4, mf: 5, fw: 1, att: 1, mid: 3, def: -1, desc: "双后腰保护，中间人多。" },
  "3-5-2": { df: 3, mf: 5, fw: 2, att: 1, mid: 3, def: -2, desc: "五中场绞杀，边路全靠翼卫。" },
  "5-3-2": { df: 5, mf: 3, fw: 2, att: -2, mid: 0, def: 3, desc: "五后卫铁桶，守住再偷一个。" },
  "4-5-1": { df: 4, mf: 5, fw: 1, att: -3, mid: 3, def: 0, desc: "单箭头，极致务实。" }
};

const mentalities = {
  attack: { name: "进攻", att: 4, def: -4, tempo: 0.15, note: "压上去打，机会多、身后空。" },
  balanced: { name: "均衡", att: 0, def: 0, tempo: 0, note: "该攻能攻，该守能守。" },
  defend: { name: "防守", att: -4, def: 4, tempo: -0.12, note: "退回半场，宁可难看。" }
};
const presses = {
  high: { name: "高位逼抢", att: 2, def: 2, fatigue: 1.5, foul: 1.35, note: "前场抢，费体能，容易吃牌。" },
  mid: { name: "中位逼抢", att: 0, def: 0, fatigue: 1.0, foul: 1.0, note: "常规强度。" },
  low: { name: "低位退防", att: -2, def: 2, fatigue: 0.8, foul: 0.85, note: "站住位置，省体力。" }
};
const tempos = {
  fast: { name: "快节奏", att: 3, def: -2, fatigue: 1.3, note: "抢时间出球，体能掉得快。" },
  normal: { name: "常规", att: 0, def: 0, fatigue: 1.0, note: "按比赛节奏走。" },
  slow: { name: "慢节奏", att: -2, def: 2, fatigue: 0.85, note: "控球磨时间。" }
};

/* 训练重点 */
const trainings = {
  attack: { name: "进攻演练", eff: "射门、跑位", attrs: ["sho", "awa"], risk: 0.05, morale: -1 },
  defense: { name: "防守站位", eff: "防守、意识", attrs: ["def", "awa"], risk: 0.04, morale: -1 },
  fitness: { name: "体能拉练", eff: "体能、速度", attrs: ["sta", "spd"], risk: 0.09, morale: -3 },
  youth: { name: "带年轻人", eff: "U21 潜力、默契", attrs: ["tec", "pas"], risk: 0.03, morale: 0, youth: 1.6 },
  recover: { name: "恢复调整", eff: "体能回升、士气回稳", attrs: [], risk: 0, morale: 3, fit: 10 },
  mind: { name: "心理疏导", eff: "精神、士气", attrs: ["men"], risk: 0.02, morale: 2, fit: 4 }
};

/* 天气 */
const weathers = [
  { id: "sun", name: "晴", att: 0, note: "适合踢球的好天气。" },
  { id: "cloud", name: "阴", att: 0, note: "不冷不热。" },
  { id: "rain", name: "小雨", att: -1, note: "球滑，地面配合打折扣。" },
  { id: "storm", name: "大雨", att: -3, note: "场地积水，长传冲吊更管用。" },
  { id: "wind", name: "大风", att: -1, note: "长传会被吹偏。" },
  { id: "snow", name: "雪", att: -2, note: "北方冬天，球速快，人也僵。" },
  { id: "fog", name: "雾", att: -1, note: "看不远，远射靠蒙。" }
];

/* 裁判倾向 */
const refs = [
  { name: "宽松", card: 0.7, pen: 0.8 },
  { name: "正常", card: 1.0, pen: 1.0 },
  { name: "严格", card: 1.4, pen: 1.3 }
];

/* 赞助商：按等级 0-2，amount 为年赞助（万元） */
const sponsors = [
  { lvl: 0, name: "县城建材城", amount: 12, minTier: 0 },
  { lvl: 0, name: "本地酒厂", amount: 18, minTier: 0 },
  { lvl: 0, name: "农商银行", amount: 22, minTier: 1 },
  { lvl: 1, name: "省城汽车集团", amount: 55, minTier: 1 },
  { lvl: 1, name: "全国乳业", amount: 80, minTier: 2 },
  { lvl: 1, name: "运动装备品牌", amount: 95, minTier: 2 },
  { lvl: 2, name: "地产集团", amount: 220, minTier: 3 },
  { lvl: 2, name: "互联网大厂", amount: 300, minTier: 3 },
  { lvl: 2, name: "国际体育品牌", amount: 360, minTier: 3 }
];

/* NPC */
const npcs = {
  boss: { name: "周德发", role: "老板", desc: "县里做建材起家，说话直，认死理：球队不能给他丢脸。" },
  fa: { name: "王建国", role: "体育局科长", desc: "手里有场地和补贴，最在意本地孩子有没有球踢。" },
  fan: { name: "陈守义", role: "球迷会会长", desc: "开了三十年修理铺，主场看台上那面大鼓是他扛来的。" },
  youth: { name: "李卫东", role: "青训总监", desc: "退役后在体校带小孩，挑人只看两样：跑得起，听得进。" },
  agent: { name: "阿彪", role: "球员经纪人", desc: "手机一天响八十次，什么人都能弄来，什么价都敢开。" },
  press: { name: "唐晓", role: "跟队记者", desc: "县融媒体的年轻记者，写稿快，问题尖。" },
  doctor: { name: "孙医生", role: "队医", desc: "县医院骨科出身，判断伤情只说结论。" },
  captain: { name: "刘建军", role: "老队长", desc: "三十四岁，踢了十五年，队里唯一见过中甲草皮的人。" }
};

/* 结局：按优先级判定 */
const endings = {
  e_bust: { name: "破产解散", tag: "结局 · 最冷的那个", text: [
    "欠薪拖到第二个月，球员在食堂门口贴了一张纸：明天不训练了。",
    "体育局协调了两次，没有结果。周三下午，俱乐部公告只有三行字：即日起停止运营，感谢球迷多年的支持。",
    "你最后一个离开体育场。看台上的水泥台阶，被雨水冲得很干净。",
    "后来有人在县中门口看到那些孩子还在踢球，没有球衣，背心是反穿的。"
  ] },
  e_move: { name: "远走他乡", tag: "结局 · 球队还在，名字没了", text: [
    "一家外地企业把俱乐部买了下来。签约那天，对方很客气：品牌要重做，主场要迁。",
    "新名字里没有县城的两个字。队徽换成了新的，颜色也是新的。",
    "你留在县里，体育局的王科长请你喝茶，说这已经是最好的结果——至少队没散，几十个孩子还有地方去。",
    "新赛季第一场，主场看台空了一半。球迷会会长陈守义把那面大鼓搬回了修理铺，没再敲过。"
  ] },
  e_acl: { name: "亚冠称王", tag: "结局 · 十年最高处", text: [
    "决赛的哨声在异国的夜里吹响。你带的球队，站上了亚洲俱乐部的最高处。",
    "十年前，这支队伍的注册表上写着“业余”，队员的工资按周结，队医的冰箱里只有冰袋。",
    "看台上一片红色。有人举着一块从县城带来的硬纸板，上面写着：我们是从山上下来的。",
    "颁奖时你把奖牌挂在了老队长的脖子上。他哭得说不出一句完整的话。"
  ] },
  e_double: { name: "双冠王", tag: "结局 · 一个赛季的封神", text: [
    "联赛最后一轮，主场两万人齐声倒数。积分榜上，第一名写着你的球队。",
    "半个月后，足协杯决赛，又是一场胜利。联赛、杯赛，同一个赛季，球队历史第一次。",
    "县里放了烟花。体育场外的小吃摊摆到凌晨两点。",
    "更衣室的墙上，有人用记号笔写了一行字：我们不是黑马，我们是逐年长出来的。"
  ] },
  e_three: { name: "中超三连冠", tag: "结局 · 王朝", text: [
    "第三个中超冠军在客场拿下。对手列队，镜头扫过替补席，坐着的都是二十四五岁的年轻人。",
    "三年前你开始换血，把三十岁以上的老队员一个个送走，把位置留给青训营的孩子。",
    "球迷会做了一面新的旗，上面是你在赛前发布会说过的一句普通话：别急，一批一批来。",
    "王朝不是买来的。是你把一支县城球队从业余带上来，然后等他们长大。"
  ] },
  e_academy: { name: "青训圣地", tag: "结局 · 比冠军更长的事", text: [
    "这一年，你送走了第七个去中超豪门的孩子。转会费到账那天，财务说，够了，明年不用向县里要钱了。",
    "青训基地的草皮换到了第四代。基地围墙外，常年停着外地俱乐部来挑人的车。",
    "老队长退役后留在梯队当教练。他带的U12那天赢了省城体校，回县城的大巴上，孩子们一路在唱队歌。",
    "冠军奖杯会旧，一个能不断长出球员的地方，不会。"
  ] },
  e_natural: { name: "归化军团", tag: "结局 · 另一条路", text: [
    "这支球队的更衣室里，听得到好几种口音。他们有的来了六年，有的已经能说一口地道的方言。",
    "身份证上的民族一栏，写得五花八门；唱国歌的时候，他们比谁都大声。",
    "你被问到：不用本土球员，对得起这个县吗？你把青训名单拍在桌上：梯队二十七个人，全是本地的。",
    "这条路争议很大。走出球场的时候，你听见有人用方言喊他的名字。"
  ] },
  e_natcoach: { name: "上调国足", tag: "结局 · 走得更高", text: [
    "那年冬天，你在县体育场看完最后一场青少年比赛，接到了一个外省号码的电话。",
    "电话那头说：要不要来带国家队？",
    "你在看台上坐了很久。十年前你从这条台阶走下来，手里只有一串生锈的钥匙。",
    "第二天早上交钥匙的时候，王科长说：县里给你留个位置，什么时候想回来都行。"
  ] },
  e_yoyo: { name: "升降机", tag: "结局 · 上上下下", text: [
    "十年里，你升过三次级，也降过三次。",
    "球迷会把球队叫“电梯队”，还做成了横幅挂在看台上。",
    "升降之间，县城的孩子换了一茬又一茬。球场边的水泥台阶，被坐得越来越光滑。",
    "有人问你图什么。你指了指场上正在替补热身的年轻人：图这个。"
  ] },
  e_buyout: { name: "被收购", tag: "结局 · 换了东家", text: [
    "签完股权转让协议，新东家很有礼貌地请你留下继续带队，待遇翻了一倍。",
    "更衣室里换上了新的柜子、新的冰桶、新的战术板。但老队员心里都明白，以后按成绩说话。",
    "你带队又踢了一季，名次不错。合同到期那天，你递交了辞职——不是因为钱，是因为你忽然想不起，自己当初为什么要回来。",
    "县队的队徽还留着那座山的轮廓。只是教练席上，换了一张新面孔。"
  ] },
  e_mid: { name: "稳定中游", tag: "结局 · 过得去", text: [
    "十年过去，球队在现在的级别站住了脚。没有冲上去，也没掉下去。",
    "县里换届了三次领导，体育场的灯换了两轮，你还在。",
    "老板周德发六十岁了，每次见到你还是那句话：踢进上一个级别，我加钱。",
    "你笑笑。队员在场上跑，看台上的人不多不少。日子就是这样，一年一年。"
  ] },
  e_ten: { name: "十年之约", tag: "结局 · 你留下来了", text: [
    "十年到了。俱乐部在体育场办了一场纪念活动，邀请所有在过这里的人。",
    "大屏幕上放的不是冠军，是这些年走掉的和留下的一个个人名：门将、后卫、前锋、队医、器材管理员。",
    "有队员从外地开车回来，带着老婆孩子。老队长坐在第一排，还是那个位置。",
    "晚上散场，你一个人绕着球场走了两圈。草皮被剪得很整齐，看台上的灯还亮着。",
    "有人问你：下一个十年呢？你说：先别散。"
  ] }
};

/* 解说模板：{p} 拿球球员 {a} 助攻 {t} 本方 {o} 对方 */
const talk = {
  kickoff: [
    "主裁判一声哨响，比赛开始！{t}这身球衣在灯光下很亮。",
    "开球。{o}先动的球，{t}这边阵型压得很稳。",
    "比赛开始，看台上的鼓点已经起来了。",
    "哨响，开球！今天的场地条件不算差，双方都想先把节奏抓住。"
  ],
  chance: [
    "{p}在左路拿球，抹过去！起脚——",
    "{p}中路分边，{a}下底传中——",
    "{p}抢在对方后腰前面断下球，直接推进！",
    "{p}把球搓向禁区，混战里有人顶到了——",
    "{a}一脚直塞，{p}反越位成功！",
    "{p}在弧顶把球停住，转身，打门——",
    "{p}带球被逼到边线，强行传中——",
    "角球开出来，{p}高高跃起——",
    "{p}远射！球飞过来了——"
  ],
  goal: [
    "球进了！！！{p}把球打进了远角！{t}的球迷跳起来了！",
    "进啦！！！{p}抢点成功，球贴着门柱进网！",
    "漂亮！{p}一脚抽射，门将完全没有扑到！",
    "进了！{a}的传球太舒服了，{p}只需要把脚伸出去。",
    "球进了！混战之中{p}倒地把球捅了进去！",
    "进！{p}头球攻门，球砸在横梁下沿弹进网内！",
    "球进啦！{p}抽射，力量大得门将都没能反应过来。"
  ],
  save: [
    "被扑出来了！{p}这脚打得不错，但门将反应更快。",
    "门将把球托出了横梁，{p}抱头懊恼。",
    "门将倒地把球抱住，{p}的机会没了。",
    "罚球点附近的一脚，被门将用脚挡出，{t}的替补席一片惋惜。",
    "门将单掌把球击出，{t}错过了领先的机会。"
  ],
  miss: [
    "高了！{p}这脚发力太足，球飞上了看台。",
    "偏了，球擦着立柱出了底线，{p}摇头。",
    "打飞了！这么好的机会，{p}自己都不信。",
    "球砸在了门柱上！{p}运气差了一点。",
    "没人碰到，球从门前滑了过去。"
  ],
  yellow: [
    "主裁判掏出黄牌，{p}这脚铲球慢了半步。",
    "{p}拉人犯规，吃到了黄牌，他还在跟裁判解释。",
    "黄牌警告，{p}战术犯规，裁判的手都没放下。"
  ],
  red: [
    "红牌！裁判直接掏出了红牌，{p}这下{t}少打一人。",
    "第二张黄牌，{p}被罚下，{t}的替补席全站起来了。"
  ],
  injury: [
    "{p}倒在地上没起来，队医上场了。",
    "{p}捂着大腿，表情很难看，队医示意要换人。",
    "拼抢之后{p}一直没站起来，这是要出问题。"
  ],
  sub: [
    "{t}做出调整，{p}下场。",
    "换人。{t}把{p}换下来，这是保护性调整。"
  ],
  info: [
    "这段时间双方在中场缠得很凶，球权来回易手。",
    "场上的节奏慢了下来，{t}在等对方先出错。",
    "看台上的鼓点越来越密，球迷在等一个进球。",
    "两队都没有再冒进，这十分钟过得很快。",
    "边路的雨越下越大，传接球都开始受影响。",
    "主裁判停了一下，跟第四官员说了几句。",
    "教练席上有人站了起来，对着场内喊。",
    "中圈附近的一次碰撞，双方球员凑到了一起，裁判拉开了人。"
  ],
  ht: [
    "上半场结束。比分定格在 {hs} : {as}。",
    "半场哨响，{hs} : {as}，更衣室里还有话要说。"
  ],
  ft: [
    "全场比赛结束！{hs} : {as}。",
    "终场哨响，{hs} : {as}，这场就这么定了。"
  ]
};

/* 新闻模板：{t} {o} {hg} {ag} {p} */
const news = {
  win: ["{t} {hg} : {ag} 拿下{o}，更衣室气氛不错。", "{p}赛后被评为全场最佳，{t} {hg} : {ag} 战胜{o}。"],
  draw: ["{t} 与{o} {hg} : {ag} 握手言和，看台上有人不太满意。", "{hg} : {ag}，{t}没能拿下{o}，双方各取一分。"],
  loss: ["{t} {hg} : {ag} 不敌{o}，赛后球员谢场时低着头。", "{t} 主场失守，{ag} : {hg} 输给{o}，球迷会后援群里吵成一片。"],
  round: ["本轮联赛结束，{t}排名第{rank}。", "第{round}轮战罢，积分榜上{leader}领跑。"],
  cup: ["足协杯：{t}击败{o}，晋级下一轮。", "足协杯出局，{t}被{o}淘汰。"],
  acl: ["亚冠：{t} {hg} : {ag} {o}。", "亚冠客场，{t} 拿到 {hg} : {ag} 的结果。"]
};

const NPCS = npcs;
const START_CITIES = ["重庆·黔江", "重庆·巫山", "重庆·城口"];

return { meta, tiers, teams, starters, names, formations, mentalities, presses, tempos, trainings, weathers, refs, sponsors, npcs, endings, talk, news, START_CITIES };
})();

if (typeof module !== "undefined" && module.exports) module.exports = DATA;
