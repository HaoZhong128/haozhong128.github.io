import {clamp,fraction,lerp,smooth,unit,mix,add,mul} from './hls-time.js';
export const tofStages=['tofReactor','tofNozzle','tofCross','tofIon','tofLens','tofSteer','tofSlice','tofPulse','tofDrift','tofMirror','tofTurn','tofFocus','tofMCP','tofMass','tofAllene','tofPropyne','tofPIE'];
const ease=(v,a=0,b=1)=>smooth(fraction(v,a,b));
const zeros=[0,0,0],side=[-.043,.21,1],oblique=[-.5,.47,1],axial=[-.42,.88,.72],around=[-.91,.59,.34],tipEye=[-1,.14,-.69];
export const tofEntry={focus:[-.22,0,0],distance:1.24,direction:unit([-.32,.85,1])};
// Dimensions in m. The nozzle is 10 mm beyond the furnace. The guide
// rises along y. Its residual velocity separates the out and return paths.
export const F={
 heater:-.682,end:-.082,tip:.072,nozzle:.03,orifice:.0002,base:.006,ceiling:.116,y:.136,
 rings:Array.from({length:14},(_,i)=>[.0065+.006*i,i<2?.002:.025]),
 rods:.095,slit:.111,pulse:600,rate:30,tube:-2500,acc:.024,drift:.07,
 mirror:.62,m2:.682,wall:.802,det:.07,allene:9.692,propyne:10.36
};
const U=2800,U1=1650,E1=U1/(F.m2-F.mirror),field=F.pulse/.016;
const speed=(m,E)=>Math.sqrt(2*1.602176634e-19*E/(1.66053906660e-27*m))*1e-6;
// A slice of finite width has different starting potentials. Each
// trajectory starts at rest along x. The guide provides a common vy.
function legs(m,d){
 const x0=-d/field,E=U+d,v=speed(m,E),a=speed(m,900+d),w=speed(m,E-U1);
 const ext=2*(F.acc-x0)/a,boost=2*(F.drift-F.acc)/(a+v),out=(F.mirror-F.drift)/v;
 const one=2*(F.m2-F.mirror)/(v+w),back=(F.mirror-F.det)/v;
 return {E,x0,v,a,w,ext,boost,out,one,back,
  base:ext+boost+out+2*one+back,coef:4*(E-U1)/w};
}
// Choose the second gradient from dT/dE=0 at the centre of the packet,
// T=T_without_second_stage+4(E-U1)/(G2*v_remaining).
const lo=legs(40,-.02),hi=legs(40,.02);
export const E2=-(hi.coef-lo.coef)/(hi.base-lo.base);
export function traceIon(mass,delta=0){
 const {E,x0,v,a,w,ext,boost,out,one,back}=legs(mass,delta);
 const turn=F.m2+(E-U1)/E2,two=2*(turn-F.m2)/w,vy=speed(mass,3.9);
 const xs=[x0,F.acc,F.drift,F.mirror,F.m2,turn,F.m2,F.mirror,F.det];
 const vs=[0,a,v,v,w,0,-w,-v,-v],times=[0];
 for(const dt of [ext,boost,out,one,two,two,one,back])times.push(times.at(-1)+dt);
 const barrier=x=>x<=F.acc?U-field*x:x<=F.drift?1900*(F.drift-x)/(F.drift-F.acc):
  x<=F.mirror?0:x<=F.m2?E1*(x-F.mirror):U1+E2*(x-F.m2);
 function at(t){
  t=clamp(t,0,times[8]);let i=0;while(i<7&&t>times[i+1])i++;
  const f=fraction(t,times[i],times[i+1]),vx=lerp(vs[i],vs[i+1],f);
  const x=xs[i]+(t-times[i])*(vs[i]+vx)/2,y=F.y+vy*t;
  return {p:[x,y,0],vx,vy,barrier:barrier(x),energy:E*(vx/v)**2,t,i};
 }
 return {mass,delta,energy:E,turn,vy,times,T:times[8],at,barrier};
}
export const paths=[-112,0,112].map(d=>traceIon(40,d)),reference=paths[1];
F.mcpY=reference.at(reference.T).p[1];
export const massAt=t=>40*(t/reference.T)**2,flightTime=m=>reference.T*Math.sqrt(m/40);
export function pie(e){
 const yieldAt=(edge,weight,w)=>weight*(1-Math.exp(-Math.max(0,e-edge)/w));
 const a=yieldAt(F.allene,.55,.118),b=yieldAt(F.propyne,.42,.098);
 return {a,b,sum:a+b};
}
export const peak=(m,e)=>pie(e).sum*Math.exp(-.5*((m-40)/.026)**2);
// Reference extraction at nominal m/z 40. The extra 0.85 µs is an
// illustrative electronic gate after impact, not an instrument calibration.
// Each step is a separate exposure. The chart can only use closed gates.
export const scanPeriod=1e3/F.rate,gateDelay=.85,scanStep=.02;
const sampleEnergy=k=>Math.round((9.4+k*scanStep)*1000)/1000;
export function scanClock(i,f){
 const n=i===13?3:35,x=clamp(i===13?fraction(f,.27,1):i===14?fraction(f,.28,1):f)*n,k=Math.min(n-1,Math.floor(x));
 const elapsed=scanPeriod*(x-k);
 const arrived=elapsed>=reference.T,closed=elapsed>=reference.T+gateDelay;
 const start=i===14?0:35,index=start+k+1;
 const set=i===13||i===16?10.8:i===14&&f<.28?9.4:sampleEnergy(index);
 const last=i===13||i===16?70:start+k+Number(closed);
 const observed=sampleEnergy(last),recorded=pie(observed);
 const point=reference.at(Math.min(elapsed,reference.T));
 const samples=Array.from({length:last+1},(_,j)=>{
  const energy=sampleEnergy(j);return {energy,...pie(energy)};
 });
 return {set,observed,recorded,samples,last,elapsed,arrived,closed,point,done:k+Number(closed),step:index};
}
export const radiusAt=y=>y<=.013?.00061:y<=.09?.00061+.0033*Math.sin(Math.PI*fraction(y,.013,.09))**2:
 .00061-.00029*ease(y,.09,F.slit)+.0028*fraction(y,.115,F.y);
