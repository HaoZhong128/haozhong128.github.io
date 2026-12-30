import {TAU,add,mul,yaw,clamp,ease,lerp} from './sirius-time.js';
import {entries,profiles} from './sirius-ring-data.js';
// Sirius SI lattice. Horizontal offsets point inwards, clockwise.
// A BC assembly is one bend in the optical cell with flanking low-field
// regions and a high-field core. Count the core only once.
const C=518.3899,cell=C/20,E=3,gamma=3000/.51099895,brho=E/.299792458;
const h=864,rf=.299792458*h*1000/C,T=1e3*h/rf;
const wrap=(s,m=C)=>{const z=(s%m+m)%m;return z<m-1e-9?z:0;};
const nameAt=n=>String(n).padStart(2,'0');
export const siriusMagnets=[],siriusDevices=[];
for(const [family,[[l,k,f],list]] of Object.entries(entries)){
 const type=profiles[family]?'B':/^Q/.test(family)?'Q':/^S[FD]/.test(family)?'S':family;
 list.forEach((a,j)=>{
  const m={type,family,s:a+.5*l,l,a,b:a+l,k,f,name:family+'-'+nameAt(j+1),pol:Math.sign(k||f)};
  (type.length===1?siriusMagnets:siriusDevices).push(m);
 });
}
siriusMagnets.sort((a,b)=>a.s-b.s);siriusDevices.sort((a,b)=>a.s-b.s);
const B=siriusMagnets.filter(m=>m.type==='B');
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const advance=(p,t,k,s)=>add(p,mul(axis(t+.5*k*s),k?2*Math.sin(.5*k*s)/k:s));
// First-order sector maps in each field slice. Keep the dispersion
// source in the augmented horizontal matrix. Units m, rad.
const I=[1,0,0,1,0,0];
function mat(k,l,b=0){
 const a=Math.sqrt(Math.abs(k)),p=a*l,c=k>0?Math.cos(p):k<0?Math.cosh(p):1;
 const s=k>0?Math.sin(p)/a:k<0?Math.sinh(p)/a:l;
 return [c,s,-k*s,c,k?b*(1-c)/k:b*l*l*.5,b*s];
}
function product([a,b,c,d,e,f],[A,B,C,D,E,F]){
 return [a*A+b*C,a*B+b*D,c*A+d*C,c*B+d*D,a*E+b*F+e,c*E+d*F+f];
}
const segments=[];let s0=0,t0=0,p0=[0,0,0],Mx=I,My=I,radLoss=0;
function extend(end,k=0,b=0){
 const l=end-s0;if(l<1e-10)return;
 const mx=mat(k+b*b,l,b),my=mat(-k,l);
 segments.push({s:s0,p:p0,t:t0,l,b,k,X:Mx,Y:My,mx,my,radLoss});
 radLoss+=l*b*b;p0=advance(p0,t0,b,l);t0+=b*l;s0=end;
 Mx=product(mx,Mx);My=product(my,My);
}
for(const m of siriusMagnets){
 extend(m.a);
 if(m.type==='B')for(const [l,a,k] of profiles[m.family])extend(s0+l,k,a/l);
 else extend(m.b,m.k);
}
extend(C);
function periodic([a,b,c,d,e,f]){
 const cos=.5*(a+d),sin=Math.sign(b)*Math.sqrt(1-cos*cos);
 return {beta:b/sin,alpha:(a-d)*.5/sin,eta:(e*(1-d)+b*f)/(2-a-d),slope:(f*(1-a)+e*c)/(2-a-d)};
}
function next(m,u){
 const [a,b,c,d,e,f]=m,{beta:B,alpha:A,eta:D,slope:P}=u,n=B*a-A*b;
 const beta=(n*n+b*b)/B,alpha=-(n*(B*c-A*d)+b*d)/B;
 const eta=a*D+b*P+e,slope=c*D+d*P+f;
 return {beta,alpha,eta,slope,phase:(u.phase||0)+Math.atan2(b,n)};
}
let twX=periodic(Mx),twY=periodic(My);
for(const d of segments){
 d.tx=twX;d.ty=twY;twX=next(d.mx,twX);twY=next(d.my,twY);
}
function locate(z){
 let j=0,k=segments.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=segments[h].s)j=h;else k=h;}
 return segments[j];
}
function frame(s){
 const z=wrap(s),d=locate(z),l=z-d.s,a=d.t+d.b*l;
 return {p:advance(d.p,d.t,d.b,l),theta:a,t:axis(a),n:normal(a),field:d.b*brho,k:d.k};
}
export function optics(s){
 const z=wrap(s),d=locate(z),l=z-d.s;
 const x=next(mat(d.k+d.b*d.b,l,d.b),d.tx),y=next(mat(-d.k,l),d.ty);
 return {bx:x.beta,by:y.beta,eta:x.eta,alpha:x.alpha,mu:x.phase+Math.round((s-z)/C)*twX.phase};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
export const siriusRing={C,at,dir,frame,centre:mul(at(C/2),.5)};

const straights=siriusDevices.filter(m=>/^mi[abp]$/.test(m.family));
export const siriusIDs=[
 [6,'CARNAÚBA','VPU29',29,51,1.5],[7,'CATERETÊ','VPU29',29,51,1.5],
 [8,'EMA','IVU18',18.5,108,2],[9,'MANACÁ','APU22',22,50,1.1],
 [10,'SABIÁ','DELTA52',52.5,22,1.2],[11,'IPÊ','UE44',44,48,2.15],
 [14,'PAINEIRA','IVU18',18.5,108,2],[15,'SUSSUARANA','S3PW',null,0,.612],
 [16,'SAGUI','APU58',58,17,1],[17,'SAPUCAIA','APU22',22,50,1.1],
 [20,'ARIRANHA','APU22',22,50,1.1]
].map(([sector,name,type,mm,n,l])=>{
 const s=straights[sector-1].s;return {sector,name,type,mm,n,l,s,a:s-l*.5,b:s+l*.5,p:at(s),t:dir(s)};
});
const source=siriusIDs[0].s,bc=B[2].s;
export const siriusPorts=siriusIDs.map(({name,s,p,t})=>({name,s,p,t,type:'ID'})).concat([{name:'BC',s:bc,p:at(bc),t:dir(bc),type:'B'}]);
export const carnaubaDirection=v=>yaw(frame(source).theta,v);
export const carnaubaWorld=v=>add(at(source),carnaubaDirection(v));
const inj=siriusDevices.find(m=>m.family==='InjNLKckr'),dp=siriusDevices.find(m=>m.family==='InjDpKckr');
const nlk=inj.s,entrance=19.35,incidence=-2.84,xN=entrance+incidence*nlk;
const u0=optics(nlk),wireY=Math.sqrt(1.906*14.603);
// One symmetric wire geometry for the field illustration. Wire current
// scaled to the injected centroid. Two additional trim pairs are separate.
export const wires=[];
for(const side of [-1,1])for(const mirror of [-1,1]){
 wires.push([1.906*side,wireY*mirror,side],[14.603*side,wireY*mirror,-side]);
}
function raw(x,y){
 let b=0;
 for(const [a,h,t] of wires)b+=t*(x-a)/((x-a)**2+(y-h)**2);
 return b;
}
const norm=-incidence/raw(xN,0);
export const kick=(x,y=0)=>norm*raw(x,y);
const A=xN/Math.sqrt(u0.bx),P=u0.alpha*A;
export function track(s){
 let x=entrance+s*incidence;
 if(s>nlk){
  const q=optics(s),mu=q.mu-u0.mu;
  x=Math.sqrt(q.bx)*(A*Math.cos(mu)+P*Math.sin(mu));
 }
 return {x,p:offset(s,x*.001)};
}
// Integrate the linear radiation invariants over all 3480 magnetic slices.
const Cq=3.8319e-13;let i3=0,i4=0,i5=0;
for(const d of segments){
 const b=d.b;if(!b)continue;
 i3+=Math.abs(b)**3*d.l;
 for(const [a,w] of [[-.77459666924,5],[0,8],[.77459666924,5]]){
  const thin=next(mat(d.k+b*b,(1+a)*.5*d.l,b),d.tx);
  const {beta:B,alpha:A,eta:D,slope:P}=thin;
  i4+=D*b*(b*b+2*d.k)*w*d.l/18;
  i5+=(D*D+(A*D+B*P)**2)/B*Math.abs(b)**3*w*d.l/18;
 }
}
const I2=radLoss,Jx=1-i4/I2,eps=Cq*gamma**2*i5/(I2-i4),spread=Math.sqrt(Cq*gamma**2*i3/(2*I2+i4));
const loss=88.46*E**4*I2/TAU,tau=2*E*1e6/(loss*Jx)*T*1e-6;
export function beamSize(s){
 const f=optics(s);
 return {x:1e6*Math.hypot(Math.sqrt(eps*f.bx),spread*f.eta),y:1e6*Math.sqrt(eps*.01*f.by)};
}
const voltage=3000,phi=Math.PI-Math.asin(loss/voltage);
const R=entries.SRFCav[1][0],R1=R-1.38,R2=R+1.38;
export function budget(s){
 const z=wrap(s),d=locate(z);
 const spent=loss*(d.radLoss+d.b*d.b*(z-d.s))/I2;
 const gain=loss*.5*(ease(z,R1-.139,R1+.139)+ease(z,R2-.139,R2+.139));
 return {spent,gain,balance:gain-spent};
}
const period=.029,nPeriods=51,L=period*nPeriods,photon=10,harmonic=7;
const fundamental=1.239841984e-9*2*gamma**2/period;
const K=Math.sqrt(2*(fundamental*harmonic/photon-1)),field=K/(.934*2.9);
const gap=9.7+29/Math.PI*Math.log(.85/field);
export const fieldAt=g=>.85*Math.exp(-Math.PI*(g-9.7)/29);
export const KAt=g=>fieldAt(g)*.934*2.9;
export const resonance=(g,n=harmonic)=>n*fundamental/(1+.5*KAt(g)**2);
export const grating=x=>Math.abs(Math.sin(Math.PI*x))<1e-9?1:(Math.sin(Math.PI*nPeriods*x)/(nPeriods*Math.sin(Math.PI*x)))**2;
export function oscillation(x,g=gap,scale=1){
 const k=KAt(g),amp=k*period/TAU/gamma,a=TAU*clamp(x+L*.5,0,L)/period;
 const slope=k/gamma*Math.sin(a),y=amp*(1-Math.cos(a));
 return {k,amp,y,slope,b:Math.abs(x)>L*.5?0:fieldAt(g)*Math.cos(a),p:carnaubaWorld([x,y*scale,0])};
}
export const slippage=u=>period/(2*gamma**2)*(u*(1+K**2/2)-K**2*Math.sin(2*TAU*u)/(4*TAU));
export const angleEnergy=theta=>photon*(1+.5*K*K)/(1+.5*K*K+(gamma*theta*1e-6)**2);
export const SIRIUS={C,cell,B,E,brho,rf,h,T,gamma,inj,dp,nlk,xN,incidence,entrance,bc,source,R,R1,R2,
 I2,i3,i4,i5,Jx,eps,spread,loss,phi,voltage,tau,Qx:twX.phase/TAU,Qy:twY.phase/TAU,
 L,period,nPeriods,K,field,gap,harmonic,photon,straights};
