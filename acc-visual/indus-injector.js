// Indus injector, APAC 1998 Fig. 1. Plan angles increase clockwise from
// +x towards +z. Magnet locations are fitted. Energy is kinetic in MeV.
import {openLine,periodicRing} from './facility-orbits.js';
import {unit,sub,add,mul,mix,ease,clamp,lerp,fraction,TAU,rad,pose} from './indus-time.js';
const c=299792458,rest=.51099895,speed=c/1e9;
export const rigidity=T=>Math.sqrt(T*(T+2*rest))/299.792458;
const field=.178,frequency=2856e6,gain=field*c*c/(TAU*frequency*1e6);
export const kinetic=n=>(n+1)*gain-rest;
const C=28.44,cell=C/6,rho=1.8,L=rho*TAU/6,spacing=C/3,frf=c/spacing;
const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const bends=list(6,i=>({s:cell*(i+.5),i,L}));
const quads=list(6,i=>[.387,1.052].map((s,j)=>({s:cell*i+s,L:.207,i:i*2+j,sign:j===0?1:-1}))).flat();
export const booster=periodicRing([0,0,0],-120*rad,C,6,[[cell/2,L,TAU/6]]);
export const boostField=T=>rigidity(T)/rho;
const outside=s=>{const [x,,z]=booster.dir(s);return [z,0,-x];};
export const bumpPoint=(s,x)=>add(booster.at(s),mul(outside(s),x));
const inj=-.54,offset=.04,injectionKickers=[-cell+.025,-.236,1.298],height=.022;
export function bump(s){
 const [a,b,d]=injectionKickers,u=s-C*Math.floor((s+C/2)/C);
 return height*clamp(u<=b?(u-a)/(b-a):(d-u)/(d-b));
}
// A shared, compensated triangular bump, with model transfer at the three
// kickers. The 13 µs half-sine is independent of the shorter 0.5 µs pulse.
export const pulseHeight=t=>Math.sin(Math.PI*clamp(t/13));
// Historical APAC98 injection tune, with a constant-beta centroid model.
// The 37.8 mm blade offset only sets the illustrated septum clearance.
const Qx=2.2218,blade=.0378;
export function injectionShift(age,bumpScale){
 const t=inj+C*age;
 return bump(t)*bumpScale+(offset-bump(inj)*bumpScale)*Math.cos(TAU*Qx*age);
}
const bend=9.33,injL=rigidity(20)*15*rad/.22,tlB=rigidity(20)*15*rad/.075;
const spec=[[bend,tlB,-15*rad],[14+injL/2,injL,-15*rad]],len=14+injL;
const tip=bumpPoint(inj,offset),zero=sub(tip,openLine([0,0,0],0,len,spec).at(len));
export const TL1={...openLine(zero,0,len,spec),bend,tlB,injL,
 quads:[2.74,3.25,6.77,7.28,10.72,11.23].map((s,i)=>({s,L:.146,sign:[1,-1,1,-1,-1,1][i]})),
 correctors:[1.73,2.24,4.11,5.73,7.91,8.59,10.05,12.28]};
