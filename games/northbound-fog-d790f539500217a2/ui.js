'use strict';
(()=>{
const $=sel=>document.querySelector(sel), root=$('#screen'),modal=$('#sheet'),file=$('#file'),K='G103.fogline.1',bestKey=K+'.best';
const {names,road,zone,weather,regions,story,gate,packing,shape,upgrades,circuit}=Fog;
const pad=x=>String(x).padStart(2,'0'),rand=()=>crypto.getRandomValues(new Uint32Array(1))[0],obj=x=>JSON.parse(x);
let S=null,revision=null,conflict=false,memory=false,home=true,driver=null,arcade=false,paused=false,muted=false,sound,sel=0,turn=0,last='',msgTimer,temp=null;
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
function restore(){revision=get(K);if(revision){try{S=Fog.read(obj(revision))}catch{notice('本地进度损坏，可导入备份或新开旅程')}}}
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
function startPage(){
 let resume=S&&S.stage!=='end',best=+get(bestKey)||0;
 let label=resume?'继续远行':S?'查看结局':'开始远行';
 return '<section class="front"><h1 class="wordmark">雾线以北</h1><div class="soot"></div><div class="swoop"></div><div class="launch">'+
 btn('arcade',sprite('drive')+'<b>无尽驾驶</b><span class="checker"></span><i class="chevs"></i>','rally')+
 btn(resume?'resume':S?'resume':'new',sprite('road')+'<b>'+label+'</b><small>'+(S?pad(S.i+1)+' / 96':'96 段公路')+'</small>','tour')+
 '<div class="quick">'+btn('guide',ico('book')+'手册')+'<i>'+(best?'纪录 '+best+' m':'')+'</i>'+btn('menu',ico('menu')+'选项')+'</div></div></section>'
}
function routePage(){
 const x=road(S),w=weather(S),z=zone(S);
 let reason=x.done&&!x.can?'缺 '+(x.net-S.fuel)+' 油，可呼救或改线':x.tip;
 const pan=picture(z,'roadscene',header()+'<div class="land"><span>'+Fog.chapters[z]+'</span><small>'+Fog.climates[w]+' · '+Fog.wxtext[w]+'</small></div>');
 return pan+'<div class="mapcase"><div class="fold"></div>'+stats()+'<div class="row mission"><b>'+x.goal+'</b><span>'+x.steps+' / '+x.map.limit+' 步</span></div><div class="mapwrap"><div id="board">'+Roads.render(x.map,S.path)+'</div></div><div class="row info"><span>'+reason+'</span>'+btn('hint',ico('hint')+'提示','textbtn')+'</div></div><div class="trip"><div class="forecast"><span>耗油 <b>'+x.used+'</b>'+(x.got?'　拾油 <b>+'+x.got+'</b>':'')+'</span><span>车损 <b>'+x.hit+'</b></span><span>零件 <b>+'+x.parts+'</b></span>'+(x.delay?'<span>余时 −'+x.delay+'</span>':S.extra?'<span>含载重 +'+S.extra+'</span>':'')+'</div><div class="buttons">'+btn('undo',ico('undo')+'撤回','flat',!S.path.length)+btn('car',ico('parts')+'整备','flat')+btn('drive',x.done?'发车 '+ico('arrow'):'待发车','primary',!x.can)+'</div></div>'
}
function radioBar(label){return '<div class="radio"><span class="live"></span><b>'+label+'</b><i></i><small>FM '+(86.7+zone(S)*1.4).toFixed(1)+'</small></div>'}
function portrait(who){let n=['邵黎','阿禾','老蒲','何满','梁澄','姜苇','顾舟','你'].indexOf(who);if(n===-1)n=8;return '<span class="portrait" style="background-position:'+(n%3*50)+'% '+(Math.floor(n/3)*50)+'%"></span>'}
function storyPage(echo){
 let e=story(S),j=S.choices[S.i],pick=e.choices[j],stars=S.stars.at(-1);
 let scene=picture(zone(S),'storyscene',header()+'<div class="cap">'+(echo?'通话记录　/　'+e.who:'<strong>'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</strong>　'+S.run[4]+' m　车损 '+S.run[0]+'　油 +'+S.run[1]+'　件 +'+S.run[2]+(S.run[0]>=5?'　余时 −2':''))+'</div>');
 return scene+'<article class="letter '+(echo?'echo':'')+'"><div class="caller">'+portrait(e.who)+'<div>'+radioBar(e.who)+'<h2>'+e.title+'</h2></div></div><p>'+(echo?pick[1]:e.body)+'</p>'+(echo?'<div class="ink">'+pick[0]+'</div><div class="change">'+delta(S.last)+'</div><div class="stamp">已记录</div>':'')+'</article><div class="choices">'+stats()+(echo?btn('advance',(S.i===95?'接通渡口电台':'打开后备厢')+ico('arrow'),'primary wide'):e.choices.map(([a,b,d],i)=>{let why=gate(S,i);return btn('choose:'+i,'<i class="press">'+('ABC'[i])+'</i><strong>'+a+'</strong><span>'+delta(d)+'</span><small>'+(why||ico('arrow'))+'</small>','option',!!why)}).join(''))+'</div>'
}
function gauge(){
 let ticks='';
 for(let i=0;i<=30;i++){let angle=-125+i*250/30,c=i%5===0;
 ticks+='<path d="M60 12v'+(c?9:4)+'" stroke="'+(i>=24?'#f4663e':'#f9e7bd')+'" stroke-width="'+(c?2.8:1.2)+'" transform="rotate('+angle+' 60 60)"/>'}
 return '<div class="gauge"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="55" fill="#152e30" stroke="#070f10" stroke-width="3"/><circle cx="60" cy="60" r="52" fill="none" stroke="#ae946a" stroke-width="1"/>'+ticks+'<g id="needle"><path d="M60 10 55 25 65 25Z" fill="#ff6338"/></g></svg><b id="speed">0</b><em>km/h</em></div>'
}
function cockpit(endless){
 return '<div class="world"><canvas id="roadway" aria-label="驾驶公路"></canvas><div class="racehud">'+gauge()+'<div class="ribbon"><div class="mile"><b id="rplace">'+(endless?'无尽驾驶':regions[zone(S)])+'</b><small id="dist">0 m</small></div><div id="progress"><i></i></div></div>'+metal('pause','pause','暂停')+'</div><div id="jump"></div><div class="meters"><span id="life"></span><span id="loot"></span></div></div><div class="pedals"><button data-key="left" aria-label="向左"><i></i></button><button data-key="brake" aria-label="刹车"><i></i><b>刹车</b></button><button data-key="right" aria-label="向右"><i></i></button></div>';
}
function bindCargo(){
 let el=$('.lots'),drag;
 if(!el)return;
 const release=()=>{document.querySelector('.lift')?.remove();document.querySelectorAll('.aim,.bad').forEach(t=>t.classList.remove('aim','bad'));drag=null};
 el.onpointerdown=e=>{let b=e.target.closest('.lot');if(!b||drag||!e.isPrimary||b.classList.contains('packed'))return;
 let j=+b.dataset.a.split(':')[1];drag={id:e.pointerId,j,ox:e.clientX,oy:e.clientY,spin:sel===j?turn:0};el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;
 if(!drag.node&&Math.hypot(e.clientX-drag.ox,e.clientY-drag.oy)>7){let l=packing(S).lots[drag.j];let n=document.createElement('div');n.className='lift '+l.key;n.innerHTML=piece(l,drag.spin);document.body.append(n);drag.node=n}
 if(!drag.node)return;
 const a=[...document.querySelectorAll('.slot')],r=a[0].getBoundingClientRect(),pitch=a[1].getBoundingClientRect().left-r.left;
 let x=e.clientX,y=e.clientY-(e.pointerType==='touch'?32:0);drag.node.style.cssText='left:'+x+'px;top:'+y+'px';
 let u=Math.round((x-r.left-r.width/2)/pitch),v=Math.round((y-r.top-r.height/2)/pitch);
 a.forEach(s=>s.classList.remove('aim','bad'));drag.pos=-1;
 if(u<0||v<0||u>4||v>3)return;
 const pts=shape(packing(S).lots[drag.j].sid,drag.spin),anchor=u+5*v-pts[0][0],fit=u>=pts[0][0]&&packing(S,[...S.pack,[drag.j,drag.spin,anchor]]);
 for(const [dx,dy] of pts)a[anchor+dx+dy*5]?.classList.add(fit?'aim':'bad');if(fit)drag.pos=u+5*v};
 el.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.node){const index=drag.j;release();beep();pick(index);return}e.preventDefault();let {pos,j,spin}=drag;release();if(pos>=0){sel=j;turn=spin;place(pos)}else notice('换个空位，或先旋转货物')};el.onpointercancel=release
}

function piece(l,t){
 const p=shape(l.sid,t),w=1+Math.max(...p.map(v=>v[0])),h=1+Math.max(...p.map(v=>v[1]));
 return '<svg viewBox="0 0 '+w*12+' '+h*12+'" class="shape">'+p.map(([x,y],i)=>'<rect x="'+(x*12+.5)+'" y="'+(y*12+.5)+'" width="11" height="11" rx="2" fill="currentColor"/>'+(i?'':'<circle cx="'+(x*12+6)+'" cy="'+(y*12+6)+'" r="2.5" fill="#fff9d2"/>')).join('')+'</svg>'
}
function cargoPage(){
 const c=packing(S),lots=c.lots;
 return picture(12,'cargohero',header()+'<div class="land"><strong>装载补给</strong><small>载重 '+c.mass+' / '+c.max+'　免耗 '+c.free+'</small></div>')+'<div class="cargo">'+stats()+'<div class="row mission"><b>'+(sel<0?'点货物可卸下':'拖入'+lots[sel].name+'，或点空格放下白点')+'</b>'+btn('rotate',ico('rotate')+'旋转','textbtn',sel<0)+'</div><div class="holdwrap"><div class="hold">'+c.grid.map((v,i)=>btn('cell:'+i,v===-2?'×':v===-1?'':sprite(lots[v].key),v<0?'slot '+(v===-2?'hole':''):'slot filled '+lots[v].key,v===-2)).join('')+'</div></div><div class="lots">'+lots.map((l,i)=>{let inside=c.grid.includes(i);return btn('lot:'+i,piece(l,i===sel?turn:0)+'<b>'+names[l.key]+' +'+l.amount+'</b><small>'+(inside?'已装 · 卸下':l.name)+'</small>','lot '+l.key+(sel===i?' selected':'')+(inside?' packed':''))}).join('')+'</div><div class="row loadbar"><span>'+(c.extra?'下段多耗 '+c.extra+' 油':'下段无额外油耗')+'</span>'+btn('load',S.pack.length?'锁紧出发 '+ico('arrow'):'空车离开','primary')+'</div></div>'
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
 return picture(won?15:zone(S),'endingpic','<div class="cap">NO. '+pad(S.i+1)+'　/　'+regions[zone(S)]+'</div>')+'<article class="letter end"><div class="eyebrow">'+(won?'驶向北岸':'旅途暂歇')+'</div><h2>'+S.end+'</h2><p>'+S.why+'</p>'+lamps()+'<div class="summary"><b>'+((S.odo||0)/1000).toFixed(1)+' km</b><b>人情 '+S.trust+'</b><b>记录 '+S.signal+'</b></div></article><div class="choices">'+btn('journal','回看沿途手记','flat wide')+btn(won?'again':'rewind',won?'再走一条路':'回到本章起点','primary wide')+btn('home','返回封面','flat wide')+'</div>'
}
function render(){
 if(driver)return;
 let stage=home?'home':S.stage,changed=stage!==last;
 if(stage==='driving'){race(false,true);return}
 root.className='screen '+stage+(changed?' appear':'');last=stage;
 root.innerHTML=({home:startPage,road:routePage,story:()=>storyPage(false),echo:()=>storyPage(true),cargo:cargoPage,relay:relayPage,workshop, end:ending})[stage]();
 if(stage==='cargo')bindCargo();
 if(stage==='road')Roads.bind($('#board'),road(S).map,S.path,p=>{if(!check())return;S.path=p;persist();render()})
}
function play(op,a){
 if(!check()||!Fog.step(S,op,a))return false;
 if(S.stage==='cargo'){sel=0;turn=0}
 close();persist();if(S.stage==='driving')race(false,false);else render();return true
}

function settings(){
 panel('行车菜单','<div class="menulist">'+(S&&!home?btn('journal',ico('book')+'旅途手记')+btn('home',ico('map')+'返回封面'):'')+btn('sound',ico(muted?'off':'sound')+(muted?'开启音效':'关闭音效'))+btn('export','导出存档','',!S)+btn('import','导入存档')+(S?btn('reset','重新出发','danger'):'')+'</div><p class="small">'+(memory?'无法写入本地，请及时导出。':'自动保存至当前设备和浏览器。')+'主备入口不互通，切换前导出，在新入口导入。驾车中途退出会从本段起点重开。</p><footer>雾线以北　·　v1.0.0</footer>')
}
function guide(){
 panel('公路手册','<h3>驾驶房车</h3><p>按住左右键转向，或在路面左右拖动。无尽模式每 3 件修 1 点，每 4 油得一层护盾，最多一层。遇到急弯和车流，按住刹车减速。电脑可用方向键或 A、D 转向，空格刹车。撞击会伤车，贴近擦过可累计险避。单段车损不超过 2 得一星，无损再得一星，拾取两件补给或险避两次再得一星。</p><h3>手绘路书</h3><p>从房车出发，点亮相邻路口或沿线滑动，按顺序经过数字站，再到橙旗。不能重走，点上一个路口可撤回。同号站任选一个。直行桥不能转弯，弯道路标必须转向。锁门要先拿扳手。</p><p>每段基础用油 2，每行进 4 步再用 1，不足 4 步按 4 步算。油桶补 2 油，扳手补 1 零件，碎石伤车。双数路段多耗 1 油，第 33 段起每组四段的第三段也多耗 1 油。每三段用 1 余时。路书已计入天气、载重和改装。油量低时去整备呼救。</p><h3>停车补给</h3><p>选货物，可直接拖进后备厢，也可点旋转改变方向，再点空格安放白点。点放好的货物可卸下。车厢上限 14 格，超过免耗重量后，每多装 1 至 3 格多耗 1 油。每站结算一次，补给转入车上。</p><h3>白灯渡口</h3><p>车况或余时归零，旅程就会中断。单段碰撞损耗达到 5 会因拖车再扣 2 余时。每到一座中继站，旋转导线点亮所有接头。北段第 7 至 10 章接通四灯，人情达到 185 且记录达到 190，有机会带全队一起过海。</p>'+btn('close','记住了','primary wide'))
}
function garage(){
 panel('路边整备','<p>燃油 '+S.fuel+'/30　车况 '+S.hp+'/30　零件 '+S.parts+'/9<br>余时 '+S.time+'/24　人情 '+S.trust+'　记录 '+S.signal+'</p><div class="menulist">'+btn('repair','换 1 零件　修复 3 车况','',S.hp>=30||!S.parts)+btn('tow',S.called?'本段已呼救':'呼救　余时 −3　燃油 +7','',S.time<=3||S.called||S.fuel>10)+btn('clear','擦除整条路线','',!S.path.length)+(S.fuel<=10?btn('stop','停下等雾散','danger'):'')+'</div><p class="small">油量不高于 10 且余时大于 3 时，每段可呼救一次。'+(S.extra?'本段载重额外耗油 '+S.extra+'。':'')+'</p>'+upgrades.map(([t],i)=>'<div class="row spec">'+t+'<b>'+'●'.repeat(S.up[i])+'○'.repeat(3-S.up[i])+'</b></div>').join(''))
}
function journal(){
 panel('旅途手记','<p>已驶过 '+((S.odo||0)/1000).toFixed(1)+' 公里　险避 '+(S.near||0)+' 次<br>驾驶星章 '+(S.stars||[]).reduce((a,b)=>a+b,0)+' / 288　人情 '+S.trust+'　电台记录 '+S.signal+'　修车 '+S.repairs+' 次</p>'+lamps()+'<div class="roadlist">'+regions.map((z,i)=>'<div class="'+(zone(S)===i?'now':zone(S)>i?'passed':'')+'">'+pad(i+1)+'　'+z+'</div>').join('')+'</div><h3>一路上的人</h3>'+(S.choices.map((a,i)=>{let e=Fog.stories[i];return '<details><summary>'+pad(i+1)+'　'+e.title+' · '+e.who+'</summary><p>'+e.choices[a][0]+'。'+e.choices[a][1]+'</p></details>'}).reverse().join('')||'<p>旅程刚刚开始。沿路收到的回音会留在这里。</p>'))
}
function pick(i){
 const idx=S.pack.findIndex(v=>v[0]===i);
 if(idx>=0){turn=S.pack[idx][1];S.pack.splice(idx,1);persist()}else if(sel===i){turn=(turn+1)%4}else turn=0;
 sel=i;render()
}
function place(i){
 const c=packing(S);if(c.grid[i]>=0){pick(c.grid[i]);return}
 if(sel<0)return notice('先选一件补给');
 const l=c.lots[sel],pos=i-shape(l.sid,turn)[0][0],arr=[...S.pack,[sel,turn,pos]];
 if(!packing(S,arr)||i%5<shape(l.sid,turn)[0][0])return notice(c.mass+l.mass>14?'超载了，先卸下一件':'这里放不下，换个位置或旋转');
 S.pack=arr;sel=c.lots.findIndex(l=>!arr.some(p=>p[0]===l.id));turn=0;beep('switch');persist();render()
}
function pause(){
 if(!driver||paused||conflict)return;driver.pause(true);paused=true;
 panel('靠边停车','<p>按住左右键转向，或在路面拖动。刹车减速避开路障，收集沿路补给。'+(arcade?'无尽模式每捡 3 件修 1 点车况，每捡 4 油获得一层护盾。':'')+'</p>'+btn('unpause','继续驾驶','primary wide')+btn('quit',arcade?'结束挑战，返回封面':'暂离旅程，保留路书','wide soft'),true)
}
function destroy(){driver?.destroy();driver=null;paused=false}
function complete(run){
 destroy();close();if(conflict)return;
 const {hits,oil,parts,near,distance}=run;
 if(!arcade){play('park',[hits,oil,parts,near,distance].map(Math.round));return}
 let prev=Number(get(bestKey))||0;if(distance>prev)put(bestKey,''+distance);
 root.className='screen arcadeend';root.innerHTML=picture(14,'endingpic','<div class="cap">无尽驾驶　/　旅程结束</div>')+'<article class="letter end"><div class="eyebrow">'+(distance>prev?'新的里程纪录':'本次里程')+'</div><h2>'+distance+' m</h2><p>最佳里程　'+Math.max(prev,distance)+' 米<br>险避 '+near+'　拾油 '+oil+'　零件 '+parts+'</p></article><div class="choices">'+btn('arcade','再跑一趟','primary wide')+btn('home','回到封面','flat wide')+'</div>';
}
function race(endless,restored){
 destroy();close();arcade=endless;let hp=endless?8:S.hp;
 root.className='screen racing';root.innerHTML=cockpit(endless);
const speed=$('#speed'),dist=$('#dist'),life=$('#life'),loot=$('#loot'),bar=$('#progress i'),place=$('#rplace'),jump=$('#jump');
 let nt,warned=false;function flash(t){jump.textContent=t;jump.classList.remove('flash');void jump.offsetWidth;jump.classList.add('flash');clearTimeout(nt);nt=setTimeout(()=>jump.classList.remove('flash'),1400)}
 const io={seed:endless?rand():S.seed,i:endless?0:S.i,weather:endless?0:weather(S),route:endless?[]:S.route,endless,hp,
 onFinish:run=>{clearTimeout(nt);complete(run)},
 onHud:x=>{
 if(!endless&&!warned&&x.hits>=5){warned=true;flash('拖车耽搁　余时 −2')}const healthy=Math.max(0,hp-x.hits),low=healthy<=3;
 speed.textContent=Math.round(x.speed);$('#needle').setAttribute('transform','rotate('+(-125+Math.min(x.speed,140)*250/140)+' 60 60)');
 dist.textContent=String(Math.round(x.distance)).padStart(5,'0')+' m';life.innerHTML=sprite('hp')+'<b>'+healthy+'</b><i style="--pct:'+healthy/hp*100+'%"></i>'+(x.shield?'<em>盾</em>':'');
 life.classList.toggle('red',low);loot.innerHTML=sprite('fuel')+x.oil+sprite('parts')+x.parts+'<span>险避 '+x.near+'</span>';
 bar.style.width=100*x.progress+'%';if(endless)place.textContent=regions[x.zone||0]},
onSound:k=>beep(k)
 };
 driver=Drive.start($('#roadway'),io);
 document.querySelectorAll('[data-key]').forEach(b=>{
 const ctl=(v,e)=>{e.preventDefault();if(!driver)return;b.classList.toggle('down',v);driver.control(b.dataset.key,v)};
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);ctl(true,e)};b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>ctl(false,e);
 });flash('按住左右转向 · 刹车避让');if(restored)pause()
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
 case 'resume':home=false;sel=S.stage==='cargo'?Fog.cargo(S).lots.findIndex(l=>!S.pack.some(a=>a[0]===l.id)):0;turn=0;render();break;
 case 'rewind':S=Fog.replay(S.seed,S.log.slice(0,S.checkpoint));persist();render();break;
 case 'arcade':race(true,false);break;
 case 'pause':pause();break;
 case 'unpause':close();paused=false;driver?.pause(false);break;
 case 'quit':destroy();case 'home':close();home=true;render();break;
 case 'guide':guide();break;
 case 'menu':settings();break;
 case 'sound':muted=!muted;put(K+'.mute',muted?'1':'0');beep('switch');settings();break;
 case 'close':close();break;
 case 'journal':journal();break;
 case 'car':garage();break;
 case 'hint':notice(Roads.hint(road(S).map,S.path));break;
 case 'undo':S.path.pop();persist();render();break;
 case 'clear':S.path=[];close();persist();render();break;
 case 'repair':if(play('repair')){beep('parts');garage()}break;
 case 'tow':if(play('tow'))notice('接应车送来了 7 油');break;
 case 'stop':ask('留在原地','这会结束本次旅程，可从本章起点再试。','retire','停下');break;
 case 'retire':play('retire');break;
 case 'drive':{let x=road(S);if(x.hit>=S.hp||x.delay>=S.time)ask('风险过高','按当前路线行驶会中断旅程。可以先整备或改线。','risk','仍然发车');else play('drive',S.path);break}
 case 'risk':play('drive',S.path);break;
 case 'choose':if((story(S).choices[i][2].hp||0)+S.hp<=0||(story(S).choices[i][2].time||0)+S.time<=0)ask('最后的余量','这项决定会耗尽车况或余时。','riskchoice:'+i,'确认选择');else play('choice',i);break;
 case 'riskchoice':play('choice',i);break;
 case 'advance':play('advance');break;
 case 'rotate':turn=(turn+1)%4;render();break;
 case 'lot':pick(i);break;
 case 'cell':place(i);break;
 case 'load':if(!S.pack.length||!packing(S).delta.fuel&&S.fuel<8)ask('补给提醒','还没有装燃油，下一段可能需要呼救。','leave','继续离开');else play('load',S.pack);break;
 case 'leave':play('load',S.pack);break;
 case 'tile':if(!S.dial.length)S.dial=Fog.relay(S).arr.map(()=>0);S.dial[i]=(S.dial[i]+1)%4;persist();beep(circuit(S).done?'oil':'switch');render();break;
 case 'skip':ask('放弃这座中继站','只能获得 2 油，错过此站的电讯和灯号。','nosend','放弃信号');break;
 case 'nosend':play('tune',null);break;
 case 'send':play('tune',S.dial);break;
 case 'fit':play('fit',i);break;
 case 'refresh':location.reload();break;
 case 'export':{let el=document.createElement('a');el.download='雾线以北-第'+pad(S.i+1)+'段.json';el.href=URL.createObjectURL(new Blob([JSON.stringify(Fog.save(S))],{type:'application/json'}));el.click();setTimeout(()=>URL.revokeObjectURL(el.href),1500);break}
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