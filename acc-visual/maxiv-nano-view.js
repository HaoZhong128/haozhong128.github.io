import {tools,colors,sides,series,frac} from './facility-hardware.js';
import {nanoStages,nanoState} from './maxiv-nano.js';
import {NANO,nanoPort,crossRay,preRay} from './maxiv-nano-optics.js';
import {grid,simulation,positions,displayIntensity,oneStep,sinc} from './maxiv-nano-imaging.js';
import {ratio} from './maxiv-nano-maps.js';
import {instrument} from './maxiv-nano-hardware.js';
import {scope} from './maxiv-nano-scope.js';
import {clamp,mul,add,mix,lerp,TAU,ease} from './maxiv-time.js';
const {navy,orange,teal,blue,cyan,violet}=colors;
const light=0xffae24,hot=0xd24833,gold=0xffd56a,aqua=0x07a7b7;
const {sample,detector,ssa}=NANO;
const center=nanoPort(sample);
const opticalRay=(x,v,h)=>x<ssa?preRay(x,v,h):crossRay(x,v,h);
const along=(x,a=0,b=0)=>add(nanoPort(x),[0,a,b]);
const tags=[
 ['Heat mask','热掩模'],['XBPM 1'],['XBPM 2'],['HA · open','吸收体 · 移开'],
 ['100 × 100 µrad'],['SS1 · open','SS1 · 打开'],['FV · open','快阀 · 打开'],
 ['50 × 40 µrad'],['Diamond','金刚石'],['M1 · Pt'],['M2 · Si / Rh / Pt'],['ΔH ≈ 3 mm'],
 ['Si(111) · 1'],['Si(111) · 2'],['BC'],['BPM'],['SSA'],['FS · SS2'],
 ['AT'],['KB · slit','KB · 狭缝'],['VFM'],['HFM'],['47.2 nm'],['nPoint'],
 ['Test object','模拟样品'],['P(r)'],['ψ(r)'],['7.1 m'],['EIGER2 X 4M'],
 ['I(q)'],['EH1'],['Δx ≈ 17 nm'],['I₂(q)'],['7 × 1'],['7 × 7'],
 ['I = |Fψ|²'],['O₀ = 1'],['√I'],['F⁻¹'],['ΔO'],['PIE'],['|O|'],['arg O'],['Synthetic','模拟重建']
];
export function buildNano(kit,root,mark=()=>{}){
 const H=tools(kit,root),{group,channel,pulse,trace}=H;
 const body=group('NanoMAX · EH1',null),active=group('NanoMAX · X-rays',null);
 const gear=instrument(H,body),stage=scope(H,body,gear);
 const bank=[],stream=(n,c,a=1,r=11)=>{
  const m=channel(active,c,n,a,r);bank.push(m);return m;
 };
 const central=stream(3,light,1,16),rays=stream(344,gold,.84),cores=stream(135,light,.99,13);
 const flanks=stream(310,aqua,.82),waste=stream(201,hot,.78),diag=stream(152,violet,.82);
 const data=stream(410,cyan,.96),phase=stream(412,violet,.8),points=stream(400,0xf79b29,.82);
 const curves=[],beam=group('Chief ray and selected fans',null,[0,0,0],null,active);
 const make=(pts,c,a)=>{const l=trace(beam,pts,c,a);curves.push(l);return l;};
 const knots=[4,25.2,25.8,28,NANO.c2,51,85.225,85.3,85.375,85.39,85.42,85.45,85.5];
 const axis=make(knots.map(nanoPort),0xc57914,.64);
 const fan=[];
 for(const v of sides)for(const h of sides){
  fan.push(make(knots.map(x=>opticalRay(x,v,h)),teal,.49));
 }
 const scatter=series(16,(_,j)=>{
  const a=TAU*j/16;
  return make([center,along(detector,.068*Math.sin(a),.068*Math.cos(a))],0x0ca082,.21);
 });
 // The dispersed photons are drawn with a weight derived from a diffraction
 // pattern. A separate raster, not this point count, sets the measured image.
 let dots;
 function diffAngles(){
  if(dots)return dots;
  const f=simulation().frames[0],weights=[];let sum=0;
  for(const v of f){sum+=v;weights.push(sum);}
  dots=series(360,(u,j)=>{
   let lo=0,hi=4095;
   // Stratified sampling plus an outline of weak, high-angle scattering.
   const needle=frac((j+.5)*.61803398875)*sum;
   while(lo<hi){const mid=(hi+lo)>>1;if(weights[mid]<needle)lo=mid+1;else hi=mid;}
   if(j%5===0)lo=(j*193)%4096;
   return [(Math.floor(lo/64)-32)*.0024,(lo%64-32)*.0024];
  });
  return dots;
 }
 function optics(s){
  const {i,x,distance:D,u,f}=s;
  axis.visible=true;for(const l of fan)l.visible=i>=7;
  const step=clamp(.58*D,.014,4.8),a=Math.max(4,x-step),b=Math.min(x+.14*step,sample);
  pulse(central,[s.focus],clamp(D*.0093,.000023,.025));
  pulse(cores,series(56,(v,j)=>nanoPort(lerp(a,b,frac(v+f*1.3)))),clamp(D*.0033,.000017,.0056));
  const wing=[],soft=[],rejected=[],status=[],warm=[];
  for(let k=0;k<8;k++){
   const v=Math.sin(k*TAU/8),h=Math.cos(k*TAU/8);
   for(let j=0;j<28;j++){
    const t=frac(f*2+j/28+k/86);
    const x0=lerp(a,b,t),p=opticalRay(x0,v,h);
    if(k%2===1)wing.push(p);else soft.push(p);
   }
  }
  if(i<=8){
   const end=[5.4,7.05,12.25,15.2,17.9,19.7,21.65,23.76,24.51][i];
   const m=i===7?.0022:i===8?.005:.0044;
   if(i===0||i===3||i===4||i===7||i===8){
    for(let k=0;k<8;k++){
     const q=TAU*k/8,v=m*Math.sin(q),h=m*Math.cos(q);
     for(let n=0;n<18;n++){
      const p=frac(n/18+f*2.5+k*.023),x0=lerp(end-.081,end,p);
      rejected.push(along(x0,v*p,h*p));
     }
     warm.push(along(end,v,h));
    }
   }
   if(i===1||i===2){
    for(const j of sides)for(const k of sides){
     const height=.0053*(1+j*.21*Math.sin(TAU*f));
     for(let v=0;v<14;v++)status.push(along(end+j*.002,k*(height+.017*frac(f*3+v/14)),j*.006));
    }
   }
  }
  if(i===9||i===10){
   const mid=i===9?25.2:25.8;
   for(const j of sides)for(let m=0;m<40;m++){
    const x0=mid+.392*(frac(f*2+m/40)-.5);
    status.push([x0,.006+j*.0018,nanoPort(mid)[2]+(i===9?-1:1)*.037]);
   }
  }
  if(i>=11&&i<=14){
   const lo=Math.max(28,x-step),hi=Math.min(31.6,Math.max(x,28.08));
   if(hi>lo)for(let n=0;n<67;n++)rejected.push([lerp(lo,hi,frac(f*3+n/67)),0,0]);
   if(i===12||i===13)for(const j of sides)for(let k=0;k<12;k++){
    const p=frac(k/12+f*1.5),q=j<0?28:NANO.c2;
    status.push(along(q-.011+.022*p,.0074,j*.004+Math.tan(NANO.theta)*(.022*p-.011)));
   }
  }
  if(i===16||i===19){
   const at=i===16?51:85.08,cut=i===16?.00135*s.open+.00004:.00025;
   for(const j of sides)for(let k=0;k<21;k++){
    const p=frac(k/21+2*f);
    rejected.push(along(at-.049*(1-p),0,j*(cut+.007*(1-p))));
    rejected.push(along(at-.049*(1-p),j*(cut+.006*(1-p)),0));
   }
  }
  if(i>16&&i<23)for(let j=0;j<14;j++){
   const q=frac(f*2+j*.147);
   const x0=lerp(a,b,q);
   for(let k=0;k<12;k++)warm.push(crossRay(x0,Math.cos(k*TAU/12),Math.sin(k*TAU/12)));
  }
  pulse(waste,rejected,clamp(D*.0028,.000061,.0013));
  pulse(flanks,soft,clamp(D*.0022,.000019,.00046));
  pulse(rays,wing,clamp(D*.002,.000018,.00043));
  pulse(diag,status,clamp(D*.0032,.0001,.001));
  pulse(data,warm,clamp(D*.0024,.000011,.00079));
 }
 function detect(s){
  const {x,i,f,u,distance:D}=s;
  const a=[],b=[];
  for(const [j,[v,h]]of diffAngles().entries()){
   const amount=frac(f*1.7+j/36),stop=i===28?lerp(x,detector,u):x;
   const pos=clamp(lerp(stop-D*.81,stop,amount),sample,detector);
   const q=(pos-sample)/7.1;
   if(i<29||i===30)(j%5===0?a:b).push(along(pos,v*q,h*q));
  }
  for(const l of scatter)l.visible=i===27||i===30&&x>85.54;
  const watch=i===29?along(detector,0,.1536*(u-.5)):s.focus;
  pulse(central,[watch],clamp(.006*D,.000009,.009));
  if(i===29)for(let j=0;j<63;j++)a.push(along(detector,.1536*(j/63-.5),.1536*(u-.5)));
  pulse(data,a,clamp(D*.0028,.00002,.004));
  pulse(points,b,clamp(D*.0026,.000018,.004));
 }
 function image(s){
  const {i,f,u}=s,origin=add(center,[0,s.move.y*ratio,s.move.x*ratio]),width=ratio*grid.zero;
  const beam=[],col=[],raster=[],inverse=[];
  if(i<=26||i>=31&&i<=34){
   const on=i<=26||s.motion===0||s.motion===1;
   for(let k=0;k<67;k++){
    const t=frac(f*2+k/67);
    if(on)beam.push(along(sample-.00235*(1-t),0,0));
   }
   if(on)for(let k=0;k<178;k++){
    const q=TAU*k*.381966,r=width*.52*Math.sqrt(k/178);
    const y=Math.sin(q)*r,z=Math.cos(q)*r;
    const t=frac(f*2+k*.3135);
    if(i===26){
     const p=simulation().object,iy=Math.floor(41+(y/ratio-s.move.y)/grid.dx),iz=Math.floor(41+(z/ratio-s.move.x)/grid.dx);
     const l=2*(iy*82+iz),phase=Math.atan2(p[l+1],p[l]);
     col.push(add(center,[t*.00225+phase*.00017,y+t*.64*y,z+t*.64*z]));
    }else if(i===25||i>=31)col.push(add(center,[-.000047-t*.000047,y,z]));
   }
   if(i>=31)for(let n=0;n<=s.frame;n++){
    const p=positions[n];
    raster.push(add(origin,[-.000026,p.y*ratio,p.x*ratio]));
   }
  }
  if(i===35){
   // This is a projection onto the complex plane, not an extra optical component.
   const radius=.00104,vec=(x,y)=>add(center,[-.000145,radius*y,radius*x]);
   for(let j=0;j<184;j++){
    const a=TAU*j/184;raster.push(vec(Math.cos(a),Math.sin(a)));
   }
   for(let j=0;j<62;j++){
    const t=2.32*(j/61-.5);
    if(Math.abs(t)>.1)raster.push(vec(0,t),vec(t,0));
   }
   for(const [j,v] of s.rotation.pair.entries()){
    const ray=j?inverse:col;
    for(let k=0;k<=95;k++)ray.push(vec(v.x*k/95,v.y*k/95));
    for(let k=0;k<31;k++){
     const a=TAU*k/31;ray.push(vec(v.x+.043*Math.cos(a),v.y+.043*Math.sin(a)));
    }
   }
  }
  if(i>=36){
   const w=.00294,xx=(u-.5)*w;
   for(let j=0;j<38;j++)raster.push(add(center,[-.000036,w*(j/37-.5),xx]));
   if(i>=37&&i<=39){
    const a=oneStep();
    for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){
     const j=(y+32)*64+x+32;
     if(i===37){
      const h=Math.sqrt(lerp(a.before[j],a.intensity[j],u)/simulation().limit);
      if(h>.018)col.push(add(center,[-.00006-.00036*h,y*.000128,x*.000128]));
     }else{
      const h=Math.abs(a.after.amp[j]-a.prior.amp[j])*u;
      const offset=i===38?.0011*(1-u):.00012;
      if(h>.008)inverse.push(add(center,[-.000041-offset-.00037*h,y*ratio*grid.dx,x*ratio*grid.dx]));
     }
    }
   }
  }
  pulse(central,[s.focus],Math.min(.000045,s.distance*.0048));
  pulse(cores,beam,.000017);pulse(points,col,i===35?.000022:i===37?.000037:.000012);
  pulse(data,raster,.000027);pulse(phase,inverse,.000021);
 }
 function update(id,f,s){
  active.visible=!!s;
  for(const m of bank){m.count=0;m.visible=false;}
  for(const l of curves)l.visible=false;
  for(const {v,h,j}of gear.slits){
   const d=.011+.000035+.001365*(s?.open??1);v.position.y=j*d;h.position.z=j*d;
  }
  stage.update(s);
  if(!s)return;
  if(s.i<24)optics(s);else if(s.i>=27&&s.i<=30)detect(s);else image(s);
 }
 tags.forEach(([en,zh],i)=>{
  const id=nanoStages[i],s=nanoState(id,1),p=add(s.focus,[0,s.distance*.156,0]);
  if(i===10||i===11||i===12||i===13||i===21)p[2]+=s.distance*.12;
  mark(en,zh||en,p,id,id);
 });
 update('',0,null);return {body,active,update,gear,stage};
}
