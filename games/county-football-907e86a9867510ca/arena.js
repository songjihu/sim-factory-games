window.PITCH3D=window.THREE&&(()=>{
const T=window.THREE,V=T.Vector3, PI=Math.PI,TAU=2*PI, sin=Math.sin,cos=Math.cos
const sat=x=>Math.min(1,Math.max(0,x)),mix=(a,b,x)=>a+(b-a)*x, smooth=t=>(t=sat(t),t*t*(3-2*t))
let R=3773
function rand(){return (R=(Math.imul(R,1664525)+1013904223)>>>0)/4294967296}
function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function flat(col,map){return new T.MeshBasicMaterial({color:col,map:map||null,side:T.DoubleSide})}
function mesh(g,m,x=0,y=0,z=0,par=scene){let o=new T.Mesh(g,m);par.add(o);o.position.set(x,y,z);return o}
const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,10,7)
function batch(){
 let P=[],N=[],C=[]
 const matrix=new T.Matrix4(),normal=new T.Matrix3(),v=new V()
 function add(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const a=geo.attributes,ix=geo.index,color=new T.Color(c)
  matrix.compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V(w,h,d));normal.getNormalMatrix(matrix)
  for(let i=0;i<(ix?ix.count:a.position.count);i++){
   let j=ix?ix.getX(i):i
   v.fromBufferAttribute(a.position,j).applyMatrix4(matrix);P.push(v.x,v.y,v.z)
   v.fromBufferAttribute(a.normal,j).applyMatrix3(normal).normalize();N.push(v.x,v.y,v.z);C.push(color.r,color.g,color.b)
  }
 }
 return {add,box:(...a)=>add(cube,...a),egg:(...a)=>add(orb,...a),geo(){
 const g=new T.BufferGeometry()
 for(const [k,l] of [['position',P],['normal',N],['color',C]])g.setAttribute(k,new T.Float32BufferAttribute(l,3))
 return g}}
}
function turf(){
 const tex=paint(3072,2048,(g,w,h)=>{
  g.fillStyle='#45844a';g.fillRect(0,0,w,h)
  g.save();g.translate(w/2,h/2);g.scale(w/120,h/80)
  for(let n=-9;n<9;n++){
   g.fillStyle=n%2?'#5e9a47':'#508f42';g.fillRect(n*105/18,-36,105/18+.05,72)
  }
  for(let i=0;i<1600;i++){
   let x=rand()*118-59,z=rand()*75-37,r=rand()*2.6+.2
   g.fillStyle=rand()<.5?'#d2b96b0b':'#164d280d';g.beginPath();g.ellipse(x,z,r,r*.45,0,0,TAU);g.fill()
  }
  g.lineWidth=.135;g.strokeStyle='#f7fff1';g.fillStyle='#fff';g.strokeRect(-52.5,-34,105,68)
  const line=(x,y,X,Y)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
  const arc=(x,y,r,a=0,b=TAU)=>{g.beginPath();g.arc(x,y,r,a,b);g.stroke()}
  arc(0,0,9.15);line(0,-34,0,34);arc(0,0,.135)
  for(let i=0;i<2;i++){
   g.strokeRect(36,-20.16,16.5,40.32);g.strokeRect(47,-9.16,5.5,18.32);arc(41.5,0,.13);arc(41.5,0,9.15,PI-.925,PI+.925)
   arc(52.5,-34,1,PI/2,PI);arc(52.5,34,1,PI,1.5*PI);g.rotate(PI)
  }
  g.restore()
  const pix=g.getImageData(0,0,w,h),d=pix.data
  for(let i=0;i<d.length;i+=4){const f=rand()*.32+.84;d[i]*=f;d[i+1]*=f;d[i+2]*=f}
  g.putImageData(pix,0,0)
 })
 const o=mesh(new T.PlaneGeometry(120,80),new T.MeshStandardMaterial({map:tex,roughness:.94}));o.rotation.x=-PI/2
 const blades=paint(512,512,(g,w,h)=>{
  g.fillStyle='#a2ad93';g.fillRect(0,0,w,h)
  for(let i=0;i<60000;i++){let x=rand()*w,y=rand()*h;g.strokeStyle=rand()>.5?'#d7e8ac77':'#26431c77';g.beginPath();g.moveTo(x,y);g.lineTo(x+2*rand()-1,y+rand()*5);g.stroke()}
 })
 blades.wrapS=blades.wrapT=T.RepeatWrapping;blades.repeat.set(22,15);blades.colorSpace=T.NoColorSpace
 o.material.bumpMap=blades;o.material.bumpScale=.022
 return o
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.1,410)
scene.background=new T.Color('#bbd7e9');scene.fog=new T.FogExp2('#d3e1e4',.004)
const ambient=new T.HemisphereLight(0xfffaff,0xdad6ad,1.74),sun=new T.DirectionalLight(0xffefcf,2.13)
scene.add(ambient,sun);sun.position.set(-28,38,-23)
let field,sky,stands,ball,disc,marker,rain,renderer,stage,dead=false
const goals=[],lambert=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function world(){
 field=turf()
 const loader=new T.TextureLoader()
 function photo(src){const a=loader.load(src,()=>{},undefined,()=>{
  const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d')
  const gradient=g.createLinearGradient(0,0,0,96)
  gradient.addColorStop(0,'#7aaee0');gradient.addColorStop(.79,'#e1ecf2');gradient.addColorStop(.81,'#709387');gradient.addColorStop(1,'#406e55')
  g.fillStyle=gradient;g.fillRect(0,0,256,96)
  if(src.startsWith('stands'))for(let j=0;j<96;j+=3)for(let i=0;i<256;i+=2){g.fillStyle=['#2b413e','#183634','#f1bca4','#a8b5c9','#636772'][Math.floor(rand()*5)];g.fillRect(i,j,2,3)}
  a.image=c;a.needsUpdate=true
 });a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;return a}
 const pm=photo('sky.webp');pm.wrapS=T.MirroredRepeatWrapping;pm.repeat.set(3,1)
 sky=mesh(new T.CylinderGeometry(179,179,134,96,1,true),flat(0xffffff,pm),0,28);sky.material.fog=false
 const bg=batch(),white=0xfafbf7,steel=0x6c777c
 const seats=photo('stands.webp');seats.wrapS=T.MirroredRepeatWrapping;seats.repeat.set(4,1)
 stands=flat(0xffffff,seats)
 const board=paint(2048,72,(g,w,h)=>{
  g.fillStyle='#092c2d';g.fillRect(0,0,w,h);g.font='italic 900 41px Arial, Microsoft YaHei';g.textAlign='center'
  for(let i=0;i<4;i++){if(i%2){g.fillStyle='#dd5716';g.fillRect(512*i,0,512,h)}g.fillStyle='#fffbea';g.fillText(i%2?'冲超   /   比赛日':'COUNTY   FC     2026',i*512+256,51)}
 })
 board.wrapS=T.RepeatWrapping;board.repeat.x=3
 for(let m=0;m<4;m++){
  const l=m%2?98:136,d=m%2?61:40,rot=PI*m/2,G=new T.Group();G.rotation.y=rot;scene.add(G)
  const B=batch()
  B.box(0x465451,0,3.86,-d-10.67,l,7.78,1.4)
  B.box(0xb06349,0,-.09,-d+1,l,.14,6)
  B.box(steel,0,.56,-d-1,l,1.9,2)
  B.box(0x45555b,0,2.46,-d-9,l,4.92,5)
  let seating=mesh(new T.PlaneGeometry(l,12),stands,0,4.24,-d-5,G);seating.rotation.x=-.94
  mesh(new T.PlaneGeometry(l,1.09),flat(white,board),0,.61,-d+2.9,G)
  B.box(0x35434b,0,1.17,-d+2.85,l,.08,.15)
  for(let k=-5;k<=5;k++){
   const x=l*k/11
   B.box(0xb4b9ad,x,4.25,-d-4.92,.76,.15,12.13,.63)
   B.box(steel,x,2.12,-d+.1,.055,1.35,.055)
   if(m%2===0){B.box(steel,x,10.4,-d-10,.19,6.6,.19);B.box(steel,x,12.1,-d-6,.15,.18,11,.1)
   B.box(0xd8dddd,x,11.27,-d-7,.09,.09,7,.32)}
  }
  for(let k=0;k<11;k++)B.box(0xafb5ad,0,1.08+.63*k,-d-.35-.875*k,l,.058,.058)
  for(let y of [1.75,2.55,7.99])B.box(steel,0,y,y>3?-d-10:-d+.1,l,.07,.07)
  if(m%2===0){
   B.box(0x546268,0,12.82,-d-6,l,.28,13,.1)
   B.box(0xd6e1e4,0,12.18,-d+.48,l,.55,.19)
  }
  mesh(B.geo(),lambert,0,0,0,G)
 }
 const panel=paint(256,156,(g,w,h)=>{
  g.fillStyle='#6c757a';g.fillRect(0,0,w,h)
  for(let j=0;j<5;j++)for(let i=0;i<9;i++){
   g.fillStyle='#fffdef';g.fillRect(4+i*28,4+j*30,24,24)
  }
 })
 const net=paint(512,512,(g,w,h)=>{
  g.strokeStyle='#fff';g.lineWidth=2.8
  for(let i=0;i<16;i++){g.beginPath();g.moveTo(0,i*32+1);g.lineTo(w,i*32+1);g.moveTo(i*32+1,0);g.lineTo(i*32+1,h);g.stroke()}
 })
 net.wrapS=net.wrapT=T.RepeatWrapping;net.repeat.set(3,1)
 const netmat=flat(white,net);netmat.transparent=true;netmat.opacity=.92;netmat.depthWrite=false
 for(const sign of [-1,1]){
  const group=new T.Group();group.position.x=52.5*sign;group.rotation.y=sign===1?0:PI;scene.add(group)
  const g=batch()
  for(const dir of [-1,1]){
   const X=sign*51,Z=dir*42
   bg.add(new T.CylinderGeometry(.17,.39,23,8),steel,X,11.5,Z,1,1,1)
   const lights=mesh(new T.PlaneGeometry(6.3,3.8),flat(0xfffeeb,panel),X,23,Z);lights.lookAt(0,1,0)
   bg.box(white,52.5*sign,.78,dir*34,.04,1.56,.04)
   bg.box(0xff7300,52.5*sign+.21,1.39,dir*34,.44,.29,.04)
   g.add(new T.CylinderGeometry(.066,.066,2.5,10),white,0,1.25,dir*3.66,1,1,1)
   g.box(white,1.06,.04,dir*3.66,2.14,.065,.06)
   g.box(white,1.78,1.2,dir*3.66,.038,2.55,.038,0,0,.22)
   let side=mesh(new T.PlaneGeometry(2.04,2.43),netmat,1,1.22,3.66*dir,group)
  }
  g.add(new T.CylinderGeometry(.066,.066,7.46,10),white,0,2.44,0,1,1,1,PI/2)
  const back=mesh(new T.PlaneGeometry(7.32,2.5,28,12),netmat,1.8,1.21,0,group);back.rotation.order='YXZ';back.rotation.y=-PI/2;back.rotation.x=-.22
  goals.push({sign,back})
  mesh(new T.PlaneGeometry(7.32,1.57),netmat,.78,2.44,0,group).rotation.set(-PI/2,0,PI/2)
  mesh(g.geo(),lambert,0,0,0,group)
 }
 mesh(bg.geo(),lambert)
 const leather=paint(256,128,(g,w,h)=>{
  g.fillStyle='#fffef0';g.fillRect(0,0,w,h);g.lineWidth=1.5;g.strokeStyle='#89949b'
  for(let j=0;j<4;j++)for(let i=-1;i<6;i++){
   g.beginPath();for(let k=0;k<5;k++)g.lineTo(i*51.2+(j%2)*25.6+15*sin(k*TAU/5),j*37+7+15*cos(k*TAU/5))
   g.closePath();g.stroke();g.fillStyle=(i+j)%4?'#0b1720':'#df461a';g.fill()
  }
 })
 ball=mesh(new T.SphereGeometry(.143,20,14),new T.MeshStandardMaterial({map:leather,roughness:.53}))
 const sh=paint(64,64,g=>{let a=g.createRadialGradient(32,32,0,32,32,31);a.addColorStop(0,'#021902ba');a.addColorStop(.55,'#01160068');a.addColorStop(1,'#00160000');g.fillStyle=a;g.fillRect(0,0,64,64)})
 const sm=flat(white,sh);sm.transparent=true;sm.depthWrite=false
 disc=mesh(new T.PlaneGeometry(.48,.4),sm);disc.rotation.x=-PI/2
 marker=mesh(new T.RingGeometry(.56,.598,36),flat(0xffdf79));marker.rotation.x=-PI/2
 const drops=new T.BufferGeometry(),buf=[]
 for(let k=0;k<2000;k++){let x=rand()*90-45,y=rand()*18,z=rand()*70-35;buf.push(x,y,z,x-.035,y+.41,z)}
 drops.setAttribute('position',new T.Float32BufferAttribute(buf,3))
 rain=new T.LineSegments(drops,new T.LineBasicMaterial({color:0xeaf8ff,transparent:true,opacity:.3}));scene.add(rain)
 makeAthletes(sm)
}
const parts={},athletes=[],root=new T.Object3D(),joint=new T.Object3D(),block=new T.Matrix4()
const shade=new T.Matrix4().set(1,.73,0,0,0,.00005,0,.012,0,.6,1,0,0,0,0,1)
const shadowMat=new T.MeshBasicMaterial({color:0x0c260f,opacity:.32,transparent:true,side:T.FrontSide,depthWrite:true})
const bodyMat=new T.MeshLambertMaterial({vertexColors:true})
function instances(name,g,size=22,material=bodyMat,shadow=true){
 function layer(m){
  const o=new T.InstancedMesh(g,m,size);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o);return o
 }
 const normal=layer(material),dark=shadow?layer(shadowMat):null
 parts[name]=(i,matrix,col)=>{
  normal.setMatrixAt(i,matrix);if(col!=null)normal.setColorAt(i,scratch.set(col))
  if(dark)dark.setMatrixAt(i,block.multiplyMatrices(shade,matrix))
 }
 parts[name].update=()=>{normal.instanceMatrix.needsUpdate=true;if(normal.instanceColor)normal.instanceColor.needsUpdate=true;if(dark)dark.instanceMatrix.needsUpdate=true}
}
const scratch=new T.Color()
function makeAthletes(sm){
 const W=0xffffff,K=0x161512
 function shape(b,col,profile,depth=1,y=0,z=0,n=12){
  const geo=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),n)
  b.add(geo,col,0,y,z,1,1,depth);geo.dispose()
 }
 let b=batch()
 shape(b,W,[[-.09,.184],[-.04,.192],[.02,.172],[.06,.181],[.1,.167],[.21,.173],[.34,.21],[.432,.223],[.49,.176],[.53,.094],[.51,.035]],.645)
 shape(b,0xd9d9d9,[[.496,.152],[.533,.095],[.537,.085]],.7)
 shape(b,0xcccccc,[[-.091,.184],[-.082,.187]],.66)
 instances('jersey',b.geo())
 b=batch()
 shape(b,W,[[-.206,.018],[-.16,.16],[-.11,.19],[-.018,.173],[.015,.145]],.72)
 instances('waist',b.geo())
 b=batch()
 shape(b,W,[[.456,.082],[.61,.077],[.68,.068]],1)
 shape(b,W,[[.574,.031],[.6,.074],[.643,.095],[.70,.103],[.76,.098],[.813,.04]],1.08,0,.024)
 b.egg(0xd5aaaa,0,.676,.138,.018,.024,.017)
 for(const q of [-1,1]){
  b.egg(0xdec5af,.101*q,.67,.016,.016,.032,.021)
  b.egg(0x382820,.043*q,.701,.125,.017,.006,.005)
  b.egg(0x39271d,.045*q,.715,.122,.023,.005,.005)
 }
 b.egg(0x975344,0,.632,.12,.025,.005,.009)
 b.egg(K,0,.764,.019,.111,.079,.124)
 b.egg(K,0,.72,-.042,.105,.09,.072)
 b.egg(0x29221f,-.03,.80,.04,.09,.053,.096)
 instances('face',b.geo())
 b=batch()
 b.box(0xfff2cc,-.089,.349,.133,.042,.047,.01)
 b.box(0xfdf7f2,.094,.355,.132,.05,.013,.009)
 for(let q of [-1,1])b.box(0xfff6ce,q*.155,.482,0,.095,.014,.022,0,0,-q*.33)
 instances('trim',b.geo(),22,bodyMat,false)
 b=batch();shape(b,W,[[-.25,.087],[-.21,.102],[-.07,.115],[0,.101],[.04,.02]],.97);shape(b,0xd1d1d1,[[-.249,.089],[-.23,.093]])
 instances('shorts',b.geo(),44)
 b=batch();shape(b,W,[[-.48,.01],[-.456,.051],[-.412,.061],[-.34,.069],[-.22,.089],[-.16,.085]],1.02)
 instances('thigh',b.geo(),44)
 b=batch();shape(b,W,[[-.433,.043],[-.376,.039],[-.25,.052],[-.147,.071],[-.09,.065],[-.051,.061]],1.07)
 shape(b,0xb6b6b6,[[-.09,.068],[-.073,.065]],1.07)
 instances('sock',b.geo(),44)
 b=batch();b.egg(W,0,-.055,.055,.067,.064,.156);b.egg(0x444444,0,-.093,.057,.068,.024,.154)
 for(let q of [-1,1])b.box(0xeeeeee,q*.062,-.046,.078,.006,.019,.084,.18,0,0)
 instances('shoe',b.geo(),44)
 b=batch();shape(b,W,[[-.20,.061],[-.105,.075],[-.025,.086],[.033,.068],[.064,.032],[.065,.001]])
 shape(b,0xcccccc,[[-.20,.063],[-.183,.065]])
 instances('sleeve',b.geo(),44)
 b=batch();shape(b,W,[[-.348,.014],[-.32,.044],[-.29,.048],[-.183,.058]])
 instances('bicep',b.geo(),44)
 b=batch();shape(b,W,[[-.25,.03],[-.192,.029],[-.08,.045],[-.005,.046],[.025,.026]],1)
 b.egg(W,0,-.295,.01,.038,.079,.044)
 instances('arm',b.geo(),44)
 b=batch();b.egg(W,0,-.297,.01,.061,.112,.062)
 instances('glove',b.geo(),4)
 instances('feet',new T.PlaneGeometry(1.36,.91),22,sm,false)
 // A single atlas of shirt numbers, attached to the rotating upper body.
 const numbers=paint(1024,512,(g,w,h)=>{
  g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.font='900 112px Arial'
  for(let i=0;i<22;i++)g.fillText([1,2,4,5,3,6,8,7,10,9,11][i%11],i%8*128+64,Math.floor(i/8)*128+68)
 })
 const nm=flat(0xffffff,numbers);nm.alphaTest=.42
 const geo=new T.PlaneGeometry(.236,.238);geo.rotateY(PI)
 const uv=geo.attributes.uv
 for(let i=0;i<22;i++){
  const part=geo.clone(),a=part.attributes.uv
  for(let j=0;j<4;j++)a.setXY(j,(uv.getX(j)+i%8)/8,1-(1-uv.getY(j)+Math.floor(i/8))/4)
  const label=mesh(part,nm);label.matrixAutoUpdate=false
  athletes.push({height:.97+rand()*.064,skin:[0xc98960,0xe2a77e,0xb27851,0xd5986e][i%4],boot:[0xff622b,0x141a23,0xfffafa,0xefff88,0x3f4bbb][i%5],label})
 }
}
function pose(i,x,z,yaw,time,speed,kick=0,dive=0,celebrate=0,hidden=false,land=0){
 const a=athletes[i],gk=i%11===0,home=i<11
 const kit=gk?home?0x6ae6b4:0xf3d437:home?0xff530e:0x0b487b
 const shorts=gk?0x1d282b:home?0xf0400c:0xe6eeee
 const phase=time*(speed>0?10:4)+i*4.15,run=sat(speed/4),swing=sin(phase)*run,fall=Math.abs(dive)
 const hop=Math.abs(cos(phase))*.07*run
 const h=(.919+hop+.14*celebrate+fall*(.4-.86*smooth(land*1.6)))*a.height
 root.position.set(hidden?900:x,h,z);root.rotation.set(.18*run-.07*kick,yaw,-dive*1.35,'YXZ')
 root.scale.setScalar(a.height);root.updateMatrix()
 const torso=root.matrix
 function part(base,X,Y,Z,rx=0,ry=0,rz=0){
  joint.position.set(X,Y,Z);joint.rotation.set(rx,ry,rz,'YXZ');joint.updateMatrix()
  return new T.Matrix4().multiplyMatrices(base,joint.matrix)
 }
 parts.jersey(i,torso,kit);parts.waist(i,torso,shorts);parts.trim(i,torso);parts.face(i,torso,a.skin)
 a.label.matrix.copy(part(torso,0,.30,-.146,.11));a.label.matrixWorldNeedsUpdate=true
 for(const sign of [-1,1]){
  const j=2*i+(sign===1?1:0)
  const stride=swing*sign
  const leg=part(torso,sign*.102,-.01,0,-.14-stride*.61*(1-kick)-.18*run+(sign===1?-kick*.58:kick*.12),0,sign*(.045+.29*fall))
  parts.shorts(j,leg,shorts);parts.thigh(j,leg,a.skin)
  const calf=part(leg,0,-.418,0,.20+run*(.55+.49*sign*cos(phase))*(1-kick*.6))
  parts.sock(j,calf,kit);parts.shoe(j,part(calf,0,-.405,0,-.11-.14*run),a.boot)
  const arm=part(torso,.212*sign,.428,0,.19+stride*.76,0,sign*(.18+.20*run+.6*kick+2.33*celebrate+fall*2.32))
  const fore=part(arm,0,-.309,0,-.24-.98*run+(gk?-.44+.52*fall:0))
  parts.sleeve(j,arm,kit);parts.bicep(j,arm,a.skin);parts.arm(j,fore,a.skin)
  if(gk)parts.glove(home?j:j-20,fore,0xfefefe)
 }
 parts.feet(i,part(new T.Matrix4(),hidden?900:x,.017,z,-PI/2))
}
const yaw=(dx,dz)=>Math.atan2(dx,dz)
function draw(n,t,view){
 if(!renderer||dead||!stage?.isConnected)return false
 const W=stage.clientWidth,H=stage.clientHeight
 if(W<2||H<2)return true
 if(W!==renderer.w||H!==renderer.h){
  renderer.setSize(W,H,false);renderer.w=W;renderer.h=H;camera.aspect=W/H
 }
 // All trajectories are calculated in the attacking team's frame (metres).
 const home=n.side==='h',direction=(home?1:-1)*(n.min>45?-1:1)
 const F=n.flank,pre=n.key?4.6:1.45,u=t-pre,l=n.lane,r=n.path
 const finish=n.type==='goal',blocked=n.type==='block',save=n.type==='save'
 const front=home?0:11,back=11-front
 const scorer=front+n.slot
 const support=[6,8,7,5,9,10,4,3].map(x=>front+x).filter(x=>x!==scorer&&!n.off.includes(x))
 const a=support[0],b=support[1],c=support[2]
 const first=n.min===3
 const corner=n.kind==='角球',free=n.kind==='任意球',setPiece=corner||free
 const A=[22,8*F],B=[[31,3],[38,15],[34,13],[32,8],[30,5]][l].slice()
 B[1]*=F
 const Z=(r*2-1)*3.2
 const C=[[41,Z],[42,Z+F],[43,-F*3],[39,F*4],[33,Z]][l]
 if(corner){A[0]=52;A[1]=33.55*F;B[0]=47.5;B[1]=20*F;C[0]=44.5;C[1]=F*(r-.44)*8}
 if(free){A[0]=27;A[1]=F*4;B[0]=30;B[1]=F*3.3;C[0]=32;C[1]=F*2.8}
 const hit=2.97,flight=l===4?.85:.64,q=sat((u-hit)/flight),ready=u-hit
 const zGoal=(r>.5?-1:1)*(save?2.14:finish?2.55+r*.67:4.35+r*1.95)
 const xGoal=save?51.2:finish?53.95:55.5
 const yGoal=save?1.32:finish?.41+r*1.5:1.28
 const run=sat(t/pre),start=[first?0:9,F*(first?0:5)]
 function mix2(from,to,p){return [mix(from[0],to[0],p),mix(from[1],to[1],p)]}
 let point,y=.15,focus=a
 const offset=(n.key?4:1)
 const posA=[22-(1-run)*offset+sat(u/3.7)*8,8*F]
 const posB=mix2([29-run,8*F],B,sat((u+.02)/1.24))
 const posC=mix2([30+5*run,-1.8*F],C,sat(u/2.8))
 if(setPiece){
  posA[0]=A[0];posA[1]=A[1]
  posB[0]=B[0]-1.4+1.4*run;posB[1]=B[1]
  posC[0]=C[0]-4*(1-sat((u+pre)/4.0));posC[1]=C[1]-F*1.55*(1-sat((u+pre)/4))
 }
 const p1=mix2(start,[start[0]+4,start[1]+F*2],run)
 let actor
 if(corner&&u<2.97){
  const f=sat((u-.45)/2.37)
  point=mix2(A,C,f);point[0]+=2.7*sin(PI*f);y+=5.6*sin(PI*f)
  focus=f<.55?a:scorer
 }else if(free&&u<2.97){
  const f=sat((u-1.42)/.96)
  point=mix2(A,C,f);y+=.17*sin(PI*f);focus=f<.55?a:scorer
 }else if(u<0){
  const f=sat((run-.1)/.64)
  point=mix2(p1,posA,f);y+=.56*sin(PI*f)
  focus=f<.5?c:a
  actor=f<.5?'出球':'推进'
 }else if(u<1.33){
  const f=sat((u-.08)/1.14);point=mix2(A,B,f);y+=sin(PI*f)*(l===1?1.1:.42)
  focus=f<.52?a:b;actor='分球'
 }else if(u<2.97){
  const f=sat((u-1.44)/1.19);point=mix2(B,C,f);y+=sin(f*PI)*(l===2?2.45:l===1?.29:.57)
  focus=f<.45?b:scorer;actor='接应'
 }else if(blocked){
  const f=sat(ready/.22)
  point=mix2(C,[C[0]+1.27,C[1]],f);point[0]-=sat((ready-.22)/1.2)*3;point[1]+=F*sat((ready-.22)/1.25)*4
  focus=back+3;actor='断球'
 }else{
  point=mix2(C,[xGoal,zGoal],q);y=mix(.15,yGoal,q)+sin(q*PI)*(l===4?.91:.48)
  if(q>=1){
   const e=sat((ready-flight)/.86)
   if(save){point[0]-=e*4.8;point[1]+=Math.sign(zGoal)*4.5*e;y=1.32+1.2*e-2.37*e*e}
   else if(finish){point[0]-=e*.92;point[1]*=1-e*.21;y=.15+(yGoal-.15)*(1-e)**2}
   else{point[0]+=3*e;point[1]*=1+.23*e;y=1.28-1.12*e}
  }
  focus=-1;actor='射门'
 }
 const [x,z]=point
 const dive=blocked?0:smooth((ready-.01)/flight)
 const post=sat((ready-flight)/.8)
 const jump=finish&&q===1?smooth(post):0
 const move=sat((t+.1)/(pre+3.8))
 for(let i=0;i<22;i++){
  const j=i%11,on=(i<11)===home
  let px,pz,angle=on?PI/2:-PI/2,pace=3,k=0,d=0,cheer=0
  const row=j<=4?0:j<=8?1:2
  const zz=[0,-20,-6,6,20,-19,-5,6,19,-5,5][j]
  if(on){
   px=[-8,7,21][row]+move*15
   pz=zz+sin(.87*t+j)*1.2
   if(i===c){px=p1[0]-.49;pz=p1[1];k=Math.exp(-(((run-.1)*20)**2));pace=1.6}
   if(i===a){px=posA[0]-.48;pz=posA[1];k=Math.exp(-((u-.08)**2)/.03);angle=yaw(10,(B[1]-A[1])*smooth(u+.32))}
   if(i===b){px=posB[0]-.47+sat((u-1.49)/2.3)*5;pz=posB[1];angle=yaw(Math.max(2,C[0]-B[0]),(C[1]-B[1])*smooth(u-.59));k=Math.exp(-((u-1.46)**2)/.03)}
   if(i===scorer){
    px=posC[0]-.52+sat(ready/1.4)*3.2;pz=posC[1]+jump*F
    angle=yaw(14,(zGoal-C[1])*smooth(u-2.25));k=Math.exp(-((u-hit-.06)**2)/.032);cheer=jump
   }
  }else{
   px=[28,15,2][row]+move*14;pz=zz+F*1.8+sin(.64*t+j)
   if(j===3){px=mix(32+run*4,C[0]+(blocked?1.62:2.2),sat(u/2.9));pz=mix(-F*4,C[1]+(blocked?.2:-F*2.25),sat(u/3));k=blocked?Math.exp(-((ready-.21)**2)/.03):0}
   if(j===4){px=28+move*11;pz=F*(14-3*move)}
   if(j===6){px=18+move*13;pz=F*(5+move*5)}
   if(j===7){px=18+move*13;pz=-F*4}
   angle=yaw(x-px,z-pz)
  }
  if(corner&&j){
   if(on&&i===a){px=52.18;pz=F*(34.08+1.4*(1-smooth((u+.37)/.78)));angle=yaw(-7,-F*30);pace=u<-.5||u>.75?0:2;k=Math.exp(-(((u-.46)*6)**2))}
   if(on&&i===b){px=47.3;pz=F*(19-move*4);pace=1}
   if(on&&i!==a&&i!==b&&i!==scorer&&j>4){px=35+move*9+(j%3)*1.34;pz=zz*.46+move*F*3}
   if(!on&&j<7&&j!==3){px=44+cos(j*13.6)*2+move*2;pz=zz*.42+sin(j*1.88)}
  }
  if(free&&j){
   if(on&&i===a){px=26.53-1.4*(1-smooth((u-.48)/.88));pz=F*4;pace=u<.5||u>1.8?0:2;k=Math.exp(-(((u-1.44)*6)**2))}
   if(on&&i===b){px=31.5;pz=F*10}
   if(!on&&[1,2,4,5].includes(j)){px=36.48;pz=F*2.15+([1,2,4,5].indexOf(j)-1.5)*.68;angle=-PI/2;pace=0}
  }
  if(j===0){
   px=on?-48:51.25-.83*sin(move*PI)
   pz=on?0:mix(.53*F,Math.sign(zGoal)*(save?1.31:1.15),dive)
   angle=on?PI/2:-PI/2;pace=0
   if(!on)d=dive*Math.sign(zGoal)*(1+.14*post)
  }
  pose(i,px*direction,pz*direction,angle+(direction<0?PI:0),t,pace,k,d,cheer,n.off.includes(i),post)
  if(i===focus)marker.position.set(px*direction,.021,pz*direction)
 }
 marker.visible=focus>=0&&!n.off.includes(focus)
 for(const p of Object.values(parts))p.update()
 ball.position.set(x*direction,y,z*direction)
 ball.rotation.set(t*3,t*4,-t*14*direction)
 disc.position.set(x*direction,.024,z*direction)
 disc.scale.setScalar(1+y*.28);disc.material.opacity=1/(1+y*.49)
 for(const g of goals){
  if(g.sign!==direction)continue
  const m=g.back.geometry.attributes.position,wave=finish?Math.exp(-(((ready-flight-.075)*6)**2)):0
  if(wave>.0001||g.was){
   for(let k=0;k<m.count;k++)m.setZ(k,-.42*wave*Math.exp(-.7*((m.getX(k)-zGoal)**2+(m.getY(k)+1.2-yGoal)**2)))
   m.needsUpdate=true;g.was=wave>.0001
  }
 }
 rain.position.y=-(t*13%8)
 // Camera terms are sampled from the play clock, so scrubbing and pausing stay deterministic.
 const f=smooth((u-.15)/2.8),fire=smooth((u-2.72)/1.3)
 let aimX=u<0?mix(start[0]+3,24,smooth(run)):mix(24,C[0]+2,f)+fire*(51-C[0])
 let aimZ=u<0?mix(start[1],7*F,run):mix(7*F,C[1],smooth((u-1.1)/1.78))+(B[1]-F*7)*sin(PI*sat(u/2.8))*.82+fire*(zGoal-C[1])
 if(corner){aimX=mix(x,49,.35);aimZ=z*.91}
 else if(free){aimX=mix(30,34,smooth((u-1.16)/1.5))+fire*18;aimZ=mix(F*3,zGoal,fire)}
 else{aimX=mix(aimX,x+1.1,.4);aimZ=mix(aimZ,z,.53)}
 const gap=sat(.86/camera.aspect-1)
 let eye,aim
 if(view===1){
  eye=[aimX-13-gap*3,19+gap*6,aimZ+20];aim=[aimX,.35,aimZ];camera.fov=52
 }else if(view===2){
  eye=[Math.min(aimX-4,41),6.9+gap*3,aimZ+19+gap*2];aim=[aimX,.45,aimZ];camera.fov=46
 }else{
  const side=(n.path>.5?1:-1)
  let dist=14.5+gap*4.8
  const angle=side*(.62-.32*f)
  eye=[aimX-dist*cos(angle)-fire*6.2,6.55+gap*2.1-1.9*f,aimZ+dist*sin(angle)]
  aim=[aimX,1.15,aimZ];camera.fov=51+gap*9
 }
 if(corner&&u<3){
  const f=smooth((u-1.7)/1.3)
  eye=[mix(32.5,eye[0],f),mix(view===1?18:9,eye[1],f),mix(aimZ*.83,eye[2],f)]
 }
 if(!view&&free&&u<2.8)eye[2]=mix(aimZ+3,eye[2],smooth((u-1)/1.8))
 camera.position.set(eye[0]*direction,eye[1],eye[2]*direction);camera.lookAt(aim[0]*direction,aim[1],aim[2]*direction);camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 return true
}
function open(el,f){
 stage=el
 if(!renderer){
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true})
  renderer.domElement.addEventListener('webglcontextrestored',()=>{dead=false})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,950/Math.max(1,el.clientHeight)))
  world()
 }
 el.prepend(renderer.domElement)
 rain.visible=[2,3].includes(f.weather)
 ambient.intensity=rain.visible?1.83:1.74;sun.intensity=rain.visible?1.04:2.12
 sky.material.color.set(rain.visible?0x94a1ab:0xffffff)
 scene.fog.density=f.weather===6?.013:rain.visible?.009:.0038
 stage.dataset.render='three'
 return draw
}
return {open}
})()