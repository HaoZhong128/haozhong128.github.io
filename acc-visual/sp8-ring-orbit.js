import {TAU,add,mul,yaw,clamp,ease,lerp} from './sp8-time.js';
// Counter-clockwise 8 GeV lattice. +X forward and -Z inward at the
// exit of the pulsed septum, 0.90 m from the C01 straight centre.
const C=1435.948,cell=C/48,quarter=C/4,E=8,h=2436,T=C/.299792458,rf=h*1000/T,gamma=8000/.51099895;
const bend=TAU/88,rho=39.2718,Lb=bend*rho,brho=E/.299792458,field=brho/rho,O=.90;
const wrap=(s,m=C)=>(s%m+m)%m,baseline=n=>(n-1)*cell-O,tag=n=>String(n).padStart(2,'0');
export const sp8Magnets=[],sp8Monitors=[],sp8Stations=[],sp8Straights=[];
function addMag(s,type,name,l,k=0,extra={}){
 s=wrap(s);sp8Magnets.push({type,name,s,l,a:s-l*.5,b:s+l*.5,k,...extra});
}
// The four straight cells replace 4 of 48 DBA slots. Around each
// magnet-free region, the innermost triplets become matching sextets.
for(let i=1;i<=48;i++){
 const n=(i-1)%12+1,x=baseline(i);
 if(n===6){
  const s=x+cell*.5,j=i+1;
  sp8Straights.push({n:j,s,name:'LSS-'+('ABCD'[Math.floor(i/12)]),l:30});
  for(const k of [-1,1])for(const z of [.28,.86,1.55])sp8Monitors.push(s+k*(cell*.5-z));
  if(i===42)for(const k of [-1,1])for(const j of [-1,0,1])addMag(s+k*4.9+j*.81,'Q','Q-LSS-D',j?.387:.59,j?-1:1);
  continue;
 }
 if(n!==7)sp8Straights.push({n:i,s:wrap(x),name:'C'+tag(i),l:7});
 const match=n===5||n===7;
 const normal=[
  [3.57,.35,-1],[4.98,.97,1],[6.81,.51,-1],
  [12.62,.41,-1],[14.16,.51,1]
 ];
 for(const k of [-1,1]){
  const z=v=>x+(k===1?v:cell-v);
  const m=match&&((n===5&&k===-1)||(n===7&&k===1));
  const a=m?[[.24,.35,1],[1.01,.51,-1],[1.88,.51,1],[3.34,.41,-1],[4.94,.97,1],[6.81,.51,-1],...normal.slice(3)]:normal;
  addMag(z(9.67),'B',k>0?'B1':'B2',Lb,0,{slot:i,match});
  a.forEach(([s,l,p],j)=>addMag(z(s),'Q','Q'+(k>0?j+1:(match?13:10)-j),l,p,{slot:i,match}));
  for(const [j,s] of [4.102,6.166,13.452].entries())addMag(z(s),'S','S'+(k>0?j+1:7-j),.267,j!==1?1:-1,{slot:i,match});
  for(const s of [3.033,7.56,11.901])sp8Monitors.push(wrap(z(s)));
  if(m)addMag(z(-2.03),'S','SCT',.214,-1,{slot:i,match});
 }
 addMag(x+.5*cell,'S',match?'SF-LSS':'S4',.264,1,{slot:i,match});
}
sp8Magnets.sort((a,b)=>a.s-b.s);
const B=sp8Magnets.filter(m=>m.type==='B'),first=B[0].s;
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const sections=[];let last=0,t=0,p=[0,0,0];
function span(l,k=0){
 sections.push({s:last,t,p,k});
 p=add(p,mul(axis(t+.5*k*l),k?2*Math.sin(.5*k*l)/k:l));t+=k*l;last+=l;
}
for(const m of B){span(m.a-last);span(Lb,-1/rho);}
span(C-last);
function frame(s){
 const z=wrap(s);let j=0,k=sections.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sections[h].s)j=h;else k=h;}
 const m=sections[j],l=z-m.s,a=m.t+m.k*l;
 return {p:add(m.p,mul(axis((m.t+a)/2),m.k?2*Math.sin(.5*m.k*l)/m.k:l)),theta:a,t:axis(a),n:normal(a),field:-m.k*brho};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const sp8Ring={C,at,dir,frame,centre:mul(at(C/2),.5)};
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
const source=baseline(35);
export const nrsWorld=v=>add(at(source),nrsDirection(v));
export const nrsDirection=v=>yaw(frame(source).theta,v);
export const sp8Kickers=[-12.58,-3.456,1.656,10.78].map((s,j)=>({s,name:'BP'+(j+1),l:j===0||j===3?.32:.17,pol:j===0||j===3?1:-1}));
export const sp8RF=[];
for(const n of [2,14,26,38]){
 const s=baseline(n);
 sp8Stations.push({s,n});for(let j=0;j<8;j++)sp8RF.push(s+(j-3.5)*.72);
}
const R=sp8Stations[0].s;
const ss=n=>sp8Straights.find(d=>d.n===n).s;
export const sp8IDs=[];
function id(n,type,mm,count,d=0){
 const s=ss(n)+d;
 sp8IDs.push({port:n,name:'BL'+tag(n),s,l:mm*.001*count,type,mm,n:count,p:at(s),t:dir(s),d});
}
for(const [n,mm,count,t] of [[8,120,37,'W'],[10,28,128],[11,32,140],[16,40,112],[19,32,780],[20,26,173],[24,26,172,'F8'],[27,100,44,'F8'],[29,32,140],[35,20,225],[39,32,140],[40,36,125,'H'],[41,32,140],[44,32,140],[46,32,140],[47,32,140]])id(n,t||'IVU',mm,count);
for(let j=0;j<6;j++)id(7,j%2?'V8':'H8',100,j%2?20:26,3.335*(j-2.5));
for(const j of [-1,0,1])id(43,'IVU',19,260,j*9.78);
export const sp8Ports=sp8Straights.filter(q=>sp8IDs.some(m=>m.port===q.n)).map(({n,s})=>({name:'BL'+tag(n),s,p:at(s),t:dir(s),type:'ID'}))
 .concat(B.filter(b=>(b.name==='B1'?[1,2,4,14,38]:[8,12,14,16,19,32,40,44]).includes(b.slot)).map(b=>{const s=b.s-.68;return {name:'BL'+tag(b.slot)+b.name,s,p:at(s),t:dir(s),type:'BM'};}));

