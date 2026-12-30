import {TAU,rad,add,mul,yaw,clamp} from './ns-time.js';
// +x east, +z south. In this clockwise ring the local z direction
// points inward. s=0 is the high-beta centre of the C30 straight.
const C=791.958,L=C/30,P=2*L,bend=6*rad,origin=[91.22282342855209,0,-86.56722710938394],phi=46.5*rad;
const axis=a=>[Math.cos(a),0,Math.sin(a)],inward=a=>[-Math.sin(a),0,Math.cos(a)];
const advance=(p,a,h,l)=>add(p,mul(axis(a+h*l/2),h?2*Math.sin(h*l/2)/h:l));
const wrap=(s,m=C)=>s>=0&&s<m?s:(s%m+m)%m;
// NSLS-II/aphla, va_ring.lat. Paired-cell longitudinal stations and
// lengths only. Each skew winding is one element, not two half poles.
const pattern=[
 ["FXYH2","COR",4.31579,0],
 ["SH1","S",4.75,0.2],
 ["PH1","BPM",4.935,0],
 ["QH1","Q",5.15,0.275],
 ["SQHH","SQ",5.5325,0.2],
 ["CXYH1","COR",5.5325,0],
 ["QH2","Q",6.316,0.448],
 ["SH3","S",6.83,0.2],
 ["QH3","Q",7.25,0.275],
 ["PH2","BPM",7.46002,0],
 ["SH4","S",7.65,0.2],
 ["CXYH2","COR",8.1485,0],
 ["B1","B",9.64,2.62],
 ["CXYM1","COR",11.551,0],
 ["QM1","Q",12.05,0.25],
 ["SM1","S",12.475,0.2],
 ["FXYM1","COR",12.8302,0],
 ["PM1","BPM",13.1446,0],
 ["QM2","Q",13.37,0.283],
 ["SM2","S",13.82,0.25],
 ["QM2","Q",14.27,0.283],
 ["SM1","S",15.015,0.2],
 ["PM1","BPM",15.37726,0],
 ["QM1","Q",15.59,0.25],
 ["CXYM1","COR",15.974,0],
 ["B1","B",18,2.62],
 ["QL3","Q",20.035,0.275],
 ["PL2","BPM",20.24722,0],
 ["SL3","S",20.435,0.2],
 ["CXYL2","COR",20.7925,0],
 ["QL2","Q",21.3246,0.448],
 ["SL2","S",21.8986,0.2],
 ["CXYL1","COR",22.22985,0],
 ["QL1","Q",22.5986,0.275],
 ["PL1","BPM",22.8109,0],
 ["SL1","S",22.9986,0.2],
 ["FXYL1","COR",23.56712,0],
 ["FXYL2","COR",29.36428,0],
 ["SL1","S",29.7986,0.2],
 ["PL1","BPM",29.9886,0],
 ["QL1","Q",30.1986,0.275],
 ["CXYL1","COR",30.56735,0],
 ["SL2","S",30.8986,0.2],
 ["QL2","Q",31.4726,0.448],
 ["CXYL2","COR",32.0047,0],
 ["SL3","S",32.3622,0.2],
 ["PL2","BPM",32.55228,0],
 ["QL3","Q",32.7622,0.275],
 ["B1","B",34.7972,2.62],
 ["SQMH","SQ",36.7082,0.2],
 ["CXYM1","COR",36.7082,0],
 ["QM1","Q",37.2072,0.25],
 ["SM1","S",37.6322,0.2],
 ["FXYM1","COR",37.9874,0],
 ["PM1","BPM",38.3018,0],
 ["QM2","Q",38.5272,0.283],
 ["SM2","S",38.9772,0.25],
 ["QM2","Q",39.4272,0.283],
 ["SM1","S",40.1722,0.2],
 ["PM1","BPM",40.53446,0],
 ["QM1","Q",40.7472,0.25],
 ["CXYM1","COR",41.1312,0],
 ["B1","B",43.1572,2.62],
 ["CXYH2","COR",44.83354,0],
 ["SH4","S",45.1472,0.2],
 ["PH2","BPM",45.3368,0],
 ["QH3","Q",45.5472,0.275],
 ["SH3","S",45.9672,0.2],
 ["QH2","Q",46.4812,0.448],
 ["CXYH1","COR",47.2897,0],
 ["QH1","Q",47.6472,0.275],
 ["PH1","BPM",47.86179,0],
 ["SH1","S",48.0472,0.2],
 ["FXYH1","COR",48.6101,0]
];
// Representative hard-edge fit to BNL design βx,y at both straights,
// both tunes and zero horizontal dispersion in the ID straights.
// These coefficients are illustrative, not operating setpoints.
const quad={QH1:-.47083672125,QH2:1.41110708619,QH3:-1.73274265217,QL1:-1.67679427109,
 QL2:1.81306541397,QL3:-1.41623758495,QM1:-.803148,QM2:1.222142464558};
