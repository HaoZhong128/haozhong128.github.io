import {LI,kicks,largeRing as ring,offsetAt,optics,trackAt,invariant,sampleMIK,turnGain,turnLoss,nanoWorld,nanoDirection} from './maxiv-large-orbit.js';
import {TAU,unit,ease,lerp,clamp,mix,yaw} from './maxiv-time.js';
const near=[-.24,1,.55],cut=[-.26,.86,.75],up=[-.11,1,.29],across=[-.1,.41,1],front=[-1,.19,.12],top=unit([-.08,1,.26]),out=[-.27,.75,1];
const {ip,mik,C,L}=LI,nano=2*C+2*L;
// Each row sets the next anchor at an unwrapped station in the same
// ring. Long trips rise over the actual accelerator, then descend.
const frames=[
 ['start',ip,.145,near],['blade',2.32,.33,up,.48],['bpm',2.55,.31,cut],
 ['quad',2.93,.37,near,.54],['match',3.406,.63,near,.82],['soft',4.17,1.36,up],
 ['unit',8.37,3.15,cut,5.2],['chrom',12.35,.75,near,3.84],
 ['five',20.49,6.75,near,12],['out',24.1,2.64,cut,5.6],
 ['ls2',27.94,1.52,near,4],['tube',28.23,.18,front,.82],
 ['wire',mik,.102,front],['notch',mik,.096,front],['kick',mik,.167,up],
 ['train',mik+.38,.81,near],['lap',C+26,2.02,near,265],
 ['return',C+mik,.187,front,2.78],['damp',C+mik,.122,front],
 ['buckets',C+mik,265,top],['refill',C+mik,265,top],
 ['cell',C+2*L+3.4,2.29,cut,265],['beta',C+2*L+8.4,2.92,near,5.7],
 ['eta',C+2*L+14.69,3.88,up,6.15],['close',C+3*L,3.55,near,13.5],
 ['copper',C+3*L+5.08,.31,front,5.8],['neg',C+3*L+5.18,.091,front],
 ['wall',C+3*L+5.52,.61,cut],['loss',C+3*L+8.3,2.48,near,3.41],
 ['passive',C+12*L+21.126,.97,cut,265],['flat',C+12*L+21.126,.79,across],
 ['length',C+12*L+21.51,.44,up],['rf',C+15*L+20.96,1.34,cut,265],
 ['gain',C+15*L+21.32,1.06,across],['balance',C*2+21.3,265,top,265],
 ['ports',C*2+21.3,265,top],['select',nano-1.13,2.73,cut,265],
 ['spot',nano-1.037,.122,front],['rows',nano-.999,.26,near],
 ['period',nano-.945,.109,up],['slip',nano-.873,.15,up],
 ['harmonic',nano-.693,.32,up],['add',nano+.999,1.18,near,2.44],
 ['drift',nano+3.406,2.12,cut,3.1],['bend',nano+3.856,.42,up,1.3],
 ['exit',nano+4,2.2,out]
];
const index=Object.fromEntries(frames.map(([key],i)=>[key,i]));
export const largeStages=frames.slice(1).map(([key])=>'r3-'+key);
export const largeEntry={focus:[ip,0,.0135],direction:unit(near),distance:.145};
export const largeEnd={focus:nanoWorld([4,0,0]),direction:nanoDirection(unit(out)),distance:2.2};
const vectors=frames.map(([key,s,d,v])=>d>250?top:key==='exit'?largeEnd.direction:yaw(ring.frame(s).theta,unit(v)));
export function interference(n,delta){
 // Fractional energy offset around the fifth harmonic.
 const x=5*Math.PI*delta;
 return Math.abs(Math.sin(x))<1e-10?(n/111)**2:(Math.sin(n*x)/(111*Math.sin(x)))**2;
}
export function nanoX(l){
 if(Math.abs(l)>=.999)return 0;
 const t=TAU*(l+.999)/LI.period;
 return LI.amplitude*Math.cos(t)*ease(l,-.999,-.99)*(1-ease(l,.99,.999));
}
export function nanoTangent(x,d,scale=4700){
 const h=1e-7,dx=(nanoX(x+h)-nanoX(x-h))/(2*h);
 return nanoWorld([x+d,0,-scale*(nanoX(x)+d*dx)]);
}
export function trainSample(f){
 // 3 m per slot, ten bunches. Zoom out before the second bunch
 // arrives. Only the camera lingers on MIK, never the train.
 const head=mik+(9*C/176+.38)*ease(f,.12,.89);
 const samples=kicks.map((k,j)=>{
  const s=head-j*C/176;
  return {j,s,...trackAt(s,j),passed:s>=mik-1e-10};
 });
 return {head,samples,last:samples.filter(q=>q.passed).length-1};
}
export function fortify(f){
 // Time is segmented. A final partial pulse closes the demonstration
 // exactly at 300 mA. Currents are model values, not live diagnostics.
 const dt=clamp(f/.6)*600,refill=clamp((f-.6)/.4),shots=Math.min(20,Math.floor(refill*20+1e-8));
 return {dt,refill,shots,current:Math.min(300,300*Math.exp(-dt/57600)+shots*300*.95/LI.T)};
}
const zoom=(a,b,t)=>a*Math.pow(b/a,t);
export function largeState(id,f){
 const key=id.slice(3),i=index[key];
 if(!id.startsWith('r3-')||!i)return null;
 const a=frames[i-1],b=frames[i];f=clamp(f);
 const u=ease(f),sky=b[4]>250,lo=sky&&a[2]<250,hi=sky&&b[2]<250;
 const q=sky?ease(f,lo?.34:0,hi?.66:1):u;
 const s=lerp(a[1],b[1],q),loc=s%C,ls=Math.floor(loc/L)+1,v=loc%L,sourceX=s-nano;
 const peak=b[4]||Math.max(a[2],b[2]);
 const train=key==='train'?trainSample(f):null;
 const head=train?train.head:key==='lap'?s+9*C/176*(1-q):s;
 const distance=train?zoom(zoom(a[2],6.5,ease(f,0,.25)),b[2],ease(f,.84,1)):sky?zoom(zoom(a[2],265,lo?ease(f,0,.45):1),b[2],hi?ease(f,.55,1):0)
  :zoom(a[2],b[2],u)*Math.pow(Math.max(1,peak/Math.max(a[2],b[2])),4*u*(1-u));
 const wide=ease(distance,71,252),direction=unit(mix(unit(mix(vectors[i-1],vectors[i],u)),top,wide));
 const injection=i<=index.damp,k=kicks[0],t=(head-mik)*LI.T/C,g=sampleMIK(t);
 const initial=injection?trackAt(s):{x:0,xp:0};
 const dwell=key==='damp',decay=dwell?Math.exp(-5*u):injection?1:0;
 const pre=key==='wire'||key==='notch'||key==='kick';
 const x=dwell?initial.x*decay*Math.cos(6*TAU*u)*(1-ease(u,.85,1)):initial.x;
 const xp=pre?lerp(k.before,k.after,key==='kick'?u:0):initial.xp*decay;
 const onID=i>=index.rows,periods=clamp((sourceX+.999)/LI.period,0,111);
 const electron=onID?nanoElectron(sourceX):offsetAt(s,x*.001);
 const photon=nanoWorld([sourceX,0,0]);
 const point=mix(electron,photon,ease(sourceX,3.7,4)),focus=mix(point,ring.centre,wide);
 const buckets=key==='buckets'?1+Math.floor(175*u):176;
 const strength=key==='passive'?u:i>index.passive?1:0;
 return {key,stage:id,f,i:i-1,u,q,s,loc,v,ls,sourceX,focus,distance,direction,point,wide,
  x,xp,train,head,injection,dwell,decay,currentAngle:k.before,action:invariant(x,xp),t,g,
  electron,photon,periods,onID,slip:5*LI.lambda*periods,buckets,
  ...fortify(key==='refill'?f:0),...optics(v),loss:turnLoss(loc),gain:turnGain(loc),
  strength,phase:key==='flat'?lerp(-.5,.5,u):0,stretch:key==='length'?1+u:1};
}
// The true excursion is 0.809 µm. Only the 3D horizontal displacement
// is enlarged. Ring coordinates, pole pitch and plotted amplitude stay SI.
export function nanoElectron(x){
 return Math.abs(x)<=.999?nanoWorld([x,0,-nanoX(x)*4700]):ring.at(2*L+x);
}
