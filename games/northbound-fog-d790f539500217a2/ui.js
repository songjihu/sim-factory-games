'use strict';
(()=>{
const $=sel=>document.querySelector(sel), root=$('#screen'),modal=$('#sheet'),file=$('#file'),K='G103.fogline.1',bestKey=K+'.best';
const {names,zone,weather,regions,story,gate,upgrades,circuit}=Fog;
const pad=x=>String(x).padStart(2,'0'),rand=()=>crypto.getRandomValues(new Uint32Array(1))[0],obj=x=>JSON.parse(x);
let S=null,revision=null,conflict=false,memory=false,home=true,driver=null,arcade=false,paused=false,muted=false,sound,last='',msgTimer,temp=null;
const paths={
fuel:'M4 21V4h10v17M2 21h14M7 7h4v4H7zM14 13h2q2 0 2 3v1q0 3 3 1V8l-4-4',
hp:'M3 17V9l3-5h12l3 5v8ZM3 10h18M7 14h1m8 0h1M5 17v3m14-3v3',
parts:'M13 6a6 6 0 0 1 7-3l-4 4 1 2 4 1a6 6 0 0 1-7 4L6 22l-4-4 9-8Z',
time:'M5 3h14M5 21h14M7 3v4l5 5-5 5v4m10-18v4l-5 5 5 5v4',
signal:'M4 15V9m4 10V5m4 16V3m4 15V6m4 9V9',trust:'M12 21 3 12C-3 4 8 0 12 7 16 0 27 4 21 12Z',
book:'M4 4h16v16H4zm4 0v16m3-11h6m-6 4h4',menu:'M3 6h18M3 12h18M3 18h18',
arrow:'M3 12h17m-7-7 7 7-7 7',undo:'M4 10h10a5 5 0 0 1 0 10H9m1-16-6 6 6 6',close:'M5 5l14 14M19 5 5 19',
hint:'M9 18h6m-5 3h4M9 15a7 7 0 1 1 6 0',sound:'M3 9h4l6-5v16l-6-5H3ZM17 8q4 4 0 8m3-11q6 7 0 14',
off:'M3 9h4l6-5v16l-6-5H3ZM16 9l6 6m-6 0 6-6',rotate:'M4 10a8 8 0 1 1 1 7M4 4v6h6',pause:'M8 5v14M16 5v14',map:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zm6-2v15m6-12v15',left:'M16 4 8 12l8 8',right:'m8 4 8 8-8 8',brake:'M4 5h16v14H4zM8 9v6m4-6v6m4-6v6'};
const ico=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
const btn=(id,t,c='',dis=false)=>'<button type="button" class="'+c+'" data-a="'+id+'" '+(dis?'disabled':'')+'>'+t+'</button>';
const ib=(id,k,label)=>'<button class="ib" data-a="'+id+'" aria-label="'+label+'">'+ico(k)+'</button>';
const delta=d=>Object.entries(d||{}).filter(([,v])=>v).map(([k,v])=>'<b class="'+(v>0?'plus':'minus')+'">'+names[k]+(v>0?'+':'')+v+'</b>').join('')||'<b>物资已满</b>';
function notice(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(msgTimer);msgTimer=setTimeout(()=>el.classList.remove('on'),2300)}
function beep(type='tap'){
 if(muted)return;
 try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume();const ac=sound,o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 const [a,b,len,wave]=({hit:[100,26,.27,'sawtooth'],near:[520,180,.12,'sine'],oil:[600,1080,.17,'sine'],parts:[750,1350,.14,'triangle'],brake:[140,50,.12,'triangle'],switch:[280,510,.1,'triangle'],go:[110,240,.24,'triangle']})[type]||[350,245,.052,'sine'];
 o.type=wave;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(.058,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start();o.stop(t+len)
 }catch{}
}
function get(k){try{return localStorage.getItem(k)}catch{memory=true;return null}}
function put(k,v){try{localStorage.setItem(k,v)}catch{memory=true;notice('浏览器禁止存储，请及时导出存档')}}
function check(){if(conflict)return false;if(!memory&&get(K)!==revision){block();return false}return true}
function block(){conflict=true;driver?.pause(true);panel('发现更新的进度','<p>另一个标签页更改了存档。已停止写入，你可以先备份这页，再载入最新进度。</p>'+btn('refresh','读取最新进度','primary')+(S?btn('export','导出本页存档','wide'):''),true)}
function persist(){if(!check()||!S)return;revision=JSON.stringify({...Fog.save(S),stamp:Date.now()});put(K,revision)}
function backupV1(){
 if(revision&&obj(revision).version===1&&!get(K+'.before1.1'))put(K+'.before1.1',revision)
}
function restore(){revision=get(K);if(revision){try{S=Fog.read(obj(revision));backupV1()}catch{notice('本地进度损坏，可导入备份或新开旅程')}}}
function panel(title,body,lock=false){modal.innerHTML='<section><div class="row"><h2>'+title+'</h2>'+(lock?'':ib('close','close','关闭'))+'</div>'+body+'</section>';if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){if(!conflict)modal.close()}
function ask(title,words,a,yes){panel(title,'<p>'+words+'</p><div class="row actions">'+btn('close','再想想','soft')+btn(a,yes,'primary')+'</div>')}
const tag=(k,s)=>'<span class="'+k+'">'+s+'</span>';
const metal=(id,path,title)=>'<button class="metal roundkey" data-a="'+id+'" aria-label="'+title+'">'+ico(path)+'</button>';
const picture=(z,cls='',over='')=>'<div class="scene '+cls+'"><img alt="" src="'+z+'.webp" onerror="this.hidden=true">'+over+'</div>';
const toolsHTML=()=>'<nav>'+metal('guide','hint','攻略')+metal('menu','menu','行车菜单')+'</nav>';
const marks={
fuel:'<path d="M10 11l4-5h13v6m-17 2L5 9 2 13l5 6" fill="none" stroke-width="3"/><path d="M6 16l6-5h15l3 3v16H6z" fill="#ed6a34"/><path d="M18 14Q8 26 18 27Q28 26 18 14" fill="#ffedbd" stroke="none"/>',
hp:'<path d="M3 10h24v17H3z" fill="#6fa697"/><path d="M8 10V6h6v4m3 0V6h6v4M6 14h18v8H6z" fill="#ffe6a4"/><path d="M13 18H8m13 0h-5m2.5-2.5v5"/>',
parts:'<path d="M3 24l12-12Q13 2 24 3l-5 6 5 4 6-6q1 12-10 11L8 30q-7 0-5-6z" fill="#8ab8c3"/><circle cx="7.7" cy="25.5" r="1.6" fill="#ffe7aa"/>',
time:'<path d="M11 6V2h10v4" fill="#b5925d"/><circle cx="16" cy="18" r="12" fill="#f5bf60"/><circle cx="16" cy="18" r="9" fill="#fff2c7" stroke-width="1.2"/><path d="M16 11v7l6 3"/>',
trust:'<path d="M16 29 4 16Q-2 1 16 8Q34 1 28 16Z" fill="#e1725d"/>',
signal:'<path d="M6 11h20v18H6zM11 11L27 1" fill="#83ada6"/><path d="M10 15h12M10 19h6m-6 4h6" fill="none"/><circle cx="22" cy="23" r="2.5" fill="#ffd493"/>',
drive:'<circle cx="16" cy="16" r="14" fill="none" stroke-width="3"/><path d="M3 14q13-5 26 0l-9 5-4 11-4-11z"/><circle cx="16" cy="16" r="3" fill="#ffdb84"/>',
road:'<path d="M2 7l10-4 8 4 10-4v22l-10 4-8-4-10 4z" fill="#ffe7ae"/><path d="M12 3v22m8-18v22" stroke-width="1"/><path d="M5 23q2-10 10-7t11-7" stroke="#da5228" stroke-width="2.7" fill="none" stroke-dasharray="2 4"/>'
};
function sprite(k){return '<svg class="mark" viewBox="0 0 32 32" fill="#173331" stroke="#172d2b" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+marks[k]+'</svg>'}
function stats(){return '<div class="strip">'+['fuel','hp','parts','time'].map(k=>'<span class="'+(S[k]<=({fuel:6,hp:6,parts:0,time:4})[k]?'low':'')+'">'+sprite(k)+'<em>'+names[k]+'</em><strong>'+S[k]+'</strong></span>').join('')+'</div>'}
function header(){let z=zone(S);return '<header class="roadtop">'+btn('journal','<span class="shield">'+pad(S.i+1)+'</span><strong>'+regions[z]+'</strong>','loc')+toolsHTML()+'</header>'}
let event=null;
const cupKey=K+'.sprint.', cupTime=t=>Math.floor(t/60)+':'+String((t%60).toFixed(1)).padStart(4,'0');
function resultAt(id){
 try{const v=obj(get(cupKey+id));if(Number.isFinite(v?.time)&&v.time>0&&Number.isSafeInteger(v?.points)&&[1,2,3].includes(v.stars))return v}catch{}
 return {stars:0,points:0,time:0}
}
function cupBoard(z){
 close();event=null;home=true;
 if(!Number.isInteger(z))z=Math.floor(Math.min(71,Math.max(0,+get(cupKey+'cursor')||0))/6);
 const area=(z+12)%12;
 const races=Array.from({length:6},(_,i)=>Drive.course(area*6+i));
 const total=Array.from({length:72},(_,i)=>resultAt(i).stars).reduce((a,b)=>a+b,0);
 root.className='screen contest';root.innerHTML=picture(area,'legphoto','<div class="row backline">'+metal('home','left','返回封面')+'<b>公路拉力赛</b><span>★ '+total+'/216</span></div><div class="areapick">'+metal('area:'+(area-1),'left','上一地区')+'<div><small>第 '+pad(area+1)+' 站 / 12</small><h2>'+regions[area]+'</h2></div>'+metal('area:'+(area+1),'right','下一地区')+'</div>')+
 '<div class="timetable">'+races.map(c=>{
  const v=resultAt(c.id);
  return btn('brief:'+c.id,'<i>'+pad(c.id+1)+'</i><b>'+c.name+'</b><span>'+(v.time?cupTime(v.time):(c.meters/1000).toFixed(2)+' km')+'</span><strong>'+'★'.repeat(v.stars)+'☆'.repeat(3-v.stars)+'</strong>'+ico('right'),'heat')
 }).join('')+'<div class="row legend"><span>完赛 ★　达标 ★　达标且零碰撞 ★</span></div></div>';
}
function brief(id){
 const e=Drive.course(id),v=resultAt(id);
 panel(regions[e.z]+' · '+e.name,'<p>'+e.help+'</p><p>跑完 '+e.meters+' 米，争取 '+e.goal+' 分。拾取扳手可修车，贴车险避能蓄能。'+(v.time?'<br>个人最快 '+cupTime(v.time)+'　最高 '+v.points+' 分':'')+'</p>'+btn('enter:'+id,'发车 '+ico('arrow'),'primary wide'))
}
function podium(run){
 const e=event,id=e.id,old=resultAt(id),met=run.points>=e.goal;
 const stars=run.finished?1+Number(met)+Number(met&&!run.impacts):0;
 const nextId=(id+1)%72;
 if(stars){
  put(cupKey+id,JSON.stringify({stars:Math.max(old.stars,stars),points:Math.max(old.points,run.points),time:old.time?Math.min(old.time,run.time):run.time}));
  put(cupKey+'cursor',String(nextId))
 }
 const all=Array.from({length:72},(_,i)=>resultAt(i).stars).every(Boolean);
 root.className='screen arcadeend';root.innerHTML=picture(e.z,'endingpic','<div class="cap">'+regions[e.z]+'　/　'+e.name+'　'+pad(id+1)+'</div>')+
 '<article class="letter end"><div class="eyebrow">'+(stars?'★'.repeat(stars)+'☆'.repeat(3-stars):'车辆受损')+'</div><h2>'+(stars?(all?'全赛程完赛':met?'目标达成':'冲过终点'):'挑战中断')+'</h2><p>'+run.distance+' m　'+cupTime(run.time)+'　得分 '+run.points+' / '+e.goal+'<br>险避 '+run.near+'　冲刺 '+run.bursts+'　碰撞 '+run.impacts+'</p></article>'+
 '<div class="choices">'+(stars?btn('brief:'+nextId,'下一场 · '+Drive.course(nextId).name,'primary wide'):'')+btn('enter:'+id,'重跑本场',(stars?'flat':'primary')+' wide')+btn('area:'+e.z,'返回赛程','flat wide')+'</div>'
}

function startPage(){
 let resume=S&&S.stage!=='end',best=+get(bestKey)||0;
 let label=resume?'继续远行':S?'查看结局':'开始远行';
 return '<section class="front"><h1 class="wordmark">雾线以北</h1><div class="soot"></div><div class="swoop"></div><div class="launch">'+
 btn('arcade',sprite('drive')+'<b>无尽驾驶</b><span class="checker"></span><i class="chevs"></i>','rally')+
 btn(resume?'resume':S?'resume':'new',sprite('road')+'<b>'+label+'</b><small>'+(S?pad(S.i+1)+' / 96':'96 段公路')+'</small>','tour')+
 btn('cup','<span class="checker"></span><b>公路拉力赛</b><small>72 场</small>','tour league')+
 '<div class="quick">'+btn('guide',ico('book')+'手册')+'<i>'+(best?'纪录 '+best+' m':'')+'</i>'+btn('menu',ico('menu')+'选项')+'</div></div></section>'
}
function radioBar(label){return '<div class="radio"><span class="live"></span><b>'+label+'</b><i></i><small>FM '+(86.7+zone(S)*1.4).toFixed(1)+'</small></div>'}
function portrait(who){let n=['邵黎','阿禾','老蒲','何满','梁澄','姜苇','顾舟','你'].indexOf(who);if(n===-1)n=8;return '<span class="portrait" style="background-position:'+(n%3*50)+'% '+(Math.floor(n/3)*50)+'%"></span>'}
function storyPage(echo){
 let e=story(S),j=S.choices[S.i],pick=e.choices[j],stars=S.stars.at(-1);
 let scene=picture(zone(S),'storyscene',header()+'<div class="cap">'+(echo?'通话记录　/　'+e.who:'<strong>'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</strong>　'+S.run[4]+' m　车损 '+S.run[0]+'　油 +'+S.run[1]+'　件 +'+S.run[2]+(S.run[0]>=5?'　余时 −2':''))+'</div>');
 return scene+'<article class="letter '+(echo?'echo':'')+'"><div class="caller">'+portrait(e.who)+'<div>'+radioBar(e.who)+'<h2>'+e.title+'</h2></div></div><p>'+(echo?pick[1]:e.body)+'</p>'+(echo?'<div class="ink">'+pick[0]+'</div><div class="change">'+delta(S.last)+'</div><div class="stamp">已记录</div>':'')+'</article><div class="choices">'+stats()+(echo?btn('advance',(S.i===95?'接通渡口电台':'查看背包')+ico('arrow'),'primary wide'):e.choices.map(([a,b,d],i)=>{let why=gate(S,i);return btn('choose:'+i,'<i class="press">'+('ABC'[i])+'</i><strong>'+a+'</strong><span>'+delta(d)+'</span><small>'+(why||ico('arrow'))+'</small>','option',!!why)}).join(''))+'</div>'
}
function gauge(){
 let ticks='';
 for(let i=0;i<=30;i++){let angle=-125+i*250/30,c=i%5===0;
 ticks+='<path d="M60 12v'+(c?9:4)+'" stroke="'+(i>=24?'#f4663e':'#f9e7bd')+'" stroke-width="'+(c?2.8:1.2)+'" transform="rotate('+angle+' 60 60)"/>'}
 return '<div class="gauge"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="55" fill="#152e30" stroke="#070f10" stroke-width="3"/><circle cx="60" cy="60" r="52" fill="none" stroke="#ae946a" stroke-width="1"/>'+ticks+'<g id="needle"><path d="M60 10 55 25 65 25Z" fill="#ff6338"/></g></svg><b id="speed">0</b><em>km/h</em></div>'
}
function cockpit(endless){
 return '<div class="world"><canvas id="roadway" aria-label="驾驶公路"></canvas><div class="racehud">'+gauge()+'<div class="ribbon"><div class="mile"><b id="rplace">'+(event?regions[event.z]:endless?'无尽驾驶':regions[zone(S)])+'</b><small id="dist">0 m</small></div><div id="progress"><i></i></div><div id="task"></div></div>'+metal('pause','pause','暂停')+'</div><div id="jump"></div><div class="meters"><span id="life"></span><span id="loot"></span></div></div><div class="pedals"><button data-key="left" aria-label="向左"><i></i></button><button data-key="brake" aria-label="刹车"><i></i><b>刹车</b></button><button data-key="boost" aria-label="加速"><i></i><b>加速</b><em></em></button><button data-key="right" aria-label="向右"><i></i></button></div>';
}
function cargoPage(){
 const c=Fog.bag(S),ids=S.bag,e=story(S),reply=e.choices[S.choices[S.i]][1];
 const hero=picture(12,'bay',header()+'<div class="land"><strong>随车背包</strong><small>点选装卸 · 超重费油</small></div>');
 const slots=c.lots.map(l=>{
   const on=ids.includes(l.id),fit=c.mass+l.mass<=c.max,inc=Math.min(l.amount,Fog.caps[l.key]-S[l.key]);
   const tip=on?'已装':!inc?'已满':fit?'装入':'超重';
   return '<button type="button" class="supply" data-a="lot:'+l.id+'" aria-pressed="'+on+'" '+(!on&&(!inc||!fit)?'disabled':'')+'>'+sprite(l.key)+'<span><b>'+names[l.key]+(inc?' +'+inc:'')+'</b><small>'+l.mass+' kg</small></span><i>'+tip+'</i></button>';
 }).join('');
 const marks=Array.from({length:c.max},(_,i)=>'<i class="'+(i>=c.free?'heavy ':'')+(i<c.mass?'full':'')+'"></i>').join('');
 const left=S.fuel+(c.delta.fuel||0)-c.cost;
 return hero+'<section class="kit">'+stats()+'<div class="receipt"><b>'+e.who+'</b>　'+reply+'<div>'+delta(S.last)+'</div></div>'+
 '<div class="kg"><div class="row"><b>载重 '+c.mass+' / '+c.max+' kg</b><span>'+(c.extra?'超重多耗 '+c.extra+' 油':'免耗 '+c.free+' kg')+'</span></div><div class="ticks">'+marks+'</div></div>'+
 '<div class="supplies">'+slots+'</div>'+
 '<div class="row kittools">'+btn('auto',ico('undo')+'自动配装')+btn('mend',sprite('parts')+(S.hp===30?'车况已满':'修车 +'+Math.min(3,30-S.hp)+' · 用 1 件'),'',!S.parts||S.hp===30)+'</div>'+
 '<div class="row nextleg"><b>'+(S.i%8===7?'前方中继站':'第 '+pad(S.i+2)+' 段 · '+regions[zone({i:S.i+1})])+'</b><span class="'+(left<0?'shortoil':'')+'">'+(left<0?'还缺 '+(-left)+' 油':'下段耗油 '+c.cost+' · 余 '+left)+'</span></div>'+
 btn('load',(S.i%8===7?'前往中继站':left<0?'停车整备':ids.length?'装好，继续开车':'空车出发')+ico('arrow'),'primary wide')+'</section>'
}
function pick(i){
 if(!check())return;
 const ids=S.bag.includes(i)?S.bag.filter(j=>i!==j):[...S.bag,i];
 if(!Fog.bag(S,ids))return;
 S.bag=ids;beep('switch');persist();refreshBag('lot:'+i)
}
function refreshBag(k){
 const hadFocus=document.activeElement?.dataset.a===k;
 root.querySelector('.kit').replaceWith(document.createRange().createContextualFragment(cargoPage()).querySelector('.kit'));
 if(hadFocus)root.querySelector('[data-a="'+k+'"]')?.focus({preventScroll:true})
}
function roadside(){
 const f=Fog.fare(S);
 return picture(zone(S),'storyscene',header())+'<article class="letter"><h2>等候接应</h2><p>开到下一站需要 '+f+' 油，车上还有 '+S.fuel+' 油。'+(S.time>3&&!S.called?'呼叫接应车可补充 7 油。':'接应车来不及赶到，可以先停下，再从本章重试。')+'</p></article><div class="choices">'+stats()+btn('tow','呼叫接应车　余时 −3','primary wide',S.time<=3||S.called)+btn('stop','停下等雾散','flat wide')+'</div>'
}
function lamps(){return '<div class="lamps">'+[...'等跟停过'].map((v,i)=>'<span class="'+(S.relays[i+6]?'lit':'')+'"><i></i>'+v+'</span>').join('')+'</div>'}
function relayPage(){
 const c=circuit(S);let z=zone(S);
 return picture(13,'tuner',header()+'<div class="land"><strong>接通中继站</strong><small>已通电 '+c.live.size+' / '+c.tiles.length+'</small></div>')+'<div class="relay"><p>'+Fog.signals[z]+'</p><div class="radwrap"><div class="radgrid" style="--n:'+c.n+'">'+c.tiles.map((x,i)=>btn('tile:'+i,'<svg viewBox="0 0 60 60"><path d="'+['M30 30V0','M30 30H60','M30 30V60','M30 30H0'].filter((_,k)=>x&(1<<k)).join(' ')+'"/><circle cx="30" cy="30" r="'+(i?5:10)+'"/></svg>','tile '+(c.live.has(i)?'power':'')+(i===0?' source':''))).join('')+'</div></div><span class="rule">'+(c.done?'全线接通！余时 +2、油 +3、记录 +'+(3+S.up[3]*2):'点按旋转线路，从左上角点亮所有接头')+'</span>'+lamps()+'<div class="row actions">'+btn('skip','放弃信号','flat')+btn('send','发送电讯 '+ico('signal'),'primary',!c.done)+'</div></div>'
}
function workshop(){
 return picture(14,'workpic',header()+'<div class="land"><strong>公路修理铺</strong><small>改装消耗 2 零件</small></div>')+'<div class="work">'+stats()+'<span class="rule">'+(S.relays.at(-1)?'讯号已送达':'未接通中继')+'　'+delta(S.last)+'</span><h2>下一站，'+regions[zone(S)+1]+'</h2>'+upgrades.map(([t,d],i)=>btn('fit:'+i,'<div><strong>'+t+'</strong><small>'+d+'</small></div><span>'+'●'.repeat(S.up[i])+'○'.repeat(3-S.up[i])+'</span>','mod',S.up[i]>=3||S.parts<2)).join('')+btn('fit:4','只做保养　油 +6　车况 +7　余时 +2','primary wide')+'</div>'
}
function ending(){
 let won=S.relays.length===12;
 return picture(won?15:zone(S),'endingpic','<div class="cap">NO. '+pad(S.i+1)+'　/　'+regions[zone(S)]+'</div>')+'<article class="letter end"><div class="eyebrow">'+(won?'驶向北岸':'旅途暂歇')+'</div><h2>'+S.end+'</h2><p>'+S.why+'</p>'+lamps()+'<div class="summary"><b>'+((S.odo||0)/1000).toFixed(1)+' km</b><b>人情 '+S.trust+'</b><b>记录 '+S.signal+'</b></div></article><div class="choices">'+'<div class="row actions">'+btn('journal','沿途手记','flat')+(won?btn('again','再走一条路','flat'):'')+'</div>'+btn(won?'cup':'rewind',won?'继续挑战拉力赛':'回到本章起点','primary wide')+btn('home','返回封面','flat wide')+'</div>'
}
function render(){
 if(driver)return;
 let stage=home?'home':S.stage,changed=stage!==last;
 if(stage==='road'&&S.fuel>=Fog.fare(S)){
  play('depart',get(K+'.short')==='1'?0:1);return
 }
 if(stage==='driving'){race(false);return}
 root.className='screen '+stage+(changed?' appear':'');last=stage;
 root.innerHTML=({home:startPage,road:roadside,story:()=>storyPage(false),echo:()=>storyPage(true),cargo:cargoPage,relay:relayPage,workshop, end:ending})[stage]();

}
function play(op,a){
 if(!check()||!Fog.step(S,op,a))return false;
 if(S.stage==='echo'&&S.i<95)Fog.step(S,'advance');
 if(S.stage==='cargo')S.bag=Fog.recommend(S)
 close();persist();if(S.stage==='driving')race(false);else render();return true
}

let straight=get(K+'.straight')==='1';
function cameraButton(){
 return btn('camera',straight?'路线 · 全程直道　切换缓弯':'路线 · 平缓长弯　切换直道',driver?'wide soft':'')
}
function settings(){
 panel('行车菜单','<div class="menulist">'+(S&&!home?btn('journal',ico('book')+'旅途手记')+btn('home',ico('map')+'返回封面'):'')+btn('sound',ico(muted?'off':'sound')+(muted?'开启音效':'关闭音效'))+cameraButton()+btn('length',get(K+'.short')==='1'?'远行里程 · 短途　切换长途':'远行里程 · 长途　切换短途')+btn('export','导出存档','',!S)+(get(K+'.before1.1')?btn('prior','导出升级前的旧档'):'')+btn('import','导入存档')+(S?btn('reset','重新出发','danger'):'')+'</div><p class="small">'+(memory?'无法写入本地，请及时导出。':'自动保存至当前设备和浏览器。')+'主备入口不互通，切换前导出，在新入口导入。驾车中途退出会从本段起点重开。</p><footer>雾线以北　·　v1.2.1</footer>')
}
function guide(){
 panel('公路手册','<h3>驾驶房车</h3><p>房车沿车道过弯，左右键只控制换道。在暂停菜单或封面选项里可以切换全程直道，镜头固定，车道、障碍和计分规则保持一致。</p><p>按住左右键转向，或在路面左右拖动。无尽模式每 3 件修 1 点，每 4 油得一层护盾，最多一层。遇到急弯和车流，按住刹车减速。电脑可用方向键或 A、D 转向，空格刹车。撞击会伤车，贴近擦过可累计险避。单段车损不超过 2 得一星，无损再得一星，拾取两件补给或险避两次再得一星。</p><h3>加速与拉力赛</h3><p>蓄满后点加速，或按 W、Shift、↑，冲刺 3.2 秒。刹车立即中断。险避和拾取会补能。拉力赛每站六场，可任意选。完赛一星，达标两星，达标且零碰撞三星。连续四次得分补盾，捡扳手修车。星星和最快时间单独保存在此浏览器，远行导出不包含赛事成绩。</p><h3>远行</h3><p>直接上路。长途首段练习，第二段有三组任务，往后每段五组。捡到两个同类油桶或扳手可加盾，收电讯加记录，接邮件加人情。看见 60 标志，提前刹车并压过标志，成功两次加余时。任务错过也能继续。选项里可换成短途，下一段生效。</p><h3>随车背包</h3><p>停车后自动搭配免额外油耗的物资，点一下装入或卸下。超过免耗载重后每 3 kg 多耗 1 油，不足 3 kg 也按 3 kg 算。上限 14 kg。需要维修时可用车上 1 零件换 3 车况。每三段消耗 1 余时，缺油可花 3 余时呼救。</p><h3>白灯渡口</h3><p>车况或余时归零，旅程就会中断。单段碰撞损耗达到 5 会因拖车再扣 2 余时。每到一座中继站，旋转导线点亮所有接头。北段第 7 至 10 章接通四灯，人情达到 185 且记录达到 190，有机会带全队一起过海。</p>'+btn('close','记住了','primary wide'))
}
function journal(){
 panel('旅途手记','<p>已驶过 '+((S.odo||0)/1000).toFixed(1)+' 公里　险避 '+(S.near||0)+' 次<br>驾驶星章 '+(S.stars||[]).reduce((a,b)=>a+b,0)+' / 288　人情 '+S.trust+'　电台记录 '+S.signal+'　修车 '+S.repairs+' 次</p>'+lamps()+'<div class="roadlist">'+regions.map((z,i)=>'<div class="'+(zone(S)===i?'now':zone(S)>i?'passed':'')+'">'+pad(i+1)+'　'+z+'</div>').join('')+'</div><h3>一路上的人</h3>'+(S.choices.map((a,i)=>{let e=Fog.stories[i];return '<details><summary>'+pad(i+1)+'　'+e.title+' · '+e.who+'</summary><p>'+e.choices[a][0]+'。'+e.choices[a][1]+'</p></details>'}).reverse().join('')||'<p>旅程刚刚开始。沿路收到的回音会留在这里。</p>'))
}
function pause(){
 if(!driver||paused||conflict)return;driver.pause(true);paused=true;
 panel('靠边停车','<p>点加速或按 W 冲刺，刹车中断。险避和拾取能加快蓄能。'+(event?event.help:arcade?'无尽模式每捡 3 件修 1 点车况，每捡 4 油获得一层护盾。':S.direct&&S.expedition?'每组完成两次可领奖励。限速区要减到 60 以下再压过标志。错过任务仍能继续。':'')+'</p>'+cameraButton()+btn('unpause','继续驾驶','primary wide')+btn('quit',event?'退出本场，返回赛程':arcade?'结束挑战，返回封面':'返回封面，下次从本段起点开始','wide soft'),true)
}
function destroy(){driver?.destroy();driver=null;paused=false}
function complete(run){
 destroy();close();if(conflict)return;
 const {hits,oil,parts,near,distance}=run;
 if(event){podium(run);return}
 if(!arcade){play('park',[hits,oil,parts,near,distance,...(S.direct?[run.medals]:[])].map(Math.round));return}
 let prev=Number(get(bestKey))||0;if(distance>prev)put(bestKey,''+distance);
 root.className='screen arcadeend';root.innerHTML=picture(14,'endingpic','<div class="cap">无尽驾驶　/　旅程结束</div>')+'<article class="letter end"><div class="eyebrow">'+(distance>prev?'新的里程纪录':'本次里程')+'</div><h2>'+distance+' m</h2><p>最佳里程　'+Math.max(prev,distance)+' 米<br>险避 '+near+'　拾油 '+oil+'　零件 '+parts+'</p></article><div class="choices">'+btn('arcade','再跑一趟','primary wide')+btn('home','回到封面','flat wide')+'</div>';
}
function race(endless,trial=null){
 event=trial;
 destroy();close();arcade=endless;let hp=event?12:endless?8:S.hp;
 root.className='screen racing';root.innerHTML=cockpit(endless);
 const speed=$('#speed'),dist=$('#dist'),life=$('#life'),loot=$('#loot'),bar=$('#progress i'),place=$('#rplace'),jump=$('#jump');
 const boost=$('[data-key=boost]'),task=$('#task'),gauge=$('#needle');
 const putText=(node,v)=>{v=String(v);if(node.textContent!==v)node.textContent=v};
 life.innerHTML=sprite('hp')+'<b></b><i></i><em></em>';
 loot.innerHTML=event?'<b></b><span></span>':sprite('fuel')+'<b></b>'+sprite('parts')+'<b></b><span></span>';
 const health=life.querySelector('b'),battery=life.querySelector('i'),guard=life.querySelector('em'),tally=loot.querySelectorAll('b'),near=loot.querySelector('span');
 const fill=boost.querySelector('em'),cap=boost.querySelector('b');
 let nt,warned=false;function flash(t){jump.textContent=t;jump.classList.add('flash');clearTimeout(nt);nt=setTimeout(()=>jump.classList.remove('flash'),1550)}
 const io={straight,seed:event?event.seed:endless?rand():S.seed,i:event?event.z*8:endless?0:S.i,weather:event?event.weather:endless?0:weather(S),route:event||endless?[]:S.route,endless,hp,cup:event,expedition:!event&&!endless&&S.direct&&S.expedition,armor:!event&&!endless&&S.direct?S.up[1]:0,
 onFinish:run=>{clearTimeout(nt);complete(run)},
 onHud:x=>{
  if(!endless&&!event&&!warned&&x.hits>=5){warned=true;flash('拖车耽搁　余时 −2')}
  const healthy=Math.max(0,hp-x.hits);
  if(event){
   putText(task,x.taskLabel+'　'+x.points+'/'+event.goal);task.classList.toggle('done',x.points>=event.goal);
   putText(tally[0],cupTime(x.clock));putText(near,'险避 '+x.near);
  }else{
   if(x.task){
    const a=x.task,done=a.count>=2;
    putText(task,a.index+'/'+a.stages+'　'+a.name+' '+(done?'✓':a.count+'/2'));
    task.classList.toggle('done',done)
   }
   putText(tally[0],x.oil);putText(tally[1],x.parts);putText(near,'险避 '+x.near);
  }
  if(speed.textContent!==String(x.speed)){
   putText(speed,x.speed);gauge.setAttribute('transform','rotate('+(-125+Math.min(x.speed,165)*250/165)+' 60 60)')
  }
  putText(dist,String(Math.round(x.distance)).padStart(5,'0')+' m');
  if(health.textContent!==String(healthy)){
   putText(health,healthy);battery.style.setProperty('--pct',healthy/hp*100+'%');life.classList.toggle('red',healthy<=3)
  }
  putText(guard,x.shield?'盾'+(x.shield>1?x.shield:''):'');
  bar.style.transform='scaleX('+x.progress+')';
  if(endless)putText(place,regions[x.zone||0]);
  boost.classList.toggle('active',x.turbo>0);boost.classList.toggle('ready',x.charge>=100);
  fill.style.transform='scaleX('+(x.turbo?x.turbo/3.2:x.charge/100)+')';
  putText(cap,x.turbo?'冲刺':x.charge>=100?'加速':Math.floor(x.charge)+'%')
 },

onSound:k=>beep(k)
 };
 driver=Drive.start($('#roadway'),io);
 document.querySelectorAll('[data-key]').forEach(b=>{
 const ctl=(v,e)=>{e.preventDefault();if(!driver)return;b.classList.toggle('down',v);driver.control(b.dataset.key,v)};
 b.onclick=e=>{if(!e.detail&&driver&&b.dataset.key==='boost'){driver.control('boost',true);driver.control('boost',false)}};
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);ctl(true,e)};b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>ctl(false,e);
 });flash(event?event.name+' · 争取 '+event.goal+' 分':endless||!S.i?'按住左右转向 · 刹车避让':'第 '+pad(S.i+1)+' 段　'+Fog.climates[weather(S)])
}
function begin(){if(!check())return;S=Fog.fresh(rand());home=false;close();persist();render()}
function action(k){
 const [a,t]=k.split(':'),i=Number(t);
 if(conflict&&!['refresh','export'].includes(a))return;
 if(!['sound','tile'].includes(a))beep('tap');
 switch(a){
 case 'new':if(revision&&!S)ask('创建新旅程','当前进度无法读出。继续会替换原来的存档。','again','重新出发');else begin();break;
 case 'again':begin();break;
 case 'reset':ask('重新出发','当前存档会被替换。要保留这段旅程，请先导出。','again','重新出发');break;
 case 'resume':home=false;render();break;
 case 'camera':{
 straight=!straight;put(K+'.straight',straight?'1':'0');
 if(driver)driver.setStraight(straight);
 const b=modal.querySelector('[data-a="camera"]');
 if(b){b.outerHTML=cameraButton();modal.querySelector('[data-a="camera"]').focus({preventScroll:true})}
 break}
 case 'length':put(K+'.short',get(K+'.short')==='1'?'0':'1');settings();break;
 case 'rewind':S=Fog.replay(S.seed,S.log.slice(0,S.checkpoint));persist();render();break;
 case 'cup':cupBoard();break;
 case 'area':cupBoard(i);break;
 case 'brief':brief(i);break;
 case 'enter':put(cupKey+'cursor',String(i));race(false,Drive.course(i));break;
 case 'arcade':race(true);break;
 case 'pause':pause();break;
 case 'unpause':close();paused=false;driver?.pause(false);break;
 case 'quit':destroy();if(event){cupBoard(event.z);break}
 case 'home':close();event=null;home=true;render();break;
 case 'guide':guide();break;
 case 'menu':settings();break;
 case 'sound':muted=!muted;put(K+'.mute',muted?'1':'0');beep('switch');settings();break;
 case 'close':close();break;
 case 'journal':journal();break;
 case 'tow':if(play('tow'))notice('接应车送来了 7 油');break;
 case 'stop':ask('留在原地','这会结束本次旅程，可从本章起点再试。','retire','停下');break;
 case 'retire':play('retire');break;
 case 'choose':if((story(S).choices[i][2].hp||0)+S.hp<=0||(story(S).choices[i][2].time||0)+S.time<=0)ask('最后的余量','这项决定会耗尽车况或余时。','riskchoice:'+i,'确认选择');else play('choice',i);break;
 case 'riskchoice':play('choice',i);break;
 case 'advance':play('advance');break;
 case 'lot':pick(i);break;
 case 'auto':if(check()){S.bag=Fog.recommend(S);persist();refreshBag(k)}break;
 case 'mend':if(check()&&Fog.step(S,'mend')){
  if(S.hp===30)S.bag=S.bag.filter(i=>Fog.cargo(S).lots[i].key!=='hp');
  persist();refreshBag(k);beep('parts')}break;
 case 'load':{
 const c=Fog.bag(S);
 if(S.fuel+(c.delta.fuel||0)<c.cost&&S.i%8!==7)ask('燃油不足','可以装上油桶再出发，或到路边等接应车。','leave','停车整备');else play('stow',S.bag);break}
 case 'leave':play('stow',S.bag);break;
  case 'tile':if(!S.dial.length)S.dial=Fog.relay(S).arr.map(()=>0);S.dial[i]=(S.dial[i]+1)%4;persist();beep(circuit(S).done?'oil':'switch');render();break;
 case 'skip':ask('放弃这座中继站','只能获得 2 油，错过此站的电讯和灯号。','nosend','放弃信号');break;
 case 'nosend':play('tune',null);break;
 case 'send':play('tune',S.dial);break;
 case 'fit':play('fit',i);break;
 case 'refresh':location.reload();break;
 case 'prior':case 'export':{let el=document.createElement('a');el.download=a==='prior'?'雾线以北-v1.0.0-备份.json':'雾线以北-第'+pad(S.i+1)+'段.json';el.href=URL.createObjectURL(new Blob([a==='prior'?get(K+'.before1.1'):JSON.stringify(Fog.save(S))],{type:'application/json'}));el.click();setTimeout(()=>URL.revokeObjectURL(el.href),1500);break}
 case 'import':file.value='';file.click();break;
 case 'confirmimport':if(!temp||!check())break;S=temp;temp=null;close();persist();action('resume');notice('存档已恢复');break
 }
}
file.onchange=async()=>{let f=file.files[0];if(!f)return;try{if(f.size>500000)throw Error();temp=Fog.read(obj(await f.text()));ask('恢复存档','将载入第 '+(temp.i+1)+' 段「'+regions[zone(temp)]+'」，覆盖当前进度。','confirmimport','导入')}catch{temp=null;panel('无法导入','<p>文件损坏或版本不匹配。原存档已保留。</p>'+btn('close','知道了','primary wide'))}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)action(b.dataset.a)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&driver)pause()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&driver&&!paused){e.preventDefault();pause()}});
modal.oncancel=e=>{if(conflict||paused)e.preventDefault()};
window.addEventListener('storage',e=>{if((e.key===K||e.key===null)&&get(K)!==revision)block()});
muted=get(K+'.mute')==='1';restore();render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>notice('离线缓存不可用，联网仍可游玩'));
})();