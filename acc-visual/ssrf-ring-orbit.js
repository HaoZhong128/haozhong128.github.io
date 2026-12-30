import {TAU,add,mul,yaw,clamp,ease,lerp} from './ssrf-time.js';
// Shanghai, post-2019. CCW with +X downstream, -Z towards the ring
// centre. Origin on the closed orbit at the exit of thin septum 1.
const C=431.9893,E=3.5,h=720,T=C/.299792458,rf=h*1000/T,gamma=3500/.51099895;
const O=1.1,bend=TAU/40,brho=E/.299792458,field=1.27,high=2.29;
const rho=brho/field,Lb=bend*rho,quarter=C/4,cell=(quarter-5.5)/5;
const wrap=(s,m=C)=>(s%m+m)%m,tag=n=>String(n).padStart(2,'0');
const baseline=i=>(i-1)*cell+5.5*Math.floor((i-1)/5)+((i-1)%5?2.75:0)-O;
export const ssrfMagnets=[],ssrfMonitors=[],ssrfStraights=[];
function addMag(s,type,name,l,k=0,extra={}){
 s=wrap(s);ssrfMagnets.push({type,name,s,l,a:s-l*.5,b:s+l*.5,k,...extra});
}
// Approximate the two reflected half-cells from Fig. 1 of Liu et al.
// The central sextupole gives way to the short straight in C03/C13.
for(let i=1;i<=20;i++){
 const a=baseline(i),b=baseline(i+1),x=a+((i-1)%5===0?2.75:0),m=x+.5*cell;
 const hb=i===3||i===13;
 ssrfStraights.push({n:i,s:wrap(a),name:'ID'+tag(i),l:(i-1)%5?6.5:12});
 if(hb)ssrfStraights.push({n:i+.5,s:m,name:'SS'+tag(i),l:1.89});
 if(i===11||i===16)for(const j of [-1,0,1])addMag(a+.526*j,'Q','Q'+tag(i)+'W',j?.229:.368,j?-1:1,{slot:i,twin:true});
 for(const k of [1,-1]){
  const z=v=>m+k*(v-cell*.5),slot={slot:i,hb};
  const p=hb?6.755:7.353;
  addMag(z(p),'B',k===1?'B1':'B2',hb?bend*brho/high:Lb,0,{...slot,field:hb?high:field});
  const q=hb?[3.418,4.522,5.818,7.745,8.967]:[3.418,4.522,5.818,8.537,9.877];
  const s=hb?[4.054,5.227,8.384]:[4.054,5.227,9.176];
  q.forEach((v,j)=>addMag(z(v),'Q','Q'+(k===1?j+1:10-j),[.302,.596,.318,.304,.297][j],[ -1,1,-1,-1,1 ][j],slot));
  s.forEach((v,j)=>addMag(z(v),'S','S'+(k===1?j+1:7-j),.189,j===1?1:-1,slot));
  for(const v of [3.068,5.533,hb?7.357:8.213])ssrfMonitors.push(wrap(z(v)));
 }
 if(!hb)addMag(m,'S','S4',.182,1,{slot:i});
 ssrfMonitors.push(m-(hb?1.063:.198));
}
ssrfMagnets.sort((a,b)=>a.s-b.s);
const B=ssrfMagnets.filter(m=>m.type==='B'),first=B[0].s;
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const sections=[];let last=0,t=0,p=[0,0,0];
function span(l,k=0){
 sections.push({s:last,t,p,k});
 p=add(p,mul(axis(t+.5*k*l),k?2*Math.sin(.5*k*l)/k:l));t+=k*l;last+=l;
}
for(const m of B){span(m.a-last);span(m.l,-m.field/brho);}
span(C-last);
function frame(s){
 const z=wrap(s);let j=0,k=sections.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sections[h].s)j=h;else k=h;}
 const m=sections[j],l=z-m.s,a=m.t+m.k*l;
 return {p:add(m.p,mul(axis((m.t+a)/2),m.k?2*Math.sin(.5*m.k*l)/m.k:l)),theta:a,t:axis(a),n:normal(a),field:-m.k*brho};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const ssrfRing={C,at,dir,frame,centre:mul(at(C/2),.5)};
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}

