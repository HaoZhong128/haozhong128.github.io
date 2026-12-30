// One illustrative conversion in the shared VEPP-5 injector. The 2025
// operating example uses 280 MeV at the bend and 430 MeV at DR injection.
// Distances within the foil and shower angles are enlarged, not a transport simulation.
import {add,mul,sub,mix} from './vepp5-layout.js';
export const driveMeV=280,foilEntry=.311,foilExit=.329;
const clamp=x=>Math.min(1,Math.max(0,x));
export function converterEvent(path,f,impact,formation,out){
 const t=clamp((f-impact)/(formation-impact)),b=clamp((f-formation)/(1-formation));
 const start=path.point(foilEntry),vertex=path.point(foilExit),axis=path.tangent(.32);
 const ray=(p,u,y,z=0)=>add(add(p,mul(axis,u)),[axis[2]*z,y,-axis[0]*z]);
 const photons=[],lost=[],recoil=[],negative=[];
 if(f>=impact&&f<formation)photons.push(mix(start,vertex,t));
 if(f>=impact&&b<.52){
  const d=.062*t+.59*b;
  for(let i=0;i<15;i++){
   const a=d*(1-i/34);
   recoil.push(ray(start,a,-.77*a,.008*t*Math.sin(i)));
  }
 }
 if(f>=formation){
  const v=path.point(foilExit+b*(out-foilExit));
  const distance=Math.hypot(...sub(v,vertex));
  for(let i=0;i<32;i++){
   const u=i/31;
   negative.push(ray(vertex,distance*(1-.58*u),distance*(1.01-.46*u),.014*b*Math.sin(i)));
  }
  // Stagger the visible losses outside the accepted cone. Keep the
  // central channel unobscured in both side projections.
  if(b>.16)for(let i=0;i<16;i++){
   const l=distance*(.36+.48*((i*.618)%1)),a=i%2?1:-1;
   lost.push(ray(vertex,l,a*(.42+.20*Math.cos(2.4*i))*distance,.34*distance*Math.sin(2.4*i)));
  }
 }
 return {start,vertex,photons,negative,recoil,lost,b,formed:f>=formation,
  fraction:foilExit+b*(out-foilExit),incoming:f<impact};
}
export function showerView(kit){
 const channel=(r,color)=>{
  const m=kit.particles(36,r,color);
  Object.assign(m.material,{transparent:true,depthWrite:false,depthTest:false,toneMapped:false});
  m.renderOrder=16;return m;
 };
 const secondary=channel(.007,0x175ed1),drive=channel(.0048,0x4669ab);
 return event=>{
  kit.setParticles(secondary,event?.negative||[]);
  kit.setParticles(drive,event?.recoil||[]);
 };
}
