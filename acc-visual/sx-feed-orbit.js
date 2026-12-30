import {longitudinalMap} from './sx-chicane.js';
import {add,mul,rad,unit,clamp,lerp,ease} from './sx-time.js';
const {sin,cos,tan,asin}=Math;
const axis=(w,[x,y,z])=>[x*cos(w)-z*sin(w),y,x*sin(w)+z*cos(w)];
export const SWITCH=254,gunPort=[0,0,0],softPort=[300,0,3],hardPort=[320,0,0];
// Horizontal sector arcs parametrised by projected station, with exact
// endpoint slopes. Absolute stations are schematic, in metres.
function orbit(name,lo,hi,elements){
 let w=0,z=0,end=lo;
 const step=(m,x)=>{
  const u=clamp((x-m.a)/m.L);
  const h=asin(lerp(sin(m.w),sin(m.w1),u));
  return [m.z+(x-m.a)*tan(.5*(m.w+h)),h];
 };
 const bends=elements.map(([id,s,L,angle,section])=>{
  const a=s-L/2,b=s+L/2;
  const turn=angle*rad,w1=w+turn;
  const m={name:id,id,section,w,w1,turn,deg:angle,a,b,s,x:s,L,z:z+(a-end)*tan(w)};
  end=b;w=w1;z=step(m,b)[0];return m;
 });
 function frame(x){
  for(const m of bends)if(x<=m.b)return step(m,x);
  return [z+tan(w)*(x-end),w];
 }
 const at=x=>[x,0,frame(x)[0]],v=(x,k)=>axis(frame(x)[1],k);
 return {name,lo,hi,C:hi-lo,at,dir:x=>v(x,[1,0,0]),heading:x=>frame(x)[1],axis:v,
  local:(x,z=0,y=0)=>add(at(x),v(x,[0,y,z])),bends,mag:bends};
}
const chicane=(section,centres,L,a)=>centres.map((x,i)=>[section+' B'+(i+1),x,L,i===0||i===3?a:-a,section]);
const mag=[...chicane('LH',[12.36,12.82,14.33,14.79],.144,3.2),
 ...chicane('BC1',[32.52,37.603,38.923,44.006],.36,3.968),
 ...chicane('BC2',[64.2,68.96,70.28,75.04],.48,0)];
export const feedLine=orbit('SXFEL',0,SWITCH,mag);
function pack(index,name,r56){
 const bends=feedLine.bends.slice(index,index+4);
 const xs=bends.map(m=>m.x);
 const [one,two,,last]=bends;
 const map=longitudinalMap(one.a,one.L,two.a-one.b,last.b-one.a,one.turn);
 return {map,section:name,p:feedLine,bends,a:bends[0].a,b:bends[3].b,xs,mid:(xs[1]+xs[2])*.5,r56};
}
export const heater=pack(0,'LH',0),BC1=pack(4,'BC1',-48),BC2=pack(8,'BC2',0);
export const compressors=[BC1,BC2],chicanes=[heater,BC1,BC2];
// IPAC 2021 TUPAB080 Fig. 2 gives the projected end distance and
// alternating bend angles. Adjust the equal DBA spacing for 3 m closure.
const kickerX=254.85,span=38.757;
function deflect(d){
 return [['K',kickerX,.61,3.087,'DBA 1'],['μ1',kickerX+d/2,.204,-.174,'DBA 1'],['B1',kickerX+d,.61,3.087,'DBA 1'],
  ['B2',kickerX+span-d,.61,-3.087,'DBA 2'],['μ2',kickerX+span-d/2,.204,.174,'DBA 2'],['B3',kickerX+span,.61,-3.087,'DBA 2']];
}
let lower=8,upper=12;
for(let n=0;n<46;n++){
 const mid=(lower+upper)*.5;
 if(orbit('SUD',SWITCH,300,deflect(mid)).at(300)[2]>3)lower=mid;else upper=mid;
}
export const softLine=orbit('SUD',SWITCH,300,deflect(.5*(lower+upper))),hardLine=orbit('SBP',SWITCH,320,[]);
export const dogleg=softLine.bends.map(m=>m.x),dbaQ=[];
for(const i of [0,3]){
 const c=dogleg[i+1];
 for(const dx of [-1.417,-.421,.421,1.417])dbaQ.push(c+dx);
}
for(let j=0;j<9;j++)dbaQ.push(lerp(dogleg[2],dogleg[3],(j+.72)/9.44));
dbaQ.sort((a,b)=>a-b);
export const feedTR=feedLine;
export const modules=[];
function rf(section,index,start,length,band,gain,phase){
 const id=section+' · '+index,x=start+length/2;
 modules.push({id,name:id,p:feedLine,sec:section,band,type:band+'-BAND',freq:band==='S'?2.856:band==='X'?11.424:5.712,
  x,L:length,a:start,b:start+length,gain,phase});
}
for(const j of [0,1]){
 rf('L0',j+1,2.61+3.51*j,3,'S',59.5,0);rf('L1',j+1,20.39+3.49*j,3,'S',62.5,-30.5);
}
rf('X',1,28.23,.94,'X',-15,180);
export const cStations=[];
for(let j=0;j<12;j++){
 const u=j<3,a=u?47.034+5.46*j:77.514+4.884*(j-3);
 const sec=u?'L2':'L3';
 for(let k=0;k<2;k++)rf(sec,2*(u?j:j-3)+k+1,a+2.015*k,1.8,'C',u?405/6:710/18,5);
 cStations.push({id:j+1,a,b:a+3.815,sec});
}
modules.sort((a,b)=>a.x-b.x);
export const gun={exit:.146,solenoid:.199,ct:.539,mirror:.98,bpm:1.362,screen:1.781,bend:2.14};
export const transportQ=Array.from({length:16},(_,j)=>127.11+j*7.91);
export const dumpLine=orbit('TDS dump',123.498,129.98,[['Spectrometer',123.963,.93,-12,'TDS']]);
const cam=focus=>({focus,distance:2.2,direction:unit([-.27,.75,1])});
export const feedEnd=cam([SWITCH,0,0]),switchEntry=feedEnd,softFeedEnd=cam(softPort),hardFeedEnd=cam(hardPort);