// Ordinary-cell optical values interpolate the published SPring-8
// ID/B1/B2 references. The LSS curves reflect matching and split triplets.
const eps=2.4e-9,spread=.0011,coupling=.002,tune=41.14;
const knots=[[0,31.2,5,.146],[3.57,32,7.34,.15],[5,35.95,8.67,.158],[6.81,9.66,24.14,.082],
 [8.99,2.9,28,.039],[10.22,.96,29.82,.034],[12.62,9.12,33.22,.131],[14.16,21.22,16.74,.255],
 [15,19.24,16.01,.262],[15.76,21.22,16.69,.255],[17.29,9.12,33.25,.131],[19.12,.86,31.4,.045],
 [19.56558,2.4,30.9,.059],[23.10558,9.66,24.14,.082],[24.93558,35.95,8.67,.158],[26.34558,32,7.34,.15],[cell,31.2,5,.146]];
function table(x,j){
 let k=0;while(k<knots.length-2&&x>knots[k+1][0])k++;
 const a=knots[k],b=knots[k+1];return lerp(a[j],b[j],ease(x,a[0],b[0]));
}
export function optics(s){
 const z=wrap(s+O),v=z%cell,d=Math.abs(z%quarter-cell*5.5),split=z>=3*quarter;
 let bx=table(v,1),by=table(v,2),eta=table(v,3);
 if(d<cell*.5+8.3){
  const m=1-ease(d,cell*.5,cell*.5+8.3);
  const beta=split?2.5:9.7,t=split?Math.abs((d+4.89)%9.78-4.89):d;
  bx=lerp(bx,split?16+t*t/4:34.5+d*d/34.5,m);
  by=lerp(by,beta+t*t/beta+(split?0:29*Math.exp(-((d-17.46)**2)/3.3)),m);
  eta=lerp(eta,split?.111:.153,m);
 }
 return {bx,by,eta,sx:1e6*Math.sqrt(eps*bx+(eta*spread)**2),sy:1e6*Math.sqrt(eps*by*coupling)};
}
export const pulsePower=t=>Math.cos(Math.PI*clamp(t,-4200,4200)/8400);
export function bump(s){
 const x=Math.abs(wrap(s+O+C/2)-C/2);
 if(x<2.556)return 12.4;
 if(x<5.24)return 12.4+(x-2.556)*.7;
 return Math.max(0,(11.68-x)*(12.4+2.684*.7)/(11.68-5.24));
}
export function track(s){
 const w=optics(s),g=pulsePower(s*T/C),stored=bump(s)*g;
 const x=stored+9.3*Math.sqrt(w.bx/optics(0).bx)*Math.cos(TAU*tune*s/C);
 return {x,g,bump:stored,p:offset(s,-.001*x),stored:offset(s,-.001*stored)};
}
// Dipole-only example, 8.91 MeV per turn from the storage-ring
// parameter sheet. The operating phase also depends on actual ID gaps.
const loss=8910,voltage=16000,phi=Math.PI-Math.asin(loss/voltage);
export function budget(s){
 const z=wrap(s),gain=sp8RF.reduce((a,r)=>a+loss/32*ease(z,r-.136,r+.136),0);
 const spent=B.reduce((a,b)=>a+loss/88*clamp((z-b.a)/b.l),0);
 return {gain,spent,balance:gain-spent};
}
const period=.02,nPeriods=225,L=period*nPeriods,photon=14.4125,wavelength=1.239841984e-9/photon;
const K=Math.sqrt(2*(2*gamma*gamma*wavelength/period-1)),peak=K/(.934*2);
export const lambda=(k,theta=0)=>.5*period*(1+k*k*.5+(theta*gamma)**2)/gamma**2;
export const grating=x=>Math.abs(Math.sin(Math.PI*x))<1e-9?1:(Math.sin(Math.PI*nPeriods*x)/(nPeriods*Math.sin(Math.PI*x)))**2;
export function oscillation(x,scale=1){
 const amp=K*period/(TAU*gamma),phase=TAU*clamp(x+.5*L,0,L)/period;
 // +Y up, +Z outwards. A negative electron travelling along +X
 // bends towards −Z in a positive By, exactly as in the arc dipoles.
 const z=amp*(Math.cos(phase)-1),slope=-K/gamma*Math.sin(phase);
 return {amp,z,slope,b:Math.abs(x)>L*.5?0:peak*Math.cos(phase),p:nrsWorld([x,0,z*scale])};
}
// Integrate 1−βx≈(1+K² sin²φ)/(2γ²) for a fraction of one period.
export const slip=u=>period*((1+K*K/2)*u-K*K*Math.sin(2*TAU*u)/(4*TAU))/(2*gamma**2);
// Complex field of N equal periods for one electron. The in-phase
// field is N units. Relative intensities below are normalized by N².
export function radiation(n=nPeriods,energy=photon,angle=0){
 const centre=1.239841984e-9/lambda(K,angle),delta=TAU*(energy/centre-1);
 const den=Math.sin(delta/2),v=Math.abs(den)<1e-12?n:Math.sin(n*delta/2)/den;
 const arg=(n-1)*delta/2,re=v*Math.cos(arg),im=v*Math.sin(arg);
 return {n,energy,centre,angle,delta,re,im,relative:(v/n)**2};
}
export function scan(i,u){
 const n=i===46?15+Math.round(210*u):nPeriods;
 const angle=i===49?(2*u-1)*30e-6:0;
 const energy=i===47?photon*(1+u/n):i===48?photon+.195*(1-2*u):1.239841984e-9/lambda(K,angle);
 return radiation(n,energy,angle);
}
// 11/29 of a 406-position grid. Choose bucket 0 for the isolated
// pulse and reserve 756 RF slots before the following train starts.
export const fill=[0,...Array.from({length:154},(_,j)=>756+j*6)];
export const SP8={C,E,T,h,rf,gamma,brho,rho,field,B,quarter,source,L,K,wavelength,peak,period,nPeriods,photon,R,first,loss,voltage,phi,tune,O,cell,spread,eps,coupling,Lb};
