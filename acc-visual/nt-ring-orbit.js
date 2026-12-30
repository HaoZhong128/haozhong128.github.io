import {TAU,rad,add,mul,yaw,clamp} from './nt-time.js';
// Absolute lab axes. In plan the counter-clockwise U tangent goes
// from +x towards -z. Horizontal displacement is positive outwards.
const C=348.843,L=C/16,sector=TAU/16,theta0=41.2110994*rad,origin=[71.08405685,0,-30.08078069];
const axis=a=>[Math.cos(a),0,-Math.sin(a)],out=a=>[Math.sin(a),0,Math.cos(a)];
const advance=(p,a,h,l)=>add(p,mul(axis(a+h*l/2),h?2*Math.sin(h*l/2)/h:l));
const wrap=(s,m=C)=>s>=0&&s<m?s:(s%m+m)%m;
// Obara et al. PRAB 28 (2025), Fig. 4 with s=0 shifted to C04U
// centre. Optics uses effective lengths and gradients from Table III.
const stations=[
 ["BPM01",2.665,0,0],
 ["S01",2.82,0.2,0],
 ["Q01",3.18,0.2,0],
 ["S02",3.55,0.2,0],
 ["Q02",3.88,0.2,0],
 ["B01",4.83,1.13,5.625],
 ["S03",5.82,0.2,0],
 ["BPM02",5.975,0,0],
 ["Q03",6.48,0.2,0],
 ["S04",6.84,0.2,0],
 ["Q04",7.2,0.2,0],
 ["skew01",7.4,0.1,0],
 ["BPM03",7.865,0,0],
 ["S05",8.02,0.2,0],
 ["B02",8.97,1.13,5.625],
 ["Q05",9.98,0.2,0],
 ["STR01",10.4213,0.1,0],
 ["STR02",11.3213,0.1,0],
 ["BPM04",11.6677,0,0],
 ["Q06",11.8227,0.2,0],
 ["B03",12.8327,1.13,5.625],
 ["S06",13.7827,0.2,0],
 ["BPM05",13.9377,0,0],
 ["Q07",14.6027,0.2,0],
 ["S07",14.9627,0.2,0],
 ["Q08",15.3227,0.2,0],
 ["S08",15.9827,0.2,0],
 ["BPM06",16.1377,0,0],
 ["B04",16.9727,1.13,5.625],
 ["Q09",17.9227,0.2,0],
 ["S09",18.2527,0.2,0],
 ["Q10",18.6227,0.2,0],
 ["S10",18.9827,0.2,0],
 ["BPM07",19.1377,0,0]
];
const energy=2998,brho=energy*.001/.299792458;
const q=[32.6151,-2.6278,49.1523,5.43,44.6423],sext=[949.50,-1124.87,-472.34,1061.73,-1540.68];
const cell=stations.map(([name,s,l,deg])=>{
 // The second half of the digitised figure was rounded to 0.1 mm.
 // Restore exact mirror stations before integrating a closed orbit.
 if(s>L/2&&name!=='BPM04'&&name!=='STR02')s-=.0000125;
 const num=Number(name.match(/\d+/)[0]),family=Math.min(num,11-num)-1;
 const kind=name.replace(/\d+/,'');
 const g=deg?-7.06:kind==='Q'?q[family]:0,g2=kind==='S'?sext[family]:0;
 return {s,l,name,kind,a:s-l/2,b:s+l/2,g,g2,h:deg?deg*rad/l:0,
  steer:kind==='STR'||kind==='S'&&[1,3,5,6,8,10].includes(num)};
});
export const ntMagnets=Array.from({length:16},(_,i)=>cell.map(m=>({...m,cell:(i+3)%16+1,
 s:m.s+i*L,a:m.a+i*L,b:m.b+i*L}))).flat();
