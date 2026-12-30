import {TAU,add,mul,sub,unit,yaw,clamp,ease,lerp} from './pls-time.js';
// The Lambertson exit at s=0 is 0.70 m downstream of the 1A centre.
// +x forward, +y up, +z outside. Twelve identical mirror-symmetric
// DBA periods with gradient bends turn anticlockwise.
const C=281.82,L=C/12,S=.70,bl=1.8,rho=bl*24/TAU;
const rf=499.96,T=470e3/rf,wrap=(s,m=C)=>(s%m+m)%m;
export const long=j=>wrap((j-1)*L-S),short=j=>wrap(long(j)+L/2);
const sample=[
 ['Q',3.55,.24,-1],['S',4.09,.16,1],['Q',4.57,.35,1],['S',5.575,.16,-1],['B',6.88,bl,1],
 ['S',8.068,.14,-1],['Q',8.66,.42,1],['S',9.215,.14,1],['Q',9.778,.24,-1]
];
export const plsMagnets=[];
for(let j=1;j<=12;j++)for(const n of [1,-1]){
 const counts={Q:0,S:0,B:0};
 for(const [type,d,l,pol] of sample){
  const s=wrap(long(j)+n*d),idx=++counts[type],key=n===1?idx:(type==='B'?3:9)-idx;
  plsMagnets.push({type,s,l,pol,cell:j,idx:key,name:j+' · '+type+key,a:s-l/2,b:s+l/2});
 }
}
plsMagnets.sort((a,b)=>a.s-b.s);
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const advance=(p,t,k,s)=>add(p,mul(axis(t+.5*k*s),k?2*Math.sin(.5*k*s)/k:s));
const sectors=[];let x=0,t=0,p=[0,0,0];
function extend(z,h=0){
 if(z<=x)return;
 sectors.push({x,t,p,h});p=advance(p,t,h,z-x);t+=(z-x)*h;x=z;
}
for(const m of plsMagnets.filter(m=>m.type==='B')){extend(m.a);extend(m.b,-1/rho);}
extend(C);
function frame(s){
 const z=wrap(s);let j=0,k=sectors.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sectors[h].x)j=h;else k=h;}
 const m=sectors[j],l=z-m.x,a=m.t+m.h*l;
 return {p:advance(m.p,m.t,m.h,l),theta:a,t:axis(a),n:normal(a),h:m.h};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
export const plsRing={C,at,dir,frame,centre:mul(at(C/2),.5)};

