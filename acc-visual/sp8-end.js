// SPring-8 · BL35XU, NRS1 · time-domain nuclear forward scattering at the 57Fe resonance.
import {TAU,rad,unit,add,sub,mul,mix,ease,clamp,pose,lerp} from './sp8-time.js';
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],shift=(p,d,s)=>add(p,mul(d,s));
export const dot=(p,q)=>p.reduce((a,v,j)=>a+v*q[j],0);
const E=14.4125,a=.543102,lambda=1.239841984/E;
export const bragg=(q,energy=E)=>Math.asin(1.239841984*Math.hypot(...q)/(2*a*energy));
const hh=bragg([1,1,1]),outer=bragg([5,1,1]),inner=bragg([9,7,5]);
const turn=u=>[Math.cos(u),Math.sin(u),0],mirrors=[];
function node(id,s,u){
 const prev=mirrors.at(-1),d=prev?.out||X,out=turn(u);
 const p=shift(prev?.p||[0,0,0],d,s-(prev?.s||0)),n=unit(sub(out,d)),t=unit(add(out,d));
 const m={id,s,p,d,out,n,t};mirrors.push(m);return m;
}
// Approximate longitudinal stations. Use optical path length, including backwards propagation inside the HRM.
const h1=node('Si 111 A',36,2*hh),h2=node('Si 111 B',36+.03/Math.sin(2*hh),0);
const col=node('Si 511 A',39.2,2*outer),S=.061;
const b1=node('Si 975 A',col.s+S,2*(outer-inner));
const b2=node('Si 975 B',b1.s+2*S*Math.sin(2*outer)/Math.sin(2*(inner-outer)),2*outer);
const exit=node('Si 511 B',b2.s+S,0),glass=node('Pt',42,-.005),spot=45,face=45.52,C=face+.009;
const prev=s=>{for(let k=mirrors.length-1;k>=0;k--)if(s>=mirrors[k].s)return mirrors[k];};
export function endPort(s){
 const m=prev(s);return m?shift(m.p,m.out,s-m.s):[s,0,0];
}
export const endPath={C,end:C,at:endPort,dir:s=>prev(s)?.out||X,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const D=glass.out,H=[0,0,-1],V=[-D[1],D[0],0],P=endPort(spot),A=endPort(face),R=endPort(C);
export const BP={X,Y,Z,E,a,lambda,mirrors,hh,outer,inner,h1,h2,col,b1,b2,exit,glass,D,H,V,P,A,R,spot,face,C};
export const mapPoint=(p,x,y,z)=>shift(shift(shift(p,H,x),V,y),D,z);
// Isolated 57Fe doublet in a thin non-magnetic absorber. Rates are synthetic.
const h=4135.667696,hbar=h/TAU,tau=141,split=75,period=h/split,linewidth=hbar/tau;
const isolation=1486,open=20,close=300,dt=2,n=(close-open)/dt,background=6,contrast=.78,scale=510;
export const NFS={h,hbar,tau,split,period,linewidth,isolation,open,close,dt,n,background,contrast,scale};
export const phase=(t,d=split)=>TAU*d*t/h;
export const envelope=t=>Math.exp(-Math.max(0,t)/tau);
export const amplitude=(t,k=1,d=split)=>[Math.cos(phase(t,d)*k*.5),Math.sin(phase(t,d)*k*.5)].map(v=>v*Math.sqrt(envelope(t))*.5);
export function intensity(t,d=split,v=contrast){return t<0?0:envelope(t)*(1+v*Math.cos(phase(t,d)))/(1+v);}
export const binTime=j=>open+(j+.5)*dt;
export const transit=(face-spot)/.299792458; // fixed path to the APD face, in ns
export const pulseHeight=x=>Math.exp(-(((x-1.7)/(x<1.7?.19:1))**2));
export const threshold=.45,risingEdge=1.7-.19*Math.sqrt(-Math.log(threshold));
export const inWindow=(t,lo=open,hi=close)=>Number.isFinite(t)&&t>=lo&&t<hi;
export const binOf=t=>inWindow(t)?Math.min(n-1,Math.floor((t-open)/dt)):-1;
// Recover delays from APD tags alone. Neither generator bins nor expected rates enter the fit.
export function collect(tags,zero=transit){
 const hist=Array.from({length:n},(_,j)=>({t:binTime(j),y:0})),hits=[];
 for(const raw of tags){
  const t=raw-zero,j=binOf(t);
  if(j<0)continue;
  hist[j].y++;
  hits.push({raw,t});
 }
 return {hist,hits,rejected:tags.length-hits.length};
}
export const gateExamples=[.55,5,14,20,68,299.7,300.5,315];

export function events(d=split,seed=2401){
 let x=seed;
 const random=()=>{x=(1664525*x+1013904223)>>>0;return (x+.5)/4294967296;};
 const hist=Array.from({length:n},(_,j)=>{
  const t=binTime(j),mean=background+scale*intensity(t,d);
  let y=0,m=-Math.log(random());while(m<mean){m-=Math.log(random());y++;}
  return {t,mean,y};
 });
 const hits=[];
 hist.forEach(({y,t},i)=>{for(let j=0;j<y;j++)hits.push({t:t+(random()-.5)*dt});});
 for(let j=hits.length-1;j>0;j--){const i=Math.floor(random()*(j+1));[hits[i],hits[j]]=[hits[j],hits[i]];}
 return {hist,hits};
}
// For each trial energy difference solve the two linear coefficients in y-b = A exp(-t/τ) + B exp(-t/τ) cos(ΔE t/ℏ).
export function trial(hist,d){
 let aa=0,ab=0,bb=0,ay=0,by=0,yy=0;
 for(const {t,y}of hist){
  const a=envelope(t),b=a*Math.cos(phase(t,d)),r=y-background;
  aa+=a*a;ab+=a*b;bb+=b*b;ay+=a*r;by+=b*r;yy+=r*r;
 }
 const det=aa*bb-ab*ab,u=(ay*bb-ab*by)/det,v=(by*aa-ay*ab)/det;
 const err=Math.sqrt(Math.max(0,(yy-u*ay-v*by)/hist.length));
 return {d,u,v,err,period:h/d,contrast:v/u};
}
export const predicted=(f,t)=>background+envelope(t)*(f.u+f.v*Math.cos(phase(t,f.d)));
export function fit(hist){
 const sweep=Array.from({length:261},(_,j)=>trial(hist,25+.5*j));
 const pick=a=>a.reduce((v,w)=>v.err<w.err?v:w);
 const coarse=pick(sweep),fine=Array.from({length:121},(_,j)=>trial(hist,coarse.d+(j-60)*.01));
 return {sweep,fine,best:pick(fine)};
}
let packet;
export function result(){
 if(packet)return packet;
 const raw=events().hits.map(h=>h.t+transit);
 for(const t of gateExamples)if(!inWindow(t))raw.push(t+transit);
 const obs=collect(raw),out=fit(obs.hist);
 packet={...obs,...out,example:trial(obs.hist,70)};return packet;
}
export const endStages=["nsIso","nsGate","nsFront","nsHH1","nsHH2","nsTable","nsSelect","nsOuter","nsInner","nsFold","nsExit","nsMono","nsMirror","nsWaist","nsTarget","nsNucleus","nsLevel","nsPair","nsDrive","nsPrompt","nsDecay","nsPhase","nsBeat","nsReturn","nsWave","nsPixel","nsCascade","nsEvent","nsReject","nsWindow","nsStack","nsHist","nsModel","nsSearch","nsRefine","nsEnergy","nsScale","nsClose"];

const up=unit([-.26,.79,1]),side=unit([-.09,.27,1]),direct=Z,over=unit([-.13,.98,.23]);
const front=unit([-.97,.21,.43]),tilted=unit([.44,.72,1]),line=unit([-.56,.49,1]),back=unit([.8,.36,.57]);
const rails=[
 [4,2.2,up],[13,5.2,up],[23,6.1,side],[35.4,1.69,side],[36.061,.343,direct],
 [37.07,1.91,line],[38.69,1.29,over],[39.164,.411,tilted],[39.24,.216,direct],
 [39.29,.236,direct],[39.38,.267,side],[39.66,.557,tilted],[41.54,1.4,side],
 [42.53,1.68,side],[44.948,.387,line],[45,.00124,front],[45,.000267,side],
 [45,.000186,direct],[45,.000192,direct],[45,.000172,side],[45,.000186,side],
 [45,.000166,direct],[45,.000193,direct],[45,.000203,direct],[45.052,.287,line],[45.481,.163,line],
 [45.521,.012,side],[45.524,.016,direct],[45.529,.048,side],[45.529,.052,side],
 [45.529,.051,direct],[45.529,.052,direct],[45.529,.052,direct],[45.529,.054,direct],
 [45.529,.048,direct],[45.529,.053,direct],[45.529,.048,direct],[45.529,.055,direct],[45.25,1.18,tilted]
];
const vias={
 0:[[.47,8,7.6]],1:[[.43,16,1.36],[.73,19.5,7.73]],2:[[.23,27.49,6.3],[.41,28.97,.59],[.56,29.66,2.22],[.79,33,6.6]],
 3:[[.48,h1.s,.258]],4:[[.31,h2.s,.286],[.7,36.51,1.52]],5:[[.54,38.37,2.61]],
 6:[[.53,39.126,.949]],7:[[.21,col.s,.114],[.72,col.s+.019,.157]],
 8:[[.43,b1.s,.106],[.78,b1.s+.024,.173]],9:[[.4,b2.s,.144],[.78,b2.s+.009,.136]],
 10:[[.47,exit.s,.134]],11:[[.4,40.11,1.28],[.73,40.94,2.33]],
 12:[[.49,glass.s,1.074]],13:[[.28,43.12,2.61],[.78,44.731,.899]],
 14:[[.28,45,.085],[.68,45,.0071]],15:[[.57,45,.00034]],
 23:[[.36,45,.0016],[.74,45,.037,side]],24:[[.43,45.266,.886],[.78,45.412,.36]],
 25:[[.45,45.516,.073,front],[.81,45.52,.018]],37:[[.44,45.512,.169,back],[.72,45.411,.71]]
};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:endPort(45.25),distance:1.18,direction:tilted};
function camera(i,f){
 const A=rails[i],B=rails[i+1];
 const k=[[0,...A],...(vias[i]||[]),[1,...B]].map(([u,x,d,t])=>[u,[x,0,0],Math.log(d),t||unit(mix(A[2],B[2],u))]);
 const a=pose(f,k),s=a.focus[0],focus=endPort(s);
 return {s,focus,point:focus,direction:a.direction,distance:Math.exp(a.distance)};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),data=result(),cam=camera(i,f);
 const gate=i===28?open*t:open,upper=i===28?320:i===29?320-20*t:close;
 const samples=i===28||i===29?gateExamples.map(x=>({x,accept:inWindow(x,gate,upper)})):null;
 const received=i===27&&5*t>=risingEdge,nHits=data.hits.length;
 const m=i===30?Math.floor(t*nHits):i>30?nHits:received?1:0;
 const hit=m>0?data.hits[m-1]:null;
 const time=i===20?t*tau:i===21?t*period/2:i===22?lerp(period/2,period,t):i===23?lerp(period,2*period,t):i===24?2*period:i===31?lerp(open,close,t):i===35?t*data.best.period:i===1?t*isolation:hit?.t||0;
 const highlight=i===30&&hit?binOf(hit.t):i===31?Math.min(n-1,Math.floor(n*t)):-1;
 const grid=i===33?data.sweep:i===34?data.fine:null;
 const steps=grid?1+Math.round((grid.length-1)*Math.min(1,t/(i===34?.91:1))):0;
 const best=grid?grid.slice(0,steps).reduce((a,b)=>a.err<=b.err?a:b,i===34?data.sweep.reduce((a,b)=>a.err<=b.err?a:b):grid[0]):null;
 const fit=grid?i===34&&t>.91?best:grid[steps-1]:i>=35?data.best:data.example;
 const photonS=i>=23&&i<=25?Math.min(cam.s,face+.00094):null;
 const absorbed=i===25&&photonS>=face+.00094;
 const carriers=i===26?Math.round(1+22*(Math.exp(3*t)-1)/(Math.exp(3)-1)):absorbed?1:0;
 return {stage,i,f,t,...cam,time,gate,upper,samples,data,m,hit,fit,steps,best,highlight,received,photonS,absorbed,carriers,
  theta:phase(time),q:intensity(time,split,i===21||i===22?1:contrast)};
}
