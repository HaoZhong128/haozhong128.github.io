import {tools,colors,sides,frac,series} from './facility-hardware.js';
import {lerp,clamp,ease,TAU,mix} from './hls-time.js';
import {linacState,linacHardware as H,linacLine as L,packetTime,phaseField} from './hls-linac.js';
const {teal,navy,steel,slate,silver,brass,blue}=colors;
const copper=0xb76734,gold=0xecaf53,ceramic=0xe3eef1,red=0xbb5352,deep=0x203c51,violet=0x7941b8,orange=0xde6612;
const pi=Math.PI;
export function buildLinac(kit,mark=()=>{}){
 const T=kit.THREE,root=new T.Group(),beam=new T.Group();
 root.name='HLS-II · 800 MeV linac';beam.name='HLS-II · electron and microwave transport';
 kit.equipment.add(root);kit.beam.add(beam);
 const {channel,pulse}=tools(kit,root),tmp=new T.Object3D(),sets=new Map();
 // Along +x the near sector is removed, exposing the actual hollow bore.
 const cut=(p,n=16)=>new T.LatheGeometry(p.map(([x,r])=>new T.Vector2(r,x)),n,.945,pi).rotateZ(-pi/2);
 const shapes={
  block:new T.BoxGeometry(),pin:new T.CylinderGeometry(1,1,1,12),plate:new T.CylinderGeometry(1,1,1,28).rotateZ(pi/2),
  mantle:cut([[-.5,.91],[-.5,1],[.5,1],[.5,.91],[-.5,.91]]),
  rim:cut([[-.5,.67],[-.5,1],[.5,1],[.5,.67],[-.5,.67]]),
  nose:cut([[-.5,.38],[-.5,1],[-.32,1],[.37,.6],[.5,.44],[.5,.38],[-.5,.38]]),
  window:cut([[-.5,.24],[-.5,1],[.5,1],[.5,.24],[-.5,.24]],12)
 };
 // Bore taper is represented by eight iris sizes across each 86-cell tube.
 for(let i=0;i<8;i++){
  const b=lerp(25.386,19.260,i/7)/lerp(83.118,81.718,i/7);
  shapes['iris'+i]=cut([[-.5,b],[-.5,1],[.5,1],[.5,b],[-.5,b]],9);
 }
 function part(id,kind,p,size,color,roll=0,front=false){
  const k=id+' · '+kind+(front?' · cover':'');
  if(!sets.has(k))sets.set(k,{id,kind,front,items:[]});
  tmp.position.fromArray(p);tmp.scale.fromArray(size);tmp.rotation.set(roll,0,0);tmp.updateMatrix();
  sets.get(k).items.push([tmp.matrix.clone(),color]);
 }
 const box=(id,x,y,z,w,h,d,c,cover=false)=>part(id,'block',[x,y,z],[w,h,d],c,0,cover);
 function tube(id,x,length,r,c,kind='mantle'){
  for(const f of [0,1])part(id,kind,[x,0,0],[length,r,r],c,f*pi,!!f);
 }
 function stand(id,x,y=.16,w=.28){
  box(id,x,-y,0,.18,.025,w,slate);
  for(const j of sides)box(id,x,-(y+.45)/2,j*w*.32,.061,.45-y,w*.135,navy);
  box(id,x,-.46,0,.215,.036,w+.055,teal);
 }
 function collar(id,x,r=.038){tube(id,x,.024,r,steel,'rim');tube(id,x,.009,r*1.07,silver);}
 function solenoid(id,x,length,r,count){
  tube(id,x,length,r*.72,slate);
  for(let j=0;j<count;j++)tube(id,x+length*((j+.5)/count-.5),length*.75/count,r,j%4?copper:gold);
  for(const h of sides)tube(id,x+h*length/2,.012,r*1.05,navy,'rim');
 }
 // Ceramic gun insulator, heater and cathode all stop at the launch plane.
 part('hotCathode','plate',[-.05,0,0],[.096,.018,.018],deep);
 part('hotCathode','plate',[-.001,0,0],[.002,.013,.013],copper);
 for(let j=0;j<8;j++)tube('hotCathode',-.127+j*.013,.008,.045-j*.001,ceramic,'rim');
 for(let j=0;j<10;j++)tube('hotCathode',-.035+j*.0034,.0025,.021,brass);
 tube('hotCathode',-.018,.048,.046,slate,'nose');
 tube('dcGap',.128,.266,.076,steel);tube('dcGap',.046,.042,.054,silver,'nose');
 tube('dcGap',.223,.018,.067,brass,'window');collar('dcGap',.244,.076);stand('dcGap',.133,.092,.185);
 solenoid('gunFocus',.446,.227,.087,16);stand('gunFocus',.46,.111,.225);
 tube('prebunch',.937,.169,.092,copper);
 for(const h of sides){
  tube('prebunch',.941+.073*h,.023,.091,brass,'window');
  tube('prebunch',.955+.027*h,.028,.037,gold,'rim');
 }
 collar('prebunch',.83);stand('prebunch',.927,.119,.244);
 solenoid('catchUp',1.173,.113,.072,9);collar('catchUp',1.29,.04);
 const B=H.bunch;tube('buncher',(B.a+B.b)/2,B.b-B.a,.048,copper);
 for(const c of B.cells)tube('buncher',c.x,.006,.044,gold,'window');
 for(let j=0;j<4;j++)solenoid('buncher',1.54+j*.394,.178,.08,10);
 for(const x of [1.49,2.79])stand('buncher',x,.106,.217);
 const guide=(x,side=0)=>[[x,.27,-.975],[x,.50,-.975],[x,.50,-.292],[x,.086,-.292],[x,.086,-.062],[x,.045,0]];
 const sections=H.sections;
 // A short, explicit two-way manifold and two couplers distinguish each
 // powered pair. KLY1 also supplies the two bunching structures.
 for(const [i,q]of sections.entries()){
  const id=['wavefront','pairTubes','hotSpare','activeString','activeString','activeString','activeString','phaseScan','phasePair'][i];
  const k=i===0?'klystron':id,active=q.gain>0,c=active?copper:steel,trim=active?gold:silver;
  const feed=q.a+.106;
  box(k,feed,-.325,-.975,.49,.259,.41,navy);
  part(k,'pin',[feed,-.02,-.975],[.137,.527,.137],steel);
  for(let j=0;j<7;j++)part(k,'pin',[feed,-.181+j*.062,-.975],[.173,.028,.173],j%3===0?trim:slate);
  part(k,'pin',[feed,.279,-.975],[.089,.104,.089],trim);
  box(k,feed+1.5,.50,-.292,3.075,.065,.082,active?brass:steel);
  box(k,feed,.50,-.64,.078,.065,.756,trim);
  box(k,feed,.394,-.975,.076,.252,.087,brass);
  for(const [j,tubeDef]of q.tubes.entries()){
   const a=tubeDef.a,mid=a+1.5;
   tube(id,mid,3,.0465,c);
   for(let n=0;n<86;n++){
    const step=Math.floor(n*8/86);
    tube(id,a+(n+.5)*(3/86),.0058,lerp(.04156,.04086,n/85),trim,'iris'+step);
   }
   for(const a0 of [a+.031,a+2.97])collar(id,a0,.065);
   for(let p=0;p<5;p++)tube(id,a+.27+.6*p,.016,.0505,trim);
   box(id,mid,-.031,-.052,2.91,.012,.012,steel);
   box(id,mid,-.059,-.024,2.92,.011,.013,steel);
   box(id,mid,-.139,0,2.93,.055,.121,navy);
   for(const p of [a+.30,a+2.64])stand(id,p,.169,.255);
   const x=feed+3*j;
   box(k,x,.293,-.292,.078,.448,.08,trim);
   box(k,x,.087,-.17,.078,.069,.245,active?brass:steel);
   box(k,x,.066,-.05,.102,.061,.089,navy);
   tube(k,x,.08,.067,trim,'rim');
  }
  for(const x of [q.a-.093,q.b+.092])collar(id,x,.034);
  box(k,feed,.056,-.809,.076,.051,.126,active?teal:slate);
 }
 for(const x of [.94,1.37]){
  box('klystron',x,.204,-.217,.031,.34,.037,brass);
  box('klystron',x,.056,-.138,.031,.031,.159,brass);
 }
 box('klystron',2.224,.371,-.215,2.608,.034,.03,brass);box('klystron',3.506,.371,-.257,.032,.041,.116,brass);
 // LQ1–8 fit in the eight inter-section drifts. LQ9–12 form the
 // downstream matching section, including the nondispersive BPM pair.
 const earlier=sections.slice(0,-1).map((q,i)=>(q.b+sections[i+1].a)/2);
 [...earlier,...H.tail].forEach((x,index)=>{
  const i=index-earlier.length;
  const id=i<0?'activeString':i===3?'dualBPM':'tailMatch';
  for(let j=0;j<4;j++){
   const phi=(j+.5)*pi/2,c=Math.cos(phi),s=Math.sin(phi),cover=c*.6+s>0;
   for(const [r,w,h,d,col]of [[.19,.31,.103,.219,i%2?blue:red],[.117,.244,.088,.105,brass],[.07,.307,.077,.061,deep]])
    part(id,'block',[x,r*c,r*s],[w,h,d],col,phi,cover);
  }
  stand(id,x,.255,.393);collar(id,x-.196,.04);collar(id,x+.196,.04);
 });
 for(const x of H.bpms){
  tube('dualBPM',x,.176,.046,steel);for(const j of sides)collar('dualBPM',x+.088*j,.061);
  for(let k=0;k<4;k++){
   const phi=pi*k/2,c=Math.cos(phi),s=Math.sin(phi),cover=c*.6+s>0;
   part('dualBPM','pin',[x,.061*c,.061*s],[.015,.051,.015],navy,phi,cover);
   part('dualBPM','pin',[x,.036*c,.036*s],[.014,.009,.014],gold,phi,cover);
  }
  stand('dualBPM',x,.123,.183);
 }
 // Continuous vacuum channel up to but never across the switch boundary.
 const spans=[[.25,.846,'gunFocus'],[1.018,B.a,'catchUp'],[B.b,sections[0].a,'klystron']];
 sections.forEach((q,i)=>spans.push([q.b,sections[i+1]?.a??L.C,i===8?'dualBPM':i===2?'hotSpare':'activeString']));
 for(const [a,b,id]of spans)tube(id,(a+b)/2,b-a,.0225,silver);
 const covers=[];
 for(const [name,{id,kind,front,items}]of sets){
  const m=new T.InstancedMesh(shapes[kind],new T.MeshStandardMaterial({metalness:.36,roughness:.415,side:T.DoubleSide}),items.length);
  m.name='HLS-II · '+name;m.userData.chapter=id;
  items.forEach(([mx,c],i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,new T.Color(c));});
  if(front)covers.push(m);root.add(m);
 }
 sets.clear();
 const layers=[];
 function stream(name,c,n){
  const m=channel(beam,c,n);m.name='HLS-II · '+name;layers.push(m);return m;
 }
 const core=stream('e⁻',0x0e64d3,270),head=stream('early',0x008677,150),tail=stream('late',orange,150);
 const warm=stream('heater',0xfb9029,150),rf=stream('field peak',violet,560),negative=stream('field trough',0xd44a64,560);
 const signal=stream('pickups',0x009b99,235),power=stream('guide',0x7962e4,225),trail=stream('beam trace',0x59a7de,270);
 const guidePath=guide(sections[0].a+.106);
 function pointsOnGuide(t){
  const lengths=guidePath.slice(1).map((p,j)=>Math.hypot(...p.map((v,k)=>v-guidePath[j][k])));
  let d=clamp(t)*lengths.reduce((a,b)=>a+b,0);
  for(const [i,width]of lengths.entries()){
   if(d<=width)return mix(guidePath[i],guidePath[i+1],d/width);
   d-=width;
  }
  return guidePath.at(-1);
 }
 function guidePulse(s){
  const center=s.progress,pts=[];
  for(let i=0;i<140;i++){
   const t=center+.098*(i/139-.5);
   if(t<0||t>1)continue;
   const p=pointsOnGuide(t);p[0]+=.024*Math.sin(TAU*17*t-TAU*center*14)*Math.sin(pi*i/139);pts.push(p);
  }
  pulse(power,pts,.0078);
 }
 function axisCloud(s){
  const id=s.stage,source=id==='hotCathode',x=s.x;
  if(source){
   const glow=series(90,u=>[-.00045,.011*Math.cos(6*pi*u)*u,.011*Math.sin(6*pi*u)*u]);
   pulse(warm,glow,.00045+.00067*ease(s.f,.02,.55));
  }
  const groups=[[],[],[]],split=['prebunch','catchUp','buncher'].includes(id);
  const W=Math.min(.0068,Math.max(.00045,s.distance*.0029));
  if(split){
   for(const lane of [-1,0,1])for(let j=0;j<113;j++){
    const u=2*(j/112)-1,t=60*u,offset=packetTime(x,t);
    const r=.0058*(.2+.8*frac(j*.617)),phi=2.3999*j+lane;
    // The sign is reversed: earlier arrivals are farther downstream.
    const dx=-(lane*H.period+offset)*.000235;
    groups[u<-.32?1:u>.32?2:0].push([x+dx,r*Math.sin(phi),r*Math.cos(phi)]);
   }
  }else{
   const radius=id==='gunFocus'?s.focusRadius:Math.min(.0061,s.distance*.021),wide=id==='tailMatch';
   const len=source?.008:id==='dcGap'?.042:id==='gunFocus'?.088:Math.min(.094,.035*s.distance);
   const count=source?Math.floor(199*s.emitted):178;
   for(let j=0;j<count;j++){
    const u=frac(j*.618034)*2-1,p=j*2.3999+s.x*(id==='gunFocus'?13:0);
    const r=(.16+.84*frac(j*.733))*Math.sqrt(1-u*u),xx=clamp(x+u*len,0,L.C);
    const y=(wide?s.envelope[1]:radius)*r*Math.cos(p);
    const z=(wide?s.envelope[0]:radius)*r*Math.sin(p)+s.point[2];
    groups[0].push([xx,y,z]);
   }
  }
  pulse(core,groups[0],W);pulse(head,groups[1],W);pulse(tail,groups[2],W);
  if(s.distance>1.08&&s.x>2){
   const length=Math.min(.54*s.distance,s.x,2.82);
   pulse(trail,series(119,u=>[s.x-length*(1-u),.0014*Math.sin(5*TAU*u),s.point[2]]),Math.min(.0061,.00155*s.distance));
  }
 }
 function fields(s){
  const A=[],D=[],x=s.x;
  function arrow(at,gain,r=.021,size=.012){
   const bag=gain>=0?A:D,w=size*gain;
   for(let j=0;j<=8;j++)bag.push([at+w*(j/4-1),r,0]);
   for(const h of sides)for(let j=1;j<=3;j++)bag.push([at+w*(1-.20*j),r+h*.139*j*size,0]);
  }
  if(s.stage==='dcGap'){
   for(let i=0;i<5;i++)arrow(.062+i*.03,.88,.025);
  }else if(s.stage==='prebunch'){
   arrow(.954,s.modulation/.0055,.03,.031);arrow(.954,-s.modulation/.0055,-.031,.031);
  }else if(s.stage==='wavefront'||s.stage==='phaseScan'||s.stage==='buncher'){
   if(s.stage==='buncher'){
    H.bunch.cells.forEach((c,j)=>{if(Math.abs(c.x-x)<.255)arrow(c.x,phaseField(j,s.cells),.019);});
   }else{
    const probe=s.stage==='phaseScan',q=H.sections[probe?7:0],phase=probe?3*s.probePhase/360:s.wave;
    for(let j=0;j<(probe?15:28);j++)arrow(q.a+j*H.cell,phaseField(j,phase),.02);
    if(probe){
     const t=(s.probePhase+60)/120,p=series(57,u=>[q.a+.052+.373*t+.015*(u-.5),.007*Math.sin(u*17),.006*Math.cos(u*17)]);
     pulse(signal,p,.0033);
    }
   }
  }else if(s.stage==='phasePair'||s.stage==='pairTubes'||s.stage==='activeString'){
   const range=s.stage==='phasePair'?[7,8]:s.stage==='pairTubes'?[0,1]:[3,4,5,6];
   for(const i of range){
    const q=sections[i];
    for(let j=0;j<12;j++)arrow(q.a+.23+j*.5,phaseField(j,3*frac(s.x*1.4)-q.offset/120),.113,.10);
   }
  }
  const thick=s.distance>2?.0042:Math.min(.0018,.0025*s.distance);
  pulse(rf,A,thick);pulse(negative,D,thick);
 }
 function pickup(s){
  const pts=[];
  for(const m of s.monitors)if(m.hit){
   for(const j of sides){
    const amount=j===1?m.right:m.left;
    for(let i=0;i<32;i++)pts.push([m.at+.011*Math.cos(i*2.4),i*.00009,j*(.036+amount*i*.0055)]);
   }
  }
  pulse(signal,pts,.0027);
 }
 function tag(en,zh,x,id,list=id,p=L.at(x)){mark(en,zh,p,id,list);}
 tag('Hot cathode','热阴极',0,'hotCathode','overview hotCathode');
 tag('Anode','阳极',.222,'dcGap');
 tag('Solenoid','聚焦螺线管',.446,'gunFocus');
 tag('Pre-buncher','预聚束器',.95,'prebunch');tag('35 cm drift','35 厘米漂移段',1.159,'catchUp');
 tag('45 cells','45 腔聚束器',1.67,'buncher');
 tag('KLY1','速调管 KLY1',3.506,'klystron','klystron',[3.506,.27,-.975]);
 tag('2π/3 · A1','A1 · 2π/3',3.62,'wavefront');
 tag('A1 · 2 × 3 m','A1 · 两根 3 米管',6.4,'pairTubes');tag('A2','A2',13.55,'pairTubes');
 tag('Standby','热备用',sections[2].a+3,'hotSpare');
 tag('A3–A6','加速段 A3–A6',sections[4].b,'activeString','overview activeString');
 tag('KLY7','速调管 KLY7',sections[7].a,'phaseScan');
 tag('A7 · +δ','A7 · +δ',sections[7].a+3,'phasePair');tag('A8 · −δ','A8 · −δ',sections[8].a+3,'phasePair');
 H.tail.forEach((x,i)=>tag('LQ'+(9+i),'四极 LQ'+(9+i),x,i===3?'dualBPM':'tailMatch'));
 H.bpms.forEach((x,i)=>tag('BPM'+(i+1),'位置探头 '+(i+1),x,'dualBPM'));
 let wasActive;
 function update(id,f,s){
  if(s===undefined)s=linacState(id,f);
  const active=!!s;
  if(wasActive!==active){for(const m of covers)m.visible=!active;wasActive=active;}
  beam.visible=active;if(!active)return;
  for(const m of layers){m.visible=false;m.count=0;}
  axisCloud(s);fields(s);
  if(s.stage==='klystron')guidePulse(s);
  if(s.stage==='dualBPM')pickup(s);
 }
 update('overview',0,null);
 return {root,beam,update};
}
