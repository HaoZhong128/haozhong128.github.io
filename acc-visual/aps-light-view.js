import {U21,orbit,axis,crystal,gates,rayAt,rays,fieldSum,xScale,yScale,mirrorAngle} from './aps-light.js';
import {clamp,lerp,smooth,fraction,add,sub,mix,mul,unit} from './aps-time.js';
const navy=0x254164,iron=0x426f92,steel=0xadc5d8,white=0xe4edf4,teal=0x00878c,blue=0x136fc7,red=0xd24b5a,gold=0xef9205,copper=0xc7774c,violet=0x7851b5;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
export function buildLight(kit,root,mark,stored){
 const T=kit.THREE,part=(n,id,z,parent=root)=>{
  const g=new T.Group();g.name=n;g.userData.chapter=id;g.position.fromArray(axis(z));parent.add(g);return g;
 },box=(p,x,y,z,w,h,d,c,o)=>kit.box(x,y,z,w,h,d,c,p,o),post=(p,x,y,z,r,len,c,a='y',o)=>kit.cylinder(x,y,z,r,len,c,p,a,o);
 const caps=[],details=[],flight=part('8-ID photons','undulator',0);
 const rim=(g,z,r,c,t=.009)=>{
  const m=new T.Mesh(new T.TorusGeometry(r,t,6,36),new T.MeshStandardMaterial({color:c,metalness:.52,roughness:.38}));m.position.z=z;g.add(m);return m;
 };
 function mount(g,w,d,h=.49){
  box(g,0,-h,0,w,.036,d,navy);box(g,0,-.67*h,0,w*.49,h*.59,d*.72,iron);
  for(const sign of [-1,1])box(g,sign*.34*w,-.66*h,0,.032,.61*h,.76*d,steel);
  box(g,0,-.32*h,0,w,.052,d,teal);
 }
 function pipe(g,a,b,r,clr=iron){
  const d=sub(b,a),mid=mix(a,b,.5),l=Math.hypot(...d);
  const m=post(g,...mid,r,l,clr,'y',{transparent:true,opacity:.18,depthWrite:false});
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...unit(d)));
 }
 // Two tunable revolver frames. The active upper arrays can be removed
 // without displacing the electron orbit. The parked U25 rails stay visible.
 for(const [j,z]of U21.centres.entries()){
  const key='U21 '+(j?'B':'A'),u=part(key,'undulator',z),L=U21.length,N=218;
  for(const side of [-1,1]){
   const bank=new T.Group();u.add(bank);if(side===1)caps.push(bank);
   const poles=new T.InstancedMesh(new T.BoxGeometry(.058,.017,.0095),new T.MeshStandardMaterial({roughness:.41,metalness:.36}),N);
   poles.name=key+(side===1?' upper':' lower');
   const tips=new T.InstancedMesh(new T.BoxGeometry(.029,.003,.0063),new T.MeshStandardMaterial({color:white}),N);
   for(let i=0;i<N;i++){
    const zz=(i+.5)*L/N-L/2;
    poles.setMatrixAt(i,new T.Matrix4().makeTranslation(0,.022*side,zz));poles.setColorAt(i,new T.Color((side===1)===(i%2===0)?red:blue));
    tips.setMatrixAt(i,new T.Matrix4().makeTranslation(0,.012*side,zz));
   }
   bank.add(poles,tips);
   box(bank,0,.034*side,0,.071,.006,L,copper);box(bank,0,.055*side,0,.092,.037,L,navy);
   post(bank,.063,.067*side,0,.022,L,steel,'z');
   box(bank,.085,.065*side,0,.015,.049,L,teal);
   for(const sign of [-1,1]){
    const e=new T.Group();e.position.set(.013,.062*side,sign*(L/2+.016));bank.add(e);
    rim(e,0,.053,iron,.012);post(e,0,0,0,.034,.046,steel,'z');
   }
  }
  const yoke=part(key+' supports','undulator',0,u);details.push(yoke);
  for(const a of [-.94,-.41,.41,.94]){
   box(yoke,.144,-.026,a,.053,.393,.064,iron);
   for(const sign of [-1,1]){box(yoke,.055,.162*sign,a,.25,.042,.074,steel);post(yoke,0,.123*sign,a,.021,.081,teal);}
   box(yoke,.011,-.25,a,.33,.052,.148,navy);
  }
  box(u,.02,-.298,0,.34,.047,2.35,steel);
  mark(j?'U21 · B':'U21 · A',j?'U21 · 下游':'U21 · 上游',axis(z),'undulator','undulator tangent');
 }
 mark('8-ID · XPCS','8-ID · 光子关联谱',axis(0),'undulator','overview stored');
 mark('U21 · 21 mm','U21 · 21 毫米',axis(-2.17),'undulator','undulator');
 mark('U21 · A','U21 · 上游',axis(-1.74),'coherence');
 const track=kit.line(seq(3600,t=>{const z=lerp(-2.56,2.55,t);return [orbit(z).x,0,z];}),blue,flight,.72);
 const e=kit.particles(95,.00127,blue,flight),front=kit.particles(26,.0026,gold,flight);
 const central=kit.particles(168,.0035,gold,flight),side=kit.particles(190,.0018,0xffbc38,flight);
 const bend=kit.line(seq(181,t=>stored(2.32+23.2*t)),blue,flight,.85);
 const photonLine=kit.line(seq(56,t=>axis(2.3+23.1*t)),gold,flight,.87);
 for(const [a,b]of [[-2.65,-2.35],[-.054,.054],[2.35,2.65],[8.9,25.26],[27.2,27.61],[30.95,32.81],[34.17,51.68],[52.38,62.03],[62.61,67.4]])pipe(root,axis(a),axis(b),.068);
 for(const z of [10,14,18,22,24.65,36,41,46,51,54,57.5,60,64.8]){
  const g=part('Vacuum · '+z,z<25?'tangent':'lenses',z);rim(g,0,.083,steel,.014);mount(g,.36,.17,.53);
 }
 for(const [i,[z,w,h]]of gates.entries()){
  const g=part(['Exit mask','Collimator','HHL','White slit'][i],'slits',z);
  const x=w*xScale,y=h*yScale;
  for(const sign of [-1,1]){
   box(g,sign*(.36+x)/2,0,0,.36-x,.54,.082,iron);
   box(g,sign*(x+.014),0,0,.027,.54,.105,copper);
   box(g,0,sign*(.27+y)/2,0,2*x,.27-y,.085,steel);
   box(g,0,sign*(y+.013),0,2*x,.026,.1,copper);
   if(i>=2){post(g,sign*.44,0,0,.047,.15,teal,'x');post(g,0,.356*sign,0,.038,.19,navy);}
  }
  mount(g,.68,.28,.86);
  mark(['Exit mask','Collimator','Power slits','White slits'][i],['前端掩模','准直器','高热负荷狭缝','白光狭缝'][i],axis(z),'slits',i===3?'mirrors bragg':'slits');
 }
 for(const [j,z]of [28,30.6,33.7,crystal.end].entries()){
  const si=j>1,name=si?'Si'+(j-1):'M'+(j+1),g=part(name,si?'bragg':'mirrors',z);
  const dir=j%2?1:-1,slab=new T.Group();g.add(slab);slab.rotation.y=si?crystal.degrees*Math.PI/180:mirrorAngle;
  const L=si?.205:.74,w=si?.038:.052;
  box(slab,w*dir/2,0,0,w,.225,L,si?teal:iron);box(slab,0,0,0,.005,.224,L,si?0x61c8db:0xc8e4fa);
  for(const sign of [-1,1]){post(slab,dir*(w+.008),sign*.074,0,.011,L*.98,copper,'z');box(slab,dir*(w+.032),0,.311*sign*L,.034,.292,.044,navy);}
  const foot=part('Goniometer','bragg',0,g);foot.position.x=dir*.047;mount(foot,si?.19:.33,L,.56);
  post(foot,0,-.167,0,si?.089:.14,.057,steel);mark(si?'Si(111) · '+(j-1):name,si?'硅晶体 '+(j-1):name,axis(z),si?'bragg':'mirrors');
 }
 for(const [name,z,x] of [['HDMM',49,.47],['KB',55.3,.62],['8-ID-E',56.3,.61]]){
  const g=part(name,'lenses',z);g.position.x+=x;
  mount(g,.53,.5,.71);box(g,0,0,0,.23,.26,.4,iron);box(g,-.13,0,0,.034,.193,.39,steel);
  if(name!=='HDMM')mark(name+' · bypass',name+' · 旁通',g.position.toArray(),'lenses');
 }
 for(const [j,z] of [52,62.3].entries()){
  const g=part('CRL'+(j+1),'lenses',z);mount(g,.51,.64,.63);
  for(const sign of [-1,1])box(g,sign*.191,-.067,0,.019,.29,.55,iron);
  for(let i=0;i<10;i++){
   const zz=(i-4.5)*.049;
   rim(g,zz,.146,steel,.017);
   // Biconcave Be lens with a thinner centre, rotated about the optical axis.
   const profile=[new T.Vector2(0,-.002),...seq(13,t=>new T.Vector2(.14*t,-.002-.015*t*t)),...seq(13,t=>new T.Vector2(.14*(1-t),.002+.015*(1-t)**2))];
   const m=new T.Mesh(new T.LatheGeometry(profile,24).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x4fc8bf,side:T.DoubleSide,transparent:true,opacity:.33,depthWrite:false}));
   m.position.z=zz;g.add(m);
  }
  mark('CRL '+(j+1),'透镜组 '+(j+1),axis(z),'lenses');
 }
 mark('8-ID-I · 67.5 m','小角样品 · 67.5 m',axis(67.5),'sample','lenses');
 const streak=new T.Group();flight.add(streak);
 for(const r of rays){
  const c=r.energy===9?gold:r.energy<9?red:violet;
  const points=[24.7,25.4,26.1,27.1,...r.hits.map(p=>p[2]),32.9,52,62.3,67.5].filter(z=>z<=r.stop).sort((a,b)=>a-b).map(z=>rayAt(r,z));
  if(points.length>1)kit.line(points,c,streak,r.energy===9?.32:.115);
 }
 const pulses=[gold,red,violet].map(c=>kit.particles(660,.009,c,flight)),rejected=kit.particles(480,.0085,red,flight);
 const waist=kit.particles(55,.0025,gold,flight);
 const path=kit.line(seq(65,t=>axis(lerp(52,67.5,t))),gold,flight,.64);
 const pulse=(m,p,r)=>{m.scale.setScalar(r);kit.setParticles(m,p.map(v=>mul(v,1/r)));};

 let mode;
 function update(stage,f,s){
  const on=!!s,cut=stage==='coherence'||stage==='undulator',fan=stage==='tangent';
  if(mode!==stage){
   mode=stage;flight.visible=on;caps.forEach(m=>m.visible=!cut);details.forEach(m=>m.visible=!cut);
   track.visible=cut;streak.visible=on&&!cut&&!fan;path.visible=stage==='lenses';
   e.visible=cut||fan;front.visible=fan;central.visible=cut;side.visible=stage==='coherence';
   bend.visible=photonLine.visible=fan;waist.visible=stage==='lenses';
   for(const m of [...pulses,rejected])m.visible=streak.visible;
  }
  if(!on)return;
  const {z}=s;
  if(cut){
   pulse(e,seq(41,(t,i)=>{const p=z-.011*t;return [orbit(p).x+.00045*Math.sin(2.4*i),.00064*Math.cos(4.3*i),p];}),stage==='undulator'?1.02:1.71);
   const c=[],b=[];
   if(stage==='undulator'){
    for(let i=0;i<6;i++){
     const za=z+.008*(i+1);
     if(z>-2.343)c.push([orbit(z).x*clamp(1-.22*i),0,za]);
    }
    pulse(central,c,.41);
   }else{
    // Represent the growing coherent amplitude with synchronized wave trains.
    for(let i=0;i<133;i++){
     const d=.012+i*.00255,p=d*285-65*f;
     c.push([.018*(s.n/40)*Math.sin(p),.002,z+d]);
     if(i%2===0)for(const sign of [-1,1]){
      const off=sign<0?.016:.022,a=fieldSum(s.n,off);
      b.push([sign*(.017+.29*d)+.018/40*(a.re*Math.sin(p)+a.im*Math.cos(p)),.002,z+d]);
     }
    }
    pulse(central,c,.89);pulse(side,b,1.22);
   }
  }else if(fan){
   const k=smooth(fraction(f,.02,.42)),spread=.023+.69*k;
   pulse(e,seq(40,t=>{const u=z-spread*t;return u<2.35?[orbit(u).x,0,u]:stored(u);}),4+99*k);
   pulse(front,z<2.35?[]:seq(23,t=>axis(z-spread*t)),2+47*k);
   for(const m of [...caps,...details])m.visible=f>.35;
  }else{
   const pts=[[],[],[]],hits=[];
   const d=stage==='bragg'?.13:stage==='lenses'?1.57:.26;
   for(const ray of rays){
    const k=ray.energy===9?0:ray.energy<9?1:2;
    for(let j=0;j<3;j++){
     const zz=z-d*j/3;
     if(zz<24.7)continue;
     const p=rayAt(ray,zz);if(p)pts[k].push(p);
     else if(zz-ray.stop<.085)hits.push(rayAt(ray,ray.stop));
    }
   }
   const radius=stage==='bragg'?.6:stage==='lenses'?lerp(1.15,.14,smooth(fraction(f,.81,1))):.86;
   pts.forEach((a,i)=>pulse(pulses[i],a,radius));kit.setParticles(rejected,hits);
   if(stage==='lenses')pulse(waist,seq(40,t=>axis(z-t*.06)),.55);
  }
 }
 return {update};
}
