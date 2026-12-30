import {add,sub,mul,rad,unit,clamp} from './pls-time.js';
const {cos,sin}=Math;
export const layout={linac:170,transport:86,drop:6,approach:8.234*rad,azimuth:18.5*rad,
 offset:-.029,bump:-.0155,septum:1.40,wall:-.0208,exit:[0,0,-.029]};
const {linac,transport,drop,approach:h,azimuth:w,septum}=layout;
const horizontal=[['HB1',3.74,1.10,-w/2,'H'],['HB2',10.81,1.10,-w/2,'H']];
const v1=39.5,v2=49.1;
// A pair of vertical arcs of opposite curvature plus the intervening drift.
// Resolve the final uphill drift to land exactly at y = 0 at the septum exit.
const rise=(L,d)=>L*(1-cos(h))/h+d*sin(h);
const v3=transport-septum-.55-(drop-rise(2.20,v2-v1-1.10)-rise(1.10+septum,0))/sin(h);
const magnets=[...horizontal,['VB1',v1,1.10,h,'V'],['VB2',v2,1.10,-h,'V'],
 ['VB3',v3,1.10,h,'V'],['Lambertson',transport-septum/2,septum,-h,'V']];
const axis=(yaw,tilt,[x,y,z])=>{
 const u=x*cos(tilt)-y*sin(tilt);return [u*cos(yaw)-z*sin(yaw),x*sin(tilt)+y*cos(tilt),u*sin(yaw)+z*cos(yaw)];
};
const advance=(p,d,y,t,a=0,b=0)=>{
 const r=(a+b)/2;
 return add(p,axis(y+a/2,t+b/2,[d*(r?sin(r)/r:1),0,0]));
};
function makeTransfer(){
 let p=[0,0,0],yaw=w,pitch=0,s=0;
 const bends=magnets.map(([name,x,L,turn,plane])=>{
  const a=x-L/2,b=x+L/2,dY=plane==='H'?turn:0,dP=plane==='V'?turn:0;
  p=advance(p,a-s,yaw,pitch);
  const m={name,s:x,L,a,b,turn,plane,start:p,yaw,pitch,dY,dP};
  p=advance(p,L,yaw,pitch,dY,dP);yaw+=dY;pitch+=dP;s=b;return m;
 });
 const start=sub(layout.exit,p);
 for(const m of bends)m.start=add(m.start,start);
 function frame(x){
  for(const m of bends){
   if(x<=m.b){
    const d=x-m.a,t=clamp(d/m.L);
    return {p:advance(m.start,d,m.yaw,m.pitch,m.dY*t,m.dP*t),y:m.yaw+m.dY*t,t:m.pitch+m.dP*t};
   }
  }
  return {p:add(layout.exit,[x-transport,0,0]),y:0,t:0};
 }
 // Coordinates upstream of the first bend are shared with the main linac.
 function at(x){return frame(x).p;}
 function vec(x,v){const f=frame(x);return axis(f.y,f.t,v);}
 return {name:'BTL',C:transport,bends,at,axis:vec,heading:x=>frame(x).y,tilt:x=>frame(x).t,
  dir:x=>vec(x,[1,0,0]),local:(x,z,y=0)=>add(at(x),vec(x,[0,y,z]))};
}
export const feedTR=makeTransfer();
const unitX=[1,0,0],linAxis=(x,v)=>axis(w,0,v),linDir=()=>linAxis(0,unitX);
const linAt=x=>add(feedTR.at(0),mul(linDir(),x-linac));
export const feedLine={name:'PLS-II LINAC',C:linac,bends:[],at:linAt,dir:linDir,heading:()=>w,tilt:()=>0,
 axis:linAxis,local:(s,z,y=0)=>add(linAt(s),linAxis(s,[0,y,z]))};
export const mag={v1,v2,v3,h1:3.74,h2:10.81};
// 22 transport quadrupoles in the PAL equipment list. The 86 m scale is
// from the PLS-II commissioning reports. Individual short drifts are fitted.
export const btQ=[.61,1.62,7.02,14.41,17.87,20.77,22.04,25.42,26.71,30.05,31.36,35.02,36.68,
 43.74,50.44,51.48,56.13,60.92,62.14,69.58,75.73,80.25];
export const btBPM=[2.22,6.09,9.56,12.04,18.71,23.19,29.21,34.15,38.72,42.83,46.22,50.95,55.29,61.58,68.92,74.60,80.95];
export const slits=[7.78,19.49,35.80],otr=6.54;
export const gun={grid:.0023,gap:.052,sol:.24,fct:.407,pb:.625,travel:1.035,cells:[1.046,1.065,1.087,1.112],
 end:1.126,fct2:1.53};
// A1–A46. The operating layout separates 02A/B and 09A–12B.
// Use the 2015 gain ratios rescaled to the selected 3.000 GeV user pulse.
const profile=[100,212,323,568,805,1049,1298,1539,1773,1930,2103,2270,2411,2569,2719,2883,3048];
export const labels=['01','02A','02B','03','04','05','06','07','08','09A','09B','10A','10B','11A','11B','12A','12B'];
export const modules=[],columns=[];
let s=1.86;
for(const [j,label] of labels.entries()){
 const n=j>=3&&j<=8?4:2;
 const m={name:'MK'+label,j,n,a:s,start:j?modules.at(-1).end:.50,
  end:100+(profile[j]-100)*2900/2948,columns:[]};
 for(let k=0;k<n;k++){
  const a=s+k*3.23,L=3.048,b=a+L;
  const col={a,b,s:a+L/2,L,k,j,id:columns.length+1,stage:m.name,group:n};
  columns.push(col);m.columns.push(col);
 }
 m.b=m.columns.at(-1).b;m.s=(m.a+m.b)/2;
 m.driver=s+.64;m.pair=s+1.82;modules.push(m);
 s+=3.23*n+(j===0?1.78:1.094);
}
export const gunPort=feedLine.at(0),joint=feedTR.at(0);
export const feedEnd={focus:layout.exit,distance:.192,direction:unit([-.24,1,.52])};