// Leading-order uncoupled drift and thin-lens maps. These visualise
// opposite focusing signs, not the measured Twiss functions of TL1.
export function transport(s,x,p,plane=1){
 let prev=0;
 for(const q of TL1.quads){
  if(q.s>s)break;x+=(q.s-prev)*p;p-=plane*q.sign*.365*x;prev=q.s;
 }
 return [x+(s-prev)*p,p];
}
export function beamSigma(s,plane=1){
 const A=transport(s,1,0,plane),B=transport(s,0,1,plane);
 return Math.hypot(1.4*A[0],.39*B[0]);
}
const r22=rigidity(kinetic(22))/field,gap=add(zero,[0,0,2*r22]);
export const cathode=add(gap,[.0075,0,.00255]),throat=add(gap,[.003,0,.00016]);
// x is in RF periods from one synchronous particle. Integrate one
// interval for deterministic quantiles. Peak and area are shared with the chart.
export function captureProfile(g,x){
 const w=lerp(1.95,.33,g),u=x-Math.round(x);
 let p=0;
 for(let n=-2;n<=2;n++)p+=Math.exp(-.5*((u-n)*TAU/w)**2);
 return lerp(.33/Math.sqrt(TAU),p*.33/w,g);
}
export function captureOffsets(g,count=122){
 const n=192,c=[0];
 for(let j=0;j<n;j++)c.push(c[j]+captureProfile(g,(j+.5)/n-.5));
 let j=0;
 return list(count,i=>{
  const target=c[n]*(i+.5)/count;
  while(j<n-1&&c[j+1]<target)j++;
  return spacing*((j+(target-c[j])/(c[j+1]-c[j]))/n-.5);
 });
}
export const micro={field,frequency,gain,gap,current:.02,duration:.5e-6,radius:r22,centre:add(zero,[0,0,r22]),exit:zero};
// The period is proportional to TOTAL energy in a uniform magnetic field.
// All full circles touch one thin RF gap. Orbit 22 exits at the far tangent.
const orbits=list(22,j=>{
 const n=j+1,energy=kinetic(n),radius=rigidity(energy)/field,centre=add(gap,[0,0,-radius]);
 return {n,energy,radius,centre,period:TAU*(energy+rest)*1e6/(field*c*c),
  at:t=>add(centre,[-radius*Math.sin(TAU*t),0,radius*Math.cos(TAU*t)]),
  dir:t=>[-Math.cos(t*TAU),0,-Math.sin(t*TAU)]};
});
export const orbit=n=>orbits[clamp(Math.round(n),1,22)-1];
const rf=5*cell-.61,kick=2*cell-.35,sep=3*cell-.94;
const exitL=rigidity(550)*16*rad/.877,maxShift=.012*(sep-kick)*2/Math.PI;
const out=openLine(bumpPoint(sep,maxShift),150*rad,exitL,[[exitL/2,exitL,-16*rad]]);
export const injectorExit=out.at(exitL),injectorDir=out.dir(exitL);
const exitFromKicker=sep-kick+exitL;
// Fitted transfer between S3 and S4. The initial 12 mrad outward kick
// turns into an offset at the septum. The incoming tangent is parallel.
export function extractorAt(s){
 if(s>=-exitL)return out.at(s+exitL);
 const z=sep+exitL+s;
 if(z<kick)return booster.at(z);
 return bumpPoint(z,maxShift*Math.sin(Math.PI*.5*(z-kick)/(sep-kick)));
}
export function extractorDir(s){
 if(s>=-exitL)return out.dir(s+exitL);
 return unit(sub(extractorAt(s+.00001),extractorAt(s-.00001)));
}
const dt=spacing/speed,arrivals=[13,13+dt,13+2*dt],exitTime=arrivals[1]+exitFromKicker/speed;
export const extractionField=t=>clamp(Math.min(t/40,(100-t)/12));
export const boosterGeometry={C,rho,speed,spacing,frf,cell,bends,quads,rf,inj,offset,height,Qx,blade,injectionKickers,kick,sep,exitL,maxShift,arrivals,exitTime,exitFromKicker};
export const injectorStages=['microCathode','microGap','microReturn','microSync','microSpans','microOuter','microTakeoff','tl1First','tl1Second','tl1Bend','tl1Exit','threeBump','injSept','injectTurns','boosterCapture','boosterRF','boosterLattice','ramp450','extract450','ramp550','fastKick','extract550'];
const top=[-.08,1,.106],eye=[-.27,.86,.74],side=[-.17,.41,1],above=[-.12,1,.39],ringEye=[.1,1,.24],along=[-.56,.73,.44],face=[.81,.77,.2],back=[.29,.89,.61];
const view=(p,d,v=eye)=>[p,d,v],M=(n,d,v=top)=>view(orbit(n).centre,d,v);
const T=(s,d,v=eye)=>view(TL1.at(s),d,v),A=(s,d,v=ringEye)=>view(booster.at(s),d,v);
const R=(d=16.8)=>view([0,0,0],d,ringEye);
const source=view(micro.centre,2.09,above),end=view(injectorExit,2.05,back);
const emission=view(mix(cathode,throat,.60),.028,[.12,1,-.33]);
const ends=[source,emission,M(1,.161),M(1,.169),M(3,.365),M(12,1.28),M(22,2.31),
 T(1.19,2.71),T(4.03,2.47),T(8.18,2.68),T(9.97,2.16),T(13.18,2.51),T(13.18,2.51),view(tip,.545,above),
 R(),R(),A(rf,2.37,face),R(),R(),end,R(),A(kick,2.29,above),end];
