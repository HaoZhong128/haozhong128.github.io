import {secondaryPath,multiply,anode,output,radius} from './hirfl-detector.js';
import {clamp,smooth} from './hirfl-physics.js';
import {imsIon,imsExperiment,isochronousPair,IMS,IMS_ION,firstPulses,readPulse} from './hirfl-ims.js';
import * as L from './hirfl-layout.js';
export const localPoint=(station,p)=>L.add(station.position,[station.direction[0]*p[0]-station.direction[2]*p[2],p[1],station.direction[2]*p[0]+station.direction[0]*p[2]]);
const cloud=(center,n=18,r=.11)=>Array.from({length:n},(_,i)=>L.add(center,[r*Math.cos(i*2.4),r*.55*Math.sin(i*1.7),r*Math.sin(i*2.4)]));
export function foilState(local,index=0){
 const t=clamp(local,0,20),station=index?L.STATIONS.tof2:L.STATIONS.tof1,ion=L.RINGS.e.point(station.s-1.1+2.2*t/7),electrons=[],signals=[];let timestamp=null;
 if(t>=3.5&&t<8){
  const p=secondaryPath((t-3.5)/4.5);
  for(let i=0;i<5;i++)electrons.push(localPoint(station,L.add(p,[0,.027*Math.sin(i*2.4),.027*Math.cos(i*2.4)])));
 }
 if(t>=8&&t<13)for(const p of multiply((t-8)/5))electrons.push(localPoint(station,p));
 if(t>=13){
  const w=clamp((t-13)/3);
  for(let i=0;i<8;i++)signals.push(localPoint(station,[-anode-(output-anode)*w+i*.009,2*radius,0]));
 }
 const samples=firstPulses[index].slice(0,Math.floor(49*clamp((t-13)/3)));
 if(t>=16)timestamp=readPulse(samples)?.timeNs??null;
 return {ion,electrons,signals,timestamp,samples,clock:t,hit:t>=3.5,phase:t<3.5?'approach':t<8?'secondary':t<13?'avalanche':t<16?'pulse':'timestamp',index};
}
export function hirflExperiment(stage,local){
 const particles={ions:[],fragments:[],electrons:[],signals:[],neutral:[]},state={particles,focus:null,measurement:null,timing:null,reaction:null};const r=L.RINGS.e;
 if(stage==='production'){
  const p=clamp(local/20),target=L.STATIONS.target;state.focus=target.position;
  if(p<.30)particles.ions=cloud(L.add(target.position,L.mul(target.direction,-4*(1-p/.3))));
  else{const travel=(p-.3)/.7;particles.fragments=cloud(L.RIBLL2.point(travel*.12),10,.08);particles.electrons=Array.from({length:9},(_,i)=>L.add(target.position,[Math.cos(i)*travel*1.8,Math.sin(i)*travel*1.2,Math.sin(i*2.1)*travel]));particles.neutral=Array.from({length:4},(_,i)=>L.add(target.position,L.add(L.mul(target.direction,travel*5),[.4*Math.sin(i)*travel,.6*Math.cos(i)*travel,.7*Math.sin(i*2)*travel])));state.reaction={A:58,Z:28,fragmentA:54,fragmentZ:28,removedNeutrons:4};}
 }else if(stage==='separation'){
  const f=.12+.88*clamp(local/24),s=L.RIBLL2.length*f,p=L.RIBLL2.point(f),t=L.RIBLL2.tangent(f);state.focus=p;particles.fragments=cloud(p,10,.08);
  // Off-rigidity rays diverge at F1 and are intercepted by the slit. The
  // central accepted ray remains on the common reference orbit into CSRe.
  // Begin dispersion in D1, keep the rejected rays within the upstream
  // quadrupole/multipole aperture, then intercept them at the F1 slit.
  if(s<13.05){const d1=L.RIBLL2.bends[0],base=.035*smooth((s-d1.start)/d1.length),disp=base+.155*smooth((s-12)/1);for(const sign of [-1,1])particles.neutral.push(...cloud(L.add(p,[-t[2]*sign*disp,0,t[0]*sign*disp]),5,.012));}
  if(s>=13&&s<14)for(const sign of [-1,1])particles.signals.push(L.add(L.RIBLL2.foci.F1.position,[-t[2]*sign*.19,0,t[0]*sign*.19]));
 }else if(stage==='e-injection'){
  const p=clamp(local/20),path=L.join([L.PATHS.toExperimental,L.PATHS.eInjection]),s=L.STATIONS.eInjection.s+(p-.7)*r.length*1.3,center=p<.7?path.point(p/.7):r.point(s);particles.fragments=cloud(center,14,.045);state.kicker=p>=.7&&Math.abs(s-L.STATIONS.eKicker.s)<.8;state.focus=p<.7?center:L.STATIONS.eInjection.position;
 }else if(stage==='isochronous'){
  const pair=isochronousPair(local*.24);state.pair=pair;for(const [i,ion]of [pair.fast,pair.slow].entries()){const s=L.STATIONS.tof1.s+ion.phase*r.length,p=L.dispersiveOrbit(r,s,ion.delta);particles[i?'ions':'fragments']=cloud(p,18,.025);}state.focus=r.center;
 }else if(stage==='foil'||stage==='mcp'){
  const q=foilState(stage==='foil'?.4*local:8+.6*local,0);state.detector=q;
  const exit=smooth((q.clock-9)/10);
  state.focus=localPoint(L.STATIONS.tof1,[.32+exit*.62,1.04,0]);particles.fragments=cloud(q.ion,1);particles.electrons=q.electrons;particles.signals=q.signals;
 }else if(stage==='timing'){
  const t=clamp(local,0,24);let q;
  if(t<9){q=foilState(t*2,0);state.focus=localPoint(L.STATIONS.tof1,[.49,.96,0]);}
  else if(t<18){const a=foilState(18,0).ion,b=localPoint(L.STATIONS.tof2,[-1.1,0,0]),p=L.lerp(a,b,smooth((t-9)/9));q={ion:p,electrons:[],signals:[],timestamp:null};state.focus=p;}
  else{q=foilState((t-18)*20/6,1);state.focus=localPoint(L.STATIONS.tof2,[.49,.96,0]);}
  particles.fragments=[q.ion];particles.electrons=q.electrons;particles.signals=q.signals;
  const start=t>=8?readPulse(firstPulses[0]).timeNs:null,stop=t>=22.8?readPulse(firstPulses[1]).timeNs:null;state.timing={start,stop,flightNs:stop===null?null:stop-start-IMS.delayNs};
 }else if(['turns','calibration','mass'].includes(stage)){
  const m=imsExperiment(local,stage);state.measurement=m;state.focus=stage==='turns'?L.STATIONS.tof1.position:r.center;
  // Keep the tracked ion and its acceptance offset until acquisition
  // has finished. Each visible pass groups up to 64 paired records.
  const laps=8*clamp(local/22),primary=L.STATIONS.tof2.s+(stage==='turns'?laps:local/3)*r.length;
  particles.fragments.push(...cloud(L.dispersiveOrbit(r,primary,IMS_ION.delta),9,.048));
  const count=stage==='calibration'?m.referenceCount:stage==='mass'?m.records.length:0;
  for(let i=0;i<count;i++){
   const ion=stage==='calibration'?imsIon(i,(i-2.5)*.00068):imsIon(i+2);
   const s=primary+(i+1)*r.length/(stage==='calibration'?7:15);
   particles.ions.push(...cloud(L.dispersiveOrbit(r,s,ion.delta),4,.042));
  }
  if(stage==='turns')for(const st of [L.STATIONS.tof1,L.STATIONS.tof2]){
   const passed=L.wrap(primary-st.s,r.length)/r.length;
   if(passed<.07)particles.signals.push(...cloud(localPoint(st,[-output,2*radius,0]),12,.15));
  }
 }
 return state;
}