const cells=pattern.map(([name,type,z,l])=>({name,type,z,l,a:z-l/2,b:z+l/2,g:quad[name]||0,h:type==='B'?bend/l:0}));
export const nsMagnets=Array.from({length:15},(_,j)=>cells.map(m=>{
 const s=j*P+m.z,c=(Math.floor((s+4.43)/L)+29)%30+1;
 return {...m,s,cell:c,name:m.type==='B'&&[3,13,23].includes(c)?'B2':m.name,a:s-m.l/2,b:s+m.l/2};
})).flat();
const opticsCell=[];let start=0,t0=0,p0=[0,0,0];
function addElement(end,g=0,h=0){
 const l=end-start;if(l<1e-9)return;
 opticsCell.push({a:start,l,h,g,theta:t0,p:p0});
 p0=advance(p0,t0,h,l);t0+=l*h;start=end;
}
for(const m of cells){if(m.type!=='Q'&&m.type!=='B')continue;addElement(m.a);addElement(m.b,m.g,m.h);}
addElement(P);
function find(z){
 let i=0,k=opticsCell.length;
 while(k>i+1){const j=(i+k)>>1;if(opticsCell[j].a<=z)i=j;else k=j;}
 return i;
}
function frame(s){
 const z=wrap(s),j=Math.min(14,Math.floor(z/P)),u=z-P*j,m=opticsCell[find(u)],v=u-m.a;
 const base=4*bend*j,a=phi+base,theta=a+m.theta+m.h*v;
 const p=add(yaw(base,origin),yaw(a,advance(m.p,m.theta,m.h,v)));
 return {p,t:axis(theta),n:inward(theta),theta,h:m.h,u,j};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const nsRing={C,L,at,dir,centre:[0,0,0],frame};
export const cellStart=c=>(c%30)*L;
export function offset(s,x=0,y=0){const {p,n}=frame(s);return [p[0]+x*n[0],y,p[2]+x*n[2]];}
const source=11*L;
export const chxDirection=v=>yaw(phi+22*bend,v),chxWorld=v=>add(at(source),chxDirection(v));
// Horizontal inwards is positive, so a high-momentum particle has
// negative radial response. Dispersion is quoted outwards as usual.
function matrix(m,l,plane,end=true){
 const k=(plane?-m.g:m.g+m.h*m.h);
 if(!k&&!m.h)return [1,l,0,1,0,0];
 const q=Math.sqrt(Math.abs(k)),t=q*l,a=k>0?Math.cos(t):Math.cosh(t),b=!q?l:(k>0?Math.sin(t):Math.sinh(t))/q;
 const entry=(plane?-1:1)*m.h*Math.tan(bend*.5),exit=end?entry:0;
 const x=a+b*entry,d=m.h&&!plane?(1-a)/m.h:0;
 return [x,b,-k*b+a*entry+exit*x,a+b*exit,d,plane?0:m.h*b+exit*d];
}
function product([a,b,c,d,e,f],[x,y,z,w,h,j]){
 return [a*x+b*z,a*y+b*w,c*x+d*z,c*y+d*w,a*h+b*j+e,c*h+d*j+f];
}
function maps(plane){
 let v=[1,0,0,1,0,0];const base=[];
 for(const m of opticsCell){base.push(v);v=product(matrix(m,m.l,plane),v);}
 const mu=(plane?1:2)*TAU+Math.acos((v[0]+v[3])/2);
 return {base,beta:v[1]/Math.sin(mu),q:15*mu/TAU,mu};
}
const H=maps(false),V=maps(true);
function map(z,plane=false){
 const i=find(z),m=opticsCell[i];return product(matrix(m,z-m.a,plane,false),(plane?V:H).base[i]);
}
export function optics(s){
 const z=wrap(s,P),[x,p,,,eta]=map(z),[y,t]=map(z,true);
 return {bx:x*x*H.beta+p*p/H.beta,by:y*y*V.beta+t*t/V.beta,eta};
}
const ip=.65,k1=3.51635,k2=1.63635;
export const nsKickers=[[-k1,1],[-k2,-1],[k2,-1],[k1,1]].map(([s,n],i)=>({id:'K'+(i+1),s,k:n*15/(k1-k2),l:.65}));
export const strength=t=>Math.abs(t)>=2600?0:Math.cos(Math.PI*t/5200);
export function bump(z,t=0){
 const g=strength(t);let x=0,xp=0;
 for(const {s,k,l} of nsKickers){const v=clamp(z-s+l/2,0,l);x+=k*v*(z-s+l/2-v/2)/l;xp+=k*v/l;}
 return {x:x*g,xp:xp*g,g};
}
const T=1320000/499.681;
export function track(s){
 const j=Math.floor(s/P),v=s-j*P,u=j*H.mu,[a,b,c,d]=map(v);
 const x0=9.5*Math.cos(u),xp0=-9.5*Math.sin(u)/H.beta;
 const rel=a*x0+b*xp0,slope=c*x0+d*xp0;
 const turn=Math.round(s/C),k=bump(s-turn*C,turn*T),x=rel+k.x,xp=slope+k.xp;
 return {x,xp,rel,slope,bump:k,p:offset(s,x*.001),stored:offset(s,k.x*.001)};
}
// Each pair of damping wigglers has separate upstream/downstream
// hardware. Twin sources are represented separately even when canted
// branches are combined in the simplified front-end drawing.
const devices=[
 [2,'SIX','EPU',57,3.5,-1.98],[2,'SIX','EPU',57,3.5,1.98],[3,'HXN','IVU',20,3,0],
 [4,'ISR','IVU',23,2.8,0],[5,'SRX','IVU',21,1.5,1.30551],
 [7,'SST','U',42,1.6,-.98],[7,'SST','EPU',60,.89,1.05],
 [8,'ISS','DW',100,3.4,-1.8905],[8,'ISS','DW',100,3.4,1.8905],
 [9,'CDI','IVU',18,2.4,0],[10,'IXS','IVU',22,3,-1.75],[10,'IXS','IVU',22,3,1.75],
 [11,'CHX','IVU',20,3,0],[12,'SMI','IVU',23,2.8,0],[16,'LiX','IVU',23,2.8,0],
 [17,'AMX','IVU',21,1.5,-.995],[17,'FMX','IVU',21,1.5,.995],
 [18,'FXI','DW',100,3.4,-1.8905],[18,'FXI','DW',100,3.4,1.8905],
 [19,'NYX','IVU',18,1,-1.19],[21,'ESM','EPU',57,1.4,-1.56],[21,'ESM','EPU',105,2.7,.72],
 [23,'CSX','EPU',49,2,-1.205],[23,'IOS','EPU',49,2,1.28],
 [27,'HEX','SCW',70,1.1,0],[28,'PDF','DW',100,3.4,-1.8905],[28,'XPD','DW',100,3.4,1.8905]
];
export const nsIDs=devices.map(([cell,name,type,mm,l,x])=>{
 const s=cell*L+x;return {cell,name,type,mm,l,s,a:s-l/2,b:s+l/2,p:at(s),t:dir(s)};
});
const ports=[...new Set(nsIDs.map(d=>d.cell))].map(cell=>{
 const names=nsIDs.filter(d=>d.cell===cell).map(d=>d.name);
 return {cell,name:[...new Set(names)].join(' / '),type:'ID',s:cell*L};
});
for(const [cell,name] of [[4,'XFM'],[6,'BMM'],[7,'QAS'],[11,'CMS'],[17,'XFP']]){
 const s=cell*L+(cell%2?15.4486:16.69)-.335;
 ports.push({cell,name,type:'3PW',s});
}
ports.push({cell:8,name:'TES',type:'BM',s:8*L+16.69+.77},{cell:22,name:'FIS / MET',type:'IR',s:23*L+7.0886+.73});
export const nsPorts=ports.map(m=>({...m,p:at(m.s),t:dir(m.s)}));
export const nsRF=[22*L,24*L-1.916,24*L+1.916].map((s,j)=>({cell:j===0?22:24,id:'SRF'+(j+1),s}));
const gamma=3000/.51099895,period=.02,lambda=1.239841984e-9/9.65;
const K=Math.sqrt(2*(2*gamma**2*lambda*5/period-1)),A=K*period/(TAU*gamma);
export const NS={C,L,P,ip,T,rf:499.681,source,period,lambda,gamma,K,amplitude:A,qx:H.q,qy:V.q,beta:H.beta,
 tau:19,nominal:500,slots:1320,filled:1056,loss:960,voltage:3000,phi:Math.PI-Math.asin(960/3000)};
const bends=nsMagnets.filter(m=>m.type==='B'),dw=nsIDs.filter(m=>m.type==='DW');
const ids=nsIDs.filter(m=>m.type!=='DW');
export function turnEnergy(s,key='operation'){
 const total={bare:286.4,dw:649.1,full:831.8,operation:NS.loss}[key];
 const part=list=>list.reduce((sum,m)=>sum+clamp((s-m.a)/m.l),0)/list.length;
 // The parameter sheet compares three lattices. IPAC26 reports 960 keV in operation. Device-by-device
 // losses outside the six DWs are not inferred from gap information.
 const loss=286.4*part(bends)+(key!=='bare'?362.7*part(dw):0)+((key==='full'||key==='operation')?(total-649.1)*part(ids):0);
 const gain=total*nsRF.reduce((sum,m)=>sum+clamp(.5+(s-m.s)/.38),0)/3;
 return {loss,gain,delta:gain-loss};
}