const layout=[];let start=0,a=0,p=[0,0,0];
function segment(b,h=0,g=0,name='drift'){
 if(b-start<1e-10)return;
 const l=b-start;
 layout.push({a:start,b,l,h,k:g/brho,p,angle:a,name});
 p=advance(p,a,h,l);a+=l*h;start=b;
}
for(const m of cell){if(m.l){segment(m.a);segment(m.b,m.h,m.g,m.name);}}
segment(L);
const radius=p[0]/Math.sin(sector),centre=add(origin,mul(out(theta0),-radius));
const origins=Array.from({length:16},(_,j)=>add(centre,mul(out(theta0+j*sector),radius)));
function indexAt(x){
 let lo=0,hi=layout.length;
 while(hi>lo+1){const mid=(lo+hi)>>1;if(layout[mid].a<=x)lo=mid;else hi=mid;}
 return lo;
}
function frame(s){
 const z=wrap(s),j=Math.min(15,Math.floor(z/L)),v=z-L*j,m=layout[indexAt(v)],e=v-m.a;
 const da=theta0+sector*j,theta=da+m.angle+e*m.h;
 return {p:add(origins[j],yaw(-da,advance(m.p,m.angle,m.h,e))),t:axis(theta),n:out(theta),theta,h:m.h,name:m.name,j,v};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const ntRing={C,L,at,dir,centre,frame};
export function offset(s,x=0,y=0){const {p,n}=frame(s);return [p[0]+x*n[0],y,p[2]+x*n[2]];}
export const ntIDs=[
 ['06U','APPLE-II',75,3.975],['07U','APPLE-II',75,3.975],['08U','APPLE-II',56,3.976],
 ['08W','MPW',120,.600],['09U','IVU',22,3.652],['09W','MPW',120,.600],['10U','IVU',22,3.652],
 ['13U','segmented',56,3.44],['14U','twin',56,3.89],['02U','APPLE-II',56,3.976]
].map(([id,type,mm,l])=>{
 const i=(Number(id.slice(0,2))+12)%16,s=(i+(id[2]==='W'?.5:0))*L;
 return {id,type,mm,l,s,periods:type==='segmented'?40:type==='twin'?66:Math.round(l*1000/mm),a:s-l/2,b:s+l/2,p:at(s),t:dir(s),name:'BL'+id};
});
const source=14*L,rf=508.759,T=592000/rf,gamma=energy/.51099895,period=.056,lambda=1239.841984e-9/853;
const K=Math.sqrt(2*(2*gamma**2*lambda/period-1)),amp=K*period/(TAU*gamma);
export const rixsDirection=v=>yaw(-frame(source).theta,v),rixsWorld=v=>add(at(source),rixsDirection(v));
// Matrices for the horizontal and vertical planes. The field gradient
// is negative in all 64 bends. Only the horizontal plane has forcing.
function matrix(m,l,vertical){
 const k=vertical?-m.k:m.k+m.h*m.h;
 if(!k)return [1,l,0,1,0,0];
 const q=Math.sqrt(Math.abs(k)),t=q*l,a=k>0?Math.cos(t):Math.cosh(t),b=(k>0?Math.sin(t):Math.sinh(t))/q;
 return [a,b,-b*k,a,vertical?0:(1-a)*m.h/k,vertical?0:b*m.h];
}
function product([a,b,c,d,e,f],[x,y,z,w,h,j]){
 return [a*x+b*z,a*y+b*w,c*x+d*z,c*y+d*w,a*h+b*j+e,c*h+d*j+f];
}
function maps(plane){
 let v=[1,0,0,1,0,0];const base=[];
 for(const m of layout){base.push(v);v=product(matrix(m,m.l,plane),v);}
 const phase=(plane?1:2)*TAU-Math.acos((v[0]+v[3])/2),beta=v[1]/Math.sin(phase);
 return {base,beta,q:16*phase/TAU,phase};
}
const H=maps(false),V=maps(true);
function map(z,plane=false){
 const i=indexAt(z),m=layout[i];
 return product(matrix(m,z-m.a,plane),(plane?V:H).base[i]);
}
export function optics(s){
 const z=wrap(s,L),[x,p,,,eta]=map(z),[y,t]=map(z,true);
 return {bx:x*x*H.beta+p*p/H.beta,by:y*y*V.beta+t*t/V.beta,eta};
}
// Treat the four pulses as a matched, rigid trapezoid during each
// local crossing. Angles and positions are in mrad and mm.
export const ntKickers=[[-2.35,-6],[-1.1,6],[1.1,6],[2.35,-6]].map(([s,k],j)=>({s,k,id:'K'+(j+1)}));
export const strength=t=>Math.abs(t)>=1500?0:Math.cos(Math.PI*t/3000);
export function bump(v,t=0){
 const g=strength(t);let x=0,xp=0;
 for(const m of ntKickers){
  const d=clamp(v-m.s+.15,0,.3);
  x+=m.k*d*(v-m.s+.15-d/2)/.3;xp+=m.k*d/.3;
 }
 return {x:x*g,xp:xp*g,g};
}
// Follow the injected centroid relative to the instantaneous local
// closed orbit using the bare, first-order horizontal transport.
export function track(s){
 const j=Math.floor(s/L),v=s-j*L,u=j*H.phase,[a,b,c,d]=map(v);
 const x0=-4*Math.cos(u),xp0=4*Math.sin(u)/H.beta;
 const rel=a*x0+b*xp0,slope=c*x0+d*xp0;
 const turn=Math.round(s/C),k=bump(s-turn*C,turn*T);
 const x=rel+k.x,xp=slope+k.xp;
 return {x,xp,rel,slope,bump:k,p:offset(s,x*.001),stored:offset(s,k.x*.001)};
}
// Effective centre spacing of 1.5 wavelengths. Body lengths and the
// absolute upstream offset are illustrative within the C16U straight.
const stationsRF=12*L;
export const ntRF=[-1.891,-1.007,-.123,.761].map((v,j)=>({s:stationsRF+v,id:'RF'+(j+1),n:j+1}));
const loss=621,voltage=2900,phi=Math.PI-Math.asin(loss/voltage);
const bends=ntMagnets.filter(m=>m.h);
export function turnEnergy(s){
 const e=loss*bends.reduce((sum,m)=>sum+clamp((s-m.a)/m.l),0)/64,
  gain=loss*ntRF.reduce((sum,m)=>sum+clamp(.5+(s-m.s)/.206),0)/4;
 return {loss:e,gain,delta:gain-e};
}
export const NT={C,L,ip:.5,source,rf,T,gamma,K,period,lambda,energy,bx:H.beta,by:V.beta,qx:H.q,qy:V.q,
 amplitude:amp,voltage,loss,phi,tau:2*energy/(loss*.001*1.389)*T*1e-6,rfS:stationsRF,
 hom:1900,diagnostic:12.5*L,pickup:stationsRF+1.879,feedback:stationsRF+1.427};
