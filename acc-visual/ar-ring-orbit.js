import {TAU,add,mul,sub,unit,yaw,clamp,ease,lerp} from './pf-time.js';
// PF-AR, clockwise. +x forward at S2, +z toward the machine centre.
// Read longitudinal stations (m) off the PASJ 2017 TUP013 Fig.1 lattice.
// In that figure s starts in the south and INCREASES towards the east.
// Reverse this axis for the stored electrons and pair opposite arcs.
const C=377.26,rf=508.57,T=640e3/rf,phi=Math.PI-Math.asin(6.66/16);
const fromS=302.96,bend=2.66003,rho=bend*56/TAU;
const wrap=(s,m=C)=>(s%m+m)%m,station=z=>wrap(fromS-z);
const bends=[12.526,16.94,27.3455,31.734,36.1235,40.5615,44.951,49.34,53.7785,58.1675,62.556,66.9945,77.4,81.7885,106.8415,111.23,121.6355,126.0735,130.463,134.8515,139.2905,143.679,148.0685,152.5065,156.896,161.285,171.6905,176.104];
const QF=[3.6,10.01,18.79,29.19,38.02,46.8,55.63,64.45,74.81,84.58,94.34,104.1,113.77,124.22,133,141.78,150.66,159.44,169.84,178.67,183.25,194.01,198.59,207.42,217.82,226.6,235.48,244.26,253.03,263.49,273.16,282.92,292.69,302.45,312.81,321.68,330.46,339.24,348.07,358.47,367.25,373.66];
const QD=[1.92,8.33,14.35,24.81,33.58,42.41,51.24,60.02,68.8,79.25,89.61,99.02,109.43,119.79,128.56,137.44,146.22,155,163.87,174.23,180.25,185.47,191.79,197.01,203.03,213.39,222.26,231.04,239.82,248.7,257.47,267.83,278.24,287.65,298.01,308.47,317.24,326.02,334.85,343.68,352.45,362.91,368.93,375.34];
const SF=[7.2,29.69,38.52,47.34,56.12,64.95,132.46,141.29,150.12,158.89,180.89,196.37,218.37,227.15,235.97,244.8,253.58,312.31,321.14,329.92,338.75,369.47];
const SD=[25.59,34.47,43.25,52.03,60.9,127.78,136.55,145.38,154.21,162.99,214.27,223.05,231.88,240.71,249.49,316.36,325.23,334.01,342.79,351.67];
export const arMagnets=[];
function place(type,name,z,l,pol=0){
 const s=station(z);
 arMagnets.push({type,name,s,l,pol,a:s-.5*l,b:s+.5*l});
}
const number=n=>String(n).padStart(2,'0');
for(let j=0;j<56;j++){
 const k=j%14,i=(j/14)|0,id=['SE','NE','NW','SW'][i]+number(i%2?14-k:k+1);
 place('B','B-'+id,bends[j%28]+(j>=28?C/2:0),bend);
}
for(const [key,rows,pol] of [['QF',QF,1],['QD',QD,-1],['SF',SF,1],['SD',SD,-1]]){
 rows.forEach((z,k)=>place(key[0],key+number(k+1),z,key[0]==='Q'?(z<5||z>372?1.05:.481):.169,pol));
}
arMagnets.sort((a,b)=>a.s-b.s);
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const advance=(p,t,k,s)=>add(p,mul(axis(t+.5*k*s),k?2*Math.sin(.5*k*s)/k:s));
const sectors=[];let x=0,t=0,p=[0,0,0];
function extend(z,h=0){
 if(z<=x)return;
 sectors.push({x,t,p,h});p=advance(p,t,h,z-x);t+=(z-x)*h;x=z;
}
for(const m of arMagnets.filter(m=>m.type==='B')){extend(m.a);extend(m.b,1/rho);}
extend(C);
function frame(s){
 const z=wrap(s);let j=0,k=sectors.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sectors[h].x)j=h;else k=h;}
 const m=sectors[j],l=z-m.x,a=m.t+m.h*l;
 return {p:advance(m.p,m.t,m.h,l),theta:a,t:axis(a),n:normal(a),h:m.h};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
export const arRing={C,at,dir,frame,centre:mul(at(C/2),.5)};

const B=arMagnets.filter(d=>d.type==='B');
const source=station(275.37);
const ids=[
 ['NW14-20',280.99,20,75,'U',1.5],['NW14-36',275.37,36,79,'U',2.8],
 ['NW12',260.78,40,95,'U',3.8],['NW02',209.68,40,90,'U',3.6],
 ['NE01',188.63,160,21,'EMPW',3.36],['NE03',167.61,40,90,'U',3.6]
];
export const arIDs=ids.map(([name,z,mm,n,type,l])=>{
 const s=station(z);return {name,s,mm,n,l,type,a:s-l/2,b:s+l/2,p:at(s),t:dir(s)};
});
export const arPorts=arIDs.slice(1).map(({name,s,p,t})=>({name,s,p,t,type:'ID'}));
for(const name of ['NW10','NE05','NE07']){
 const s=B.find(m=>m.name==='B-'+name).s-.119;
 arPorts.push({s,p:at(s),t:dir(s),name,type:'BM'});
}
export const nw14Direction=v=>yaw(frame(source).theta,v);
export const nw14World=v=>add(at(source),nw14Direction(v));
const gap=.299792458/(2*rf*.001);
export const arRF=[['W1',290.02],['W2',285.24],['E1',101.39],['E2',96.66],['E3',91.97],['E4',87.24]].map(([name,z])=>{
 const s=station(z),l=11*gap;
 const cells=Array.from({length:11},(_,j)=>({s:s+gap*(j-5),n:j+1,hom:j!==5?1:name==='E1'?0:2}));
 return {s,l,name,cells,a:s-.5*l,b:s+.5*l};
});
export const arKickers=[[-8.976,'K1',-1],[1.263,'K2',1],[9.603,'K3',-1]].map(([s,name,pol])=>({s,name,pol,l:.25}));
// Illustrative centroids passing through injection coordinates supplied
// by the upstream transport. Slopes in mrad, displacement in mm.
const knots=[[-9.11,0,0],[-8.82,-.28,-1.58],[-5.51,-6.71,-1.81],[-4.61,-18.71,-1.12],
 [0,-25,-1],[.45,-25.3,.4],[1.13,-22.15,3.08],[1.39,-21.22,4.2],[4.633,-7.9,3.61],[4.913,-7.18,1.51],[9.44,-.16,1.25],[9.74,0,0]];
