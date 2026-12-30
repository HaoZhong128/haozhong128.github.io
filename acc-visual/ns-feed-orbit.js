import {TAU,clamp,lerp,add,sub,mul,rad} from './ns-time.js';
// +X east, +Y up, +Z south. Heading increases from east toward north.
// A positive local z displacement points inward on either clockwise ring.
export const C30=[91.22282342855209,0,-86.56722710938394],azimuth=-46.5*rad;
const {sin,cos,PI}=Math;
export function orient(t,v){
 return [v[0]*cos(t)+v[2]*sin(t),v[1],-v[0]*sin(t)+v[2]*cos(t)];
}
export const along=(p,t,l)=>add(p,[l*cos(t),0,-l*sin(t)]);
export const storageAt=(s,z=0,y=0)=>add(C30,orient(azimuth,[s,y,z]));
export const storageLocal=p=>orient(-azimuth,sub(p,C30));
const make=([name,type,s,L],angles={})=>{
 const angle=angles[name]||0;
 return {name,type,s,L,a:s-L/2,b:s+L/2,angle};
};
const arc=(p,t,k,s)=>along(p,t+k*s/2,Math.abs(k)<1e-13?s:2*sin(k*s/2)/k);
function survey(stations,C,origin,theta,loop=false){
 const turns=stations.filter(m=>m.angle).sort((a,b)=>a.s-b.s);
 let p=origin,t=theta,s=0;
 const table=[];
 for(const {a,b,L,angle} of turns){
  p=along(p,t,a-s);
  const k=angle/L;
  table.push({a,b,p,t,k});
  p=arc(p,t,k,L);t+=angle;s=b;
 }
 function frame(s){
  if(loop&&(s<0||s>C))s=(s%C+C)%C;
  let lo=-1,hi=table.length;
  while(hi-lo>1){const mid=(hi+lo)>>1;if(table[mid].a<=s)lo=mid;else hi=mid;}
  if(lo<0)return {p:along(origin,theta,s),t:theta};
  const o=table[lo],q=Math.min(o.b,s)-o.a,t=o.t+o.k*q;
  const head=arc(o.p,o.t,o.k,q);
  return {p:s<=o.b?head:along(head,t,s-o.b),t};
 }
 const at=s=>frame(s).p,heading=s=>frame(s).t;
 const axis=(s,v)=>orient(heading(s),v);
 const local=(s,z=0,y=0)=>add(at(s),axis(s,[0,y,z]));
 return {C,at,heading,frame,axis,local,dir:s=>axis(s,[1,0,0]),stations,turns};
}
function fromEnd(stations,C,end,heading){
 const t=heading-stations.reduce((z,m)=>z+m.angle,0);
 const stub=survey(stations,C,[0,0,0],t);
 return survey(stations,C,sub(end,stub.at(C)),t);
}
// BTS database positions and lengths. The two extraction bumpers are on
// the stored line, and the fast kicker is built as four sections in series.
// The main bends B1..B4 are fitted to the published scaled plan.
const toSR={
 BRBU1SE:.0078,BRBU2SE:-.0078,
 BRK1SE:.0061/4,BRK2SE:.0061/4,BRK3SE:.0061/4,BRK4SE:.0061/4,
 BRSP1SE:.048,SP2:.106,B1:-.1601,B2:.1601,B3:-.1274,B4:-.1274,SP3:-.106,IS:-.100
};
export const btsMagnets=[
 ['BRCX1SE','COR',0.16,0.134],
 ['BRBU1SE','BEND',0.37,0.166],
 ['BRK1SE','BEND',0.733324,0.200638],
 ['BRK2SE','BEND',1.1033395,0.200641],
 ['BRK3SE','BEND',1.47336,0.200644],
 ['BRK4SE','BEND',1.843387,0.200648],
 ['BRP1SE','MONI',2.345117,0],
 ['BRBU2SE','BEND',2.575131,0.166],
 ['VF1','WATCH',3.300205,0],
 ['BRSP1SE','BEND',3.760144,0.6],
 ['P1','MONI',4.465838,0],
 ['SP2','BEND',5.290531,1.2],
 ['FT1','WATCH',6.399974,0],
 ['C1','COR',6.61763,0.1],
 ['Q1','QUAD',6.979258,0.35],
 ['VF2','WATCH',7.36867,0],
 ['Q2','QUAD',7.858346,0.35],
 ['B1','BEND',9.077294,1.4],
 ['Q3','QUAD',10.26995,0.35],
 ['C2','COR',10.60083,0.1],
 ['B2','BEND',11.75051,1.4],
 ['P2','MONI',12.90919,0.16],
 ['Q4','QUAD',13.55423,0.35],
 ['C3','COR',15.14123,0.1],
 ['P3','MONI',15.4798,0.16],
 ['VF3','WATCH',15.66458,0],
 ['Q5','QUAD',16.24681,0.35],
 ['VF4','WATCH',17.56526,0],
 ['P4','MONI',17.75006,0.16],
 ['Q6','QUAD',18.11229,0.35],
 ['C4','COR',18.47229,0.1],
 ['Q7','QUAD',20.21439,0.35],
 ['VF5','WATCH',20.71201,0],
 ['Q8','QUAD',22.46224,0.35],
 ['B3','BEND',23.60441,1.4],
 ['Q9','QUAD',24.7818,0.35],
 ['C5','COR',25.52173,0.1],
 ['P5','MONI',26.00512,0.16],
 ['Q10','QUAD',26.35018,0.35],
 ['B4','BEND',27.51077,1.4],
 ['C6','COR',29.02395,0.1],
 ['Q11','QUAD',29.42395,0.35],
 ['ESLIT','WATCH',29.88569,0],
 ['Q12','QUAD',30.49763,0.35],
 ['P6','MONI',30.95425,0.16],
 ['VF6','WATCH',31.13902,0],
 ['C7','COR',36.6209,0.1],
 ['FT2','WATCH',36.82744,0],
 ['IT1','WATCH',37.01984,0],
 ['P7','MONI',37.21867,0.16],
 ['VF7','WATCH',37.40333,0],
 ['Q13','QUAD',37.84427,0.35],
 ['Q14','QUAD',38.49427,0.35],
 ['C8','VKICK',39.38558,0.2],
 ['SP3','BEND',40.83558,1.2],
 ['C9','VKICK',41.78558,0.2],
 ['P8','MONI',42.35506,0.16],
 ['IS','BEND',43.71254,1.3]
].map(v=>make(v,toSR));
export const handoff=storageAt(.65,.0245);
export const feedTR=fromEnd(btsMagnets,44.36254,handoff,azimuth);
export const bts=feedTR;
const brAngle=bts.heading(0),C=158.4,L=C/4;
// Booster s=0 is the extraction-straight centre. The injection straight
// lies opposite at C/2. See RuPAC 2014 THCB01 slides 5–7 and 14.
const straight=3.415;
const origin=along(bts.at(0),brAngle,straight);
const phase=[-14.08,-10.73,-8.87,-7.10,-5.33,-3.55,-1.77,0,1.77,3.55,5.33,7.10,8.87,10.73,14.08];
const dMin=3.27*rad,dMax=(PI/2-7*dMin)/8;
const quarter=[];
function item(type,s,l,angle=0){
 const b=make([type,type,s,l]);b.angle=angle;quarter.push(b);
}
for(const [j,v]of phase.entries())item(j%2?'BF':'BD',L/2+v,j%2?1.24:1.30,-(j%2?dMin:dMax));
for(const sign of [-1,1]){
 const mirror=(k,s,l)=>item(k,sign<0?s:L-s,l);
 mirror('QF',4.49,.30);mirror('QD',6.99,.30);mirror('QF',8.10,.30);
 mirror('SF',10.01,.12);mirror('SD',17.10,.12);
 for(const x of [3.17,9.86,13.55,17.29])mirror('BPM',x,.072);
 for(const x of [3.73,7.62,11.80])mirror('CX',x,.13);
 for(const x of [3.35,6.59,15.35])mirror('CY',x,.13);
}
// Correctors are distributed between the arcs and straights.
const brStations=[];
for(let j=0;j<4;j++)for(const m of quarter){
 const {type,s}=m;
 if(type==='CY'&&(s<4||s>L-4)||type==='CX'&&s>L-4)continue;
 const x=s+j*L;
 brStations.push({...m,s:x,a:x-m.L/2,b:x+m.L/2,q:j+1});
}
brStations.sort((a,b)=>a.s-b.s);
export const booster=survey(brStations,C,origin,brAngle,true);
export const br=booster;
export const boosterCenter=mul(add(br.at(0),br.at(C/2)),.5);
booster.centre=boosterCenter;booster.center=boosterCenter;
booster.rf=L;booster.injection=C/2;booster.diagnostics=3*L;booster.extraction=0;
export const brStart=C-straight;
export const brEnd=C/2+(26.5139+.207/2-22.9988);
export const brLocal=p=>orient(-brAngle,sub(p,origin));
export const slowBump=survey(['BRBU1SE','BRBU2SE'].map((k,j)=>({...btsMagnets.find(m=>m.name===k),angle:j?-.0078:.0078}))
 .concat([make(['BU3','BUMP',2*straight-2.575131,.166],{BU3:-.0078}),make(['BU4','BUMP',2*straight-.37,.166],{BU4:.0078})]),2*straight,bts.at(0),brAngle);
