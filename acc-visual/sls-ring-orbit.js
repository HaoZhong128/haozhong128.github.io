import {TAU,add,mul,yaw,clamp,ease,lerp} from './sls-time.js';
// SLS 2.0 B069, clockwise from the exit of Y3. SI metres, radians,
// inward z positive. 12 equal arcs bracket 3 long, 3 medium and 6 short
// straights. The 2025 four-PM superbend configuration is used throughout.
const C=288,E=2.7,brho=E/.299792458,gamma=2700/.51099895,degree=TAU/360;
const h=480,T=C/.299792458,rf=h*1000/T,A=17.03,P=2.16,Z=2.38;
const wrap=(s,m=C)=>(s%m+m)%m;
const lengths=[12.71,4.31,6.55,4.31],straight=[],arcs=[];
export const slsMagnets=[],slsMonitors=[],slsSteerers=[];
const label=n=>String(n).padStart(2,'0');
const superArcs=[1,2,6,10];
const specs={
 BE:[.2425,1.76],VE:[.24,1],ANM:[.15,-.26],AN:[.14,-.24],VB:[.185,1],VBX:[.185,1],BN:[.405,3.48],BS:[.405,3.48],
 QP:[.1,0],QPH:[.14,0],QA:[.225,0],SOQ:[.192,0],SXQ:[.167,0]
};
function put(family,name,z,pol=0){
 const s=wrap(z),[l,degrees]=specs[family],type=degrees?'B':family.startsWith('Q')?'Q':'S';
 slsMagnets.push({family,name,type,s,l,pol,degrees,a:s-l/2,b:s+l/2});
}
let cursor=-Z-lengths[0]/2;
for(let j=0;j<12;j++){
 const n=j+1,l=lengths[j%4],kind=['L','S','M','S'][j%4];
 const z=cursor+l/2;
 straight.push({s:wrap(z),l,n,kind,name:label(n)+kind});
 cursor+=l;
 const s=cursor+A/2;arcs.push({s,n,a:cursor,b:cursor+A,bs:superArcs.includes(n)});
 function mount(f,x,pol=0){put(f,f+'-'+label(n)+'-'+(x<0?'a':'b')+Math.abs(x).toFixed(3),s+x,pol);}
 for(const r of [-1,1]){
  mount('BE',r*6.565);mount('SXQ',r*6.335);mount('VE',r*6.1175);mount('ANM',r*5.594);
  for(const x of [6.806,8.184])slsMonitors.push(s+r*x);
  [6.998,7.361,7.781,8.369].forEach((x,k)=>mount(k<2?'QP':'QPH',r*x,k%2?-1:1));
  [7.173,7.566,8.014].forEach((x,k)=>mount('SOQ',r*x,k%2?-1:1));
 }
 for(let k=-2;k<=2;k++){
  const d=k*P;
  mount(!k&&superArcs.includes(n)?'BS':'BN',d);
  for(const r of [-1,1]){
   mount(r*k===2?'VBX':'VB',d+r*.295);
   mount('SOQ',d+r*.524,-1);mount('AN',d+r*.885);
  }
  slsMonitors.push(s+d-.714);
  mount('SOQ',d-P*.5,1);
 }
 mount('SOQ',P*2.5,1);
 cursor+=A;
}
// 4 QA about Y3. Other centre doublets/triplets sit between sub-straights.
for(const [i,s] of [-1.64,-.69,.39,1.32].entries())put('QA','QA'+(i+1),s,i%2?1:-1);
for(const q of straight){
 if(q.kind==='M'){
  put('QP',q.name+'-1',q.s+1.917,1);put('QP',q.name+'-2',q.s+2.234,-1);
 }
 if(q.n===5||q.n===9)for(let j=-1;j<=1;j++)put(j?'QP':'QPH',q.name+'-Q'+(j+2),q.s+(q.n===5?-.78:.78)+.292*j,j?-1:1);
}
slsMonitors.push(-1.204,.893,straight[2].s+2.588,straight[6].s+2.588,straight[10].s+2.588,straight[4].s-.184,straight[8].s+.163);
slsSteerers.push(...slsMonitors);
slsMagnets.sort((a,b)=>a.s-b.s);
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const advance=(p,t,k,s)=>add(p,mul(axis(t+.5*k*s),k?2*Math.sin(.5*k*s)/k:s));
const sectors=[];let x=0,t=0,p=[0,0,0];
function extend(z,h=0){
 if(z<=x)return;
 sectors.push({x,t,p,h});p=advance(p,t,h,z-x);t+=(z-x)*h;x=z;
}
for(const m of slsMagnets.filter(m=>m.type==='B')){extend(m.a);
 // Equal integrated bend angle fixes the survey. A longitudinal
 // three-slice field is retained separately for the BS spectrum.
 if(m.family==='BS'){
  const core=2.1/brho,wing=(m.degrees*degree-core*.111)/.294;
  const v=m.degrees*degree/m.l;
  extend(m.s-.0555,v);sectors.at(-1).field=wing;
  extend(m.s+.0555,v);sectors.at(-1).field=core;
  extend(m.b,v);sectors.at(-1).field=wing;
 }else extend(m.b,m.degrees*degree/m.l);}
