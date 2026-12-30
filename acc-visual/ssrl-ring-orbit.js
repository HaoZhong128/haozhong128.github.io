import {TAU,add,mul,sub,yaw,clamp,ease,lerp} from './ssrl-time.js';
// Clockwise, +X forward and +Z inward. Nominal AT station lengths
// rescaled to the operational circumference. s = 0 at the septum exit.
const C=234.137,E=3,h=372,T=C/.299792458,rf=h*1000/T,gamma=3000/.51099895;
const scale=C/234.14401224,bend=TAU/34,brho=E/.299792458,Lb=1.5048*scale,rho=Lb/bend,field=brho/rho;
const wrap=(s,m=C)=>(s%m+m)%m;
const station=[0,208.651102,221.212468,-1.24013,10.451285,22.142699,33.834114,45.525529,58.086894,74.832995,91.579096,104.140461,115.831876,127.523291,139.214705,150.90612,162.597535,175.1589,191.905001].map(s=>s*scale);
export const ssrlStraights=station.slice(1).map((s,j)=>({s:wrap(s),n:j+1,name:(j+1)+'S',l:j%9===8?7.6066:j%9===0||j%9===7?4.80:3.06}));
const source=station[16],R=station[18],D=station[9];
export const ssrlRF=[-2.262,-.754,.754,2.262].map(x=>R+x);
export const ssrlMagnets=[],ssrlMonitors=[],ssrlCorrectors=[],ssrlKickers=[];
const elements={
 BPM:[0,0.165804,1.2414902,3.06918734,4.28622134,6.14196734,9.04535068,11.85721868,12.93290488,14.76060202,15.97763602,17.83338202,20.73676536,23.54863336,24.62431956,26.4520167,27.6690507,29.5247967,32.42818004,35.24004804,36.31573424,38.14343138,39.36046538,41.21621138,44.11959472,46.93146272,48.00714892,49.83484606,51.05188006,52.90762606,55.8110094,60.3627788,61.728805,63.31332254,65.13395254,67.53646926,69.5505028,71.0859132,78.5122338,80.19216,82.07280314,83.89343102,86.29594942,87.94729436,89.30310976,93.85498076,94.93066696,96.7583641,97.9753981,99.8311441,102.73452744,105.54639544,106.62208164,108.44977878,109.66681278,111.52255878,114.42594212,117.23781012,118.31349632,120.14119346,121.35822746,123.21397346,126.1173568,128.9292248,130.004911,131.83260814,133.04964214,134.90538814,137.80877148,140.62063948,141.69632568,143.52402282,144.74105682,146.59680282,149.50018616,152.31205416,153.38774036,155.2154375,156.4324715,158.2882175,161.19160084,164.00346884,165.07915504,166.90685218,168.12388618,169.97963218,172.88301552,177.43478492,178.80081112,180.38532866,182.20595866,184.60847538,186.62250892,188.15791932,195.58423992,197.26416612,199.14480926,200.96543714,203.36795554,205.01930048,206.37511588,210.92698688,212.00267308,213.83037022,215.04740422,216.90315022,219.80653356,222.61840156,223.69408776,225.5217849,226.7388189,228.5945649,231.49794824],
 QF:[0.3533895,0.46654,8.74461468,12.15795468,20.43602936,23.84936936,32.12744404,35.54078404,43.81885872,47.23219872,55.5102734,94.15571676,102.43379144,105.84713144,114.12520612,117.53854612,125.8166208,129.2299608,137.50803548,140.92137548,149.19945016,152.61279016,160.89086484,164.30420484,172.58227952,211.22772288,219.50579756,222.91913756,231.19721224],
 COR:[0.15,0.834,3.52918534,5.41641934,8.36344468,12.52541468,15.22060002,17.10783402,20.05485936,24.21682936,26.9120147,28.7992487,31.74627404,35.90824404,38.60342938,40.49066338,43.43768872,47.59965872,50.29484406,52.18207806,55.1291034,61.0385148,63.83388574,66.26225426,70.4854952,79.1799952,82.59296614,85.02373442,88.61347536,94.52317676,97.2183621,99.1055961,102.05262144,106.21459144,108.90977678,110.79701078,113.74403612,117.90600612,120.60119146,122.48842546,125.4354508,129.5974208,132.29260614,134.17984014,137.12686548,141.28883548,143.98402082,145.87125482,148.81828016,152.98025016,155.6754355,157.5626695,160.50969484,164.67166484,167.36685018,169.25408418,172.20110952,178.11052092,180.90589186,183.33426038,187.55750132,196.25200132,199.66497226,202.09574054,205.68548148,211.59518288,214.29036822,216.17760222,219.12462756,223.28659756,225.9817829,227.8690169,230.81604224],
 QD:[0.1634591,1.10654,8.10461468,12.79795468,19.79602936,24.48936936,31.48744404,36.18078404,43.17885872,47.87219872,54.8702734,94.79571676,101.79379144,106.48713144,113.48520612,118.17854612,125.1766208,129.8699608,136.86803548,141.56137548,148.55945016,153.25279016,160.25086484,164.94420484,171.94227952,211.86772288,218.86579756,223.55913756,230.55721224],
 BEND:[1.5048,2.15757267,7.05358201,13.84898735,18.74499669,25.54040203,30.43641137,37.23181671,42.12782605,48.92323139,53.81924073,95.84674943,100.74275877,107.53816411,112.43417345,119.22957879,124.12558813,130.92099347,135.81700281,142.61240815,147.50841749,154.30382283,159.19983217,165.99523751,170.89124685,212.91875555,217.81476489,224.61017023,229.50617957],
 SD:[0.25,3.23860534,5.97254934,14.93002002,17.66396402,26.6214347,29.3553787,38.31284938,41.04679338,50.00426406,52.73820806,96.9277821,99.6617261,108.61919678,111.35314078,120.31061146,123.04455546,132.00202614,134.73597014,143.69344082,146.42738482,155.3848555,158.1187995,167.07627018,169.81021418,213.99978822,216.73373222,225.6912029,228.4251469],
 SF:[0.21,4.07057534,5.14057934,15.76199002,16.83199402,27.4534047,28.5234087,39.14481938,40.21482338,50.83623406,51.90623806,97.7597521,98.8297561,109.45116678,110.52117078,121.14258146,122.21258546,132.83399614,133.90400014,144.52541082,145.59541482,156.2168255,157.2868295,167.90824018,168.97824418,214.83175822,215.90176222,226.5231729,227.5931769],
 QFC:[0.5123803,4.60557734,16.29699202,27.9884067,39.67982138,51.37123606,98.2947541,109.98616878,121.67758346,133.36899814,145.06041282,156.7518275,168.44324218,215.36676022,227.0581749],
 K3:[1.2,10.33364458],
 QFZ:[0.3533895,60.6635148,89.00247536,177.73552092,206.07448148],
 QDZ:[0.3533895,61.4135148,88.25247536,178.48552092,205.32448148],
 BDM:[1.14329,62.62770027,68.27880973,81.38718067,87.03828989,179.69970639,185.35081585,198.45918679,204.11029601],
 SDM:[0.21,63.52688574,67.37962426,82.28636614,86.13910442,180.59889186,184.45163038,199.35837226,203.21111054],
 SFM:[0.21,64.91825574,65.98825574,83.67773442,84.74773442,181.99026186,183.06026186,200.74974054,201.81974054],
 QFY:[0.5123803,65.45325574,84.21273442,182.52526186,201.28474054],
 QDY:[0.3533895,69.2429952,80.4229952,186.31500132,197.49500132],
 QFX:[0.6105311,69.9879952,79.6779952,187.06000132,196.75000132],
 QDX:[0.3533895,70.8529952,78.8129952,187.92500132,195.88500132],
 K1:[1.2,221.33010766],
 K2:[0.6,232.48144214]
};
// Quadrupole gradients are a linear match to the published 7 nm optics,
// not operating current settings. K1 and K3 straddle the entire injection arc.
const main={QF:1.86378173826,QD:-1.5172083338,QFC:1.6943437652,BEND:-.31537858,BDM:-.31537858,SD:-1,SF:1,SDM:-1,SFM:1};
const matchIndex=['QFZ','QDZ','QFY','QDY','QFX','QDX'];
const west=[2.16414403,-1.36124196,1.48005852,-1.34153075,2.05358626,-1.91543726];
const east=[1.3951066,-1.11438326,1.41070505,-1.95989799,2.02617324,-1.24043622];
function magnetic(s,name,l,k){
 const type=name[0],h=type==='B'?bend*(name==='BEND'?1:.75)/l:0;
 ssrlMagnets.push({s,name,type,l,a:s-l/2,b:s+l/2,k:k/(scale*scale),h,field:h*brho});
}
for(const [name,[length,...points]] of Object.entries(elements))for(const z of points){
 const s=z*scale,l=length*scale;
 if(name==='BPM')ssrlMonitors.push(s);
 else if(name==='COR')ssrlCorrectors.push(s);
 else if(name[0]==='K')ssrlKickers.push({s:s>C/2?s-C:s,name,l,pol:name==='K2'?1:-1});
 else magnetic(s,name,l,main[name]??(Math.abs(s-D)<18?east:west)[matchIndex.indexOf(name)]);
}
for(let j=-1;j<=1;j++)magnetic(D+.49*j*scale,j?'QU':'QV',(j?.30:.48)*scale,j?-3.1:2.55591);
ssrlMagnets.sort((a,b)=>a.s-b.s);
const B=ssrlMagnets.filter(m=>m.type==='B'),first=B[0].s;
const axis=t=>[Math.cos(t),0,Math.sin(t)],normal=t=>[-Math.sin(t),0,Math.cos(t)];
const sections=[];let last=0,t=0,p=[0,0,0];
function span(l,k=0){
 sections.push({s:last,t,p,k});
 p=add(p,mul(axis(t+.5*k*l),k?2*Math.sin(.5*k*l)/k:l));t+=k*l;last+=l;
}
for(const m of B){span(m.a-last);span(m.l,m.h);}
span(C-last);
function frame(s){
 const z=wrap(s);let j=0,k=sections.length;
 while(j+1<k){const h=(j+k)>>1;if(z>=sections[h].s)j=h;else k=h;}
 const m=sections[j],l=z-m.s,a=m.t+m.k*l;
 return {p:add(m.p,mul(axis((m.t+a)/2),m.k?2*Math.sin(.5*m.k*l)/m.k:l)),theta:a,t:axis(a),n:normal(a),field:m.k*brho};
}
const at=s=>frame(s).p,dir=s=>frame(s).t;
export const ssrlRing={C,at,dir,frame,centre:mul(at(C/2),.5)};
export function offset(s,z=0,y=0){const f=frame(s);return [f.p[0]+z*f.n[0],y,f.p[2]+z*f.n[2]];}

