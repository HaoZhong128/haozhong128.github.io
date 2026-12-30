// Aramis · Bernina. Optics and time-resolved diffuse scattering at a cubic R point.
import {TAU,rad,unit,add,sub,mix,mul,ease,lerp,clamp,pose} from './swiss-time.js';
export const dot=(a,b)=>a.reduce((v,x,j)=>v+x*b[j],0);
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const angle=(a,b,q)=>add(mul(a,Math.cos(q)),mul(b,Math.sin(q)));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],offset=.02,energy=9,wavelength=12.39841984/energy;
const theta=Math.asin(wavelength/(2*5.43102/Math.sqrt(3))),out=angle(X,Y,2*theta);
const gap=offset/Math.tan(2*theta),C0=142.3,C=C0+.00918;
const mirrors=[];
function node(id,x,d1){
 const m=mirrors.at(-1),d=m?.out||X,p=add(m?.p||[0,0,0],mul(d,(x-(m?.x||0))/d[0]));
 const t=unit(add(d,d1)),n=unit(sub(d1,d)),v={id,x,p,d,t,n,out:d1};
 mirrors.push(v);return v;
}
const c1=node('Si-1',98,out),c2=node('Si-2',98+gap,X);
const kv=node('KB-V',C0-3.35,angle(X,Y,.008)),kh=node('KB-H',C0-2.6,angle(kv.out,Z,.008));
const D=kh.out,H=unit(cross(D,Y)),V=cross(H,D);
const previous=x=>{for(let j=3;j>=0;j--)if(x>=mirrors[j].x)return mirrors[j];};
export function endPort(x){
 const m=previous(x);return m?add(m.p,mul(m.out,(x-m.x)/m.out[0])):[x,0,0];
}
export const endPath={at:endPort,dir:x=>previous(x)?.out||X,C,end:C,mirrors};
export const endWorld=p=>[...p],endDirection=p=>[...p];
const P=endPort(C),oap=add(P,mul(D,-.295)),pump=add(oap,mul(H,-.468));
const O1=92.5,O2=O1+offset/Math.tan(.006),gas=38.78,grating=42.5,slit=54.76;
const window1=C0-1.945,pick=C0-1.52,atten=C0-1.42,window2=C0-1.33;
export const BN={X,Y,Z,D,H,V,C0,C,P,c1,c2,kv,kh,mirrors,theta,oap,pump,O1,O2,gas,grating,slit,window1,window2,pick,atten};
// Re-index the symmetry-equivalent cubic R point to use the first axis as the (100) wafer normal.
const a=3.905,hkl=[2.5,3.5,1.5],r=wavelength/a,alpha=1.5*rad;
const twoTheta=2*Math.asin(.5*r*Math.hypot(...hkl)),S=angle(D,V,twoTheta);
const nx=Math.sin(alpha)-hkl[0]*r,ny=(Math.sin(alpha)-nx*Math.cos(twoTheta))/Math.sin(twoTheta);
const U=add(add(mul(D,nx),mul(V,ny)),mul(H,Math.sqrt(1-nx*nx-ny*ny)));
const g=mul(sub(S,D),1/r),u=unit(sub(g,mul(U,hkl[0]))),w=cross(U,u);
const W=angle(u,w,-Math.atan2(hkl[2],hkl[1])),J=cross(U,W);
const L=.1,det=add(P,mul(S,L)),A=unit(sub(U,mul(S,Math.sin(alpha)))),B=cross(S,A);
const mDir=unit(sub(S,mul(J,.5*r))),mx=dot(mDir,A)*L/dot(mDir,S),my=dot(mDir,B)*L/dot(mDir,S);
const horizon=-L*Math.tan(alpha);
export const pixel=(x,y,z=0)=>add(add(add(det,mul(A,x)),mul(B,y)),mul(S,z));
export const crystal=(x,y,z)=>add(add(add(P,mul(U,x)),mul(W,y)),mul(J,z));
export const STO={a,hkl,wavelength,S,U,W,J,A,B,L,det,twoTheta,mx,my,mDir,horizon,alpha};
const freq=.78,decay=1.73,release=1.36,step=.48e-3;
export const dynamics={freq,decay,release,step};
const gate=t=>t>0?1-Math.exp(-t/.074):0;
const slow=t=>t>0?gate(t)*(1-Math.exp(-t/release)):0;
const amp=t=>t>0?gate(t)*Math.exp(-t/decay):0;
export const response=(t,f=freq)=>1-.18*slow(t)+.165*amp(t)*Math.sin(TAU*f*t);
export const control=t=>1+.028*slow(t);
const cells=[];
for(let j=-27;j<=27;j++)for(let k=-11;k<=11;k++){
 const x=step*k,y=step*j+my/2,ok=x>horizon;
 const dR=Math.hypot(x,y),dM=Math.hypot(x-mx,y-my);
 const roi=!ok?-1:dR<.00224?1:dM<.00355?2:x>.0035&&Math.abs(y-my/2)<.002?0:3;
 const pR=Math.exp(-.5*(dR/.00088)**2),pM=Math.exp(-.5*(dM/.0017)**2);
 cells.push({x,y,p:pixel(x,y),roi,pR,pM});
}
export const bins=cells;
export function frame(t,on,index=0,f=freq){
 const r=on?response(t,f):1,m=on?control(t):1;
 const I0=1+.154*Math.cos(index*1.35+.23+(on?.92:0));
 const sums=[0,0,0],sizes=[0,0,0],pixels=[];
 for(let i=0;i<cells.length;i++){
  const {roi,pR,pM}=cells[i];
  const mean=71+I0*(roi<0?24:478*pR*r+211*pM*m);
  const value=Math.round(mean+.81*Math.sqrt(mean)*Math.sin(i*19.453+index*17.36+(on?2.9:.12)));
  pixels.push(value);
  if(roi>=0&&roi<=2){sums[roi]+=value;sizes[roi]++;}
 }
 const bg=sums[0]/sizes[0],integrals=sums.slice(1).map((n,i)=>(n-bg*sizes[i+1])/I0);
 return {pixels,I0,bg,r:integrals[0],m:integrals[1],sums,sizes};
}
// Spectral encoding. One illustrative pixel on the chirped optical
// probe labels 2 fs. The ionized foil attenuates the later colours.
// Only arrays of measured light and reference intensities reach the
// edge extractor. No mechanical step or nominal delay enters the fit.
export const clockScale=2;
export function timingSpectrum(fs,j=0){
 return Array.from({length:161},(_,k)=>{
  const dt=(k-80)*clockScale,reference=6700+2300*Math.exp(-.5*(dt/92)**2)+760*Math.sin(k*.28+j*.95);
  const transmission=1-.41/(1+Math.exp(-(dt-fs)/12));
  const counts=Math.round(reference*transmission+13*Math.cos(k*2.158+j*.62));
  return {k,reference,counts};
 });
}
export function pickEdge(image){
 const ratio=image.map(c=>c.counts/c.reference);
 const mean=a=>a.reduce((v,q)=>v+q,0)/a.length;
 const left=mean(ratio.slice(0,14)),right=mean(ratio.slice(-14)),half=.5*(left+right);
 if(left-right<.06)return null;
 const k=ratio.findIndex(v=>v<=half);
 if(k<=0)return null;
 const x=k-1+(ratio[k-1]-half)/(ratio[k-1]-ratio[k]);
 return {ratio,half,x,fs:clockScale*(x-80)};
}
export function shotProfile(fs,delay){
 const envelope=(u,d)=>Math.exp(-4*Math.LN2*(u/d)**2);
 return {fs,delay,ir:envelope(fs,150),xray:envelope(fs-delay,50)};
}
export function collect(f=freq){
 const rows=[];
 for(let j=0;j<=100;j++){
  const delay=(j-10)*.1,jitter=46*Math.sin(j*13.891+.19),actual=delay+.001*jitter;
  const timing=pickEdge(timingSpectrum(jitter,j)),dt=.001*timing.fs,t=delay+dt;
  const off=frame(actual,false,j,f),on=frame(actual,true,j,f);
  rows.push({j,delay,dt,t,timing,R:on.r/off.r,M:on.m/off.m,on,off});
 }
 return rows;
}
function trial(rows,f){
 let a=0,b=0,c=0,p=0,q=0;
 for(const row of rows){
  const x=slow(row.t),y=amp(row.t)*Math.sin(TAU*f*row.t),z=row.R-1;
  a+=x*x;b+=x*y;c+=y*y;p+=x*z;q+=y*z;
 }
 const det=a*c-b*b,A=(c*p-b*q)/det,B=(a*q-b*p)/det;
 const pred=t=>1+A*slow(t)+B*amp(t)*Math.sin(TAU*f*t);
 const err=Math.sqrt(rows.reduce((v,k)=>v+(k.R-pred(k.t))**2,0)/rows.length);
 return {f,A,B,pred,err};
}
export function fit(rows){
 const curve=Array.from({length:281},(_,j)=>trial(rows,.4+j*.0025));
 const best=curve.reduce((v,q)=>v.err<q.err?v:q);return {curve,best};
}
let cache;
export function result(){
 if(!cache){const rows=collect();cache={rows,...fit(rows)};}
 return cache;
}

