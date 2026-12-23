
/* 雾线以北 · 实时公路。全部使用本地矢量绘制，纵向采用透视投影。 */
(() => {
'use strict';
const PI=Math.PI,TAU=2*PI,{sin,cos,abs,min,max,floor}=Math,clamp=(x,l,h)=>max(l,min(h,x));
function hash(n){n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return ((n^n>>>16)>>>0)/4294967296}
function surface(w,h){const a=document.createElement('canvas');a.width=Math.ceil(w);a.height=Math.ceil(h);return a}
const DEEP='#132e30',INK='#224646',CREAM='#fff1c9',ORANGE='#e6562a',GLASS='#256368';
function tools(c){
 const path=(d,col,stroke,w=1)=>{const a=new Path2D(d);if(col){c.fillStyle=col;c.fill(a)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(a)}};
 const rect=(x,y,w,h,col,r=0)=>{c.fillStyle=col;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)};
 const oval=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
 const line=(x,y,a,b,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
 const grad=(a,b,...cols)=>{const g=c.createLinearGradient(0,a,0,b);cols.forEach((col,j)=>g.addColorStop(j/(cols.length-1),col));return g};
 return {path,rect,oval,line,grad};
}
const art=new Map();
// All vehicle silhouettes use the same local 200-unit construction grid.
function sprite(id){
 if(art.has(id))return art.get(id);
 const scale=id.startsWith('rv')?2:1.35,img=surface(240*scale,256*scale),c=img.getContext('2d');
 c.scale(scale,scale);c.translate(120,249);c.lineCap='round';c.lineJoin='round';
 const {rect:R,path:P,oval:E,line:L,grad:G}=tools(c);
 const tire=(x,y,w=27,h=49)=>{R(x-w*.5,y-h,w,h,DEEP,7);R(x-w*.29,y-h,w*.24,h-3,'#304442',4)};
 const shine=(x,y,w,h)=>{R(x,y,w,h,G(y,y+h,'#12373c','#3e7b7d'),4);P(`M${x+4} ${y+3}h${w*.5}l${-w*.35} ${h-6}H${x+4}Z`,'#a5d1c332')};
 if(id.startsWith('rv')){
  const brake=id==='rv-brake';
  tire(-63,-1,30,49);tire(63,-1,30,49);R(-72,-41,144,27,DEEP,5);
  // Curved roof, rolled canvas, two suitcases, roof rack and antenna.
  L(54,-163,72,-227,DEEP,3);E(72,-227,3,3,ORANGE);
  R(-69,-188,138,21,DEEP,6);R(-59,-208,66,28,'#a24f28',6);R(-56,-208,59,7,'#e29e56',3);
  for(const x of [-46,-10])R(x,-209,6,27,'#523c2e',2);
  R(10,-202,47,23,'#48786c',6);R(13,-202,41,6,'#82a598',4);
  for(const x of [17,42])R(x,-203,5,22,INK);
  R(-76,-187,152,7,'#223e3e',3);R(-68,-179,136,3,'#ffeeb8');
  P('M-82-120L-103-115V-90H-91L-84-97 M82-120L103-115V-90H91L84-97',INK,DEEP,4);
  R(-105,-117,15,26,'#274546',5);R(90,-117,15,26,'#274546',5);
  P('M-87-31L-82-155Q-80-174-62-176H62Q80-174 82-155L87-31Q86-22 76-21H-76Q-86-22-87-31Z',G(-176,-30,'#fffae2','#f5e5bc','#d6b486'),DEEP,4);
  P('M-78-157Q-75-172-59-172H57Q74-171 78-157Z','#fff9e5');
  R(-77,-157,154,4,'#d7bb88',2);
  for(let x of [-64,-52,49,61])R(x,-166,7,5,'#d77d38',2);
  R(-19,-166,38,6,brake?'#fff199':'#c1472f',3);
  P('M-84-81H84L85-34Q85-27 76-27H-76Q-85-27-85-34Z',G(-81,-25,'#f87435','#cb4421'));
  R(-84,-91,168,5,'#d45126');R(-84,-97,168,3,'#648573');
  R(-72,-146,144,47,DEEP,8);
  for(let x of [-68,2]){
   shine(x,-142,66,39);
   P(`M${x}-142h14l-7 23 6 16h-13Z`,'#edbc74');P(`M${x+66}-142h-10l5 24-5 15h10Z`,'#edbc74');
   R(x,-120,6,3,'#8b5935');R(x+61,-120,5,3,'#8b5935');
  }
  R(-1,-142,3,39,'#b1b5a0');R(-69,-103,135,2,'#758b7b');
  P('M-55-149H52V-31H-55Z',null,'#745c434d',2.4);
  R(-17,-94,34,4,'#755e43',2);
  // Rear ladder and spare wheel.
  for(let x of [-57,-35]){L(x,-157,x,-35,INK,6);L(x-1,-157,x-1,-35,'#cfceb0',3)}
  for(let y=-151;y<-30;y+=16){L(-56,y,-36,y,INK,5);L(-56,y-1,-36,y-1,'#e9dcb1',3)}
  E(23,-62,35,35,'#562f24aa');E(22,-66,34,34,DEEP);E(22,-66,29,29,'#37514f');E(22,-66,25,25,'#1e3637');
  for(let i=0;i<18;i++){const a=i*TAU/18;L(22+cos(a)*29,-66+sin(a)*29,22+cos(a+.05)*33,-66+sin(a+.05)*33,'#52605a',2)}
  E(22,-66,17,17,'#e0cda3');E(22,-66,12,12,'#9aa58d');E(22,-66,6,6,INK);
  for(let x of [-77,63]){
   R(x,-73,14,38,DEEP,4);R(x+2,-71,10,8,'#ffaf32',2);
   R(x+2,-61,10,15,brake?'#fff5bd':'#ff452b',2);R(x+2,-43,10,5,CREAM);
   if(brake){E(x+7,-54,19,18,'#ff482652');E(x+7,-54,9,9,'#ffeb8e')}
  }
  R(-89,-32,178,14,DEEP,5);R(-86,-31,172,8,'#92a499',4);R(-85,-31,169,3,'#fff4cd',2);
  R(-20,-33,40,13,'#efb64d',2);R(-15,-29,30,4,'#79502c');R(-69,-33,18,16,INK,3);R(53,-33,18,16,INK,3);
 }else if(id==='truck'||id==='bus'){
  tire(-64,-3);tire(64,-3);R(-77,-43,154,30,DEEP);
  const bus=id==='bus',body=bus?'#cc9f41':'#3f8580';
  R(-95,-129,190,28,INK,5);R(-82,-181,164,159,DEEP,12);R(-78,-177,156,150,body,9);
  R(-78,-173,156,7,'#fff1ca',3);R(-78,-55,156,5,'#eee2bc');
  if(bus){R(-70,-157,140,65,INK,8);shine(-66,-152,132,54);R(-3,-152,6,54,DEEP);R(-39,-82,78,7,'#ffecc3');R(-28,-168,56,6,'#e57534')}
  else{
   for(let x of [-70,3]){R(x,-161,67,99,'#d2d0a6',4);for(let j=1;j<8;j++)R(x+3,-159+j*12,60,2,'#8fa395');R(x+27,-159,5,95,'#657d76');R(x+24,-111,12,8,INK,2)}
  }
  for(let x of [-73,66]){R(x,-161,7,119,'#fff5d99a');R(x,-163,7,7,'#ffbc68')}
  if(bus){for(let xb=-64;xb<=62;xb+=22)R(xb,-75,13,5,'#72512e');L(-59,-142,-11,-113,'#ffffff42',6);L(36,-105,61,-143,'#ffffff42',5)}
  else {for(let xb=-56;xb<63;xb+=24)R(xb,-58,12,5,'#f47d4a')}
  for(let x of [-75,55]){R(x,-46,20,13,'#782e22',3);R(x+2,-44,16,7,'#fa582d')}
  R(-85,-34,170,13,INK,4);R(-83,-33,166,4,'#b2bbaa');R(-20,-39,40,13,'#ecc26d',2);
 }else if(id==='car'||id==='blue'){
  tire(-65,-2,31,36);tire(65,-2,31,36);R(-102,-62,204,14,INK,5);
  P('M-88-17L-87-54L-68-96Q-65-104-51-105H51Q65-104 68-96L87-54L88-17Z',id==='car'?'#bd5333':'#418087',DEEP,4);
  P('M-67-61L-56-94H56L67-61Z',G(-94,-60,'#17363e','#466866'),INK,4);
  P('M-59-66L-50-91H-7L-28-66Z','#a4c9b642');
  L(-40,-95,19,-95,'#e4ebbe6e',3);
  R(-56,-82,111,2,'#c0ccac61');R(-52,-101,104,4,id==='car'?'#ed9a61':'#9acabd');R(-16,-65,32,4,'#ff7252',3);
  P('M-81-59L-64-95L-51-101L-68-60Z','#ffe7ba83');P('M78-55L68-94L58-98L68-54Z','#24352f55');
  R(-84,-58,168,5,'#f9d991');R(-86,-49,172,20,'#753427',5);
  for(let x of [-82,44]){R(x,-46,38,12,'#ed4523',3);R(x+4,-44,28,3,'#ffc37e')}
  R(-21,-47,42,16,'#fff4c7',3);R(-91,-26,182,12,DEEP,4);R(-87,-26,174,5,'#95a89e');
 }else if(id==='barrier'){
  for(let x of [-68,68]){R(x-9,-95,18,89,INK,3);R(x-25,-12,50,12,DEEP,3);E(x,-96,11,11,'#913822');E(x,-98,8,8,'#ffbc35')}
  R(-100,-86,200,65,DEEP,5);R(-96,-82,192,57,'#fff3d5',2);
  for(let x of [-95,-56,-17,22,61])P(`M${x}-81h21l14 55h-21Z`,'#e2532a');
 }else if(id==='rocks'){
  P('M-103-7L-80-64L-30-84L5-52L26-85L59-71L94-33L103-5Z','#6d624e',INK,4);
  P('M-103-7L-80-64L-30-84L-48-34Z M5-52L26-85L59-71L28-44Z','#b6aa87');
  P('M-47-34L-30-84L5-52L-4-9Z M29-44L59-71L94-33L73-14Z','#8e876a');
  P('M-65-8L-36-44L-8-16L4-36L37-6Z','#484d43');
  R(49,-90,9,82,INK);P('M20-76L54-134L88-76Z','#ffba47',DEEP,5);R(51,-118,6,23,DEEP);E(54,-85,4,4,DEEP);
 }else if(['letter','radio','limit'].includes(id)){
  const rim=id==='letter'?'#9a5425':id==='radio'?'#245c8c':'#b4361a';
  E(0,-91,98,98,'#fff6bc77');E(0,-91,84,84,rim);E(0,-91,72,72,'#fff5d4');
  if(id==='limit'){
   c.fillStyle=DEEP;c.font='bold 91px Arial';c.textAlign='center';c.fillText('60',0,-58);
  }else if(id==='letter'){
   R(-56,-129,112,78,rim,8);R(-49,-122,98,64,'#f8be59',5);
   P('M-50-120L0-80L50-120M-48-62L-13-92M48-62L13-92',null,rim,7);
  }else{
   R(-52,-111,104,65,rim,8);L(-40,-110,32,-146,rim,8);R(-42,-100,84,13,CREAM,4);
   for(let j=0;j<5;j++)L(-39+j*8,-75,-39+j*8,-58,CREAM,4);
   E(26,-67,12,12,'#ffd968');
  }
  P('M-22-13H22L0 0Z',rim);

 }else if(['flag','rush','red','blueflag'].includes(id)){
  const hot=id==='rush',color=hot?'#f67524':id==='flag'?'#ffc533':id==='red'?'#ed4526':'#217ce0';
  E(0,-94,96,96,'#fff2ae66');E(0,-94,85,85,'#0d3234');E(0,-94,77,77,'#fff2ca');E(0,-94,68,68,color);
  if(hot){
   P('M-44-106L0-146L44-106H16L0-120L-16-106Z','#fff7dc');
   c.font='bold 59px Arial';c.textAlign='center';c.fillStyle='#182d2b';c.fillText('130',0,-51);
  }else{
   L(-31,-137,-31,-47,DEEP,9);
   P('M-27-134Q-5-145 11-133T48-132V-76Q29-63 10-78T-27-78Z','#fffae5',DEEP,4);
   for(let a=0;a<4;a++)for(let b=0;b<3;b++)if((a+b)%2===0)R(-25+a*18,-133+b*17+(a>1?6:0),18,17,DEEP)
  }
  P('M-22-14H22L0 0Z',DEEP);

 }else if(id==='oil'||id==='parts'){
  const fuel=id==='oil',a=fuel?'#ff8130':'#3bafa0',b=fuel?'#b73b1d':'#186164';
  E(0,-91,97,97,'#fff6bc77');E(0,-91,83,83,b);E(0,-91,76,76,'#fff1bd');
  if(fuel){
   P('M-34-114L-47-137L-29-148L-13-129M-8-130V-146H30V-130',null,b,10);
   R(-43,-131,86,91,b,10);R(-38,-127,76,80,a,7);
   P('M0-119C-3-108-23-91-23-78A23 23 0 0 0 23-78C23-92 6-109 0-119Z','#fff3cf',b,3);
  }else{
   P('M-53-64L-12-104Q-17-144 26-147L6-124L26-104L49-125Q52-84 12-83L-29-42A16 16 0 0 1-53-64Z',a,b,6);
   E(-41,-53,6,6,CREAM);
  }
  P('M-22-13H22L0 0Z',b);
 }else if(['pine','spruce','snow','fir'].includes(id)){
  const snow=id==='snow',a=id==='spruce'?1:id==='fir'?2:snow?3:0;
  const shade=['#133e3b','#15463d','#1a544c','#224b50'][a],lit=['#477a54','#376749','#517e62','#658c81'][a];
  const h=223+a*4,wide=[94,77,87,95][a],branches=10+a;
  R(-5,-h*.78,11,h*.78,'#4c3c29');
  P('M0-237L-13-183L-10-182L-35-131L-26-130L-53-86L-39-86L-68-47L-12-63L-14-36L42-62L64-40L40-92L53-89L20-140L30-132L7-197Z',shade);
  R(-5,-90,3,90,'#a3784c');
  for(let i=branches-1;i>=0;i--){
   const p=i/branches,x=-8+9*p,y=-h+7+i*(h-80)/branches,reach=wide*(.14+.91*p),dy=37+24*p;
   for(let side of [-1,1]){
    const f=(j)=>hash(27+i*228+a*850+side*15045+j*33);
    const w=reach*side*(.78+f(0)*.28),t=y+f(1)*6;
    c.beginPath();c.moveTo(x,t);c.lineTo(x+w*.25,t+dy*.38);
    for(let j=1;j<=5;j++){const u=.2+j*.16;c.lineTo(x+w*u,t+dy*(.21+.79*u)+f(j)*5);c.lineTo(x+w*(u-.13),t+dy*(.19+.83*u)+6+f(j)*4)}
    c.lineTo(x,t+dy*.7);c.closePath();c.fillStyle=side<0?lit:shade;c.fill();
    if(snow||f(3)>.35){
     c.beginPath();c.moveTo(x,t);c.lineTo(x+w*.23,t+dy*.34);c.lineTo(x+w*.9,t+dy*.92);c.lineTo(x+w*.42,t+dy*.7);c.lineTo(x+w*.275,t+dy*.77);c.closePath();
     c.fillStyle=snow?(side>0?'#c6d6c9':'#fff5dc'):(side>0?'#477b54':'#789056');c.fill();
    }
   }
  }
 }else if(['tree','autumn','elm','willow'].includes(id)){
  const fall=id==='autumn',g=id==='elm'?3:id==='willow'?1:fall?2:0;
  const paint=fall?['#663e2a','#9b4824','#c96725','#ee9534','#ffd174']:g===1?['#1b4538','#3e694b','#547347','#7d9c56','#c9bb5a']:g===3?['#16463e','#3a6847','#607c43','#869442','#dfbf51']:['#1a483e','#3c7047','#5d894b','#93ab51','#e2cb70'];
  P('M-14 0L-5-88L-44-161L-2-117L13-182L10-118L51-154L10-98L9-46L27 0Z','#4c422f');
  P('M-9-4L-3-79L-36-145L2-96L3-40L-4-2Z','#ab7c43');
  const f=k=>hash(10515+g*754+k*433),crown=[[-51,-113,38],[47,-114,42],[5,-147,60],[-32,-163,43],[27,-165,43],[-7,-181,40],[-40,-119,30],[7,-134,38]];
  for(let j=0;j<crown.length;j++){
   const [xx,yy,q]=crown[j],x=(xx+f(j)*21-12)*(g===3?.76:1),y=yy+(f(j+35)-.5)*24-(g===3?10:0);
   E(x,y,q,q*.85,paint[0]);
   for(let k=0;k<25;k++){
    const a=k*TAU/25,dx=cos(a)*q*.76,dy=sin(a)*q*.64,n=q*(.2+.18*f(k+j*35)),level=clamp(floor(1.8-1.4*sin(a)-.55*cos(a)+f(k*21)),0,4);
    E(x+dx,y+dy,n,n*.86,paint[level]);
    if(g===1&&k<12){for(let i=0;i<3;i++)L(x+dx+i*4,y+dy,x+dx+i*5-4,y+dy+23+30*f(j+i+k+46),paint[level],4)}
   }
   E(x-2,y-4,q*.77,q*.63,paint[2]);
   for(let k=0;k<32;k++){let dx=(f(j+87*k)-.5)*q*1.46,dy=(f(102+k+j*921)-.6)*q,c1=clamp(floor(2-dy/q*3-dx/q+f(k)),0,4);E(x+dx,y+dy,1+f(k+j*16)*7,1+f(k+j*12+29)*5,paint[c1])}
  }
 }else if(id==='bush'||id==='brush'){
  const paint=id==='brush'?['#705435','#b68546','#dbb359','#f9d77d']:['#315640','#526e39','#809949','#bfc75e'];
  for(let j=0;j<90;j++){
   const dx=hash(23+j*109)*180-90,dy=-(17+hash(65+j*39)*57)*(1-dx*dx/14200),b=hash(70+j*17)*15-7;
   L(dx,-2,dx+b,dy,paint[floor(hash(j*3)*3)],4);E(dx+b,dy,3+hash(j*32)*10,3+hash(j+69)*5,paint[floor(hash(j*6+1)*3)+1]);
  }
  for(let x of [-78,-31,12,49]){L(x,-6,x-6,-52,'#d9ca75',3);L(x,-6,x+13,-34,'#e3b554',3)}

 }else if(id==='reed'){
  for(let x=-80;x<90;x+=21){
   let h=36+46*abs(sin(x));L(x,-3,x-19,-h,'#aa7b32',5);L(x,-3,x+13,-h*.7,'#bc9e46',6);L(x-19,-h,x-24,-h-22,'#ffe19c',7);
  }
 }else if(id==='sail'){
  P('M-96-36H96L67-6H-57Z',INK);R(-4,-200,7,175,DEEP);
  P('M-10-190L-12-43H-85Z',CREAM);P('M6-156L9-44H73Z','#e6693e');P('M-4-206L46-199L-4-187Z','#ef5b2c');
  R(-66,-18,135,5,'#dea959');
 }else if(id==='post'){
  R(-23,-222,46,222,'#f7e7b8',6);R(-22,-185,44,62,INK);R(-12,-172,24,28,'#fd8b37');
 }else if(id==='chev'||id==='chevL'){
  R(-8,-160,16,160,'#39605b');R(-72,-220,144,135,DEEP,7);R(-67,-215,134,125,'#ffbf42',5);
  if(id==='chevL')c.scale(-1,1);
  P('M-39-203H-1L44-154L0-103H-38L6-154Z',DEEP);
 }else if(id==='pole'){
  R(-5,-238,10,238,'#5e4f3a');R(-62,-216,124,7,INK);R(-38,-187,76,6,INK);
  for(const x of [-54,-22,22,54])R(x,-228,6,15,'#335450',3);
 }else if(id==='mill'){
  P('M-12 0L-4-137H4L12 0Z','#fff8dc','#738776',1.5);
  c.translate(0,-135);
  for(let j=0;j<3;j++){P('M0 0L-8-31L0-106L6-36Z','#fff9e5','#758677',1.5);R(-2,-94,4,15,'#e76238');c.rotate(TAU/3)}
  E(0,0,11,11,'#d76034');
 }else if(id==='tower'){
  P('M-36 0L-22-184H22L36 0Z',CREAM,INK,3);R(-26,-147,52,33,'#db5029');R(-31,-67,62,33,'#db5029');R(-32,-207,64,34,INK);R(-22,-202,44,21,'#ffd675');P('M-42-209L0-240L42-209Z','#bd4324');
 }else if(id==='stack'){
  for(let x of [-55,7,56]){
   let h=x===7?242:187;R(x-14,-h,28,h,'#987459');R(x-14,-h+19,28,21,'#eee5bc');R(x-14,-h+65,28,21,'#eee5bc');R(x+5,-h,10,h,'#4d3b295b');R(x-17,-h,34,7,'#413c32');R(x-11,-h+8,4,h-8,'#f9cf8d70');for(let j=0;j<8;j++)R(x-14,-h+12+j*13,26,1,'#4b4e454a');
  }
  P('M-105 0V-73L-37-102V-70L32-102V-73L98-99V0Z',INK);for(let x=-91;x<87;x+=30){R(x,-48,18,24,'#efac5b');R(x+8,-48,3,24,INK);R(x,-37,18,2,INK)}
  R(-105,-10,203,5,'#4a6355');for(let k=-102;k<92;k+=67){P('M'+k+'-75l63-25v13l-63 22Z','#758478')}
 }else if(id==='house'||id==='barn'||id==='lodge'||id==='store'){
  const barn=id==='barn',lodge=id==='lodge',store=id==='store';
  const wall=barn?'#b35b34':lodge?'#e4c398':store?'#edd6a4':'#f5d8a5',shade=barn?'#773e2a':lodge?'#966d4c':'#bc895e',slate=lodge?'#2b5351':barn?'#554843':store?'#8b4330':'#b34e26';
  const roof=lodge?'#4a7260':barn?'#78665a':store?'#c4572a':'#da7038',ht=lodge?153:barn?116:store?80:102;
  c.translate(0,-ht);
  R(-97,-5,193,ht+3,shade);R(-95,0,109,ht,wall);
  P('M-97 0L-40-60L18 0Z',wall);
  for(let y=10;y<ht;y+=11){L(-94,y,13,y,'#4f39241c',1.8);L(15,y,93,y,'#4b372721',1.5)}
  R(51,-73,18,54,'#80442d');R(49,-78,22,8,'#d59864');R(62,-70,7,45,'#5d3827');
  P('M-45-62H43L110 3H12Z',slate);P('M-45-62H43L100-4H11Z',roof);
  for(let i=0;i<7;i++)L(-36+i*12,-57,15+i*12,-6,'#532b234d',2);
  for(let j=0;j<5;j++)L(-32+j*9,-53+j*11,51+j*11,-53+j*11,'#4f40344f',1.7);
  P('M-109 4L-42-67L25 1H16L-42-55L-99 6Z',slate);
  P('M-108 2L-42-69L26 0H21L-42-62L-103 2Z','#f8c985');
  P('M-96 8L-42-46L10 8L-43-32Z','#71553469');
  R(15,1,87,9,'#4f352c9c');R(-98,ht-9,196,9,'#544936');R(-43,-26,12,19,INK);
  R(-99,0,5,ht,'#6a4a34');R(10,0,6,ht,'#825032');
  const win=(x,y,w,h)=>{R(x-2,y-3,w+4,h+6,'#efd2a2');R(x,y,w,h,INK);R(x+2,y+2,w-5,h*.45,'#71867a');R(x+2,y+h*.57,w*.4,h*.39,'#e9ac57');L(x+w*.5,y,x+w*.5,y+h,'#ceb185',2);R(x-3,y+h,w+6,4,'#5c3f2b')};
  if(barn){
   R(-78,21,78,ht-21,'#633724');R(-74,24,67,ht-28,'#973f25');
   for(let a of [-72,-40]){R(a,24,3,ht-31,CREAM);L(a,26,a+28,ht-5,CREAM,3);L(a,ht-5,a+28,26,CREAM,3)}
  }else{
   R(-55,ht-65,27,65,'#3a453d');R(-50,ht-60,17,29,'#86a596');R(-51,ht-50,19,2,'#ebd0a3');E(-34,ht-24,2,2,CREAM);
   win(-87,ht-61,19,29);win(-17,ht-61,18,29);
  }
  for(let a of [26,61])win(a,ht-64,21,31);
  if(lodge){win(-86,15,28,35);win(-32,15,28,35);win(24,19,23,32);win(61,19,23,32)}
  if(store){
   P('M-105 2H14L21 20H-111Z','#ffe4a9');for(let a=-98;a<10;a+=20)R(a,2,11,18,'#c13c1c');
   R(-111,20,132,6,'#813622');R(-105,26,4,54,'#574735');R(13,26,4,54,'#574735');
  }
  for(let j=0;j<10;j++){E(17+j*9,ht-6,8,3+abs(sin(j*5))*9,'#546235');E(15+j*9,ht-9,6,3+abs(sin(j*5))*6,'#82a04d')}

 }else if(id==='stone'){
  P('M-101-3L-78-52L-31-108L40-91L91-46L104-5Z','#736e57');P('M-101-3L-78-52L-31-108L40-91L-7-64L-34-26Z','#aa9e79');P('M-7-64L40-91L91-46L64-27Z','#8a8267');
 }
 art.set(id,img);return img;
}



const zones=[
// sky, horizon, distant mountains, near hills, verge, verge stripes, roadside props
 ['#4597a0','#ffdd9b','#789e92','#397367','#91a757','#819c53','tree house pine pole'],
 ['#78b3ae','#ffe6ae','#98a582','#64865e','#d1ad58','#c5a153','tree mill house pole'],
 ['#577f88','#ffc894','#9b8975','#4a6f62','#ab8955','#98774e','stack house pole stone'],
 ['#478897','#ffd5a1','#72989a','#325b59','#78955c','#648351','pine stone spruce stone'],
 ['#ce7751','#ffe2aa','#bb7754','#754c3b','#b47945','#a96942','stone stack pole autumn'],
 ['#6fbab7','#fff1b9','#7c9f90','#55866c','#adbc63','#9eaf5f','mill mill tree house'],
 ['#6eabb8','#f9d0a4','#8e9191','#578188','#e5cfab','#d7c09d','stone pole stone tower'],
 ['#315f72','#ffcb87','#57757b','#234b46','#537854','#486d4a','spruce pine spruce pine'],
 ['#7596b2','#fff3d4','#8da5ad','#49717b','#cddcd3','#bfd0c9','snow stone snow pole'],
 ['#dd7857','#ffd391','#8e8580','#466568','#bea066','#ae925b','house pole stack autumn'],
 ['#418fa1','#f6c789','#759999','#407371','#5c9d9c','#559896','tower stone spruce pole'],
 ['#397886','#ffb46f','#84827a','#3a6868','#548c89','#508481','tower house tower pole']
];
const events=[
 ['穿旗','压过黄色旗标，连续通过四面旗可补盾。'],
 ['冲线','对准橙色箭头，在 130 km/h 以上通过。点加速，刹车会中断冲刺。'],
 ['控速','压过 60 标志前踩刹车，速度降至 60 km/h 或以下。'],
 ['换色','按仪表顺序收红旗、蓝旗。漏掉目标颜色时，等下一对旗。'],
 ['护送','每连续避开 5 排障碍记 1 分，碰撞会打断连胜。'],
 ['全能','每隔一段切换目标。看仪表和路面标志，兼顾车速与变道。']
];
function course(id){
 const z=floor(id/6),m=id%6;
 return {id,z,m,name:events[m][0],help:events[m][1],meters:4500+z*37+m*42,
 goal:[13,7,9,11,10,12][m]+floor(z/(m===1?6:4)),
 weather:[3,5,2,0,4,3,1,2,0,4,5,3][z],seed:238120+id*9301}
}


function start(canvas,o={}){
 const c=canvas.getContext('2d',{alpha:false}),{rect:R,oval:E,line:L,path:P,grad:G}=tools(c);
 const {i=0,seed=1,route=[],weather=0,endless=false}=o,hp=clamp(o.hp||8,1,99);
 const base=route.reduce((s,v)=>Math.imul(s^v,16777619),(seed|0)^Math.imul(i+31,16987));
 const rand=n=>hash((base+Math.imul(n,23237))|0);
 const level=s=>endless?min(11,floor(s/500)):floor(i/8);
 const zoneOf=s=>endless?floor(s/500)%12:floor(i/8);
 // Five uninterrupted stretches. Each has a different driving objective and traffic.
 const tour=!!o.expedition&&!endless, stages=i===0?1:i===1?3:5;
 const order=[0,1,2,3,4];
 for(let j=4;i>0&&j>0;j--){let k=floor(rand(857+j)*(j+1));[order[j],order[k]]=[order[k],order[j]]}
 const cup=o.cup||null;
 let impacts=0,charge=100,turbo=0,streak=0,points=0,chain=0,wantRed=true,bursts=0,previous=-1;
 const eventAt=d=>!cup?-1:cup.m!==5?cup.m:[0,1,2,3,4,1,0,3][min(7,floor(d*8/cup.meters))];
 function feed(v){if(!turbo)charge=min(100,charge+v)}
 function launch(){
  if(keys.brake||turbo||charge<99.99)return;
  charge=0;turbo=3.2;bursts++;sound('go');
 }
 function target(){
  const m=eventAt(s);
  return [ '穿黄旗','冲过 130','限速 60',wantRed?'收红旗':'收蓝旗','连续避障 '+(streak%5)+'/5'][m];
 }
 function score(){
  points++;feed(28);sound('switch');
  if(++chain===4){
   chain=0;shield=true;popup('连过四关 · 护盾','#a4ffe5');
  }else popup(points===cup.goal?'目标达成':'通过  +1','#ffe09b')
 }
 function gatePass(e,ok){
  const k=e.type;
  if(k==='dual'){
   if(abs(x-(wantRed?e.line:e.other))<.5){score();wantRed=!wantRed}
   else chain=0;
  }else if(ok&&(k==='rush'?speed*3.6>=129.5:k==='limit'?speed*3.6<60.5:true))score();
  else {chain=0;if(ok)popup(k==='rush'?'提速到 130':'提前刹车','#ffe4a4')}
 }
 function obstacleRow(j,mode){
  if(!cup)return;
  if(mode===4){
   if(previous!==j&&++streak%5===0)score();
  }else streak=0;
  previous=j
 }

 const segment=cup?cup.meters:endless?Infinity:tour?stages*(540+floor(i/8)*11+floor(rand(2)*45)):Math.round(409+level(0)*19+rand(2)*39+min(35,route.length));
 const section=d=>min(stages-1,floor(d/segment*stages)),job=d=>tour?order[section(d)]:-1;
 const goals=['捡油桶','捡扳手','收电讯','限速 60','接邮件'],items=['oil','parts','radio','limit','letter'];
 const counters=[0,0,0,0,0],rows=[0,0,0,0,0];
 let medals=0,armor=o.armor||0;
 function award(e){
  let k=job(e.at);if(k<0||e.type!==items[k]||counters[k]>=2)return;
  if(++counters[k]===2){
   medals|=1<<k;
   if(k<2){if(shield)armor++;else shield=true}
   wardFx=1;
   popup(['油桶齐 · 获得护盾','工具齐 · 获得护盾','电讯齐 · 记录 +2','安全通过 · 余时 +1','交邮成功 · 人情 +2'][k],'#a8ffdc');
  }
 }
 let W=0,H=0,hz=0,Y=0,lane=0,dpr=1,scene=-1,back=null,objects=[],grain;
 let s=0,x=0,vx=0,speed=19.5,hits=0,near=0,oil=0,parts=0,shield=false,wardFx=0,t=0,last=0,frame=0,paused=false,dead=false;
 let flashing=0,shake=0,hard=0,side=0,fx=[],lastHud=-1,steer=0,frontier=0,count=0,drag=null,prevSafe=-1;
 const keys={left:false,right:false,brake:false,boost:false};
 const sound=name=>o.onSound?.(name);
 // A fixed alignment in metres. Each arc has a linear rise in curvature,
 // a constant-radius middle and a linear run-out. Never place two arcs within view.
 const alignment=[];
 let cursor=355+Math.floor(rand(70901)*65),arcIndex=0;
 function extendTrack(until){
  while(cursor<until&&cursor+300<segment){
   const n=arcIndex++*7+71000;
   const length=205+Math.floor(rand(n)*50), ramp=length*.28;
   const turn=(rand(n+1)<.5?-1:1)*(.075+rand(n+2)*.024);
   alignment.push({start:cursor,end:cursor+length,length,ramp,turn});
   cursor+=length+395+Math.floor(rand(n+3)*166);
  }
  while(alignment.length&&alignment[0].end<s-35)alignment.shift();
 }
 // Integrate the piecewise-linear curvature twice in the local tangent frame.
 // The small-angle approximation stays below 0.1 rad over the entire visible arc.
 function roadView(distance,flat){
  if(flat)return null;
  extendTrack(distance+290);
  const arc=alignment.find(a=>a.end>distance&&a.start<distance+240);
  if(!arc)return null;
  const {start,length:L,ramp:r,turn}=arc;
  const k=turn/(L-r);
  const h=v=>v>0?v*v:0;
  const c=v=>v>0?v*v*v:0;
  function slope(u){
   if(u<=0)return 0;
   if(u>=L)return turn;
   return k*(h(u)-h(u-r)-h(u-L+r))/(2*r);
  }
  function position(u){
   if(u<=0)return 0;
   if(u>=L)return turn*(u-L*.5);
   return k*(c(u)-c(u-r)-c(u-L+r))/(6*r);
  }
  const u=distance-start,zero=position(u),heading=slope(u);
  const last=position(u+240)-zero-240*heading,exit=slope(u+240)-heading;
  return z=>z<=0?0:z>240?last+exit*(z-240):position(u+z)-zero-heading*z;
 }
 let straight=!!o.straight,follow=0,pan=0;
 function setStraight(value){
  straight=!!value;follow=x;pan=straight?0:x*.30;
  lane=min(W*(straight?.28:.322),H*.305);
  if(!dead)paint()
 }
 function camera(){
  const offset=roadView(s,straight);
  return function project(z){
   const d=16/(16+z),w=lane*d;
   return {x:W*.5+((offset?offset(z)/3.6:0)-pan)*w,y:hz+(Y-hz)*d,w};
  }
 }

 const info=()=>({speed:Math.round(speed*3.6),progress:endless?(s%500)/500:min(1,s/segment),charge,turbo,bursts,points,taskLabel:cup?target():"",clock:t,hits,oil,parts,near,shield:armor+Number(shield),task:tour?{name:goals[job(s)],count:counters[job(s)],index:section(s)+1,stages}:null,distance:floor(s),zone:zoneOf(s)});
 function addRow(){
  const j=count++,r=k=>rand(70+j*23+k),lvl=level(frontier);
  frontier+=j===0?69:floor(53+r(1)*10-lvl*1.01);
  if(frontier>=segment-18)return;
  const kind=job(frontier),row=kind<0?0:rows[kind]++;
  const blocked=j===0||j%3===0?0:(j%3===1?-1:1)*(rand(300+floor(j/3))>.5?-1:1);
  let safe=[-1,0,1].filter(a=>a!==blocked);
  let want=safe[floor(r(3)*2)];
  if(j&&abs(want-prevSafe)===2&&safe.includes(0))want=0;
  const toBlock=[blocked];
  if(!(cup&&eventAt(frontier)===3&&j%3===0)&&(lvl>=1||endless)&&j>1&&r(4)<.18+lvl*.044)toBlock.push(safe.find(q=>q!==want));
  prevSafe=want;
  toBlock.forEach((line,k)=>{
   let type=j===0?'barrier':['truck','car','barrier','rocks','bus','blue'][floor(r(5+k)*6)];
   if(kind===3)type='barrier';
   if(kind===2)type=k?'truck':'bus';
   if(kind===4)type=k?'car':'blue';
   if(kind===1)type=k?'barrier':'rocks';
   const mobile=['truck','car','bus','blue'].includes(type);
   objects.push({at:frontier,line,type,mobile,ratio:mobile?.68+r(7+k)*.15:1,phase:r(10+k)*6.28,amplitude:mobile?.028+lvl*.002:0});
  });
  if(cup){
   const m=eventAt(frontier),gate=j%([3,5,4,3,0][m]||1)===0&&m!==4;
   if(gate){
    let type=['flag','rush','limit','dual'][m];
    const l=m===3?safe[0]:want;
    objects.push({at:frontier,line:l,other:safe[1],type,gate:true,loot:true,ratio:1,amplitude:0,phase:0})
   }else if(j%5===2)objects.push({at:frontier,line:want,type:'parts',loot:true,ratio:1,amplitude:0,phase:0});
   return;
  }

  let loot=endless?(j%5===0?'oil':j%5===3?'parts':''):(j===0||j===5+floor(rand(995)*2)?'oil':j===2+floor(rand(993)*2)?'parts':'');
  if(tour){
   loot=row%2===0?items[kind]:'';
   if(row===3&&kind>=2)loot=kind===2?'parts':'oil';
  }
  if(loot)objects.push({at:frontier,line:want,type:loot,loot:true,ratio:1,amplitude:0,phase:0});
 }
 const scenery=zones.map(v=>v[6].split(' '));
 let outgoing=null;
 function sky(z){
  outgoing=endless&&scene!==-1&&scene!==z?back:null;
  scene=z;
  if(!grain){
   const sheet=surface(256,256),gc=sheet.getContext('2d');
   for(let j=0;j<8750;j++){
    gc.fillStyle=hash(j+246)>.56?'#fff5ce13':'#09262e16';
    gc.fillRect(hash(91022+j*5)*256,hash(j*11+134)*256,hash(j+56)*1.8+.5,.5+hash(j+328)*.65)
   }
   grain=c.createPattern(sheet,'repeat')
  }
  const [top,bottom,far,mid]=zones[z];
  const w=W*1.48,h=hz+10;
  back=surface(w*dpr,h*dpr);
  const b=back.getContext('2d'),{rect:r,oval:e,line:l,grad:g}=tools(b);
  b.scale(dpr,dpr);
  const rain=weather===2,snow=z===8,sea=z>=10,dusk=z===4||z===9||z===11,F=(k)=>hash(k*76543+z*4937+seed);
  const sx=w*(endless?.39:(z%2?.62:.36)+(F(51)-.5)*.13),sy=hz*(endless?.66:.61+.09*F(8)),sr=min(hz*.21,W*.116);
  const cloud=rain?'#b5c9c4':dusk?'#ffd696':'#fff3c9';
  r(0,0,w,h,g(0,h,rain?'#345965':dusk?'#495f6e':top,rain?'#88a6a7':dusk?'#e88e57':'#aac9b3',rain?'#e3d6b2':dusk?'#ffbe73':bottom));
  const glow=b.createRadialGradient(sx,sy,0,sx,sy,W*.57);
  glow.addColorStop(0,rain?'#fff8d178':'#fff1aca9');glow.addColorStop(.53,rain?'#fbeac633':'#ffc66c3a');glow.addColorStop(1,'#ffe8aa00');r(0,0,w,h,glow);
  if(!rain){
   e(sx,sy,sr*1.055,sr*1.055,'#ffec9a72');e(sx,sy,sr,sr,dusk?'#ffec94':'#fff5bb');
   for(let j=0;j<4;j++){const y=sr*(.28+j*.17);r(sx-Math.sqrt(sr*sr-y*y),sy+y,2*Math.sqrt(sr*sr-y*y),1+j*.26,'#ffb45a96')}
  }
  // Uneven illuminated strata in the sky, with open breathing space around the sun.
  for(let j=0;j<14;j++){
   const x=F(j+41)*w,y=(.13+F(j+208)*.52)*hz,a=(.048+F(j+48)*.135)*W,big=j%4===0;
   b.globalAlpha=(.26+F(j+392)*.49)*(abs(x-sx)<sr*.9?.52:1);
   b.beginPath();b.moveTo(x-a,y);for(let k=0;k<=19;k++){
    let q=k*.1-1,t=a*(big?.16:.066)*(.35+.82*F(j*509+k))*(1-q*q);
    b.lineTo(x+q*a,y-t);b.lineTo(x+q*a+a*.045,y-t*.88)
   }
   b.lineTo(x+a,y);b.lineTo(x+a*.36,y+a*.02);b.lineTo(x-a*.47,y+a*.012);b.closePath();b.fillStyle=cloud;b.fill();
   for(let p=0;p<3;p++)r(x-a*.68+F(j*267+p)*a,y+a*(.018+p*.03),a*(.16+F(j+p+374)*.7),.8,cloud);
  }
  b.globalAlpha=1;
  // Three different ridge lines. Light and dark spurs follow the slope instead of identical triangle stamps.
  const ridge=(layer,col,base,amp)=>{
   const pts=[],n=194,dx=w/n;
   for(let i=0;i<=n;i++){
    const k=i/n,peaks=F(24+layer)*6;
    let u=k*(15+layer*3)+peaks,rough=.22*sin(u)+.15*sin(2.2*u+.9)+.075*sin(4.4*u+.1)+.03*sin(9.9*u+.2)+.04*F(7320+layer*307+i);
    let y=hz*(base-amp*(.42+rough));
    pts.push(y)
   }
   b.beginPath();b.moveTo(0,h);pts.forEach((v,i)=>b.lineTo(i*dx,v));b.lineTo(w,h);b.closePath();b.fillStyle=col;b.fill();
   b.save();b.clip();
   for(let i=1;i<n-1;i++){
    const y=pts[i],x=i*dx,sunSide=Math.sign(sx-x),v=F(3119+layer*409+i);
    if((pts[i+1]-y)*sunSide>-.1&&v<.83){
     const deep=(.016+.11*v)*hz,dir=sunSide;
     b.fillStyle=layer===0&&snow?'#fff7daab':layer===0?'#ffe6a76a':'#c6d6a138';
     b.beginPath();b.moveTo(x,y-3);b.lineTo(x+dir*dx*2,pts[i+dir]);b.lineTo(x+deep*dir*.68,y+deep*.6);b.lineTo(x+deep*dir*.32,y+deep*.48);b.lineTo(x+deep*dir*.26,y+deep);b.closePath();b.fill();
    }
    if(layer===0&&(snow||z===3)&&y<.75*hz){
     b.beginPath();b.moveTo(x-dx,y-6);b.lineTo(x+dx,pts[i+1]-2);b.lineTo(x+(F(9+i)-.5)*dx*4,y+hz*.066*F(i+12));b.closePath();b.fillStyle=snow?'#f9f3e2':'#f2e2bf7f';b.fill()
    }
   }
   r(0,.68*hz,w,.33*hz,g(.68*hz,hz,'#ffeda300','#ffeac163'));
   b.restore();
   if(layer>0)for(let j=1;j<pts.length;j++){
    let x=j*dx,y=pts[j],hh=(.003+F(j*47+74)*.019)*hz;b.fillStyle=col;b.beginPath();b.moveTo(x-dx*.67,y+3);b.lineTo(x,y-hh);b.lineTo(x+dx*.78,y+3);b.fill()
   }
  };
  ridge(0,far,.93,z===3||snow?.52:.32);
  ridge(1,mid,.984,z===3||snow?.37:.235);
  // Pale mist between the hill shoulder and treeline.
  r(0,.67*hz,w,.34*hz,g(.67*hz,hz,'#ffefcf00','#fff2d47a'));
  for(let j=0;j<34;j++){
   let x=F(570+j)*w,y=hz*(.8+F(j+45)*.155),a=W*(.016+.15*F(j+222));
   e(x,y,a,a*.023,'#f3ebc745');
  }
  for(let i=0;i<360;i++){
   const u=i*w/357,range=sea?.052:.108,hh=hz*(.009+range*(.15+.38*F(810+i)+.24*sin(u*.034)+.24*cos(u*.016)+.12*sin(2*u/W*PI)));
   if(z===2||z===9){
    r(u,hz-hh,5,hh+12,'#315953');if(i%3===0)r(u+2,hz-hh+3,2,3,'#d9b968');
   }else if(hh>1){
    b.beginPath();b.moveTo(u-hh*.28,hz+5);b.lineTo(u,hz-hh);b.lineTo(u+hh*.33,hz+5);b.fillStyle=sea?'#316664':'#2f5e54';b.fill();
   }
  }
  r(0,hz*.8,w,hz*.23,g(hz*.8,hz,'#f3ecc400','#f6e5b844'));
  // Paper fibres are painted once into a cached canvas, not resampled each animation frame.
  for(let j=0;j<w*h*.09;j++){
   const x=F(3301+3*j)*w,y=F(3302+3*j)*h,a=F(3303+3*j);
   r(x,y,.5+a*1.25,.5+a*.25,a>.51?'#fff8cf21':'#23404615')
  }
 }

 function resize(){
  const a=canvas.getBoundingClientRect();
  W=max(1,a.width||canvas.clientWidth||360);H=max(1,a.height||canvas.clientHeight||540);
  dpr=min(2,window.devicePixelRatio||1);
  const w=Math.round(W*dpr),h=Math.round(H*dpr);
  if(canvas.width===w&&canvas.height===h&&lane)return false;
  canvas.width=w;canvas.height=h;
  c.setTransform(dpr,0,0,dpr,0,0);hz=H*.335;Y=H*.9;lane=min(W*(straight?.28:.322),H*.305);scene=-1;return true;
 }
 function carX(e){return e.line+e.amplitude*sin(s*.021+e.phase)}
 function paint(){
  const zone=zoneOf(s);if(zone!==scene)sky(zone);
  const palette=zones[zone],prevZone=(zone+11)%12;
  const mix=outgoing?clamp((s%500)/64,0,1):1;
  const fade=mix*mix*(3-2*mix);
  if(fade===1)outgoing=null;
  const cx=W*.5,project=camera();
  const player=cx+(x-pan)*lane;
  c.save();

  R(-6,-6,W+12,H+12,outgoing?zones[prevZone][4]:palette[4]);
  if(outgoing){
   c.drawImage(outgoing,-W*.24,-2,W*1.48,hz+10);
   c.globalAlpha=fade;
   R(-6,hz,W+12,H-hz+6,palette[4]);
  }
  c.drawImage(back,-W*.24,-2,W*1.48,hz+10);
  c.globalAlpha=1;
  const strip=(a,b,lo,hi,col)=>{
   c.beginPath();c.moveTo(a.x+lo*a.w,a.y);c.lineTo(b.x+lo*b.w,b.y);c.lineTo(b.x+hi*b.w,b.y);c.lineTo(a.x+hi*a.w,a.y);c.closePath();c.fillStyle=col;c.fill();
  };
  // Fixed road-space samples, independent of frame rate and stripe phase.
  const wet=weather===2;
  if(zone!==7&&zone!==8)for(let j=0;j<7;j++){
   const u=(t*.013+rand(230)*1.25+.027*j)%1.34-.13,xx=W*u,yy=hz*(.61-.019*j+.051*sin(.9*j+7.3)),ff=W*(.006+rand(j+213)*.006);
   const fl=sin(t*3.8+j*1.6)*ff*.41;
   c.beginPath();c.moveTo(xx-ff,yy-fl);c.quadraticCurveTo(xx-ff*.3,yy-ff*.2,xx,yy+ff*.3);c.quadraticCurveTo(xx+ff*.3,yy-ff*.2,xx+ff,yy-fl);c.strokeStyle='#273f3e9c';c.lineWidth=max(.8,ff*.27);c.stroke();
  }
  const horizon=project(5600);
  const sea=(zone>=10?fade:0)+(prevZone>=10?1-fade:0);
  if(sea>0){
   c.globalAlpha=sea;
   R(-6,hz,W+12,H-hz+6,G(hz,H,'#78ada8','#4c8c8a','#347476'));
   for(let k=0;k<70;k++){
    const p=rand(190+k);let xx=(rand(k+170)*W+t*6)%W,yy=hz+(H-hz)*p*p;
    L(xx,yy,xx+5+p*22,yy, k%2?'#fce4a250':'#cee5c348',1+p);
   }
  }
  c.globalAlpha=1;
  const edges=[];
  for(let z=-5;z<580;z+=z<20?.8:z<60?2:z<160?5:20)edges.push(project(z));
  edges.push(project(1200),horizon);
  function ribbon(lo,hi,col){
   c.beginPath();for(const p of edges)c.lineTo(p.x+p.w*lo,p.y);
   for(let j=edges.length-1;j>=0;j--){const p=edges[j];c.lineTo(p.x+p.w*hi,p.y)}
   c.closePath();c.fillStyle=col;c.fill();
  }
  if(sea>0){
   c.globalAlpha=sea;
   c.beginPath();c.moveTo(-5,H+4);for(const p of edges)c.lineTo(p.x+p.w*1.8,p.y);c.lineTo(-5,horizon.y);c.fillStyle='#929d62';c.fill();
   ribbon(1.58,1.89,'#948f62');c.globalAlpha=1;
  }else{
   for(let k=Math.floor((s-12)/14);k*14-s<210;k++){
    const z=k*14-s;if(z+7< -4)continue;
    let a=project(max(-5,z)),b=project(z+7);
    c.globalAlpha=clamp((210-z)/110,0,.64)*fade;
    R(-1,b.y,W+2,a.y-b.y,palette[5]);
   }
   c.globalAlpha=1;
  }
  ribbon(-1.72,1.72,zone===8?'#d8d9c9':'#bc9a65');

  if(zone<10){
   const zAlt=zone===8;
   // Staggered groups of furrows, field corners and off-road dirt embankments.
   for(let j=0;j<96;j++){
    const k=floor((s-5)/1.78)+j,q=rand(k*73+99)>.5?1:-1,p=k*1.78-s;
    if(p< -4)continue;
    const t0=rand(7524+k),t1=rand(334+k);
    const f=project(p),q0=q*(2.14+t0*5.3),q1=q0+q*(.04+t1*.25);
    strip(f,project(p+.15+t1*.24),q0,q1,t1>.48?(zAlt?'#667c7a35':'#2d4f3242'):'#fff1b335');
   }
  }
  ribbon(-1.565,1.565,G(hz,H,wet?'#778a84':'#8a8777',wet?'#485d5f':'#545c54',wet?'#253e46':'#303f40'));
  for(let q of [-1,1])ribbon(q*1.36,q*1.495,'#1b343326');
  for(let j=0;j<84;j++){
   let k=floor((s-5)/.77)+j,at=k*.77-s;
   if(at< -4)continue;
   const off=rand(k*71+642)*2.8-1.4,len=.035+rand(k*1321)*.38,v=rand(k*361+42);
   if(k%8===2){
    const d0=project(at),d1=project(at+.22),d2=project(at+.49);
    L(d0.x+d0.w*off,d0.y,d1.x+d1.w*(off+.057),d1.y,'#1b303038',max(.5,d0.w*.012));
    L(d1.x+d1.w*(off+.057),d1.y,d2.x+d2.w*(off+.104),d2.y,'#1b303038',max(.5,d0.w*.012));
   }else strip(project(at),project(at+len),off,off+v*.032,v>.45?'#e8d5ab28':'#10252935')
  }
  for(let q of [-1,0,1])for(let j of [-1,1])ribbon(q+j*.225-.062,q+j*.225+.062,'#172e3324');
  for(let q of [-1,1]){ribbon(q*1.49,q*1.53,CREAM);ribbon(q*1.56,q*1.66,'#f4dfaf')}
  // Clip each marking to its own endpoints, rather than quantizing it to tessellation rows.
  function dash(z,len,lo,hi,color){
   const end=z+len;
   if(end<=-4||z>190)return;
   c.globalAlpha=clamp((190-z)/98,0,1);
   const a=max(-4,z),b=(a+end)*.5;
   const p=project(a),m=project(b),q=project(end);
   c.beginPath();c.moveTo(p.x+lo*p.w,p.y);c.lineTo(m.x+lo*m.w,m.y);c.lineTo(q.x+lo*q.w,q.y);
   c.lineTo(q.x+hi*q.w,q.y);c.lineTo(m.x+hi*m.w,m.y);c.lineTo(p.x+hi*p.w,p.y);
   c.closePath();c.fillStyle=color;c.fill()
  }
  for(let q of [-1,1]){
   for(let k=floor((s-5)/10);k*10<s+190;k++)dash(k*10-s,5.3,q*.5-.016,q*.5+.016,'#f4e9c8');
   for(let k=floor((s-5)/8);k*8<s+190;k++)dash(k*8-s,4,q*1.56,q*1.66,'#bc6345');
   if(wet)for(let k=floor(s/3)-2;k*3<s+98;k++){
    let v=q*(.25+rand(k+8)*.86);
    dash(k*3-s,1.2,v,v+.13,'#c9e3db23')
   }
  }
  c.globalAlpha=1;
  // Guard rails with continuously moving posts and a fixed far fade.
  for(let side of [-1,1]){
   let q=side*1.84;
   for(let k=floor((s-5)/5);k*5<s+190;k++){
    let z=k*5-s,at=k*5+side*26;
    if(z+5< -4||floor(at/75)%3===0)continue;
    const a=project(max(-4,z)),b=project(z+5);
    c.globalAlpha=clamp((190-z)/110,0,1);
    L(b.x+q*b.w,b.y,b.x+q*b.w,b.y-b.w*.25,'#3e554e',max(.7,b.w*.04));
    for(const [lift,col,th] of [[.19,'#485c53',.075],[.225,'#e0debd',.042]]){
     L(a.x+q*a.w,a.y-a.w*lift,b.x+q*b.w,b.y-b.w*lift,col,max(.7,b.w*th))
    }
   }
  }
  c.globalAlpha=1;

  // Thin telegraph line running along only selected sectors, with a hanging catenary.
  if([0,1,2,4,7,9].includes(zone)){
   if(endless)c.globalAlpha=min(1,(s%500)/28,(500-s%500)/28);
   const delta=24,u0=floor((s-4)/delta),q=zone%2?-1:1;
   for(let j=u0+8;j>=u0;j--){
    const z=j*delta-s,a=project(max(-8,z)),b=project(z+delta);
    if(z< -8||z>201)continue;
    const ax=a.x+q*a.w*3.48,bx=b.x+q*b.w*3.48,height=2.04;
    for(const n of [-.24,.24]){
     c.beginPath();c.moveTo(ax+n*a.w,a.y-a.w*height);c.quadraticCurveTo((ax+bx+n*(a.w+b.w))*.5,(a.y+b.y)*.5-(a.w+b.w)*height*.5+a.w*.38,bx+n*b.w,b.y-b.w*height);
     c.strokeStyle='#223736ad';c.lineWidth=clamp(a.w*.017,.55,1.8);c.stroke()
    }
    if(ax> -a.w*1.3&&ax<W+a.w*1.3)c.drawImage(sprite('pole'),ax-a.w*1.125,a.y-a.w*2.335,a.w*2.25,a.w*2.4)
   }
  }
  c.globalAlpha=1;
  const sprites=[];
  for(let k=floor((s-4)/6);k<(s+215)/6;k++)for(const side of [-1,1]){
   const zone=zoneOf(max(0,k*6)),props=scenery[zone];
   const f=rand(k*37+21+side),z=k*6-s+(side===1?2:0)+rand(k+side*33)*1.8;
   const bend=!straight&&k%7===2&&alignment.find(a=>s+z>=a.start-30&&s+z<=a.end-45);
   let type=bend&&side*bend.turn<0?(bend.turn>0?'chev':'chevL'):k%5===0?'post':props[floor(f*props.length)];
   const r=rand(k*624+side*372),coast=zone>=10;
   if(type==='pole')type=zone===8?'snow':zone===6||zone===4?'brush':zone===2?'stone':'bush';
   const big=['house','mill','stack','tower'].includes(type);
   const mix=rand(k*301+side*22+811);
   if(type==='tree')type=mix<.35?'elm':mix<.66?'willow':'tree';
   if(type==='pine'&&mix<.45)type='fir';
   if(type==='house')type=['house','lodge','barn','store'][floor(mix*4)];
   const skip=big&&r<(type==='tower'?.91:type==='stack'?.81:.57);
   if(coast&&side===1&&type!=='post'){
    if(k%14!==3)continue;
    type='sail';
   }else if(skip||type==='stone'&&r<.35||type==='tree'&&r<.22){
    type=zone===8?'snow':zone===0||zone===1?'reed':zone===4||zone===6?'brush':coast?'stone':'bush';
   }
   const size=type==='sail'?1.8:type==='bush'||type==='brush'||type==='reed'?.8:type==='post'?.48:type.startsWith('chev')?.83:type==='stone'?.95:type==='mill'?3.1:type==='pole'?2.8:type==='stack'?3.3:type==='tower'?3.5:['barn','lodge','house','store'].includes(type)?2.4+mix*.8:1.48+mix*1.18;
   sprites.push({z,type,width:size*(.9+.17*r),line:side*(type==='post'?1.72:type==='sail'?4.9+r*6:type.startsWith('chev')?2.15:2.23+r*1.24+.37*size)});
   if(k%3===0&&!coast&&zone!==8)sprites.push({z:z+2.2,type:zone===1?'reed':zone===6||zone===4?'brush':'bush',line:side*(1.95+f*.19),width:.43+r*.58});
  }
  for(let obj of objects){
   if(obj.gone)continue;
   let z=(obj.at-s)*obj.ratio+2.9;
   if(z>211||z<-5)continue;
   let width=obj.loot?.57:obj.type==='barrier'?.82:obj.type==='rocks'?.8:obj.type==='truck'||obj.type==='bus'?.92:.8;
   if(obj.type==='dual'){
    sprites.push({z,type:'red',width,line:obj.line,obj},{z,type:'blueflag',width,line:obj.other,obj});
   }else sprites.push({z,type:obj.type,width,line:carX(obj),obj});
  }
  sprites.sort((a,b)=>b.z-a.z);
  for(let a of sprites){
   if(a.z<-5||a.z>215)continue;
   let p=project(a.z),xx=p.x+a.line*p.w,yy=p.y,w=p.w*a.width,h=w*256/240;
   if(xx+w*.5<0||xx-w*.5>W||w<2)continue;
   // A quiet soft edge at the horizon keeps distant traffic distinguishable in mist.
   c.globalAlpha=clamp((215-a.z)/76,0,1);
   if(!a.obj){
    if(a.type==='sail'){for(let k=0;k<4;k++)L(xx-w*(.14+k*.08),yy+w*(k*.05-.04),xx+w*(.14+k*.08),yy+w*(k*.05-.04),'#ffe6ba6b',1.25)}
    else {E(xx+w*.08,yy,w*.36,w*.037,'#102f2f39');E(xx,yy,w*.19,w*.025,'#112f2b36')}
   }else E(xx+w*.045,yy,w*.43,w*.072,'#102f2f54');
   if(a.obj?.loot){
    yy-=w*(.12+.05*sin(t*4));
    const fuel=a.type==='oil';
    E(xx,p.y-w*.015,w*.37,w*.09,fuel?'#ffe66c91':'#79ffd096');
    const ring=w*(.48+.046*sin(t*5.25));
    E(xx,yy-w*.39,ring,ring,fuel?'#ffcf4b42':'#31fff23d');
    for(let k=0;k<3;k++){
     const f=(t*.83+rand(k+20))%1;
     E(xx+w*(k%2?-.42:.49)*(.83+sin(t+k)*.25),yy-w*(.07+f*.83),w*.036*(1-f),w*.057*(1-f),fuel?'#fff29b':'#b0fff0');
    }
   }
   if(a.obj?.mobile&&wet){
    let end=yy+w*.55;
    for(let q of [-1,1])R(xx+q*w*.286-w*.055,yy-w*.11,w*.11,w*.65,G(yy-w*.11,end,'#ff71394a','#ff703300'));
   }
   c.drawImage(sprite(a.type),xx-w*.5,yy-h*.972,w,h);
   if(a.type==='barrier'){
    for(let q of [-1,1]){
     E(xx+q*w*.283,yy-w*.406,w*.085,w*.085,'#ffac375f');
     E(xx+q*w*.283,yy-w*.406,w*.035,w*.035,'#fff4a3');
    }
   }
   if(a.obj?.mobile&&w>12){
    for(let q of [-1,1]){
     let yy1=yy-(a.type==='truck'||a.type==='bus'?.154:.158)*w;
     E(xx+q*w*.274,yy1,w*.092,w*.046,'#ff462238');
     E(xx+q*w*.274,yy1,w*.05,w*.017,'#ffac6e');
    }
   }
  }
  c.globalAlpha=1;
  const fog=weather===4?.56:weather===0?.33:.2;
  c.globalAlpha=fog;R(-6,hz-18,W+12,H*.2,G(hz-19,hz+H*.17,'#ffe6bc00','#fff0c8ed','#fff4dc00'));c.globalAlpha=1;
  if(weather===2)for(let j=0;j<55;j++){
   const xx=(W*rand(j+922)+t*37)%W,yy=(H*rand(j+1450)+t*(285+rand(j+780)*260))%H;
   L(xx,yy,xx+2,yy+10,'#daf2ee50',1);
  }
  let width=lane*.87,height=width*256/240;
  if(!endless&&segment-s<=55&&segment-s>0){
   const p=project(segment-s);
   for(let a=0;a<2;a++)for(let b=-6;b<6;b++){
    R(p.x+b*.25*p.w,p.y+a*.077*p.w,.25*p.w+.5,.077*p.w+.5,(a+b)%2===0?'#fff5cd':'#224743');
   }
  }
  // Road dust and the tracks fan away from the two actual wheel points.
  const intensity=clamp((speed-12)/11,0,1);
  if(intensity>0){
   for(let q of [-1,1]){
    const ox=player+q*width*.27;
    const edge=ox+(q*.18-steer*.30)*width;
    c.beginPath();c.moveTo(ox,Y-3);c.lineTo(edge,H+3);c.lineTo(edge+.056*width,H+3);c.lineTo(ox+width*.035,Y-3);c.closePath();
    c.fillStyle=G(Y,H,wet?'#b5e5dd4e':'#162c2d55','#17252700');c.fill();
    if(wet)for(let j=0;j<14;j++){
     const u=(rand(2223+j)+t*2.9)%1;
     E(ox+width*q*u*(.04+rand(j+737)*.2),Y+height*(.16*u-.04),width*.023,width*.035,'#b1cfcd4b');
    }
   }
  }
  R(-6,hz-2,W+12,H-hz+10,grain);
  if(turbo>0){
   // Slipstream behind the wheels. No full-window brightness changes.
   const f=min(1,turbo*3,(3.2-turbo)*5);
   c.save();c.globalAlpha=f;
   for(let q of [-1,1]){
    let u=player+q*width*.265;
    R(u-width*.06,Y-height*.08,width*.12,H-Y+12,G(Y-5,H,'#fff8bf','#75e4ceaa','#48cbe900'));
    for(let j=0;j<6;j++){
     let z=(rand(j+827)+t*1.35)%1;
     c.globalAlpha=f*sin(z*PI)*.56;
     const f0=project(27-z*29),f1=project(24-z*29),r=q*(1.11+.63*rand(j+886));
     L(f0.x+f0.w*r,f0.y,f1.x+f1.w*r,f1.y,'#c2fff3',1.75)
    }
    c.globalAlpha=f
   }
   c.restore()
  }
  if(flashing>0){
   c.save();c.globalAlpha=flashing*.68;
   for(let side of [-1,1])E(player+side*width*.34,Y-width*.1,width*.11,width*.065,'#ff7945');
   c.restore()
  }

  E(player,Y-2,width*.48,width*.112,'#0b20219c');E(player,Y-2,width*.38,width*.075,'#0e2a2ccd');
  c.save();c.translate(player,Y);c.rotate(steer*.028+sin(t*21)*shake*.021);
  if(side>0||keys.brake||shake>.24){
   for(let j=0;j<11;j++){
    let u=(t*1.9+rand(j+1001))%1,sign=j%2?1:-1;
    E((.29+u*.18)*width*sign,u*height*.2-width*.065,width*(.025+.068*u),width*(.025+.043*u),side>0?'#edc58359':'#fee4b340');
   }
  }
  if(keys.brake)for(let q of [-1,1])E(q*width*.287,-height*.1,width*.12,width*.17,'#ff744954');
  c.drawImage(sprite(keys.brake?'rv-brake':'rv'),-width*.5,-height*.972,width,height);
  if(abs(steer)>.48){
   const at=Math.sign(steer)*width*.29;
   E(at,-height*.257,width*.082,width*.055,'#ff932f55');E(at,-height*.255,width*.024,width*.019,'#fff5a8')
  }
  c.restore();
  if(shield||wardFx>0){
   const r=width*(.595+.008*sin(t*5)+wardFx*.055),v=Y-height*.415;
   c.save();c.globalAlpha=shield?.88:wardFx;
   let halo=c.createRadialGradient(player,v,r*.68,player,v,r);
   halo.addColorStop(0,'#90f9df00');halo.addColorStop(.9,'#73fdea56');halo.addColorStop(1,'#b4fffaba');
   E(player,v,r,r,halo);c.lineCap='round';c.lineWidth=2;
   for(let j=0;j<5;j++){const a=TAU*j/5+t*1.2;c.beginPath();c.arc(player,v,r,a,a+.57);c.strokeStyle='#b8ffed';c.stroke()}
   c.restore();
  }

  for(let f of fx){
   let age=t-f.time;c.globalAlpha=clamp((.94-age)*2,0,1);
   let ax=clamp(f.x,36,W-36),ay=Y-height*.96-age*48;
   c.font='900 '+clamp(W*.042,13,20)+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.lineJoin='round';
   c.strokeStyle='#173734';c.lineWidth=4;c.strokeText(f.text,ax,ay);
   c.fillStyle=f.color;c.fillText(f.text,ax,ay);
  }
  c.restore();
 }



 function popup(text,color){fx.push({time:t,text,x:W*.5+(x-pan)*lane,color})}
 function hit(){
  streak=chain=0;turbo=0;if(hard>0)return;impacts++;
  if(armor){armor--;wardFx=1;shake=.42;hard=.88;popup('护板抵挡','#a6fff2');sound('near');return}
  if(shield){
   shield=false;wardFx=1;shake=.42;hard=.88;popup('护盾抵挡','#a6fff2');sound('near');return;
  }
  hits++;flashing=.9;shake=1;hard=.82;speed=max(8,speed*.56);
  popup('车况 −1','#ffbb78');sound('hit');
 }
 function simulate(dt){
  t+=dt;wardFx=max(0,wardFx-dt*2.4);hard=max(0,hard-dt);shake=max(0,shake-dt*2.6);flashing=max(0,flashing-dt*3.1);
  fx=fx.filter(f=>t-f.time<1);
  if(keys.brake)turbo=0;
  turbo=max(0,turbo-dt);feed(dt*(cup?9:6));
  const lvl=level(s),top=27.8+lvl*.52+(weather===5?1:0)+(turbo?10:0);
  speed+=((keys.brake?9.5:top)-speed)*(1-Math.exp(-(keys.brake?6.1:turbo?4:2.05)*dt));
  const key=Number(keys.right)-Number(keys.left);
  const desired=drag?clamp((drag.goal-x)*7.4,-3.0,3.0):key*(2.43+lvl*.032+(turbo?.35:0));
  steer+=((desired/2.2)-steer)*(1-Math.exp(-10*dt));
  vx+=(desired-vx)*(1-Math.exp(-dt*(weather===2?10:13.6)));
  // Lane-relative steering. The road follows the turn, the driver changes lanes.
  x+=dt*vx;
  if(abs(x)>1.245){
   side+=dt;speed=max(8.5,speed-6*dt);shake=max(shake,.15);
   if(side>.93){hit();side=0;x=Math.sign(x)*1.08;vx=0}
  }else side=0;
  x=clamp(x,-1.33,1.33);
  follow+=(x-follow)*(1-Math.exp(-dt*13));
  pan=straight?0:pan+(.30*follow-pan)*(1-Math.exp(-dt*13));
  s=min(segment,s+speed*dt);
  while(frontier<s+330&&frontier<segment-18)addRow();
  let crossed=-1,dirty=false;
  for(let e of objects)if(!e.passed&&e.at<=s){
   e.passed=true;
   const gap=abs(x-carX(e));
   if(e.gate){e.gone=true;gatePass(e,gap<.52);continue}
   if(e.loot){
    if(gap<.52){
     feed(20);
     e.gone=true;
     if(e.type==='limit'&&speed*3.6>60.49){popup('超速 · 提前刹车','#ffbb78');continue}
     if(e.type==='oil'){
      oil++;
      if(endless&&oil%4===0&&!shield){shield=true;popup('获得护盾','#a7fff0')}
      else popup(endless?'集油 '+(oil%4||4)+'/4':'燃油 +1','#ffdc73');
     }else if(e.type==='parts'){
      parts++;
      if(cup){if(hits){hits--;popup('修复 +1','#95f6d6')}else popup('蓄能 +20','#95f6d6');sound('parts');continue}
      if(endless&&parts%3===0&&hits>0){hits--;popup('修复 +1','#95f6d6')}
      else popup(endless?'零件 '+(parts%3||3)+'/3':'零件 +1','#95f6d6');
     }
     if(tour&&counters[job(e.at)]===1&&e.type===items[job(e.at)])fx=fx.filter(f=>f.time!==t);
     award(e);
     sound(['oil','parts'].includes(e.type)?e.type:'switch');
    }
   }else{
    const width=e.type==='truck'||e.type==='bus'?.63:e.type==='car'||e.type==='blue'?.56:.61;
    crossed=e.at;if(gap<width){dirty=true;e.gone=true;hit()}
    else if(gap<width+.19){near++;feed(35);popup('擦身而过','#fff8d8');sound('near')}
   }
  }
  if(cup&&crossed>=0&&!dirty)obstacleRow(crossed,eventAt(crossed));
  objects=objects.filter(a=>a.at>s-20);
 }
 function tick(stamp){
  if(dead)return;
  if(!paused&&!document.hidden){
   let dt=last?clamp((stamp-last)/1000,0,.075):0;
   last=stamp;
   while(dt>0&&s<segment&&hits<hp){const step=min(dt,1/90);simulate(step);dt-=step}
   paint();
   if(t-lastHud>=.07||s>=segment||hits>=hp){lastHud=t;o.onHud?.(info())}
   if(s>=segment||hits>=hp){
    const result={hits,oil,parts,near,medals,distance:floor(s),impacts,points,bursts,time:t,finished:s>=segment&&hits<hp};
    destroy();o.onFinish?.(result);return;
   }
  }else last=0;
  if(!dead)frame=requestAnimationFrame(tick);
 }
 function control(k,v){
  if(dead||paused||!(k in keys))return;
  if(k==='boost'&&v&&!keys.boost)launch();
  if(k==='brake'&&v&&!keys.brake)sound('brake');
  keys[k]=!!v;
 }
 function clear(){keys.boost=keys.left=keys.right=keys.brake=false;drag=null;last=0}
 function pause(value=true){paused=!!value;clear()}
 function keyboard(e){
  if(dead||paused||e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  let k=({ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowDown:'brake',KeyS:'brake',Space:'brake',ArrowUp:'boost',KeyW:'boost',ShiftLeft:'boost',ShiftRight:'boost'})[e.code];
  if(!k)return;
  e.preventDefault();control(k,e.type==='keydown');
 }
 function grab(e){
  if(dead||paused||!e.isPrimary||e.button!==0)return;
  e.preventDefault();canvas.setPointerCapture?.(e.pointerId);drag={id:e.pointerId,at:e.clientX,origin:x,goal:x};
 }
 function move(e){
  if(!drag||drag.id!==e.pointerId)return;
  e.preventDefault();drag.goal=clamp(drag.origin+(e.clientX-drag.at)/(lane*.69),-1.17,1.17);
 }
 function release(e){if(drag?.id===e.pointerId)drag=null}
 const oldTouch=canvas.style.touchAction;canvas.style.touchAction='none';
 const bindings=[[window,'keydown',keyboard],[window,'keyup',keyboard],[window,'blur',clear],[document,'visibilitychange',clear],[canvas,'pointerdown',grab],[canvas,'pointermove',move],[canvas,'pointerup',release],[canvas,'pointercancel',release],[canvas,'lostpointercapture',release]];
 function destroy(){
  if(dead)return;
  dead=true;cancelAnimationFrame(frame);observer.disconnect();
  for(let [target,event,action] of bindings)target.removeEventListener(event,action);
  canvas.style.touchAction=oldTouch;
 }
 for(let [target,event,action] of bindings)target.addEventListener(event,action);
 const observer=new ResizeObserver(()=>{if(!dead&&resize())paint()});
 resize();observer.observe(canvas);
 while(frontier<320)addRow();
 paint();o.onHud?.(info());frame=requestAnimationFrame(tick);
 return {control,pause,destroy,setStraight};
}
globalThis.Drive={start,course};
})();