const rt=reference.times,arrival=Math.max(...paths.map(p=>p.T));
const times=[0,rt[2],rt[3],rt[4],rt[6],arrival];
const frames=[
 [[0,tofEntry.focus,1.24,tofEntry.direction],[.28,[0,0,-.16],1.34,axial],[.57,[0,0,-.56],.54,around],[1,[0,0,F.end],.30,around]],
 [[0,[0,0,F.end],.30,around],[.32,[0,0,-.074],.065,tipEye],[.77,[0,0,-.054],.098,tipEye],[1,[0,0,-.032],.149,tipEye]],
 [[0,[0,0,-.032],.149,tipEye],[.34,[-.027,0,-.009],.21,axial],[1,zeros,.057,oblique]],
 [[0,zeros,.057,oblique],[.46,zeros,.018,side],[.74,zeros,.025,side],[1,[0,.004,0],.039,side]],
 [[0,0,.039,side],[.18,0,.025,oblique],[.55,0,.066,side],[1,0,.049,oblique]],
 [[0,0,.049,oblique],[.45,0,.026,oblique],[1,0,.038,side]],
 [[0,0,.038,side],[.48,0,.029,oblique],[1,0,.099,side]],
 [[0,0,.099,side],[.29,0,.080,oblique],[.61,0,.091,side],[1,0,.196,side]],
 [[0,0,.196,side],[.24,0,.49,side],[.6,0,.76,axial],[1,0,.32,oblique]],
 [[0,0,.32,oblique],[.54,0,.21,side],[1,0,.148,side]],
 [[0,0,.148,side],[.42,0,.099,side],[.59,0,.099,side],[1,0,.214,side]],
 [[0,0,.214,side],[.26,0,.57,oblique],[.52,0,.92,side],[.86,0,.19,side],[1,0,.068,side]],
 [[0,[F.det,F.mcpY,0],.068,side],[.35,[.068,F.mcpY,0],.017,oblique],[.75,[.064,F.mcpY,0],.019,side],[1,[.054,F.mcpY,0],.072,side]],
 [[0,[.054,F.mcpY,0],.072,side],[.088,[.042,F.mcpY,0],.14,oblique],[.265,[.35,.17,0],1.31,side],[.834,[.35,.17,0],1.31,side],[1,[.26,.12,0],1.22,axial]],
 [[0,[.26,.12,0],1.22,axial],[.21,zeros,.23,axial],[.36,zeros,.053,oblique],[1,zeros,.036,side]],
 [[0,zeros,.036,side],[.46,zeros,.031,[.12,.25,1]],[1,zeros,.036,side]],
 [[0,zeros,.036,side],[.44,zeros,.06,oblique],[.77,[0,.069,0],.52,axial],[1,[.328,.104,-.028],1.43,[-.24,.53,1]]]
];
export function tofState(stage,value){
 const i=tofStages.indexOf(stage);if(i<0)return null;
 const f=clamp(value),keys=frames[i];let j=1;
 while(j<keys.length-1&&f>keys[j][0])j++;
 const [a,p,d,u]=keys[j-1],[b,q,r,v]=keys[j],w=ease(f,a,b);
 const flight=i>=7&&i<=11;
 const t=flight?lerp(times[i-7],times[i-6],i===7?ease(f,.27,1):ease(f)):i>11?arrival:0;
 const extract=i===7?ease(f,.135,.255):0;
 const scan=i>=13?scanClock(i,f):null,energy=scan?.set??10.8;
 const guide=i===4?lerp(.004,.086,ease(f)):i===5?lerp(.086,.104,ease(f)):i===6?lerp(.104,F.y,ease(f)):i>=7?F.y:i===3?.004*ease(f,.7,1):0;
 const ion=reference.at(t),source=i===0?lerp(F.heater,F.end,ease(f,.39,1)):i===1?lerp(F.end,-.032,ease(f)):-.032;
 const point=i===2?[-.032*(1-ease(f,.27,1)),0,0]:i>=3&&i<=6?[0,guide,0]:flight?ion.p:null;
 const focus=i>=4&&i<=11?point:mix(p,q,w);
 return {stage,i,f,guide,source,point,focus,direction:unit(mix(u,v,w)),distance:lerp(d,r,w),time:t,ion,energy,extract,
  scan,yields:pie(energy),gain:i===12?ease(f,.13,.79):i>12?1:0,counts:i===13?scan.done/3:i>13?1:0};
}