const source=B[4].s;
export const laueWorld=v=>add(at(source),laueDirection(v));
export const laueDirection=v=>yaw(frame(source).theta,v);
export const ssrfKickers=[-6,-2.8,.6,3.8].map((s,i)=>({s,name:'KIK'+(i+1),l:.6,pol:i===1||i===2?-1:1}));
const ss=n=>ssrfStraights.find(d=>d.n===n).s;
const R=ss(6);
export const ssrfRF=[R-3.04,R,R+3.04];
export const ssrfIDs=[],ssrfPorts=[];
function id(n,type,mm,l,d=0,port='',cant=0){
 const s=ss(n)+d,name='BL'+tag(Math.floor(n))+port;
 const t=dir(s),p=at(s);
 ssrfIDs.push({port:n,name,s,l,type,mm,n:Math.round(l*1000/mm),p,t,d});
 if(!ssrfPorts.some(q=>q.name===name))ssrfPorts.push({name,s,p,t:yaw(cant*.001,t),type:'ID'});
}
id(2,'IVU',22,2,-1.45,'U1',3);id(2,'CPMU',20,2.2,1.45,'U2',-3);
id(3,'EPU',200,4.4,0,'U');
id(4,'IVU',22,1.88,-1.45,'U',4);id(4,'W',80,1.68,1.45,'W',-4);
id(5,'IVU',22,2.6,0,'U');
for(const k of [7,9]){
 id(k,'EPU',58,2.32,-1.27,'U');id(k,'EPU',k===7?90:148,2.34,1.27,'U');
}
id(8,'EPU',100,4.3,0,'U1');
id(10,'IVU',20,2.1,-1.49,'U1',3);id(10,'IVU',22,2.1,1.49,'U2',-3);
id(11,'IVU',20,3.6,-3.255,'U');
// BL12SW has 45 main poles. The cryostat is substantially longer than the magnetic array.
id(12,'SCW',48,1.08,0,'SW');
const wiggler=ssrfIDs.at(-1);
wiggler.n=wiggler.l*1000/wiggler.mm;
id(13,'IVU',20,4.5,0,'U');id(13.5,'W',100,1.5,0,'SSW');
id(14,'W',80,1.7,0,'W1');id(15,'IVU',25,2.7,0,'U1');
id(16,'IVU',26,3.6,-3.255,'U1',3);id(16,'CPMU',18,3.6,3.255,'U2',-3);
id(17,'CPMU',20,3.7,0,'UM');id(18,'IVU',25,2.7,0,'U1');
id(19,'IVU',20,2.2,-1.47,'U1',3);id(19,'IVU',20,2.2,1.47,'U2',-3);
id(20,'IVU',24,2.1,-1.48,'U1',3);id(20,'EPU',60,1.9,1.48,'U2',-3);
for(const n of [1,2,3,4,6,9,11,13,14,16,17,18]){
 const {s,hb}=B[2*n-2];
 ssrfPorts.push({name:'BL'+tag(n)+(hb?'HB':n===16?'B1':'B'),s,p:at(s),t:dir(s),type:'BM'});
}
ssrfPorts.push({name:'BL03SSID',s:ss(3.5),p:at(ss(3.5)),t:dir(ss(3.5)),type:'LCS'});

const eps=4.22e-9,spread=.00111,coupling=.01,tune=22.222;
// Interpolated envelope anchors, not a fitted optics solution.
const knots=[[0,3.6,2.5,.11],[3.41,6.9,6.1,.16],[4.522,15.8,4.25,.16],[5.81,4.41,13,.072],[7.353,1.52,12.4,.045],[8.537,5.48,6.7,.121],[9.877,18.3,4.8,.288],[cell*.5,18.04,4.1,.313]];
function table(x,j){
 let k=0;while(k<knots.length-2&&x>knots[k+1][0])k++;
 const a=knots[k],b=knots[k+1];return lerp(a[j],b[j],ease(x,a[0],b[0]));
}
export function optics(s){
 const z=wrap(s+O),v=z%quarter,d=Math.min(v,quarter-v),x=Math.max(0,d-2.75);
 const k=Math.min(x%cell,cell-x%cell),twin=Math.abs(z-2*quarter)<9||Math.abs(z-3*quarter)<9;
 let bx=table(k,1),by=table(k,2),eta=table(k,3);
 if(d<9){
  const h=1-ease(d,5.9,9),w=d-3.255;
  bx=lerp(bx,twin?10.3+w*w/3.5:10.2+d*d/10.2,h);
  by=lerp(by,twin?1.8+w*w/1.8:6.1+d*d/6.1,h);
  eta=lerp(eta,.139,h);
 }
 if(Math.floor(z/quarter)%2===0&&d>quarter*.5-6.8){
  const a=quarter*.5-d,u=1-ease(a,2.21,6.8);
  bx=lerp(bx,9.2+a*a/9.2,u);by=lerp(by,4.12+a*a/4.12,u);eta=lerp(eta,.22,u);
 }
 const d12=Math.abs(wrap(s)-ss(12));if(d12<9.64)eta=lerp(.068,eta,ease(d12,2.8,9.64));
 return {bx,by,eta,sx:1e6*Math.sqrt(eps*bx+(eta*spread)**2),sy:1e6*Math.sqrt(eps*by*coupling)};
}
export const pulsePower=t=>Math.cos(Math.PI*clamp(t,-1900,1900)/3800);
export function bump(s){
 const x=Math.abs(wrap(s+O+C/2)-C/2),integral=v=>v<-.3?0:v>.3?v:(v+.3)**2/1.2;
 return 14.5*(1-(integral(x-1.7)-integral(x-4.9))/3.2);
}
export function track(s){
 const w=optics(s),g=pulsePower(s*T/C),stored=bump(s)*g;
 const turn=Math.round(s/C),ds=s-turn*C;
 const d=clamp(Math.abs(ds)/6.54);
 const x=stored+10*lerp(1,Math.sqrt(w.bx/optics(0).bx),d*d)*Math.cos(TAU*tune*(turn+ds*d/C));
 return {x,g,bump:stored,p:offset(s,-.001*x),stored:offset(s,-.001*stored)};
}
const loss=1700,voltage=4500,phi=Math.PI-Math.asin(loss/voltage),H=R+4.836;
const scwLoss=43.3/.300; // keV per electron from the measured-line design example, kW/A
export function budget(s){
 const z=wrap(s),gain=ssrfRF.reduce((a,r)=>a+loss/3*ease(z,r-.136,r+.136),0);
 const spent=B.reduce((a,b)=>a+(loss-scwLoss)*b.field/(36*field+4*high)*clamp((z-b.a)/b.l),0)+scwLoss*clamp((z-wiggler.s)/wiggler.l+.5);
 return {gain,spent,balance:gain-spent};
}
export const fill=[0,...Array.from({length:500},(_,j)=>110+j)];
export const critical=B=>.665*B*E*E;
export function spectrum(Eph,B=high){
 // Closed approximation to F(x) = x ∫ₓ^∞ K_{5/3}(t)dt, normalized.
 const x=Math.max(.00001,Eph/critical(B)),q=x**(2/3),y=x**(4/3);
 return 2.15*x**(1/3)*(1+3.06*x)**(1/6)*(1+.884*q+.471*y)/(1+1.64*q+.974*y)*Math.exp(-x);
}
export const photon=(d,x=0,angle=0)=>{
 const f=frame(source+x);return add(f.p,mul(yaw(angle,f.t),d));
};
export const SSRF={C,E,T,h,rf,gamma,brho,rho,field,high,B,quarter,source,R,H,first,loss,voltage,phi,tune,O,cell,spread,eps,coupling,Lb};

