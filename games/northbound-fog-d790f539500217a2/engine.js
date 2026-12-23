'use strict';
(()=>{
const regions='芦湾镇 稻河平原 青瓷厂区 长鸣峡 铜岭矿道 风车高地 盐湖滩 松针林 雪线隧道 北岸旧城 潮汐公路 白灯渡口'.split(' ');
const chapters=['最后一声鸣笛','麦浪中的回声','一窑未熄的火','桥的另一头','井底的日光','四个空号','盐湖等灯','松林跟灯','隧道停灯','旧城过灯','涨潮前的信','向海而生'];
const stories=[...SOUTH,...NORTH];
const names={fuel:'燃油',hp:'车况',parts:'零件',time:'余时',trust:'人情',signal:'记录'};
const caps={fuel:30,hp:30,parts:9,time:24,trust:999,signal:999};
const upgrades=[['轻量行李架','每级增加 1 kg 免耗载重'],['底盘护板','每级每段多抵挡 1 次撞击'],['省油化油器','每级每三段多省 1 油'],['宽频天线','每级让中继站多录 2 条电讯']];
const signals=['失联车队的频道被杂音盖住了。接通旧中继，找回他们的呼号。','河口把测水数据送到了半路。沿岸的人还在等一声回报。','窑上的白瓷绝缘子亮了。把信号转给西侧的货场。','两岸的报话机隔着岩壁。把电送过桥，别让回声断在峡谷里。','井口的线路埋进旧矿轨。墙上还钉着最后一班工人的签到表。','风车停转前，替阿禾转送那四个无人应答的空号。','在盐地的白光里接亮第一盏灯。灯亮时，请原地等一等。','松树遮住了前车。让第二盏灯指引队尾，跟上前方的车辙。','雪从隧道另一头灌进来。第三盏灯必须让车队及时停下。','旧城的路闸只升起片刻。让第四盏灯告诉车队，趁现在通过。','潮水已漫上木栈道。把沿海的灯号送进白灯渡口。','汽笛响了。把这一路收到的声音接上船头最后一只扬声器。'];
function rng(seed){let a=seed>>>0;return n=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return Math.floor(n*a/4294967296)}}
function fresh(seed){return {seed,i:0,stage:'road',fuel:19,hp:24,parts:3,time:14,trust:0,signal:0,up:[0,0,0,0],choices:[],log:[],relays:[],repairs:0,tows:0,score:0,extra:0,checkpoint:0,end:'',why:'',path:[],pack:[],dial:[]}}
const zone=s=>Math.floor(s.i/8);
function story(s){const e=stories[s.i],b=e.body;return {...e,body:typeof b==='string'?b:b[s.choices[b[0]]===b[1]?2:3]}}
function add(s,delta){const change={};for(const [k,v] of Object.entries(delta)){let b=s[k];s[k]=Math.min(caps[k],Math.max(0,b+v));if(s[k]!==b)change[k]=s[k]-b}return change}
function weather(s){const r=rng(s.seed+Math.imul(s.i,7919));r(12);return s.i<2?0:r(6)}
const climates=['薄雾','逆风','冷雨','放晴','浓雾','顺风'];
const wxtext=['路况平稳','长路多耗 1 油','碎石额外伤车 1','拾油多得 1','走满里程扣 1 余时','行驶少耗 1 油'];
function road(s,p=s.path){
 const map=Roads.make(s.i,s.seed),x=Roads.state(map,p),w=weather(s);
 const used=x.fuel?Math.max(1,x.fuel+(s.i%2===1?1:0)+(s.i>=32&&s.i%4===2?1:0)+(w===1&&p.length>map.limit-3?1:0)-(w===5?1:0)-(s.i%3<s.up[2]?1:0)+s.extra):0;
 const hit=Math.max(0,x.damage+(w===2&&x.damage?1:0)-s.up[1]),delay=(w===4&&p.length===map.limit?1:0)+(s.i%3===2?1:0);
 const got=x.oil?x.oil+(w===3?1:0):0;
 return {...x,map,used,hit,delay,got,net:used-got,can:x.done&&s.fuel>=used-got};
}
function gate(s,c){const opts=story(s).choices,option=opts[c];if(!option)return '无效选择';
 for(let [k,v]of Object.entries(option[3]||{})){const req=['signal','trust'].includes(k)?Math.max(v,Math.floor(s.i*1.55)):v;if(s[k]<req)return '需'+names[k]+req};
 for(let [k,v]of Object.entries(option[2]))if(v<0&&s[k]+v<0&&k!=='hp')return names[k]+'不足';
 return ''}
// The hatch holds a different set of irregular salvage lots on every leg.
const shapes=['00 10 20','00 10 01','00 01 11 21','00 10 20 11','00 10 01 11','10 20 01 11','00 01 02 12 22','00 10 20 30','00 20 01 11 21','10 01 11 21 12','00 10 11 12 22','00 10 20 01 02','00 10','00 01 11 21 31'];
function shape(id,turn=0){
 let pts=shapes[id].split(' ').map(t=>[+t[0],+t[1]]);
 for(let i=0;i<turn;i++){let h=Math.max(...pts.map(a=>a[1]));pts=pts.map(([x,y])=>[h-y,x])}
 return pts.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
}
function cargo(s){
 const r=rng(s.seed^Math.imul(s.i+1,3432918353)),z=zone(s);
 let holes=[],count=s.i===0?1:2+r(2)+Math.floor(z/4);
 while(holes.length<count){let j=r(20);if(j>4&&!holes.includes(j))holes.push(j)}
 const a=['油箱','机油','扳手','路书','天线','邮袋'],keys=Object.keys(names);
 const pick=[0,1,2,3,4,5];for(let k=1;k<5;k++){let l=k+r(6-k);[pick[k],pick[l]]=[pick[l],pick[k]]}
 if(!pick.slice(0,4).includes(1)&&!pick.slice(0,4).includes(2))pick[2]=2;
 let lots=pick.slice(0,4).map((k,j)=>{
 let sid=s.i===0?[1,0,4,2][j]:j===0?[0,1,2,3,7][r(5)]:[0,1,2,3,4,5,6,7,8,9,10,11,12,13][r(z<2?8:14)];
 const mass=shape(sid).length,amount=[4+r(3)+(mass>=4?1:0)-(z>=7?1:0),2+r(2),1+r(2),1+r(2),1+r(2),1+r(2)][k];
 return {id:j,key:keys[k],name:a[[0,1,2,3,5,4][k]],amount,sid,mass}
 });
 return {lots,holes,free:9+s.up[0],max:14}
}
function packing(s,items=s.pack){
 const c=cargo(s),grid=Array(20).fill(-1),delta={};c.holes.forEach(i=>grid[i]=-2);let mass=0,seen=new Set;
 if(!Array.isArray(items)||items.length>4)return null;
 for(let p of items){
 if(!Array.isArray(p)||p.length!==3||!p.every(Number.isInteger))return null;
 let [j,t,pos]=p,l=c.lots[j];if(!l||seen.has(j)||t<0||t>3||pos<0||pos>=20)return null;
 seen.add(j);mass+=l.mass;if(mass>c.max)return null;
 for(let [x,y]of shape(l.sid,t)){let ix=pos+x+y*5;if(pos%5+x>=5||grid[ix]!==-1)return null;grid[ix]=j}
 delta[l.key]=l.amount
 }
 const extra=Math.ceil(Math.max(0,mass-c.free)/3);
 return {...c,grid,delta,mass,extra}
}
const rot=(v,n)=>((v<<n)|(v>>(4-n)))&15;
function relay(s){
 const z=zone(s),n=z<2?3:z<7?4:5,r=rng(s.seed^Math.imul(z+77,256733)),arr=Array(n*n).fill(0),visited=new Set;
 // Grow a guaranteed connected spanning tree, then scramble the orientations.
 function grow(i){visited.add(i);let d=[0,1,2,3];for(let l=3;l;l--){let k=r(l+1);[d[l],d[k]]=[d[k],d[l]]}
 for(let k of d){let j=i+[-n,1,n,-1][k];if(j<0||j>=n*n||k===1&&j%n===0||k===3&&i%n===0||visited.has(j))continue;arr[i]|=1<<k;arr[j]|=1<<((k+2)%4);grow(j)}}
 grow(0);let initial=arr.map(x=>r(4));if(arr.every((x,i)=>rot(x,initial[i])===x))initial[0]=(initial[0]+1)%4;
 return {n,arr,initial}
}
function circuit(s,dial=s.dial){
 const {n,arr,initial}=relay(s);let tiles=arr.map((v,i)=>rot(v,(initial[i]+(dial[i]||0))%4)),live=new Set([0]),queue=[0];
 while(queue.length){const i=queue.pop();[-n,1,n,-1].forEach((d,k)=>{let j=i+d;if(k===1&&j%n===0||k===3&&i%n===0||live.has(j))return;
 if((tiles[i]&(1<<k))&&(tiles[j]&(1<<((k+2)%4)))){live.add(j);queue.push(j)}})}
 return {tiles,live,n,done:live.size===n*n}
}
function finish(s,title,why){s.stage='end';s.end=title;s.why=why}
function conclude(s){
 let lights=s.relays.slice(6,10).filter(Boolean).length;
 if(lights===4&&s.trust>=185&&s.signal>=190)return finish(s,'四灯齐明','等、跟、停、过。四盏灯逐一点亮，听不清广播的车也驶上了跳板。阿禾敲了两下搪瓷缸，这回，甲板上每一辆车都用喇叭应了她。');
 if(s.signal>=185&&s.signal>=s.trust)return finish(s,'海上的报路人','船长把声筒递给了你。那本塞满频率的路书翻到背面，写下的第一个坐标，已经在海的另一边。');
 if(s.trust>=185)return finish(s,'整队登船','一串贝壳响起来。你跟在校车身后上了船，回头才发现，曾在路上停下来帮过的人，正轮流替你守着那一个空位。');
 if(s.hp>=21&&s.fuel>=10)return finish(s,'把家开向北方','船员摸了摸平整的引擎盖，说这辆车还能再跑很远。你掀开后窗的窗帘，让第一束朝阳落在小床上。');
 return finish(s,'赶上末班船','最后一块跳板升起时，车轮上还裹着潮泥。海风吹散挡风玻璃上的雾气，北岸的轮廓终于出现了。')
}
// The v1 road and packing validators above are retained exclusively for old saves.
function fare(s,i=s.i,extra=s.extra){
 const w=weather({...s,i});
 return Math.max(1,5+(i%2)+(w===1?1:w===5?-1:0)-(i%3<s.up[2]?1:0)+extra);
}
function bag(s,ids=s.bag||[]){
 if(!Array.isArray(ids)||ids.length>4||new Set(ids).size!==ids.length)return null;
 const c=cargo(s),delta={};let mass=0;
 for(const j of ids){
  if(!Number.isInteger(j)||j<0||j>3)return null;
  let l=c.lots[j];mass+=l.mass;
  if(mass>c.max)return null;
  delta[l.key]=Math.min(l.amount,caps[l.key]-s[l.key]);
 }
 const extra=Math.ceil(Math.max(0,mass-c.free)/3);
 return {...c,delta,mass,extra,cost:fare(s,s.i+1,extra)};
}
function recommend(s){
 let best=[],val=0;
 for(let mask=1;mask<16;mask++){
  const ids=[0,1,2,3].filter(j=>mask&(1<<j)),c=bag(s,ids);
  if(!c||c.extra)continue;
  const weights={fuel:s.fuel<12?12:1.2,hp:s.hp<13?10:2,parts:s.parts<3?6:2,time:s.time<7?12:1.9,trust:2,signal:2};
  let score=-c.mass*.01;
  for(const [k,v] of Object.entries(c.delta))score+=v*weights[k];
  if(score>val){val=score;best=ids}
 }
 return best;
}
function step(s,op,a){
 const stage=s.stage;if(stage==='end')return false;
 if(op==='mend'&&stage==='cargo'&&s.parts>0&&s.hp<30){add(s,{parts:-1,hp:3});s.repairs++}
 else if(op==='repair'&&stage==='road'&&s.parts>0&&s.hp<30){add(s,{parts:-1,hp:3});s.repairs++}
 else if(op==='tow'&&stage==='road'&&s.fuel<=10&&s.time>3&&!s.called){add(s,{time:-3,fuel:7});s.tows++;s.called=true}
 else if(op==='depart'&&stage==='road'&&(a===0||a===1)){
 const cost=fare(s);if(s.fuel<cost)return false;
 s.last=add(s,{fuel:-cost,time:-(s.i%3===2?1:0)});
 s.stage='driving';s.path=[];s.route=[];s.extra=0;s.expedition=a;s.direct=true;
 }else if(op==='drive'&&stage==='road'){
 if(!Array.isArray(a)||!Roads.valid(Roads.make(s.i,s.seed),a))return false;
 const x=road(s,a);if(!x.can)return false;s.last=add(s,{fuel:-x.net,hp:-x.hit,parts:x.parts,time:-x.delay});s.miles=(s.miles||0)+a.length;s.extra=0;s.stage='driving';s.path=[];s.route=a;
 }else if(op==='park'&&stage==='driving'){
 if(!Array.isArray(a)||a.length!==(s.direct?6:5)||!a.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=(s.direct?[30,12,12,300,5000,31]:[30,2,1,300,5000])[i]))return false;
 const [hits,oil,parts,near,distance]=a;
 s.stars??=[];s.stars.push(Number(hits<=2)+Number(hits===0)+Number(oil+parts>=2||near>=2));s.odo=(s.odo||0)+distance;s.near=(s.near||0)+near;s.hits=(s.hits||0)+hits;
 const jobs=a[5]||0;
 const pay=add(s,{fuel:oil,hp:-hits,parts,time:(jobs&8?1:0)-(hits>=5?2:0),signal:jobs&4?2:0,trust:jobs&16?2:0});for(let [k,v] of Object.entries(pay))s.last[k]=(s.last[k]||0)+v;
 s.stage='story';s.run=a;
 }else if(op==='choice'&&stage==='story'&&Number.isInteger(a)&&a>=0&&a<3&&!gate(s,a)){
 s.last=add(s,story(s).choices[a][2]);s.choices.push(a);s.stage='echo'
 }else if(op==='advance'&&stage==='echo'){s.stage=s.i===95?'relay':'cargo'}
 else if(op==='stow'&&stage==='cargo'){
 const c=bag(s,a);if(!c)return false;
 s.last=add(s,c.delta);s.extra=c.extra;s.bag=[];s.pack=[];s.score+=c.mass;
 if(s.i%8===7)s.stage='relay';else next(s)
 }else if(op==='load'&&stage==='cargo'){
 let c=packing(s,a);if(!c)return false;
 s.last=add(s,c.delta);s.extra=c.extra;s.pack=[];s.score+=c.mass;
 if(s.i%8===7)s.stage='relay';else next(s)
 }else if(op==='tune'&&stage==='relay'){
 if(a!==null&&(!Array.isArray(a)||a.length!==relay(s).arr.length||!a.every(x=>Number.isInteger(x)&&x>=0&&x<4)||!circuit(s,a).done))return false;
 s.relays.push(a!==null);s.dial=[];s.last=add(s,a!==null?{signal:3+s.up[3]*2,time:2,fuel:3}:{fuel:2}); if(s.i===95)conclude(s);else s.stage='workshop'
 }else if(op==='fit'&&stage==='workshop'&&Number.isInteger(a)&&a>=0&&a<=4){
 if(a===4)add(s,{fuel:6,hp:7,time:2});else {if(s.up[a]>=3||s.parts<2)return false;add(s,{parts:-2});s.up[a]++}next(s)
 }else if(op==='retire'&&stage==='road'&&s.fuel<=10){finish(s,'等雾散去','你熄了火，把最后的油留给暖炉。渡轮的汽笛渐渐远去，公路上的车辙被雾慢慢填平。')}
 else return false;
 if(s.hp<=0)finish(s,'车辙的尽头','最后一次颠簸后，车轴没能撑住。救援队带走了人，那辆橙白色的家却只能留在原地。');
 else if(s.time<=0)finish(s,'迟来的汽笛','赶到下个路口时，电台里传来封航消息。你把房车停上高地，等浓雾退去的那一天。');
 else if(s.stage==='road'&&s.fuel<1&&(s.time<=3||s.called))finish(s,'最后一滴油','引擎轻轻咳了两声。油箱空了，你错过了沿路接应的拖车。');
 s.log.push([op,a??null]);return true
}
function next(s){s.direct=false;s.i++;s.called=false;s.stage='road';if(s.i%8===0)s.checkpoint=s.log.length+1}
function replay(seed,log){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Array.isArray(log)||log.length>2200)throw Error('无效存档');
 let s=fresh(seed);for(let row of log)if(!Array.isArray(row)||row.length!==2||!step(s,...row))throw Error('进度校验失败');return s
}
function save(s){return {game:'G103',version:2,seed:s.seed,log:s.log,path:[],pack:[],bag:s.stage==='cargo'?s.bag||[]:[],dial:s.dial}}
function read(v){
 if(v?.game!=='G103'||![1,2].includes(v.version))throw Error('不支持的存档版本');
 const s=replay(v.seed,v.log);
 if(!Array.isArray(v.path)||!Roads.valid(Roads.make(s.i,s.seed),v.path)||s.stage!=='road'&&v.path.length||!Array.isArray(v.pack)||!packing(s,v.pack)||s.stage!=='cargo'&&v.pack.length||!Array.isArray(v.dial)||v.dial.length&& (s.stage!=='relay'||v.dial.length!==relay(s).arr.length||!v.dial.every(x=>Number.isInteger(x)&&x>=0&&x<=3)))throw Error('草图已损坏');
 if(v.version===2&&(!Array.isArray(v.bag)||!bag(s,v.bag)||s.stage!=='cargo'&&v.bag.length||v.path.length||v.pack.length))throw Error('背包数据损坏');
 s.bag=v.version===1?v.pack.map(p=>p[0]):v.bag;s.path=[];s.pack=[];s.dial=v.dial;return s
}
globalThis.Fog={bag,recommend,fare,fresh,add,road,relay,story,shape,cargo,packing,circuit,gate,step,save,read,replay,zone,regions,names,climates,wxtext,upgrades,chapters,signals,caps,weather,stories};
})();