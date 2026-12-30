import {tools,sides,series,colors} from './facility-hardware.js';
import {aperture} from './bepc-layout.js';
import {eventAt,pathPoint,traceFit,shape,ease,clamp,lerp,waist,blend} from './bepc-machine.js';
import {BEPC_COLORS as C} from './bepc-components.js';
import {TAU} from './bepc-physics.js';
const {cos,sin,PI}=Math;
const {steel,cyan,teal,navy,slate,brass,silver,violet}=colors;
const palette={CGEM:0xc07b37,MDC:0x337bb1,TOF:teal,EMC:0xd59f3d,MUC:slate};
const X=(x,r,a)=>[x,r*cos(a),r*sin(a)];
const bore=(r,a,b)=>series(47,u=>X(0,r,lerp(a,b,u)));
// The detector is coaxial with +x. Open its +z sector. All layers are
// concentric in the same world as the IP, including at sub-centimetre scales.
export function buildBes(kit,detector,beam){
 const {T,group,channel,pulse,trace,glass}=tools(kit,detector);
 const start=PI*.041,span=PI-start*2;
 const barrel=group('BESIII · barrel','barrel');
 const tags=[],wires=[];
 const ring=(p,x,r,c,d=.59)=>{
  const l=kit.line(bore(r,start-PI,-start).map(v=>[x,v[1],v[2]]),c,p,d);
  l.material.depthWrite=false;return l;
 };
 const wire=(g,v,c,a=.5)=>{const l=kit.line(v,c,g,a);l.material.depthWrite=false;return l;};
 function jacket(g,r,L,c,a){
  // Lathe sin(theta) maps to y, cos(theta) maps to z. Retain the rear sector.
  const geo=new T.CylinderGeometry(r,r,L,68,1,true,PI*.5+start,span).rotateZ(PI*.5);
  const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,metalness:.27,roughness:.45,side:T.DoubleSide,...glass(a)}));
  g.add(obj);return obj;
 }
 function tag(title,p,min,max){
  const l=kit.label(title,p,detector);l.overview=false;tags.push({l,min,max});
 }
 function strips(g,r,length,n,c,tilt=0,alpha=.46){
  const pts=[];
  for(let i=0;i<=n;i++){
   const a=lerp(start-PI,-start,i/n);
   for(let j=0;j<9;j++){
    const p=t=>X(length*(t-.5),r,a+tilt*(t-.5));
    pts.push(...p(j/9),...p((j+1)/9));
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:c,...glass(alpha)})));
 }
 const inner=[];
 // Three anode diameters and active lengths from CGEM-IT construction data.
 for(let i=0;i<3;i++){
  const {r}=shape[i],L=[.532,.69,.847][i];
  const g=group('CGEM '+(i+1),'CGEM',[0,0,0],null,barrel);
  inner.push([g,3.26]);g.userData.anodeRadius=r;
  for(let j=0;j<3;j++)jacket(g,r-.0026*(j+1),L,palette.CGEM,.095);
  for(const s of sides)ring(g,s*L/2,r,navy);
  strips(g,r,L,35,palette.CGEM,0,.36);strips(g,r-.0007,L,38,teal,(i===1?-1:1)*.42,.32);
  jacket(g,r,L,palette.CGEM,.142);
 }
 tag('三层圆柱形 GEM',[.14,.124,-.018],3.6,6.24);
 const chamber=group('MDC','MDC',[0,0,0],null,barrel);
 for(let k=0;k<35;k++){
  const r=.197+k*(.806-.197)/34;
  for(let j of sides)ring(chamber,j*1.17,r,steel,.53);
 }
 for(const {id,r} of shape)if(id==='MDC')strips(chamber,r,2.34,26,steel,0,.27);
 jacket(chamber,.81,2.37,palette.MDC,.13);
 tag('漂移室 · MDC',[-.59,.515,-.096],6.15,7.62);
 const tof=group('TOF','TOF',[0,0,0],null,barrel);
 // Two staggered rings of 88 plastic bars. The displayed front is cut away.
 const cells=(g,r,deep,L,n,offset,c,a)=>{
  const step=TAU/n,block=new T.BoxGeometry(L,deep,r*step*.945);
  const m=new T.InstancedMesh(block,new T.MeshStandardMaterial({color:c,metalness:.18,...glass(a)}),n);
  let count=0;
  for(let i=0;i<n;i++){
   const f=-PI+step*(i+offset);if(f> -start||f<start-PI)continue;
   const p=new T.Matrix4().makeRotationX(f);p.setPosition(...X(0,r,f));m.setMatrixAt(count++,p);
  }
  m.count=count;g.add(m);return m;
 };
 cells(tof,.835,.048,2.3,88,.5,teal,.39);cells(tof,.891,.048,2.3,88,0,cyan,.26);
 tag('双层飞行时间计数器',[.672,-.839,-.16],7.05,8.58);
 const emc=group('CsI(Tl)','EMC',[0,0,0],null,barrel);
 cells(emc,1.064,.277,2.54,120,.5,palette.EMC,.37);
 for(let i=0;i<=44;i++)ring(emc,2.54*(i/44-.5),1.2,brass,.57);
 tag('量能器 · EMC',[-.75,1.092,-.16],7.36,11);
 const sol=group('1 T','SOLENOID',[0,0,0],null,barrel);
 jacket(sol,1.493,3.0,violet,.23);
 for(let i=0;i<21;i++)ring(sol,(i-10)*.149,1.5,violet,.36);
 const rpc=group('MUC','MUC',[0,0,0],null,barrel);
 // Nine representative cylinder radii stand for the nine octagonal RPC stations.
 const radii=[1.691,1.745,1.808,1.861,1.925,1.969,2.056,2.129,2.205];
 for(let k=0;k<9;k++){
  const r=radii[k];jacket(rpc,r,3.49,k%2===0?slate:steel,.125);
  for(let j of sides)ring(rpc,1.742*j,r,slate,.72);
  if(k%2===0)strips(rpc,r,3.482,8,navy,0,.65);
 }
 tag('缪子系统 · MUC',[.675,-1.94,-.28],8.27,18.7);
 tag('螺线管 · 1 T',[.74,1.413,-.288],10.86,19.9);
 const hitMesh=channel(beam,0xeb9e11,42,.96,21),flash=channel(beam,0xffb015,1,.78,23);
 const current=channel(beam,0xffcd43,2,.93,22);
 const fitGroup=group('Measured track fits','fits',[0,0,0],null,beam);
 const links=group('Signal carriers','daq',[0,0,0],null,beam),read=channel(links,cyan,42,.92,18);
 const trails=sides.map(q=>{
  const c=q<0?C.electron:C.positron,mu=q<0?C.muon:C.antimuon;
  const line=trace(beam,series(193,u=>pathPoint(q,u*2.13)),mu,.91);
  const fitted=trace(fitGroup,series(96,()=>[0,0,0]),mu,.98);
  fitted.frustumCulled=false;
  const product=channel(beam,mu,1,1,24),bunch=channel(beam,c,46,.82,17),track=channel(beam,mu,145,.78,15);
  const productTag=kit.label(q<0?'μ⁻ 缪子':'μ⁺ 反缪子',[0,0,0],product);
  const incomingTag=kit.label(q<0?'e⁻ 电子':'e⁺ 正电子',[0,0,0],beam);
  productTag.overview=false;incomingTag.overview=false;
  return {q,line,fitted,product,bunch,track,productTag,incomingTag};
 });
 // A decoded hit highlights the corresponding axial readout; electronics and
 // time offsets are schematic. Deposits are treated separately from momentum.
 for(const h of eventAt(12).hits){
  const x={CGEM:.24,MDC:1.17,TOF:1.15,EMC:1.27,MUC:1.742}[h.id];
  const end=[Math.sign(h.measured[1])*x,...h.measured.slice(1)];
  const line=wire(links,[h.measured,end],palette[h.id],.77);
  if(h.id==='CGEM'){
   const f=Math.atan2(h.measured[2],h.measured[1]);
   wire(links,series(13,u=>X(u*end[0],h.r,f+u*Math.sign(end[0])*.21)),palette[h.id]);
  }
  wires.push({h,end,line});
 }
 return {detector,beam,hitMesh,fitGroup,trails,wires,reveal:[...inner,[chamber,5.24],[tof,6.23],[emc,6.52],[sol,6.94],[rpc,7.1]],update(t){
  const ev=eventAt(t),d=ev.distance;
  for(const {l,min,max}of tags)l.visible=t>=min&&t<max;
  hitMesh.visible=ev.hits.length>0;
  pulse(hitMesh,ev.hits.map(h=>h.measured),.004+.017*ease(t,5.8,9)-.012*ease(t,20,23));
  pulse(current,ev.hits.filter(h=>ev.travel-h.s<.046).slice(-2).map(h=>h.measured),.009+.026*ease(t,5.9,8.4));
  pulse(flash,t>=3&&t<3.52?[[0,0,0]]:[],.014*(1+.44*sin((t-3)*TAU/.52)));
  fitGroup.visible=ev.fits.length>0;links.visible=t>=9&&t<17.04;
  if(links.visible){
   const f=clamp((t-14)/2.84);
   for(let i=0;i<wires.length;i++)wires[i].line.material.opacity=.13+.68*ease(t,9+i*.021,10.4+i*.021);
   pulse(read,t>=14?wires.map(({h,end})=>blend(h.measured,end,f)):[],.027);
  }
  for(const {q,line,product,track,bunch,productTag,incomingTag,fitted} of trails){
   const p=aperture(q,d),w=.000122*waist(Math.min(1.096,Math.abs(d))),len=.013+.105*ease(Math.abs(d),0,2.36);
   const dots=series(44,(u,i)=>{
    const dd=d+(u-.5)*len*1.53,a=aperture(q,dd);
    return [a[0],a[1]+w*sin(2.76*i)*Math.sin(PI*u),a[2]+.00125*cos(i*2.93)];
   });
   if(t<3)dots.push(p);
   pulse(bunch,t<4.5?dots:[],.00145+.011*ease(Math.abs(d),.08,2.32));
   incomingTag.visible=t<2.87;incomingTag.position.fromArray([p[0],p[1]+.037+.22*ease(Math.abs(d),.1,2.36),p[2]]);
   const stop=pathPoint(q,ev.travel);
   pulse(product,ev.product?[stop]:[],.004+.038*ease(t,5.91,8.67));
   productTag.visible=ev.product&&t>3.72;
   line.visible=ev.product;line.geometry.setDrawRange(0,Math.floor(192*ev.travel/2.13)+1);
   const fit=ev.fits.find(h=>h.charge===q);
   fitted.visible=!!fit;
   if(fit){
    const pos=fitted.geometry.getAttribute('position');
    const pts=series(96,u=>traceFit(fit,.801*ev.fitProgress*u));
    for(const [i,p] of pts.entries())pos.setXYZ(i,...p);
    pos.needsUpdate=true;pulse(track,ev.fitProgress>0?pts:[],.0061);
   }else pulse(track,ev.product?series(128,u=>pathPoint(q,ev.travel*u)):[],.0019+.009*ease(t,5.9,8.72));
  }
  return ev;
 }};
}