/** Inverse Compton kinematics in the electron–laser plane. All energies in MeV.
 *  Incident angle is measured in degrees from +t, observation angle in radians.
 *  Keep the difference 1−β in a numerically stable form at 3.5 GeV. */
const E0=1000*E,k0=.00123984198433/10640,beta=Math.sqrt(1-1/gamma**2);
const D=a=>1/(gamma**2*(1+beta))+2*beta*Math.sin(a/2)**2;
export function compton(angle,theta=0){
 const a=angle*TAU/360;
 return E0*k0*D(a)/(E0*D(theta)+2*k0*Math.sin((a-theta)/2)**2);
}
const interaction=ss(3.5),incident=[20,90,160,180];
export function slegs(f){
 // Separate, time-compressed examples. The 180° path has a distinct optical feed.
 const w=4*clamp((f-.19)/.81),j=Math.min(3,Math.floor(w)),r=w-j,headOn=j===3;
 const a=incident[j],arm=headOn?160:j?lerp(incident[j-1],a,ease(r,0,.22)):a;
 const angle=headOn?180:arm,t=clamp((r-.22)/.78),s=(t-.5)*.46;
 const p=at(interaction),v=dir(interaction),incoming=yaw(-angle*TAU/360,v);
 const live=r>=.22&&r<.999,after=live&&s>=-1e-11;
 return {p,v,arm,angle,headOn,t,s,incoming,live,after,energy:compton(angle),
  electron:add(p,mul(v,s)),laser:add(p,mul(incoming,Math.min(0,s))),
  photon:after?add(p,mul(v,Math.max(0,s))):null};
}

const lambda=wiggler.mm*.001,K=.934*4.2*wiggler.mm*.1,k=TAU/lambda,amp=K/(k*gamma);
export const scw={s:wiggler.s,l:wiggler.l,period:lambda,K,amp,field:4.2,scale:420,scwLoss};
export function wiggle(x){
 // Central periods model the trajectory in a sinusoidal vertical field.
 // Smooth end envelopes match the straight orbit. Not an end-pole field map.
 const w=clamp((scw.l*.5-Math.abs(x))/lambda),g=w*w*(3-2*w);
 const dg=-Math.sign(x)*6*w*(1-w)/lambda,c=Math.cos(k*x),d=Math.sin(k*x);
 const z=amp*g*c,slope=amp*(dg*c-k*g*d);
 return {x,z,slope,field:scw.field*g*c,p:offset(scw.s+x,scw.scale*z)};
}
export function wiggleRay(x,d){
 const w=wiggle(x);
 return offset(scw.s+x+d,scw.scale*(w.z+d*w.slope));
}
