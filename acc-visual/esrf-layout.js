// ESRF topology, schematic engineering coordinates (not a survey or tracking lattice).
export const TAU=Math.PI*2, CELL_ANGLE=TAU/32;
export const RF_STATIONS=[{cell:5,count:5},{cell:7,count:5},{cell:25,count:3}];
export const INJECTION_U=3/32, BOOSTER_EXIT_U=1/3;
const clamp=u=>Math.max(0,Math.min(1,u));
export const CELL_LENGTH=10.76;
const scale=CELL_LENGTH*32/843.977;
const add=(a,b,s)=>a.map((v,i)=>v+b[i]*s);
const rotate=([x,y,z],a)=>[x*Math.cos(a)-z*Math.sin(a),y,x*Math.sin(a)+z*Math.cos(a)];
const direction=a=>[Math.cos(a),0,Math.sin(a)];
// Piecewise straight/sector geometry. A drift never acquires curvature because of a spline.
function line(parts,heading=0){
 const segments=[];let p=[0,0,0],angle=heading,length=0;
 function advance(start,a,k,d){
  if(!k)return add(start,direction(a),d);
  return [start[0]+(Math.sin(a+k*d)-Math.sin(a))/k,0,start[2]+(Math.cos(a)-Math.cos(a+k*d))/k];
 }
 for(const {size,bend=0} of parts){
  if(size<=1e-12)continue;
  const k=bend/size;
  segments.push({p,angle,length,k,end:length+size});
  p=advance(p,angle,k,size);length+=size;angle+=bend;
 }
 return {length,angle,end:p,at(s){
  s=Math.max(0,Math.min(s,length));
  let i=0,j=segments.length-1;
  while(i<j){const k=(i+j)>>1;if(segments[k].end<s)i=k+1;else j=k;}
  const seg=segments[i];return advance(seg.p,seg.angle,seg.k,s-seg.length);
 }};
}
// S28-D, ESRF design report Table 2.25. Angles in degrees, strong -> weak in DL1A.
// The order reverses downstream of the central DQ2. Lengths of short magnets are enlarged.
const dl1=[.680507,.412651,.308684,.236859,.178285].map(v=>v*Math.PI/180);
const dl2=[.186417,.238128,.303794,.381945,.574921].map(v=>v*Math.PI/180);
const dq1=.548*1.068/(6/.299792458);
const sum=xs=>xs.reduce((s,v)=>s+v,0),dq2=CELL_ANGLE-2*(sum(dl1)+sum(dl2)+dq1);
const q=name=>({name,type:'Q',size:.17}),s=name=>({name,type:'S',size:.09});
const half=[
 q('QF1'),q('QD2'),{name:'DL1',type:'LGB',size:.74,bends:dl1},
 q('QD3'),s('SD1'),q('QF4'),s('SF2'),q('QF4'),{name:'OF1',type:'O',size:.07},
 s('SD1'),q('QD5'),{name:'DL2',type:'LGB',size:.74,bends:dl2},
 q('QF6'),{name:'DQ1',type:'DQ',size:.45,bend:dq1},q('QF8')
];
const centre={name:'DQ2',type:'DQ',size:.34,bend:dq2};
const sequence=[...half,centre,...half.slice().reverse().map(m=>({...m,bends:m.bends?.slice().reverse()}))];
const endDrift=1.25,gap=(CELL_LENGTH-2*endDrift-sum(sequence.map(m=>m.size)))/(sequence.length+1);
const sections=[{size:endDrift}];let cursor=endDrift;
const magnets=sequence.map(({name,type,size,bend=0,bends})=>{
 sections.push({size:gap});cursor+=gap;
 const u=(cursor+size/2)/CELL_LENGTH;
 if(bends)for(const b of bends)sections.push({size:size/5,bend:b});
 else sections.push({size,bend});
 cursor+=size;
 return {type,name,length:size,u,bend:bends?sum(bends):bend,modules:bends};
});
sections.push({size:gap+endDrift});
const cell=line(sections);
export const RING_RADIUS=cell.end[0]/Math.sin(CELL_ANGLE);
const localCell=u=>cell.at(clamp(u)*CELL_LENGTH);
// Cell 1 begins at the top in plan view; the displayed numbering proceeds clockwise.
export function cellPoint(cell,u){const a=(cell-1)*CELL_ANGLE,p=localCell(u);return [RING_RADIUS*Math.sin(a)+p[0]*Math.cos(a)-p[2]*Math.sin(a),0,-RING_RADIUS*Math.cos(a)+p[0]*Math.sin(a)+p[2]*Math.cos(a)];}
export function ringPoint(u){const v=((u%1)+1)%1*32;return cellPoint(Math.floor(v)+1,v%1);}
export function offsetRingPoint(u,offset){const p=ringPoint(u),t=pathTangent(ringPoint,u);return [p[0]-t[2]*offset,0,p[2]+t[0]*offset];}
export function pathTangent(fn,u){const eps=1e-5,a=fn(u===0?0:u-eps),b=fn(u===1?1:u+eps),v=b.map((n,i)=>n-a[i]),l=Math.hypot(...v);return v.map(n=>n/l);}
export function cellMagnets(cell){return magnets.map(m=>({...m,position:cellPoint(cell,m.u)}));}

