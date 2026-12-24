// 决策与三维镜头共用一条时间线。每个回合独立取样，指令不会重掷此前的比赛。
const MATCHDAY=(()=>{
 const moments=[3,12,21,30,39,45,54,63,72,81,88,92]
 const plays=[
 ['边卫压过中线，身后露出空当','直塞身后','换边再打',0,3,'速度'],
 ['前点有人接应，后点正在包抄','抢打前点','传向后点',1,2,'意识'],
 ['对方门将站位靠前','直接吊射','横传空位',4,0,'射门'],
 ['禁区前沿有一条狭窄的通道','撞墙突破','拉开宽度',0,1,'技术'],
 ['中卫转身偏慢，边路有速度','下底倒三角','弧顶远射',1,4,'速度'],
 ['对手防线回收，肋部有空隙','内切打门','回做中场',3,0,'技术'],
 ['反击三打三，边锋已启动','斜长传','中路推进',2,3,'传球'],
 ['中场抢断，对手还没落位','纵向提速','短传稳住',0,3,'体能'],
 ['边锋吸引两人，弧顶没人看','横敲远射','传后点',4,2,'射门'],
 ['对方前锋正在找身后空间','上抢持球人','后撤封线',0,1,'防守'],
 ['边路一对一，禁区有高点','封堵传中','盯紧中锋',1,2,'速度'],
 ['对手在弧顶摆出远射姿势','冲出封堵','保护禁区',4,3,'意识'],
 ['对方连续短传，试图撕开中路','卡断回传','守住肋部',3,0,'防守'],
 ['反击袭来，两翼同时插上','围堵中路','退回禁区',0,2,'体能'],
 ['对手准备长传换边','扑向接应点','收紧后点',2,1,'意识'],
 ['禁区有两人包抄，传球人抬头','出击摘球','守住近角',1,4,'防守'],
 ['前腰背身拿球，等待队友套边','贴身施压','封住外线',3,1,'技术'],
 ['边锋带球往中路切，边卫插上','双人包夹','跟住套边',3,2,'速度']
 ]
 const labels=['直塞穿透','边路倒三角','斜传后点','内切配合','外围起脚']
 const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
 function run(s,H,A,fx,xg){
  const home=fx.home===s.club, mine=home?0:1,teams=[H,A],his=1-mine
  const ps=s.lineup.map(id=>s.squads[s.club].find(p=>p.id===id))
  const average=ps.reduce((a,p)=>a+p.fit,0)/11
  const seed=(s.seed^Math.imul(s.year*32+s.week+1,931157)^Math.imul(s.fx.findIndex(f=>f.label===fx.label)+3,328013)^s.rc)>>>0
  let state=seed
  const rng=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const nodes=[],score=[0,0],shots=[0,0],target=[0,0],cards={h:[],a:[]},injuries=[],scorers={h:[],a:[]},dismissed=[[],[]]
  const seq=[0,0,0,1,1,1]
  for(let k=5;k>0;k--){let j=Math.floor(rng()*(k+1));[seq[j],seq[k]]=[seq[k],seq[j]]}
  let cost=0,momentum=0,last=-1,manual=0,energy=3,carry=0
  for(let i=0;i<12;i++){
   const min=moments[i], key=i%2===1, side=key?seq[i>>1]:1-seq[i>>1],attacking=side===mine
   const tag=side?'a':'h',other=1-side,lead=score[mine]-score[his]
   const cardSide=rng()<.5?0:1,ck=cardSide?'a':'h',injRoll=rng(),cardRoll=rng(),redRoll=rng(),who=rng()
   const position=ps.filter((p,j)=>!dismissed[mine].includes(j)&&p.pos===(attacking?'FW':'DF')),leader=position[Math.floor(rng()*position.length)]||ps[5]
   const list=teams[side].players||[],possible=list.map((p,j)=>[p,j]).filter(([p,j])=>p.pos!=='GK'&&!dismissed[side].includes(j))
   const forwards=possible.filter(([p])=>p.pos==='FW'), pool=rng()<.65&&forwards.length?forwards:possible
   const [striker,slot]=pool[Math.floor(rng()*pool.length)]||[{name:teams[side].name+'前锋'},9]
   const line=plays[Math.floor(rng()*9)+(attacking?0:9)]
   const skill=leader.a[['速度','体能','技术','传球','射门','防守','意识'].indexOf(line[5])]
   const fit=Math.round(Math.max(8,average-i*1.15-cost))
   const road=rng()<.5?0:1,rain=[2,3,5].includes(fx.weather),pressure=fx.ref===2
   const mod=clamp(Math.round((skill-teams[his][attacking?'def':'att'])*.36)+(fit<73?-5:1),-9,9)
   const plan=(j)=>{
    const lane=line[3+j],high=j===0,read=lane===last,weather=rain&&(lane===0||lane===3)
    let gain=(high?10:3)+(road===j?6:-3)+(high?mod:0)-(read?7:0)-(weather?4:0)-(high&&pressure&&!attacking?3:0)
    if(!energy&&high)gain-=16
    const charge=high?1:0
    const next=high?(attacking?-3:4):(attacking?3:-1)
    return {name:line[1+j],lane,gain,next,charge,read,weather}
   }
   const opts=[plan(0),plan(1)]
   const recommended=Number(!energy||fit<65||opts[1].gain>opts[0].gain||(!attacking&&lead>=1&&i<8&&energy<=1)||(attacking&&lead>0&&i<11&&energy<2))
   const pick=fx.calls?.[i],explicit=key&&(pick===0||pick===1),choice=explicit?pick:recommended
   const focus=key?opts[choice]:null, lane=focus?.lane??Math.floor(rng()*5)
   const order=i<6?'stay':fx.order||'stay'
   const factor=order==='push'?(attacking?1.56:1.35):order==='hold'?(attacking?.52:.68):1
   // 高级别对手能限制强队的空当，亚冠还会增加反击投入。
   const pressureLevel=fx.comp==='acl'?1.15:[0,.1,.34,1][s.teams[s.club].tier]
   const raw=side?xg.a:xg.h
   const expectation=attacking?raw-pressureLevel*(Math.max(0,raw-1.48)*.42+raw*.054):raw+pressureLevel*.26
   const base=expectation/6*factor*Math.pow(.68,dismissed[side].length)
   const quality=clamp(base+(attacking?1:-1)*((focus?focus.gain-7:0)+carry+momentum)/100,.025,.74)
   const roll=rng(),path=rng(),flank=rng()<.5?-1:1
   const type=roll<quality?'goal':roll<quality+(1-quality)*.32?'save':roll<quality+(1-quality)*.63?'miss':'block'
   const name=striker.name, team=teams[side].name
   const note=type==='goal'?name+' 破门！':type==='save'?name+' 起脚，门将飞身扑出！':type==='miss'?name+' 射门偏出立柱。':name+' 在禁区前被拦截。'
   const kind=!key&&((min===21&&path>.28)||(min===72&&path<.56))?'角球':!key&&((min===39&&path>.46)||(min===88&&path<.44))?'任意球':min===3?'开场推进':''
   const n={min,kind,side:tag,type,lane,flank,slot,name,team,path,key,hs:score[0],as:score[1],text:team+' · '+note,off:[...dismissed[0],...dismissed[1].map(x=>x+11)]}
   if(key){
    n.duel={attacking,question:line[0],leader:leader.nm,skill:line[5],value:skill,fit,energy,opts,choice,recommended,explicit,lead,carry}
    if(explicit)manual++
    if(focus.charge){cost+=energy?2:5;energy=Math.max(0,energy-1)}
    last=lane
   }
   if(type!=='block')shots[side]++
   if(type==='goal'||type==='save')target[side]++
   if(type==='goal'){score[side]++;scorers[tag].push(name)}
   const roster=teams[cardSide].players||[],candidate=roster.map((p,j)=>j).filter(j=>roster[j].pos!=='GK'&&!dismissed[cardSide].includes(j))
   const j=candidate[Math.floor(who*candidate.length)]
   if(j!=null&&cardRoll<.052*(pressure?1.4:fx.ref===0?.7:1)*(cardSide===mine&&s.tac.press==='high'?1.35:1)){
    const player=roster[j].name,red=redRoll<.067
    cards[ck].push({name:player,red});if(red)dismissed[cardSide].push(j)
    n.extra=player+(red?' 被红牌罚下':' 吃到黄牌')
   }else if(j!=null&&injRoll<.019){
    const player=roster[j].name,weeks=1+Math.floor(redRoll*4)
    injuries.push({side:ck,name:player,weeks});n.extra=player+' 伤停 '+weeks+' 周'
   }
   n.after=[...score];n.energy=energy;nodes.push(n)
   carry=focus?.next||0
   momentum=type==='goal'?(attacking?1:-1):0
   if(i===5){energy=Math.min(4,energy+2);last=-1}
  }
  return {hg:score[0],ag:score[1],nodes,scorers,cards,injuries,manual,cost,stats:{poss:clamp(Math.round(50+(H.mid-A.mid)*.8+(shots[0]-shots[1])),30,70),shotsH:shots[0],shotsA:shots[1],sotH:target[0],sotA:target[1],cardsH:cards.h.length,cardsA:cards.a.length}}
 }
 return {run,labels}
})()
if(typeof module!=='undefined')module.exports=MATCHDAY