export const referenceAt=t=>booster.at(brStart+t);
export const displacement=(p,t=brAngle)=>orient(-t,sub(p,origin))[2];
// The LTB transfer points in the opposite direction to BTS. SP1SI places
// the injected bunch outside the orbit, then the two downstream kickers
// translate it back over 2.1253 m without leaving an angular error.
const shift=.027,kick=(()=>{
 // Two finite sector kicks with a straight drift between their faces.
 const D=26.5139-24.3886,w=.207;
 let a=shift/D;
 for(let j=0;j<4;j++)a+= (shift-(D-w)*Math.sin(a)-2*w*(1-Math.cos(a))/a)/D;
 return a;
})();
const toBR={B1:-.238,B2:-.226,B3:.204,B4:.135,SP1SI:.125,BU3SI:-kick,BU4SI:kick};
export const ltbMagnets=[
 ['P1','BPM',0.178044,0.16],
 ['VF1','FLAG',0.362839,0],
 ['CX1','HCOR',0.567092,0.15],
 ['Q1','QUAD',0.764362,0.15],
 ['ICT1','ICT',0.96,0],
 ['Q2','QUAD',1.158562,0.15],
 ['Q3','QUAD',1.552498,0.15],
 ['CX2','HCOR',1.7436,0.15],
 ['B1','BEND',2.279754,0.35],
 ['Q4','QUAD',3.289591,0.15],
 ['CX3','HCOR',4.761117,0.2],
 ['Q5','QUAD',5.279298,0.25],
 ['P2','BPM',5.853728,0.16],
 ['VF2','FLAG',6.07,0],
 ['FCT1','FCT',6.32242,0],
 ['Q6','QUAD',7.219132,0.25],
 ['CX4','HCOR',7.761414,0.2],
 ['B2','BEND',8.27913,0.35],
 ['Q7','QUAD',9.4068,0.15],
 ['Q8','QUAD',9.9608,0.15],
 ['Q9','QUAD',10.9515,0.15],
 ['CX5','HCOR',11.1398,0],
 ['P3','BPM',11.353,0],
 ['VF3','FLAG',12.8671,0],
 ['B3','BEND',13.5136,0.35],
 ['P4','BPM',13.9128,0],
 ['VF4','FLAG',14.0974,0],
 ['Q10','QUAD',14.5881,0.15],
 ['B4','BEND',15.6626,0.35],
 ['P5','BPM',16.0618,0],
 ['CX6','HCOR',16.362,0],
 ['Q11','QUAD',16.6733,0.15],
 ['Q12','QUAD',17.5903,0.15],
 ['CX7','HCOR',18.0382,0],
 ['Q13','QUAD',18.5074,0.15],
 ['Q14','QUAD',19.4244,0.15],
 ['FCT2','FCT',19.6029,0],
 ['ICT2','ICT',19.7953,0],
 ['VF5','FLAG',20.0333,0],
 ['Q15','QUAD',20.2814,0.15],
 ['CX8','HCOR',20.5161,0],
 ['P6','BPM',21.6023,0],
 ['SP1SI','SEPTUM',22.9988,0],
 ['BU3SI','KICK',24.3886,0],
 ['P2SI','BPM',25.7139,0],
 ['BU4SI','KICK',26.5139,0]
].map(v=>{
 const [n,k,s,l]=v;return make([n,k,s,l||(k==='SEPTUM'?.75:k==='KICK'?.207:0)],toBR);
});
export const ltb=fromEnd(ltbMagnets,26.6174,booster.at(brEnd),booster.heading(brEnd));
export const brEntrance=ltb.at(23.3738);
// Nominal axial ruler assembled from BPM centres, RF structure spacing
// and the 2015 scaled plan. Coils and front-end lengths are indicative.
export const linacBPM=[1.226,1.99,9.229,15.814,22.399];
export const gun={grid:.003,anode:.072,shb:.618,pb:1.416,buncher:1.645,capture:2.032};
export const sections=[2.34,9.55,16.135,22.72].map((a,j)=>({a,b:a+5.20,s:a+2.60,L:5.2,name:'L'+(j+1)}));
export const triplets=[8.397,14.969,21.551];
export const feedLine=fromEnd([],28.75,ltb.at(0),ltb.heading(0));
export const gunPort=feedLine.at(0);
export const dumpRoute=(p,s,C)=>survey([],C,p.at(s),p.heading(s));
export const dumps=[dumpRoute(ltb,2.104754,5.97),dumpRoute(ltb,8.10413,2.88),dumpRoute(bts,11.05051,5.36)];