export const endStages=["bnFlight","bnGas","bnSpectrum","bnSlit","bnMiddle","bnMirror","bnChange","bnDCM","bnBandwidth","bnTransport","bnKBV","bnKBH","bnWindow","bnTiming","bnFlux","bnIR","bnOAP","bnCollinear","bnCryo","bnCell","bnTiO","bnAFD","bnVariance","bnDelay","bnProbe","bnEwald","bnExit","bnPanel","bnHorizon","bnR","bnM","bnDark","bnNormalization","bnCorrect","bnSeries","bnMap","bnFit","bnDouble","bnClose"];
const up=unit([-.26,.79,1]),side=unit([-.13,.26,1]),line=unit([-.57,.47,1]),over=unit([-.18,1,.23]),tilt=unit([.32,.28,1]);
const panel=unit(add(mul(B,.244),mul(S,-1))),head=unit([-.94,.25,.38]),v=unit([-.47,.39,1]);
const board=pixel(0,my*.5),M=pixel(mx,my),aim=mix(P,board,.5);
const rails=[
 [4,2.2,up],[30,16,up],[40.74,4.25,side],[48,9,side],[60,11,line],[91,13.4,up],[94.2,5.95,side],[97.84,.748,side],
 [98.034,.152,Z],[98.28,1.07,side],[137.7,10.8,up],[139.29,1.21,side],[140.1,1.21,over],[140.647,.627,line],
 [140.826,.38,side],[141.5,1.49,up],[mix(pump,oap,.45),.87,over],[oap,.299,up],[P,.451,side],[P,.112,v],
 [P,.0172,v],[P,.0141,line],[P,.0177,v],[P,.0177,v],[P,.057,side],[P,.081,v],[P,.211,side],[aim,.279,side],
 [board,.149,panel],[board,.076,panel],[det,.037,panel],[M,.044,panel],[board,.068,panel],[board,.077,panel],
 [board,.069,panel],[board,.081,panel],[board,.098,panel],[board,.073,panel],[board,.085,panel],[P,1.041,line]
];
const vias={
 0:[[.34,10,10],[.68,21,22]],1:[[.33,35,8.71],[.68,gas,1.56]],2:[[.46,grating,1.5]],
 3:[[.51,slit,1.06]],4:[[.46,74,29]],5:[[.44,O1,2.33]],6:[[.4,O2,1.78],[.67,97.4,2.07]],
 7:[[.43,98,.139]],8:[[.4,98+gap,.11]],9:[[.22,102,8],[.55,118,39],[.86,133,21]],
 10:[[.42,138.5,2.96],[.71,kv.x,.898]],11:[[.48,kh.x,1.03]],12:[[.49,window1,.409]],
 13:[[.24,pick,.335],[.54,add(endPort(pick),mul(H,.049)),.288,over],[.77,add(endPort(pick),mul(H,.046)),.338,over]],14:[[.32,atten,.362],[.62,window2,.666]],
 15:[[.5,pump,1.264,unit([-.13,.87,.523])]],16:[[.42,oap,.7]],17:[[.47,C-.166,.539]],18:[[.46,P,.203]],
 19:[[.47,P,.047]],23:[[.59,P,.043]],24:[[.38,P,.023],[.71,P,.023]],26:[[.39,P,.308]],27:[[.4,aim,.315,Z],[.71,board,.229,unit([0,-.58,.93])]],
 30:[[.51,board,.064]],38:[[.32,board,.194,Z],[.68,aim,.492,side]]
};
export const endEntry={focus:endPort(4),distance:2.2,direction:up};
export const endEnd={focus:P,distance:1.041,direction:line};
function camera(i,f){
 const A=rails[i],B=rails[i+1];
 const k=[[0,...A],...(vias[i]||[]),[1,...B]].map(([u,x,d,t])=>[u,typeof x==='number'?endPort(x):x,Math.log(d),t||unit(mix(A[2],B[2],u))]);
 const a=pose(f,k),focus=a.focus,s=Math.min(C,focus[0]);
 return {s,focus,point:focus,direction:a.direction,distance:Math.exp(a.distance)};
}
export function endState(stage,f){
 const i=endStages.indexOf(stage);if(i<0)return null;
 f=clamp(f);const t=ease(f),data=result(),cam=camera(i,f);
 const j=i===13||i===33?Math.round(8+t*17):i===23?Math.round(6+8*t):i===24||i===32?14:i===34||i===35||i===37?Math.round(t*100):i<29?13:21;
 const row=data.rows[j],fit=i===36?data.curve[Math.round(280*t)]:data.best;
 const time=i===20?lerp(-.117,.167,t):i===21?t*2.56:i===22?t*4.26:row.t;
 const shot=shotProfile(i===24?lerp(-234,640,t):1000*Math.min(0,row.t),1000*row.t);
 return {stage,i,f,t,shot,...cam,data,row,fit,time,level:response(time),scale:Math.sqrt(response(time))};
}
