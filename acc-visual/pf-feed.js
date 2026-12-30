import {PF,AR,asRing,feedLine,AB,cSector,target,gun,modules,columns,pfBT,arBT,cross1,cross2} from './pf-feed-orbit.js';
import {unit,sub,mix,lerp,ease,clamp,rad,TAU} from './pf-time.js';
export {PF,AR,PFAR,asRing,feedLine,AB,cSector,target,gun,modules,columns,pfBT,arBT,cross1,cross2,gunPort} from './pf-feed-orbit.js';
const L=feedLine,C=cSector,T=target;
const {sqrt}=Math;
export const beta=E=>sqrt(Math.max(0,1-(.51099895/(E+.51099895))**2));
export const RF=[114.24,571.2,2856];
export const KEK={rate:50,charge:.3,captureFraction:.9,voltage:200,slot:20};
export const gate=t=>ease(t,-720,-480)*(1-ease(t,480,720));
// Both routes use the same selected 0.30 nC example. Capture is illustrative.
export const capturedCharge=KEK.charge*KEK.captureFraction;
const c=.000299792458,mass=.51099895,gradient=.2/(gun.anode-gun.grid);
const exitTime=Math.sqrt(.2*(.2+2*mass))/(gradient*c);
const speed=beta(.2)*c;
export function dcPoint(time){
 if(time>=exitTime)return gun.anode+(time-exitTime)*speed;
 const momentum=gradient*c*Math.max(0,time);
 return gun.grid+(Math.hypot(mass,momentum)-mass)/gradient;
}
// The close-up stretches the grid interval. Restore the true longitudinal scale
// at the anode. Never wrap released particles back through the cathode.
export function gunSlice(s,tau){
 const upstream=.00019+.00246*(.5-tau/1200);
 if(!s.i)return upstream*ease(s.t,clamp(.5+tau/1200)*.86,1);
 if(s.i===1){
  if(s.elapsed<tau)return lerp(upstream,gun.grid,ease(s.elapsed,-720,tau));
  return dcPoint(.12*(s.elapsed-tau));
 }
 if(s.i===2){
  const r=clamp((s.x-gun.grid)/(gun.anode-gun.grid));
  // Relative time offsets expand smoothly between the mesh and the anode.
  const flight=Math.sqrt(.2*r*(.2*r+2*mass))/(gradient*c);
  const start=.12*(720-tau);
  return dcPoint(start+(exitTime-tau-start)*flight/exitTime);
 }
 if(s.x<gun.anode+600*speed)return dcPoint(exitTime+(s.x-gun.anode)/speed-tau);
 return s.x-c*slice(tau,s.x)*s.beta;
}
export const chirp=(t,j)=>[.023,.003,.001][j]*Math.sin(TAU*RF[j]*t*1e-6);
const lag=(E,L)=>L*(1/beta(E)-1/beta(.2))/.000299792458;
export function slice(t,x){
 let y=t,E=.2;
 for(const [j,s]of [gun.sh1,gun.sh2,gun.pb].entries()){
  if(x<=s)return y;
  const d=Math.min(x,[gun.sh2,gun.pb,gun.bunch][j])-s;
  E+=chirp(y,j);y+=lag(E,d);
 }
 return lerp(y,t/100,ease(x,gun.bunch,gun.exit));
}
export const span=s=>slice(600,s)-slice(-600,s);
export const bendField=(theta,E)=>theta*E/.299792458;
export const arcAt=t=>L.at(AB+(C-AB)*t);
export const trim=(u,ar=false)=>{
 // Normalised orbit correction comparison for the 5 GeV setting, in mm.
 const kick=ar?4.3:12.6;
 return {unchecked:kick*u,corrected:kick*u*(1-ease(u,.5,4.6))};
};
// Thin-lens illustration. Propagate both independent phase-space axes from a waist.
export function opticalRms(s,j,early=false){
 const first=early?24.38:59.67;
 const q=early?[31.64,34.07,40.38]:[60.75,73.17,78.46];
 const f=early?5.8:12,b0=early?7:14;
 let a=1,b=0,c=0,d=1,x=first;
 for(const [i,m]of q.entries()){
  const v=Math.min(s,m)-x;
  a+=v*c;b+=v*d;x+=v;
  if(m>=s)break;
  const k=j*(i%2?-1:1)/f;
  c-=a*k;d-=b*k;
 }
 return Math.hypot(a,b/b0);
}
const setpoints=(GeV)=>[22,720,1500,2120,2900,3800,GeV===2.5?4300:4750,GeV===2.5?3510:GeV===5?4900:5650,GeV*1000];
const sequence=['A','B','C','1','2','3','4','5'];
const grouped=sequence.map(k=>columns.filter(m=>m.sector===k));
export function energy(s,R=PF){
 if(s<=gun.anode)return .2*clamp((s-gun.grid)/(gun.anode-gun.grid));
 if(s<=gun.exit)return .2+21.8*ease(s,gun.bunch,gun.exit);
 const range=setpoints(typeof R==='number'?R:R.energy);
 for(let j=0;j<grouped.length;j++){
  const t=grouped[j];
  if(s>=t.at(-1).b)continue;
  if(s<=t[0].a)return range[j];
  let n=0;for(const m of t){if(s<=m.a)break;n+=clamp((s-m.a)/m.L);}
  return lerp(range[j],range[j+1],n/t.length);
 }
 return range.at(-1);
}
const top=[-.21,1,.21],high=[-.27,.75,1],side=[-.21,.22,1],close=[-.75,.33,.57],roof=[-.14,1,.061],join=[-.24,1,.52];
function steps(R){
 const a=[],bt=R.tr;
 const set=(p,id,x,d,v=high,far=0)=>{
  const focus=p.at(x),direction=unit(p.axis(x,v));
  a.push({key:id,id:'feed-'+id,x,d,focus,direction,p,far});
 };
 const l=(...v)=>set(L,...v),b=(...v)=>set(bt,...v);
 const face=[.51,.19,1];
 l('start',0,.166,face);l('cathode',0,.048,face);
 l('grid',gun.grid,.032,[.14,.12,1]);l('dc',gun.anode,.179,high,.23);
 l('first',gun.sh1,.404,close,1.81);l('drift',3.69,.505,side,2.96);
 l('second',gun.sh2,.346,high,.811);l('pre',gun.pb,.278,side,3.08);
 l('sband',gun.exit,1.18,high,3.29);l('select',9.42,1.42,top,1.71);
 l('column',11.27,.388,side,2.65);l('a',59.57,5.41,high,23.8);
 l('b',118.95,6.21,high,26.4);l('match',124.07,1.65,top,6.6);
 l('arc',129.51,8.82,top,9.35);l('achromat',135.77,3.97,roof,8.91);
 l('return',C,5.83,top,11.09);l('c',C+49.9,7.2,high,25.3);
 l('primary',T-2.56,4.56,high,29.7);l('hole',T-.004,.071,close,4.61);
 l('through',T+.064,.039,side,.159);l('flux',T+.315,.437,high,.651);
 l('capture',T+14.76,4.18,high,9.29);l('two',C+215.37,8.9,high,28.5);
 l('damping',C+219,2.71,top,9.3);l('pulse',C+224.01,1.25,high,5.12);
 l('three',C+304.42,10.3,high,32.95);
 l(R.ar?'boost':'decel',C+389.39,9.83,high,38.38);
 l(R.ar?'arenergy':'pfenergy',C+481.61,8.5,high,39.6);
 l('schedule',L.C-2.118,.531,close,8.66);l('sy3',L.C,.883,top,2.22);
 b(R.ar?'arkick':'pfkick',1.17,1.85,top,2.67);
 b(R.ar?'switchsepta':'pfpass',9.71,1.55,top,7.34);
 b('approach',19.86,1.27,roof,7.35);b('bpfs',21.57,1.79,roof,2.66);
 b(R.ar?'lower':'trims',24.38,1.27,top,3.05);
 b(R.ar?'doublebend':'quad',34.64,2.49,top,7.08);
 b('cross',37.09,1.91,roof,3.06);
 if(!R.ar){
  b('wcm',43.07,.51,close,5.89);b('bend',51.61,1.62,top,6.41);
  b('slit',54.022,.274,close,3.37);b('bh1',59.67,2.34,top,5.79);
  b('optics',76.07,2.55,high,11.76);b('bh2',106.02,3.32,top,17.31);
  b('height',145.94,6.54,side,17.92);b('bh3',156.47,2.13,top,8.87);
  b('final',165.163,.408,close,7.24);b('s1',168.86,.775,top,4.37);
  b('s2',170.84,.36,top,2.58);b('pfexit',171,.172,join,.46);
 }else{
  b('tunnel',72.51,8.09,high,18.19);b('rise',132.53,6.84,side,25.87);
  b('duct',145.72,4.05,side,11.1);b('drop',206.39,5.8,side,23.93);
  b('ba',237.31,8.35,top,23.01);b('bridge',258.35,5.37,high,15.13);
  b('turn',286.34,4.74,top,17.64);b('sweep',312.47,4.98,top,16.85);
  b('arfront',315.5,.469,close,5.36);b('si',318.014,.858,top,3.62);
  b('sii',319.69,.446,top,2.27);b('arexit',320,.21,join,.62);
 }
 a.at(-1).direction=R.pose.direction;
 const lookup={};
 for(let k=1;k<a.length;k++)lookup[a[k].id]=[a[k-1],a[k],k-1];
 return {entries:a,lookup,list:a.slice(1).map(m=>m.id)};
}
const sets=[steps(PF),steps(AR)];
const pick=R=>sets[+asRing(R).ar];
export const feedStages=R=>pick(R).list;
export const allFeedStages=[...new Set([...feedStages(PF),...feedStages(AR)])];
export const feedEntry=R=>{
 const {focus,direction,d}=pick(R).entries[0];
 return {focus,direction,distance:d};
};
export const feedEnd=R=>asRing(R).pose;
const zoom=(a,b,q)=>a*(b/a)**q;
export function feedState(id,f,R=PF){
 R=asRing(R);
 const row=pick(R).lookup[id];if(!row)return null;
 const [a,b,i]=row,p=b.p;
 f=clamp(f);const t=ease(f),d=b.far;
 const up=d?clamp(.078*Math.log(d/a.d),.085,.409):0,down=d?clamp(.078*Math.log(d/b.d),.085,.409):0;
 const q=d?ease(f,up*.93,1-down*.93):t;
 const x=lerp(a.p===p?a.x:0,b.x,q),distance=d?zoom(zoom(a.d,d,ease(f,0,up)),b.d,ease(f,1-down,1)):zoom(a.d,b.d,t);
 const point=p.at(x),direction=unit(mix(a.direction,b.direction,t));
 const E=p===L?energy(x,R):R.energy*1e3,key=b.key;
 return {R,ar:R.ar,id,stage:id,i,key,p,s:x,x,f,t,q,focus:point,point,direction,distance,
  E,energy:E,beta:beta(E),span:p===L?span(x):12,elapsed:lerp(-720,720,t),
  theta:p.heading(x),offset:p===L?0:sub(point,R.origin).reduce((v,w,j)=>v+w*R.dir([0,0,1])[j],0)};
}