const asView=([focus,distance,direction])=>({focus,distance,direction:unit(direction)});
export const injectorEntry=asView(source),injectorEnd=asView(end);
const rfStart=rf-.85,rfStop=rf+2*spacing+.85,exStart=kick-arrivals[1]*speed;
const pulseTurns=micro.duration*c/C;
const orient=(f,from,to,keys=[])=>pose(f,[[0,...from],...keys,[1,...to]]);
export function injectorState(stage,f){
 const i=injectorStages.indexOf(stage);f=clamp(f);
 const motion=ease(f),run=(a,b,t=motion)=>lerp(a,b,t);
 let z=0,n=1,part=0,energy=20,point=null,keys=[],turns=0,capture=0,time=0,bumpScale=0,lead=0;
 const from=ends[i],to=ends[i+1];
 if(i<=5){
  const step=i<2?0:i===2?run(.17,1):i===3?run(1,3):i===4?run(3,12):run(12,21.5);
  n=i<3?1:Math.min(22,1+Math.floor(Math.min(step,i===3?2.999999:i===4?11.999999:21.5)));
  part=i===0?0:i===1?.17*ease(f,.36,1):step-(n-1);
  const track=orbit(n);
  energy=i===0?0:i===1?track.energy*ease(f,0,.36):track.energy;
  point=i===1&&f<=.36?mix(throat,gap,ease(f,0,.36)):track.at(part);
  if(i===0){
   point=mix(cathode,throat,ease(f,.24,1));
   keys=[[.23,add(gap,[0,0,-.041]),.42,above],[.39,add(gap,[.005,0,0]),.074,above],[.50,...emission]];
  }
  if(i===1)keys=[[.36,gap,.034,[.12,1,-.33]],[.58,point,.091,above],[.72,point,.126,above]];
  if(i===2)keys=[[.27,...M(1,.145)],[.81,...M(1,.144)]];
  if(i>=3){
   // Expand with the orbit envelope continuously, even at the thin gap.
   const rn=rigidity(kinetic(Math.min(22,step+1)))/field;
   const mid=view(add(gap,[0,0,-rn]),rn*5.1+.073,top);
   keys=[[.16,...mid],[.85,...mid]];
  }
 }else if(i<=10||i===12){
  z=run(i===6?0:i===12?13.18:[1.19,4.03,8.18,9.97][i-7],i===12?len:[1.19,4.03,8.18,9.97,13.18][i-6]);
  point=TL1.at(z);
  const d=i===6?.64:i===9?.87:i===12?.43:1.31;
  if(i===6)keys=[[.23,point,.78,above],[.54,point,.61,above],[.79,point,1.56,eye]];
  else keys=[[.21,point,d,i===12?above:eye],[.73,point,d,i===12?above:i===9?above:along]];
  if(i===12)bumpScale=1;
 }else if(i===11){
  z=13.18;point=TL1.at(z);bumpScale=pulseHeight(6.5*motion);
  keys=[[.22,...A(-1.63,7.97)],[.52,...A(-1.63,9.57)],[.77,...A(-.44,3.75)]];
 }else if(i===13){
  turns=pulseTurns*motion;time=turns*C/speed;bumpScale=pulseHeight(6.5+time*.001);
  point=bumpPoint(inj,offset);
  keys=[[.12,...view(tip,1.53,above)],[.26,...A(-.16,4.37)],[.46,...R(16.63)],[.84,...R(16.84)]];
 }else if(i===14){
  turns=pulseTurns+3*motion;capture=ease(f,.1,.94);
  time=500+motion*6000;bumpScale=pulseHeight(6.5+time*.001);
  lead=rfStart+3*C*(motion-1);
 }else if(i===15){
  capture=1;lead=run(rfStart,rfStop);
  keys=[[.24,...A(rf,3.84,face)],[.43,...A(rf,1.58,face)],[.85,...A(rf,1.67,face)]];
 }else if(i===16){
  capture=1;lead=rfStop+C*motion;
  keys=[[.16,...A(rf+.49,5.83)],[.32,...R()],[.79,...R()]];
 }else if(i===17||i===19){
  const high=i===19,target=high?550:450;
  const t=fraction(f,high?.22:0,.95);time=t;energy=lerp(20,target,t);capture=1;
  const start=high?sep+exitL:rfStop;
  lead=lerp(start,exStart+(high?6:7)*C,t);
  if(high)keys=[[.20,...R()],[.67,...R()]];
 }else{
  capture=1;energy=i===18?450:550;
  time=i===18?exitTime*f:i===20?arrivals[1]*f:lerp(arrivals[1],exitTime,f);
  lead=exStart+speed*time;
  point=extractorAt((time-exitTime)*speed);
  if(i===18)keys=[[.24,...R()],[.52,...A(kick-.5,9.47)],[.72,...A(kick,4.56)],[.90,point,3.77,ringEye]];
  if(i===20)keys=[[.15,...A(kick-1.22,9.24)],[.34,...A(kick,2.91,above)],[.83,...A(kick,2.53,above)]];
  if(i===21)keys=[[.18,point,3.72,above],[.42,point,4.44,ringEye],[.68,point,1.87,above],[.85,point,.903,above]];
 }
 const v=orient(f,from,to,keys);
 if(i>=7&&i<=10||i===12)v.focus=point;
 return {stage,f,i,...v,point,z,n,part,energy,turns,capture,time,bumpScale,lead,
  B:boostField(energy),kick:extractionField(time),cycles:n+1,frame:TAU*part*(n+1)};
}
// The rising-edge bunch is removed from the extracted stream. Its precise
// loss location is not inferred from the historical time traces.
export function train(s){
 if(s.i===18||s.i===20||s.i===21){
  const t=s.time,v=speed*(t-exitTime);
  const a=[{point:extractorAt(v),s:v,kind:'first'},{point:extractorAt(v-spacing),s:v-spacing,kind:'second'}];
  const past=(t-arrivals[0])*speed;
  if(past<2.6)a.push({point:bumpPoint(kick+past,clamp(past,0,2.6)*.012*extractionField(arrivals[0])),kind:'lost',s:past});
  return a;
 }
 if(s.i>=14)return list(3,j=>({point:booster.at(s.lead-j*spacing),s:s.lead-j*spacing,kind:['first','second','lost'][j]}));
 return [];
}
