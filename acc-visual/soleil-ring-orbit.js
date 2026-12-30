import {TAU,add,mul,yaw,clamp,ease,lerp} from './soleil-time.js';
// Matched coordinate origin PtINJ. Averaged 4-fold bend placement,
// first-quarter stations and longitudinal lengths from AT soleil.m.
// The effective pole lengths for transport differ from mechanical lengths.
const C=354.097,quarter=C/4,E=2.75,h=416,T=C/.299792458,rf=1000*h/T,gamma=2750/.51099895;
const arcLength=1.052433,brho=E/.299792458,bend=TAU/32,rho=arcLength/bend,field=brho/rho;
const wrap=(s,m=C)=>(s%m+m)%m;
const layout=[["Q1",4.7476],["S1",5.2976],["Q2",5.7276],["Q3",6.7076],["S2",7.0676],["BEND",8.383815],["Q4",9.51003],["S3",9.87003],["Q5",10.50633],["S4",11.13633],["Q5",11.76633],["S3",12.40267],["Q4",12.76267],["BEND",13.888885],["Q6",15.0151],["S5",15.3751],["Q7",15.9951],["S6",16.4251],["Q8",16.9751],["Q8",24.259454],["S8",24.809454],["Q7",25.239454],["S7",25.859454],["Q6",26.219454],["BEND",27.345669],["Q9",28.471884],["S9",28.831884],["Q10",29.468184],["S10",29.828184],["S10",33.638144],["Q10",33.998144],["S9",34.634484],["Q9",34.994484],["BEND",36.120699],["Q6",37.246914],["S7",37.606914],["Q7",38.226914],["S8",38.656914],["Q8",39.206914],["Q8",46.491268],["S8",47.041268],["Q7",47.471268],["S7",48.091268],["Q6",48.451268],["BEND",49.577483],["Q9",50.703698],["S9",51.063698],["Q10",51.699998],["S10",52.059998],["S10",55.869958],["Q10",56.229958],["S9",56.866258],["Q9",57.226258],["BEND",58.352473],["Q6",59.478688],["S7",59.838688],["Q7",60.458688],["S8",60.888688],["Q8",61.438688],["Q8",68.723042],["S6",69.273042],["Q7",69.703042],["S5",70.323042],["Q6",70.683043],["BEND",71.809258],["Q4",72.935473],["S3",73.295473],["Q5",73.931773],["S4",74.561773],["Q5",75.191773],["S3",75.828173],["Q4",76.188173],["BEND",77.314388],["S2",78.630603],["Q3",78.990603],["Q2",79.970603],["S1",80.400603],["Q1",80.950603]];
const bpm=[4.2765,6.1425,10.12203,11.41393,12.19767,15.6272,17.4761,23.759004,25.654454,29.083884,30.248584,33.217144,34.429484,37.859014,39.707914,45.990818,47.886268,51.315598,52.480398,55.448958,56.661358,60.090788,61.939688,68.222592,70.117942,73.547473,74.839373,75.623173,79.602603,81.451603,92.769403,94.665403,98.644933,99.936833,100.720633,104.150163,105.999063,112.281967,114.177967,117.607397,118.772097,121.740657,122.953057,126.382487,128.231387,134.514291,136.410291,139.839721,141.004421,143.972981,145.185381,148.614811,150.463711,156.746615,158.642615,162.072045,163.363945,164.147745,168.127175,169.976175,181.293975,183.189975,187.169505,188.461405,189.245205,192.674735,194.523635,200.806539,202.702539,206.131969,207.296669,210.265229,211.477629,214.907059,216.75596,223.038864,224.934864,228.364294,229.528994,232.497554,233.709954,237.139384,238.988284,245.271188,247.167188,250.596618,251.888518,252.672318,256.651748,258.500748,262.768048,265.512548,269.818748,271.714748,275.694278,276.986178,277.769978,281.199508,283.048408,289.331312,291.227312,294.656742,295.821442,298.790002,300.002402,303.431832,305.280732,311.563636,313.459636,316.889066,318.053766,321.022326,322.234726,325.664156,327.513056,333.79596,335.69196,339.12139,340.41329,341.19709,345.17652,346.99552];
const strengths=[-1.148605,1.698188,-0.8977849,-1.032541,1.776718,1.551736,-1.229389,-1.163583,2.034258,-1.357527,-1.356975,1.736498,1.713696,-0.6375736,1.687181,-1.210124,-1.126772,1.874242,-1.336224,-1.671113,1.667791],settings=[0,1,2,3,4,5,6,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,6,12,12,6,13,14,15,15,14,13,6,12,12,6,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,6,5,4,3,2,1,0,0,1,2,3,4,5,6,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,6,12,12,6,16,17,18,19,20,19,18,17,16,6,12,12,6,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,10,11,11,10,7,8,9,9,8,7,6,5,4,3,2,1,0];
export const soleilMagnets=[],soleilMonitors=bpm;
function addMag(name,s){
 const type=name[0],isLong=['Q2','Q7','Q12'].includes(name),l=type==='Q'?(isLong?.46:.32):type==='B'?arcLength:.16;
 soleilMagnets.push({type,name,s,l,a:s-l*.5,b:s+l*.5,eff:type==='Q'?(isLong?.4962:.3602):l});
}
for(let j=0;j<4;j++)for(const [k,s] of layout)if(k!=='S1'||Math.abs(s+(j-3)*quarter)>9)addMag(k,s+j*quarter);
for(const [k,s] of [["S11",257.449748],["Q11",263.269748],["S12",263.679748],["Q12",264.159748],["S12",264.639748],["Q11",265.049748],["S11",270.869748]])addMag(k,s);
soleilMagnets.sort((a,b)=>a.s-b.s);
const Q=soleilMagnets.filter(d=>d.type==='Q'),B=soleilMagnets.filter(d=>d.type==='B');
Q.forEach((d,i)=>d.k=strengths[settings[i]]);
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const sections=[];let last=0,t=0,p=[0,0,0];
function span(l,k=0){
 sections.push({s:last,t,p,k});
 p=add(p,mul(axis(t+.5*k*l),k?2*Math.sin(.5*k*l)/k:l));t+=k*l;last+=l;
}
for(const m of B){span(m.a-last);span(arcLength,1/rho);}
span(C-last);
function lookup(table,q){
 let j=0,k=table.length;
 while(j+1<k){const m=(j+k)>>1;if(q>=table[m].s)j=m;else k=m;}return table[j];
}
function frame(s){
 const z=wrap(s),m=lookup(sections,z),l=z-m.s,a=m.t+m.k*l,c=z-(quarter*3-1.4125),b=5.209,d=1.66,r=.00325,dx=clamp(b-Math.abs(c),0,b-d)*Math.tan(r),q=a+(Math.abs(c)<b&&Math.abs(c)>d?Math.sign(c)*r:0);
 return {p:add(add(m.p,mul(axis((m.t+a)/2),m.k?2*Math.sin(.5*m.k*l)/m.k:l)),mul(normal(a),-dx)),theta:q,t:axis(q),n:normal(q),field:m.k*brho};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const soleilRing={C,at,dir,frame,centre:mul(at(C/2),.5)};
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}
// Linear, uncoupled transport with hard edges and dipole pole faces.
// Matrices store the 2 × 2 map and two dispersion-affine terms.
const I=[1,0,0,1,0,0];
function product([a,b,c,d,e,f],[g,h,i,j,k,l]){
 return [a*g+b*i,a*h+b*j,c*g+d*i,c*h+d*j,a*k+b*l+e,c*k+d*l+f];
}
function sector(k,l,h){
 if(!k)return [1,l,0,1,h*l*l/2,h*l];
 const r=Math.sqrt(Math.abs(k)),v=r*l,c=k>0?Math.cos(v):Math.cosh(v),u=(k>0?Math.sin(v):Math.sinh(v))/r;
 return [c,u,-k*u,c,h*(1-c)/k,h*u];
}
const transfer=[];
let mx=I,my=I,start=0;
function body(l,x,y,h=0){
 transfer.push({s:start,x,y,h,mx,my});
 mx=product(sector(x,l,h),mx);my=product(sector(y,l,0),my);start+=l;
}
function face(a){
 const g=1/rho,d=.5*.053576*(1+Math.sin(a)**2)*g/Math.cos(a);
 mx=product([1,0,g*Math.tan(a),1,0,0],mx);
 my=product([1,0,-g*Math.tan(a-d),1,0,0],my);
}
for(const m of soleilMagnets){
 if(m.type==='S')continue;
 body(m.s-m.eff/2-start,0,0);
 if(m.type==='Q')body(m.eff,m.k,-m.k);
 else{face(.09757477);body(m.eff,.00204+1/(rho*rho),-.00204,1/rho);face(.09907477);}
}
body(C-start,0,0);
function match([a,b,c,d,e,f]){
 const x=.5*(a+d),v=Math.sign(b)*Math.sqrt(1-x*x),D=2-a-d;
 return {b:b/v,a:(a-d)*.5/v,g:-c/v,q:Math.acos(x)/TAU*(v<0?-1:1)+(v<0?1:0),r:((1-d)*e+b*f)/D,p:(c*e+(1-a)*f)/D};
}
const tx=match(mx),ty=match(my);
function twiss([a,b,c,d,e,f],w){
 const beta=a*a*w.b-2*a*b*w.a+b*b*w.g;
 const alpha=(a*d+b*c)*w.a-a*c*w.b-b*d*w.g;
 return {beta,alpha,eta:a*w.r+b*w.p+e};
}
export function optics(s){
 const z=wrap(s),m=lookup(transfer,z),l=z-m.s;
 const x=product(sector(m.x,l,m.h),m.mx),y=product(sector(m.y,l,0),m.my);
 const v=twiss(x,tx),w=twiss(y,ty);
 return {bx:v.beta,by:w.beta,ax:v.alpha,ay:w.alpha,eta:v.eta,m11:x[0],m12:x[1]};
}
const source=quarter-1.4125,R=20.61755,M=31.73286,first=B[0].s;
const sectionS=[-1.41250,R,M,42.84936,53.96468,65.08114],sectionN=['SDL01','SDM02','SDC02','SDM03','SDC03','SDM04'];
export const soleilStraights=Array.from({length:24},(_,j)=>{
 const q=Math.floor(j/6),k=j%6,n=sectionN[k],tag=n.slice(0,3);
 return {name:tag+String(Number(n.slice(3))+4*q).padStart(2,'0'),s:sectionS[k]+q*quarter,l:k===0?12:tag==='SDC'?3.8:7};
});
export const soleilRF=[-2.01,-.89,.89,2.01].map(x=>R+x);
export const soleilKickers=[-6.4695,-3.4675,.7575,3.7595].map((s,j)=>({s,name:'K'+(j+1),l:.60,pol:j===0||j===3?1:-1}));
export const soleilIDs=[
 ['SDC03','PSICHÉ','WSV50',50,38,0],
 ['SDL05','DESIRS','HU640',640,14,0],
 ...[6,7,10,11,14].map(n=>['SDC'+String(n).padStart(2,'0'),'U20 · '+n,'U20',20,90,0]),
 ['SDM11','PROXIMA 2A','U24',24,75,-1.43],
 ['SDL13','ANATOMIX','U18',18,99,-3.4345],['SDL13','NANOSCOPIUM','U18',18,99,3.4345]
].map(([port,name,type,mm,n,d])=>{
 const s=soleilStraights.find(r=>r.name===port).s+d,l=n*mm*.001;
 return {s,p:at(s),t:dir(s),port,name,type,l,n,mm,d};
});
export const soleilPorts=soleilIDs.map(({name,s,p,t})=>({name,s,p,t,type:'ID'})).concat([0,5,8,13,16,21,24,29].map(j=>({s:B[j].s,name:'B'+(j+1),p:at(B[j].s),t:dir(B[j].s),type:'BM'})));
export const desirWorld=v=>add(at(source),desirDirection(v));
export const desirDirection=v=>yaw(frame(source).theta,v);
const loss=1150,voltage=3000,phi=Math.PI-Math.asin(loss/voltage);
export function budget(s){
 const z=wrap(s);
 const gain=soleilRF.reduce((a,x)=>a+.25*loss*ease(z,x-.18,x+.18),0);
 const dipoles=B.reduce((a,m)=>a+29.5*clamp((z-m.a)/m.l),0);
 // The RF specification allocates 184 keV to IDs and 22 keV to other
 // modes. Represent those two terms as a distributed allowance.
 const extra=206*z/C;
 return {gain,spent:dipoles+extra,dipoles,extra,balance:gain-dipoles-extra};
}
export const pulsePower=t=>Math.cos(Math.PI*clamp(t,-3250,3250)/6500);
export function bump(s){
 const x=wrap(s+C/2)-C/2;
 return 13*(clamp((x+6.4695)/3.002)-clamp((x-.7575)/3.002));
}
export function track(s){
 const g=pulsePower(s*T/C),stored=bump(s)*g,w=optics(s),turn=Math.floor(s/C);
 let a=8,b=0;
 for(let i=0;i<turn;i++)[a,b]=[mx[0]*a+mx[1]*b,mx[2]*a+mx[3]*b];
 const x=stored+w.m11*a+w.m12*b;
 return {p:offset(s,.001*x),stored:offset(s,.001*stored),bump:stored,x,g};
}
const period=.64,nPeriods=14,L=period*nPeriods,wavelength=100e-9;
const photon=1.239841984e-6/wavelength,K=Math.sqrt(2*(2*gamma*gamma*wavelength/period-1)),peak=K/(.934*64);
export const lambda=(k,theta=0)=>.5*period*(1+k*k*.5+(theta*gamma)**2)/gamma**2;
export const grating=x=>Math.abs(Math.sin(Math.PI*x))<1e-9?1:(Math.sin(Math.PI*nPeriods*x)/(nPeriods*Math.sin(Math.PI*x)))**2;
export function oscillation(x,scale=1,k=K){
 const amp=k*period/(TAU*gamma),phase=TAU*clamp(x+.5*L,0,L)/period;
 const y=amp*(1-Math.cos(phase)),slope=k/gamma*Math.sin(phase);
 return {amp,y,slope,b:Math.abs(x)>L*.5?0:peak*(k/K)*Math.cos(phase),p:desirWorld([x,y*scale,0])};
}
// Slippage accumulates from the reduction in forward velocity, averaged over
// the fraction t of one period. This is a distance in m, not a massless model.
export const slip=(t,k=K)=>period/(2*gamma*gamma)*(t*(1+k*k*.5)-k*k*Math.sin(2*TAU*t)/(4*TAU));
export const SOLEIL={C,E,T,h,rf,gamma,brho,rho,field,B,quarter,source,L,K,wavelength,peak,period,nPeriods,photon,R,M,first,loss,voltage,phi,tx,ty};