// Back-integrate TL2 from S3, then the three identical booster sectors, TL1 and linac.
// Input distances below are metres. Only station order, totals and annotated bends are
// constrained by the references. Spacing of matching elements is schematic.
export const TL_LENGTHS={tl1:16,tl2:66},BOOSTER_C=299.51;
const tl2b=[
 ['SE1',.87,.82,-.009,'extract'],['SE2',2.84,1.54,-.0803,'extract'],
 ...[9.2,20.6,31.6,42.6,55.5168].map((x,i)=>['D'+(i+1),x,2.094,.0952,'dipole']),
 ['S1',62.59285,.9781,.045,'septum'],['S2',64.11095,.9781,.0463,'septum'],['S3',65.75,.5,.023,'septum']
];
const tl1b=[['D1',3.9,1.42,-TAU/24,'dipole'],['D2',11.45,1.42,-TAU/24,'dipole'],['SI',15.45,.80,-TAU/36,'septum']];
function transport(length,bends,quads,steerers,screens,exit,finalAngle){
 const items=[],outline=[];let d=0;
 for(const [name,x,size,bend,type] of bends){
  outline.push({size:x-size/2-d},{size,bend});
  items.push({name,x,size,type,bend});d=x+size/2;
 }
 outline.push({size:length-d});
 const angle=finalAngle-sum(bends.map(b=>b[3])),track=line(outline,angle);
 const start=add(exit,track.end,-scale),at=u=>add(start,track.at(length*clamp(u)),scale);
 const addDevices=(type,list,size,prefix)=>list.forEach((x,i)=>items.push({type,name:prefix+(i+1),x,size}));
 addDevices('quadrupole',quads,.72,'Q');addDevices('steerer',steerers,.17,'ST');addDevices('screen',screens,.15,'FS');
 const hardware=items.sort((a,b)=>a.x-b.x).map(item=>{
  const u=item.x/length;
  return {...item,u,scale:item.size*scale/(item.type==='quadrupole'?2.2:2.8),position:at(u),tangent:pathTangent(at,u)};
 });
 return {start,angle,at,hardware};
}
const tl2=transport(66,tl2b,[5.8,12.1,15.06,17.9,23.2,26,29,34.4,37.2,40,45.8,49.1,52.3,59.7],
 [4.65,6.7,7.3,13,14.1,17,19,24,25.1,28,30,35.6,38,41,47.6,50.2,58.2],[5,16.6,27.2,39.1,51.4,60.4],
 offsetRingPoint(INJECTION_U,.85),INJECTION_U*TAU);
const halfFodo=BOOSTER_C/78,arcLength=BOOSTER_C/3;
const arcParts=[];
for(let i=0;i<26;i++){
 if(i<2||i>=24){arcParts.push({size:halfFodo});continue;}
 const drift=(halfFodo-2.094)/2;
 arcParts.push({size:drift},{size:2.094,bend:TAU/66},{size:drift});
}
const arc=line(arcParts,tl2.angle-TAU/3);
export const BOOSTER_RADIUS=Math.hypot(...arc.end)*scale/Math.sqrt(3);
const boosterStart=add(tl2.start,arc.end,-scale);
export const BOOSTER_CENTER=add(boosterStart,direction(arc.angle-TAU/3+TAU/4),BOOSTER_RADIUS);
export function boosterPoint(u){
 const v=((u%1)+1)%1*3,i=Math.floor(v),a=i*TAU/3;
 const p=add(boosterStart,arc.at((v-i)*arcLength),scale);
 return add(BOOSTER_CENTER,rotate(add(p,BOOSTER_CENTER,-1),a),1);
}
export function boosterHardware(){
 const list=[];
 for(let i=0;i<78;i++){
  const u=i/78,j=i%26;
  list.push({type:i%2?'QD':'QF',u});
  if(j>=2&&j<24)list.push({type:'D',u:(i+.5)/78});
  if(j>=4&&j<22)list.push({type:'S',u:(i+.156)/78});
 }
 for(const h of [-1.5,-.5,.5,1.5])list.push({type:'RF',u:2/3+h/78});
 return list.map(item=>({...item,position:boosterPoint(item.u),tangent:pathTangent(boosterPoint,item.u)}));
}
const tl1=transport(16,tl1b,[1.09,2.39,5.5,6.92,9.89,13.01,14.27],[.43,4.89,8.92,13.64],[1.8,6.2,9.24,12.45],
 boosterStart,tl2.angle-TAU/3);
export function linacPoint(u){return add(tl1.start,direction(tl1.angle),18*(clamp(u)-1));}
export const transferPoint=(which,u)=>(which==='tl1'?tl1:tl2).at(u);
export const transferHardware=which=>(which==='tl1'?tl1:tl2).hardware;
export const ID_CELL=31;
export function beamlinePoint(s,y=0,z=0){const p=cellPoint(ID_CELL,0),t=pathTangent(u=>cellPoint(ID_CELL,u),0);return [p[0]+s*t[0]-z*t[2],p[1]+y,p[2]+s*t[2]+z*t[0]];}
export const OPTICS={slit:8,t1:12,mono1:19,mono2:22,t2:27,t3:33,sample:37,detector:45};
// A two-crystal horizontal fixed-exit illustration, offset exaggerated for visibility.
export function photonPoint(s,y=0,z=0){const offset=s<=OPTICS.mono1?0:s<OPTICS.mono2?.85*(s-OPTICS.mono1)/(OPTICS.mono2-OPTICS.mono1):.85;return beamlinePoint(s,y,z+offset);}
export const sample=(fn,n=120)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export function bunchPoints(p,tangent,count=28,width=.08,extent=.3){const side=[-tangent[2],0,tangent[0]];return Array.from({length:count},(_,i)=>{const a=i*2.39996,r=width*Math.sqrt((i+.5)/count),d=((i%7)-3)*extent/6;return p.map((v,k)=>v+tangent[k]*d+side[k]*r*Math.cos(a)+(k===1?r*Math.sin(a):0));});}