extend(C);
function frame(s){
 const z=wrap(s);let j=0,k=sectors.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sectors[h].x)j=h;else k=h;}
 const m=sectors[j],l=z-m.x,a=m.t+m.h*l;
 return {p:advance(m.p,m.t,m.h,l),theta:a,t:axis(a),n:normal(a),h:m.h,field:brho*(m.field??m.h)};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
export const slsRing={C,at,dir,frame,centre:mul(add(at(C/3),at(2*C/3)),1/3)};



// Only representative ID straights are drawn. U70 period count follows
// the XIL beamline literature. No SC 5 T replacement is assumed here.
export const slsIDs=[
 [2,'I-TOMCAT','U15',15,1.92,0],[3,'ADRESS','UE44',44,3.38,-.685],
 [6,'PX I','U17',17,3.023,0],[7,'X-Treme','UE54',54,2.005,-1.842],
 [7,'PHOENIX','UE38',38,2.047,.484],[9,'XIL-II','U70',70,1.54,4.812],
 [10,'PX II','U17',17,3.023,0],[11,'SIM A','APPLE',36,1.908,-1.842],
 [11,'SIM B','APPLE',36,1.908,.484],[12,'cSAXS','U17',17,3.023,0]
].map(([sector,name,type,mm,l,w])=>{
 const s=straight[sector-1].s+w;
 return {name,sector,type,mm,l,n:Math.round(l*1e3/mm),s,a:s-l/2,b:s+l/2,p:at(s),t:dir(s)};
});
const source=slsIDs.find(m=>m.name==='XIL-II').s;
export const xilWorld=v=>add(at(source),xilDirection(v));
export const xilDirection=v=>yaw(frame(source).theta,v);
export const slsPorts=slsIDs.map(({name,s,p,t})=>({name,s,p,t,type:'ID'})).concat(arcs.filter(d=>d.bs).map(({s,n})=>({name:'X'+label(n)+'DA',s,p:at(s),t:dir(s),type:'BS'})));
export const slsKickers=[-8,-6.92,2.11,3.19].map((s,j)=>({s,name:'K'+(j+1),l:.598,pol:j===0||j===3?1:-1}));
const bpm=slsMonitors.length,first=arcs[0].s;
const f0=straight[4].s-3.755,R=straight[8].s-4.929;
export const slsRF=[-1.8,-.6,.6,1.8].map(v=>f0+v);
// Bare, four PM superbends. Match the tabulated loss with local h² weights.
// 1.5 GHz is the passive harmonic in a common cryomodule.
const loss=668,voltage=1760,phi=Math.PI-Math.asin(loss/voltage);
let J=0;
for(let i=0;i<sectors.length;i++){
 const d=sectors[i];d.U=J;J+=(d.field??d.h)**2*((sectors[i+1]?.x||C)-d.x);
}
export function budget(s){
 const z=wrap(s);
 let j=0,k=sectors.length;
 while(j+1<k){const i=(j+k)>>1;if(z>=sectors[i].x)j=i;else k=i;}
 const m=sectors[j],spent=loss*(m.U+(z-m.x)*(m.field??m.h)**2)/J,gain=slsRF.reduce((sum,x)=>sum+.25*loss*ease(z,x-.114,x+.114),0);
 return {spent,gain,balance:gain-spent};
}
export const dV=(d,strength=1)=>voltage*(Math.sin(phi+d)-Math.sin(phi)-Math.cos(phi)*strength*(1-1/2.5**2)*Math.sin(3*d)/3);
export const pulsePower=t=>Math.cos(Math.PI*clamp(t,-3e3,3e3)/6e3);
export function bump(s){
 const x=wrap(s+C/2)-C/2;
 const a=clamp((x+8)/1.08),b=clamp((x-2.11)/1.08);
 return 4*(a-b);
}
function table(d,q,j){
 let i=1;while(i<d.length-1&&q>d[i][0])i++;
 const a=d[i-1],b=d[i];return lerp(a[j],b[j],ease(q,a[0],b[0]));
}
const arcMid=[[0,.18,4.6,.0058],[.395,1.14,2.94,.013],[.883,6.37,1.44,.043],[1.08,6.39,1.36,.045]];
const arcEnd=[[5.40,5.74,1.97,.042],[5.653,4.58,2,.031],[6.1175,.51,5.87,.002],[6.418,.21,7.97,0],[6.99,3.86,2.81,0],[7.365,10.56,2.52,0],[7.781,9.38,3.04,0],[8.369,4.55,5.13,0],[8.515,4.21,4.55,0]];
export function optics(s){
 const z=wrap(s),m=arcs.find(v=>z>=v.a&&z<=v.b);
 if(m){
  const a=Math.abs(z-m.s),q=a<5.4?Math.abs(wrap(z-m.s+P/2,P)-P/2):a,tab=a<5.4?arcMid:arcEnd;
  return {bx:table(tab,q,1),by:table(tab,q,2),eta:table(tab,q,3)};
 }
 const u=straight.find(q=>Math.abs(wrap(z-q.s+C/2)-C/2)<=q.l/2+1e-6);
 const x=Math.abs(wrap(z-u.s+C/2)-C/2),w=Math.min(1,2*x/u.l);
 const [bx,by]=u.kind==='L'?[7.75,5.87]:u.kind==='M'?[3.4,2.4]:[2.5,1.28];
 if(u.n===1){
  const q=wrap(z+C/2)-C/2;
  return {bx:4.21+18.79*Math.exp(-.128*q*q)*(1-ease(w,.75,1)),by:4.55+1.35*(1-w*w),eta:0};
 }
 return {bx:lerp(bx,4.21,w*w),by:lerp(by,4.55,w*w),eta:0};
}
const tune=39.37;
export function track(s){
 const state=optics(s),g=pulsePower(s*T/C),stored=bump(s)*g;
 const x=stored+3*Math.sqrt(state.bx/optics(0).bx)*Math.cos(TAU*tune*s/C);
 return {p:offset(s,x*.001),stored:offset(s,.001*stored),bump:stored,x,g};
}
const period=.07,nPeriods=22,L=period*nPeriods,wavelength=13.5e-9;
const photon=1.239841984e-6/wavelength,K=Math.sqrt(2*(2*gamma*gamma*wavelength/period-1)),field=K/(.934*7);
export const lambda=(k,theta=0)=>.5*period*(1+k*k*.5+(theta*gamma)**2)/gamma**2;
export const grating=x=>Math.abs(Math.sin(Math.PI*x))<1e-9?1:(Math.sin(Math.PI*nPeriods*x)/(nPeriods*Math.sin(Math.PI*x)))**2;
export function oscillation(x,scale=1,k=K){
 const amp=k*period/TAU/gamma,phase=TAU*clamp(x+.5*L,0,L)/period;
 const z=-amp*(1-Math.cos(phase)),slope=-k/gamma*Math.sin(phase);
 return {amp,z,slope,b:Math.abs(x)>L*.5?0:field*k/K*Math.cos(phase),p:xilWorld([x,0,z*scale])};
}
export const slip=t=>period/(2*gamma*gamma)*(t*(1+K*K/2)-K*K*Math.sin(2*TAU*t)/(4*TAU));
export const SLS={C,E,T,rf,h,brho,gamma,degree,tune,arcs,straight,first,P,R,loss,voltage,phi,bpm,source,period,nPeriods,L,wavelength,photon,K,field};