export const exafsWorld=v=>add(at(source),exafsDirection(v));
export const exafsDirection=v=>yaw(frame(source).theta,v);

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
function face(g,a){
 mx=product([1,0,g*Math.tan(a),1,0,0],mx);
 my=product([1,0,-g*Math.tan(a),1,0,0],my);
}
for(const m of ssrlMagnets){
 if(m.type==='S')continue;
 body(m.a-start,0,0);
 const g=m.h;
 if(g)face(g,.5*m.l*g);
 body(m.l,m.k+g*g,-m.k,g);
 if(g)face(g,.5*m.l*g);
}
body(C-start,0,0);
function lookup(A,s){let a=0,b=A.length;while(a+1<b){const j=(a+b)>>1;if(A[j].s<=s)a=j;else b=j;}return A[a];}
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
function pair(s){
 const z=wrap(s),m=lookup(transfer,z),l=z-m.s;
 const x=product(sector(m.x,l,m.h),m.mx),y=product(sector(m.y,l,0),m.my);
 return {x,y};}
export function optics(s){
 const {x,y}=pair(s),v=twiss(x,tx),w=twiss(y,ty);
 return {bx:v.beta,by:w.beta,ax:v.alpha,ay:w.alpha,eta:v.eta,m11:x[0],m12:x[1],sx:1e6*Math.sqrt(v.beta*7e-9+(v.eta*.001)**2),sy:1e6*Math.sqrt(w.beta*8e-12)};
}
export const ssrlIDs=[],ssrlPorts=[];
function id(slot,port,type,mm,l,d=0,cant=0){
 const name='BL'+port,s=station[slot]+d,p=at(s),t=yaw(cant,dir(s));
 ssrlIDs.push({slot,port,name,s,p,t,l,type,mm,n:Math.round(l*1000/mm)});
 ssrlPorts.push({name,s,p,t,type:'ID'});
}
// Beamline positions reflect the post-relocation map, not the 2003 layout.
id(5,7,'W',174,2.26);
id(6,10,'W',128,2.17);
id(7,9,'W',260,2.08);
id(9,'12-1','IVU',18,1.458,-2.01,.005);id(9,'12-2','IVU',22,1.474,2.01,-.005);
id(11,6,'W',70,2.24);
id(12,5,'EPU',70,2.17);
id(13,15,'IVU',22,2.2);
id(14,17,'IVU',22,2.2);
id(15,11,'W',174,2.26);
id(16,4,'W',230,2.3);
id(17,13,'EPU',65,3.12);
for(const [n,i] of [[2,4],[8,8],[16,14],[14,28]]){
 const m=B[i],s=m.s;
 ssrlPorts.push({name:'BL'+n,s,p:at(s),t:dir(s),type:'BM'});
}
const [k1,k2,k3]=ssrlKickers.sort((a,b)=>a.s-b.s);
const inverse=([a,b,c,d])=>[d,-b,-c,a,0,0];
const transport=(a,b)=>product(pair(b).x,inverse(pair(a).x));
const theta=-13.5*pair(k3.s).x[0]/pair(k3.s).x[1];
const k2x=13.5+theta*k2.s,m12=transport(k1.s,k2.s)[1];
export function bump(z){
 const s=wrap(z+C/2)-C/2;
 if(s<k1.s||s>k3.s)return 0;
 if(s<k2.s)return k2x*transport(k1.s,s)[1]/m12;
 if(s<0)return 13.5+theta*s;
 const [a,b]=pair(s).x;return a*13.5+b*theta;
}
const tune=15.1;
export const pulsePower=t=>Math.cos(Math.PI*clamp(t,-375,375)/750);
export function track(z){
 const s=wrap(z),g=pulsePower(z*T/C),stored=bump(z)*g;
 const turn=Math.floor(z/C),mat=pair(s).x;
 let a=7,b=-theta;
 for(let i=0;i<Math.min(turn,2);i++)[a,b]=[mx[0]*a+mx[1]*b,mx[2]*a+mx[3]*b];
 const x=stored+mat[0]*a+mat[1]*b;
 return {x,g,bump:stored,p:offset(z,.001*x),stored:offset(z,.001*stored)};
}
// Bend-only energy loss from the second radiation integral.
const weight=B.reduce((a,b)=>a+b.h*b.h*b.l,0),loss=88.46*E**4*weight/TAU,voltage=3200,phi=Math.PI-Math.asin(loss/voltage);
export function budget(s){
 const z=wrap(s),gain=ssrlRF.reduce((a,r)=>a+loss/4*ease(z,r-.144,r+.144),0);
 const spent=B.reduce((a,b)=>a+loss/weight*b.h*b.h*b.l*clamp((z-b.a)/b.l),0);
 return {gain,spent,balance:gain-spent};
}
export const fill=[0,...[29,111,193,275].flatMap(x=>Array.from({length:69},(_,j)=>x+j))];
// A fixed observation point, halfway round the machine. Times span a full
// revolution. Slow the last pass near the isolated bunch without rewinding.
export function passage(u,detail=false){
 const v=clamp(u)*2-1,relative=v*(detail?40+146*v**6:h/2);
 const bucket=((Math.round(relative)%h)+h)%h,dt=relative*T/h;
 const current=!bucket?20:fill.includes(bucket)?480/(fill.length-1):0;
 return {bucket,current,dt,relative,x:C*(.5+relative/h),station:C*.5,
         neighbour:fill[1]*T/h,charge:current*T/1000};
}
export const critical=B=>.665*E*E*B;
const period=.23,peak=2,nPeriods=10,K=.934*peak*100*period,L=period*nPeriods;
const side=-.004,amplitude=K*period/(TAU*gamma),launch=period/TAU*Math.asin(gamma*side/K);
export function oscillation(x,scale=1){
 const phase=TAU*clamp(x+L*.5,0,L)/period;
 const z=amplitude*(1-Math.cos(phase)),slope=K/gamma*Math.sin(phase);
 return {z,slope,b:Math.abs(x)>L*.5?0:-peak*Math.cos(phase),p:exafsWorld([x,0,z*scale])};
}
// Fixed emission sites on the first field period. Rays always extend
// downstream from the phase where a given bunch actually passed that site.
export function fanRays(x,scale=18){
 return Array.from({length:24},(_,j)=>-L*.5+(j+.5)*period/8)
  .filter(v=>v<=x&&x-v<.55).map(v=>{
    const q=oscillation(v),dx=x-v;
    return {v,dx,angle:q.slope,start:q.z*scale,z:(q.z+dx*q.slope)*scale};
  });
}
export const photon=(x,a=side)=>exafsWorld([x,0,x*a]);
export const SSRL={C,E,T,h,rf,gamma,brho,rho,field,B,source,R,D,first,loss,voltage,phi,tune,period,peak,K,L,nPeriods,side,amplitude,launch,theta};