export function bump(z){
 if(z<=knots[0][0]||z>=knots.at(-1)[0])return 0;
 const i=knots.findIndex(a=>a[0]>z),[a,y0,m0]=knots[i-1],[b,y1,m1]=knots[i],u=(z-a)/(b-a);
 return lerp(y0,y1,u*u*(3-2*u))+(b-a)*u*(1-u)*((1-u)*m0-u*m1);
}
export const kickerCurrent=t=>Math.abs(t)<1200?Math.cos(Math.PI*t/2400):0;
const nseg=2150;
// A smooth illustrative FODO envelope with cos-like oscillation at
// alternating QF/QD locations. Tune normalized to published regular optics.
const lenses=arMagnets.filter(m=>m.type==='Q');
function env(s){
 const k=lenses.findIndex(m=>m.s>s),idx=k===-1?0:k;
 const a=lenses[(idx+lenses.length-1)%lenses.length],b=lenses[idx];
 const q=wrap(s-a.s)/wrap(b.s-a.s),u=Math.cos(Math.PI*q)*a.pol,v=wrap(s+C/2)-C/2;
 const m=ease(Math.abs(v),.095,3.56),eta=.63+.194*u;
 return {bx:lerp(18.5,11.45+8.88*u,m),by:11.85-8.49*u,eta:lerp(1.34,eta,m)};
}
const samples=Array.from({length:nseg+1},(_,j)=>env(j*C/nseg)),ph=[0];
samples.slice(0,-1).forEach((v,j)=>ph.push(ph.at(-1)+.5*(1/v.bx+1/samples[j+1].bx)));
export function optics(s){
 const w=wrap(s)*nseg/C,k=Math.min(nseg-1,Math.floor(w)),u=w-k,a=samples[k],b=samples[k+1];
 return {bx:lerp(a.bx,b.bx,u),by:lerp(a.by,b.by,u),eta:lerp(a.eta,b.eta,u),
 mu:10.14*TAU*(Math.floor(s/C)+lerp(ph[k],ph[k+1],u)/ph.at(-1))};
}
export function track(s){
 const m=optics(s),turn=Math.round(s/C);
 const x0=bump(s-turn*C)*kickerCurrent(turn*T),rel=-13*Math.sqrt(m.bx/optics(0).bx)*Math.cos(m.mu);
 return {x:x0+rel,bump:x0,rel,p:offset(s,(x0+rel)/1000),stored:offset(s,x0/1000)};
}
export function budget(s){
 const loss=B.reduce((a,m)=>a+6.66/56*clamp((s-m.a)/m.l),0);
 const gain=arRF.reduce((a,m)=>a+m.cells.reduce((t,c)=>t+6.66/66*clamp(.5+(s-c.s)/.179),0),0);
 return {gain,loss,delta:gain-loss};
}
// SE2A. Tangent at the halo radiator. Distances shown in metres
// along the photon/test-particle centreline. BR bends electrons out.
const wire=B.find(m=>m.name==='B-SE02').a-1.088,converter=4.3,br=10.3,brL=1.5,angle=-6.6*Math.PI/180;
const e0=offset(wire,-.014),ref=frame(wire).theta;
export function testPath(z,scale=1){
 const a=br-brL/2,u=clamp(z-a,0,brL),h=angle/brL*scale,t=ref+h*u;
 const b=advance(e0,ref,0,Math.min(a,z)),p=advance(advance(b,ref,h,u),t,0,Math.max(0,z-br-brL/2));
 return {p,t:axis(t),n:normal(t),theta:t};
}
const photon=11.215,gamma=6500/.51099895,period=.036,n=79;
export const resonance=(K,h=3,l=period)=>h*1.239841984e-9*2*gamma**2/(l*(1+K*K/2));
const K=Math.sqrt(2*(resonance(0)/photon-1)),amp=K*period/(TAU*gamma);
export const AR={C,T,rf,rho,phi,source,gap,wire,converter,br,angle,brL,photon,gamma,K,amp,period,n,
 voltage:16,loss:6.66,slots:640,tau:2.45,current:50,sigma:53.7,bunchCharge:50*T/1000};
export function oscillation(x,scale=1){
 const a=x+n*period/2,u=clamp(a/period,0,n),phase=u*TAU;
 const z=amp*(1-Math.cos(phase)),slope=K*Math.sin(phase)/gamma;
 return {u,phase,z,slope,p:offset(source+x,z*scale)};
}
