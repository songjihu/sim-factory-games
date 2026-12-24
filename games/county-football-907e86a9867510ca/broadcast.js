const BROADCAST=(()=>{
 let close=null,speed=1,view=0
 const safe=x=>String(x??'').replace(/[<>&"']/g,c=>`&#${c.charCodeAt(0)};`)
 const team=(n,home,mine)=>`<div class="teamSide"><span class="strip ${home?'orange':'blue'}"></span><b>${safe(n)}</b><small>${mine?'我方':'对手'} · ${home?'主':'客'}</small></div>`
 const keys=['跟拍','全景','边线']
 function start(s,index,{save,exit,guard,replay=false}){
  if(close)close()
  const f=s.fx[index],mine=f.home===s.club
  if(!replay&&!f.tv){f.tv=true;f.calls=[];save()}
  const app=document.querySelector('#app')
  let nodes=replay?f.res.nodes:ENGINE.forecast(s,index).nodes
  let timeline=nodes.map((n,i)=>i)
  if(replay){timeline=timeline.filter(i=>nodes[i].type==='goal');if(!timeline.length)timeline=nodes.map((_,i)=>i).filter(i=>nodes[i].type==='save');if(!timeline.length)timeline=[nodes.findIndex(n=>n.type==='miss')].filter(i=>i>=0);if(!timeline.length)timeline=[0]}
  let ti=0,t=0,halt=false,ended=false,paused=false,last=0,raf,active=true,draw=null,failed=false,previous='',scorePrev='',lastFrame=0
  const root=document.createElement('section');root.className='tv'
  root.innerHTML=`<div class="tvhead"><div class="network"><i></i>${replay?'精彩回看':safe(f.label)}　${safe(DATA.weathers[f.weather].name)}</div><b id="clock3">00′</b><span id="camLabel">3D · 转播</span></div>
  <div class="scoreline">${team(f.homeName,true,mine)}<strong id="goals3">0 : 0</strong>${team(f.awayName,false,!mine)}</div>
  <div class="viewport"><div id="stage3" aria-label="足球场三维比赛画面"></div><div id="hud3"></div><div class="stamp3"></div><div class="pausedText">已暂停</div><div id="timeline3"></div></div>
  <div class="tvpanel"></div><div class="tvbar">
   <button data-tv="pause">暂停</button><button data-tv="speed">${speed}×</button>
   <button data-tv="angle">${keys[view]} ↻</button><button data-tv="skip">${replay?'退出回看':'到中场'}</button></div>`
  app.replaceChildren(root)
  const $=sel=>root.querySelector(sel)
  const panel=$('.tvpanel'),stage=$('#stage3'),bar=$('.tvbar'),clock=$('#clock3'),goals=$('#goals3'),hud=$('#hud3'),line=$('#timeline3'),stamp=$('.stamp3')
  function fallback(){
   if(failed)return
   failed=true;stage.innerHTML='<div class="fallback3">设备未启用 3D，已切换图文直播</div>'
   $('#camLabel').textContent='图文';$('[data-tv=angle]').disabled=true
  }
  try{if(!window.PITCH3D)fallback();else draw=PITCH3D.open(stage,f)}catch(e){console.warn(e);fallback()}
  function stop(){active=false;cancelAnimationFrame(raf);root.onclick=null;close=null}
  close=stop
  const command=(a,v,label)=>`<button data-tv="${a}" data-id="${v}">${label}</button>`
  function compute(){nodes=ENGINE.forecast(s,index).nodes}
  function finish(){
   if(ended)return
   if(replay){stop();exit();return}
   if(guard()){stop();return}
   if(!f.order)f.order=autoOrder()
   const result=ENGINE.playFixture(s,index)
   nodes=result.nodes;save();ended=true;halt=false;ti=11;t=9.24;paused=false;root.classList.remove('frozen')
   update(true);cancelAnimationFrame(raf)
  }
  function autoOrder(){
   const [a,b]=nodes[5].after,lead=mine?a-b:b-a
   return lead>0?'hold':lead<0?'push':'stay'
  }
  function half(){
   halt=true;ti=5;t=0;previous='';update(true)
  }
  function restart(order){
   halt=false;f.order=order;compute();save();ti=6;t=0;last=0;previous=''
  }
  function step(dt){
   if(halt){t+=dt;if(t>=7.5)restart(autoOrder());return}
   const n=nodes[timeline[ti]],pre=n.key?4.6:1.45
   t+=dt
   if(t>=pre+(n.type==='goal'?5.27:4.6)){
    if(ti===timeline.length-1){finish();return}
    if(!replay&&ti===5){half();return}
    ti++;t=0;previous=''
   }
  }
  const pickHint=o=>`${o.gain>0?'+':''}${o.gain}　${o.charge?'冲刺':'省力'}${o.read?' · 被识破':o.weather?' · 湿滑':ixHint(o)}`
  const ixHint=o=>timeline[ti]===11?'':(' · 后续'+(o.next>0?'+':'')+o.next)
  function update(force=false){
   if(!active)return
   const ix=timeline[ti],n=nodes[ix],d=n.duel,pre=n.key?4.6:1.45
   const reveal=ended||halt||t>=pre+(n.type==='block'?3.24:n.lane===4?3.8:3.57)
   const choosing=!halt&&!ended&&!replay&&d&&t<pre&&!d.explicit
   if(!failed&&draw&&(force||!paused)){
    try{if(!draw(n,ended||halt?pre+4.44:t,view))fallback()}catch(e){console.warn(e);fallback()}
   }
   const score=(reveal?n.after:[n.hs,n.as]).join(' : ')
   if(scorePrev!==score){goals.textContent=score;scorePrev=score}
   clock.textContent=ended?'终场':halt?'中场':String(n.min).padStart(2,'0')+'′'
   const sceneKey=[ix,halt,ended,!!choosing,reveal,d?.explicit,view].join('-')
   if(choosing)line.style.background='#ffc066';else line.style.background='#6fd6b0'
   const pct=halt?1-t/7.5:choosing?1-t/pre:ended?1:(ti+Math.min(1,t/(pre+4.65)))/timeline.length
   line.style.transform=`scaleX(${Math.max(0,pct)})`
   if(previous===sceneKey)return
   previous=sceneKey
   const our=(n.side==='h')===mine
   hud.innerHTML=`<i class="strip ${n.side==='h'?'orange':'blue'}"></i>${safe(n.team)}　${reveal?{goal:'进球',miss:'偏出',save:'扑救',block:'被断'}[n.type]:choosing?'推进中':n.kind||MATCHDAY.labels[n.lane]}`
   stamp.textContent=ended?'全场结束':halt?'中场休息':reveal&&n.type==='goal'?'球进了！':''
   stamp.hidden=!stamp.textContent
   bar.hidden=ended;bar.querySelector('[data-tv=skip]').textContent=replay?'退出回看':halt||ix>5?'至终场':'到中场'
   if(ended){
    const end=f.comp==='league'?'':`${f.myG===f.oppG?'点球决胜 · ':''}${f.winner===s.club?'晋级':'出局'}　`
    panel.innerHTML=`<div class="tvrow"><b>${end}${f.myG>f.oppG?'拿下比赛':f.myG===f.oppG?'常规时间战平':'遗憾落败'}</b><small>亲自指挥 ${f.manual} 次</small></div><div class="tvopts">${command('replay','','精彩回看')}${command('after','','赛后战报　→')}</div>`
   }else if(halt){
    const o=autoOrder()
    panel.innerHTML=`<div class="tvrow"><b>下半场怎么踢？</b><small>助教将${o==='push'?'抢攻':o==='hold'?'收缩':'保持'}</small></div><div class="tvopts">${command('order','push','抢攻<small>机会多 · 费体力</small>')}${command('order','stay','保持<small>延续节奏</small>')}${command('order','hold','收缩<small>减速 · 省体力</small>')}</div>`
   }else if(choosing){
    panel.innerHTML=`<div class="tvrow"><b>${our?'进攻':'防守'} · ${safe(d.leader)} ${d.skill} ${d.value}</b><small>冲刺 ${d.energy}　不点自动</small></div><div class="question">${d.question}</div>
    <div class="tvopts">${d.opts.map((o,k)=>command('call',k,`${o.name}<small>${pickHint(o)}</small>`)).join('')}</div>`
   }else{
    const title=reveal?(n.extra||['射门偏出','射门被扑','攻破球门','拦截成功'][['miss','save','goal','block'].indexOf(n.type)]):d?`${d.explicit?'指令':'助教'} · ${d.opts[d.choice].name}`:our?'我方组织进攻':'对手发起进攻'
    panel.innerHTML=`<div class="tvrow"><b>${safe(title)}</b><small>${replay?'精彩回看':`${ix<6?'上半场':'下半场'}　${ix+1} / 12`}</small></div><div class="narrative">${safe(reveal?n.text:(n.name+' 正在寻找起脚空间。'))}</div>
    <small>${replay?'回看不会改变结果':reveal?`射门 ${nodes.slice(0,ix+1).filter(a=>a.side==='h'&&a.type!=='block').length} : ${nodes.slice(0,ix+1).filter(a=>a.side==='a'&&a.type!=='block').length}　·　我方剩余冲刺 ${n.energy}`:d?`本次${our?'进攻':'防守'}修正 ${d.opts[d.choice].gain}　·　${ix===11?'最后一击':'下一回合修正 '+d.opts[d.choice].next}`:'助教自动指挥，关键球可一键介入'}</small>`
   }
  }
  root.onclick=e=>{
   e.stopPropagation()
   const b=e.target.closest('[data-tv]')
   if(!b||!active)return
   if(guard()){stop();return}
   const a=b.dataset.tv,v=b.dataset.id
   if(a==='after'){stop();exit();return}
   if(a==='replay'){stop();start(s,index,{save,exit,guard,replay:true});return}
   if(a==='pause'){paused=!paused;root.classList.toggle('frozen',paused);b.textContent=paused?'继续':'暂停';last=0}
   if(a==='speed'){speed=speed===1?1.5:speed===1.5?2:1;b.textContent=speed+'×'}
   if(a==='angle'){view=(view+1)%3;b.textContent=keys[view]+' ↻'}
   if(a==='call'){
    const i=timeline[ti]
    if(!halt&&nodes[i].key&&t<4.6){f.calls[i]=+v;compute();save()}
   }
   if(a==='order'&&halt){restart(v);paused=false;root.classList.remove('frozen');bar.querySelector('[data-tv=pause]').textContent='暂停'}
   if(a==='skip'){
    if(replay||halt||ti>=6){finish();return}
    half()
   }
   update(true)
  }
  function tick(now){
   if(!active||ended||!root.isConnected){cancelAnimationFrame(raf);return}
   if(!paused&&!document.hidden){
    const delta=last?Math.min(.24,(now-last)/1000):0
    if(now-lastFrame>=1000/48){step(delta*speed);update();last=now;lastFrame=now}
   }else last=0
   if(active&&!ended)raf=requestAnimationFrame(tick)
  }
  update(true);raf=requestAnimationFrame(tick)
 }
 return {start,stop:()=>close?.()}
})()