const bends=plsMagnets.filter(m=>m.type==='B');
// Stations are from the PAL beamline index. Except for 9A, period counts
// on magnets without a full public specification represent their family.
const ids=[
 ['1C','IVU',20,67],['2A','EPU',72,34],['3A','REV',20,86],['3C','IVU',20,67],
 ['4A','EPU',114,31],['4C','IVU',20,70],['5A','IVU',20,90],['5C','IVU',20,67],
 ['6A','EPU',58,44],['6C','MPW',140,8],['7A','IVU',20,90],['7C','IVU',20,35],
 ['8A','U',70,61],['8C','IVU',20,67],['9A','IVU',20,90],['9C','IVU',20,65],
 ['10A','EPU',72,34],['10C','MPW',100,18],['11C','IVU',20,70]
];
export const plsIDs=ids.map(([name,type,mm,n])=>{
 const i=parseInt(name),s=name.endsWith('A')?long(i):short(i),l=.001*mm*n;
 return {name,s,l,mm,n,type,i,p:at(s),t:dir(s),a:s-l/2,b:s+l/2};
});
export const plsPorts=plsIDs.map(({s,name,p,t})=>({s,name,p,t,type:'ID',active:name!=='6C'}));
for(const name of ['1D','2D','3D','4B','4D','5D','6D','7D','8D','9B','9D','10D','12D']){
 const i=parseInt(name),m=bends.find(d=>d.cell===(name.endsWith('D')?i%12+1:i)&&d.idx===(name.endsWith('D')?2:1)),s=m.s-.086;
 plsPorts.push({s,name,type:'BM',p:at(s),t:dir(s),active:name!=='8D'});
}
export const plsKickers=[[-3.67,'K1',-1],[-1.927,'K2',1],[.527,'K3',1],[2.27,'K4',-1]].map(([s,name,pol])=>({s,name,pol,l:.512}));
export const plsRF=[[11,-.433],[12,-1.608],[12,1.608]].map(([i,d],j)=>{
 const s=long(i)+d,l=2.748;return {i,name:'SRF'+(j+1),s,l,a:s-l/2,b:s+l/2};
});
export const kickerCurrent=t=>Math.abs(t)<3400?Math.cos(Math.PI*t/6800):0;
const ramp=z=>{
 const r=.256;
 return z<=-r?0:z>=r?z:(z+r)**2/(4*r);
};
export function bump(s){
 if(s<=-4.1||s>=2.63)return 0;
 return plsKickers.reduce((a,k)=>a+k.pol*ramp(s-k.s),0)*15.5/1.743;
}
// Schematic Twiss envelope traced from the conventional DBA plot in
// TUOCS4. Arc geometry and RF clock are independent of the phase fit.
const samples=[
 [0,6.55,4.45,.244],[3.55,8.39,7.24,.244],[4.57,17.24,4.31,.338],[5.9,5.83,11.86,.117],
 [6.88,.66,14.94,.037],[8.66,10.15,2.84,.204],[9.778,4.36,3.79,.143],[L/2,2.64,2.714,.143]
];
function env(s){
 const z=L/2-Math.abs(wrap(s+S,L)-L/2),j=samples.findIndex(m=>m[0]>=z-1e-8);
 const b=samples[Math.max(1,j)],a=samples[Math.max(1,j)-1],w=ease(z,a[0],b[0]);
 return {bx:lerp(a[1],b[1],w),by:lerp(a[2],b[2],w),eta:lerp(a[3],b[3],w)};
}
const bins=384,integrals=[0];
for(let j=0;j<bins;j++)integrals.push(integrals.at(-1)+1/env((j+.5)*L/bins).bx);
export function optics(s){
 const z=wrap(s,L)*bins/L,j=Math.min(bins-1,Math.floor(z)),r=lerp(integrals[j],integrals[j+1],z-j)/integrals.at(-1);
 const mu=(Math.floor(s/L)+r)*TAU*15.375/12;
 return {...env(s),mu};
}
export function track(s){
 const m=optics(s),n=Math.round(s/C),amp=kickerCurrent(n*T),x0=bump(s-n*C)*amp;
 const rel=-13.5*Math.sqrt(m.bx/optics(0).bx)*Math.cos(m.mu);
 return {x:x0+rel,rel,bump:x0,p:offset(s,(x0+rel)*.001),stored:offset(s,x0*.001)};
}
const loss=1.242,voltage=4.5;
export function budget(s){
 const bend=bends.reduce((a,m)=>a+1.042/24*clamp((s-m.a)/m.l),0);
 const id=plsIDs.reduce((a,m)=>a+.2/19*clamp((s-m.a)/m.l),0);
 const gain=plsRF.reduce((a,m)=>a+loss/3*clamp(.5+(s-m.s)/.243),0);
 return {loss:bend+id,bend,gain,delta:gain-bend-id};
}
const source=long(9),gamma=3000/.51099895,photon=11.08,period=.02;
export const resonance=(K,h=5,l=period)=>h*1.239841984e-9*2*gamma*gamma/(l*(1+K*K/2));
const K=Math.sqrt(2*(resonance(0)/photon-1)),amp=K*period/(TAU*gamma);
export const PLS={C,L,S,T,rf,rho,source,gamma,period,photon,K,amp,n:90,slots:470,voltage,loss,phi:Math.PI-Math.asin(loss/voltage)};
export const nineDirection=v=>yaw(frame(source).theta,v),nineWorld=v=>add(at(source),nineDirection(v));
export function oscillation(x,scale=1){
 const u=clamp((x+.9)/period,0,90),phase=u*TAU;
 const z=amp*(1-Math.cos(phase)),slope=K*Math.sin(phase)/gamma;
 return {u,phase,z,slope,p:offset(source+x,z*scale)};
}
