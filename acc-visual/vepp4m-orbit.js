// VEPP-4M, horizontal projection in metres. +x right, +z down, +y up.
// Station 0 at the technical centre. Electrons advance toward the right.
// Data: BINP https://v4.inp.nsk.su/vepp4/lattice.html (optics table,
// magnetic plan and published lattice lengths). This is a geometric
// reconstruction, not a closed-orbit fit to the measured machine.
export function makeMainRing(length=366.075){
 const rawHalf=183.037,scale=length/(2*rawHalf),half=length/2;
 const parts=[],inventory=[];
 const bend=(s,l,angle,region=0)=>parts.push({s,l,angle,region});
 function item(kind,id,s,length,attrs={}){inventory.push({kind,id,s,length,...attrs});}
 const row=(kind,prefix,centres,len)=>centres.forEach((s,i)=>item(kind,prefix+(i+1),s,Array.isArray(len)?len[i]:len));
 // Locations to the right of the vertical symmetry axis. Reflect once
 // for the opposite side, accounting for the vacant cavity position.
 row('quadrupole','TL',[3.7135,5.2635,14.1915,15.7415],1.287);
 row('rf','RF',[9.078,10.718,12.358],.96);
 row('bpm','TP',[2.73,10.038,16.705],.02);
 item('wiggler','TW',18.7515,1.319,{poles:5});
 let cursor=18.092;
 for(const n of [-.5,1,-1,1,-.5]){
  const l=Math.abs(n)===1 ? .325 : .172;bend(cursor,l,n*.019579623);cursor+=l;
 }
 // 9 full periods to the insertion, then 7 full periods and one F half.
 // Each physical block has one long bend, a sextupole winding region
 // and a short gradient section separated by a 20 mm gap.
 for(let i=0;i<17;i++){
  const start=i<9?20.128+7.147*i:98.745+7.147*(i-9),region=i<9?1:2;
  item('bpm','RP'+(i+1),start+.1,.02);
  for(const f of i===16?[true]:[true,false]){
   const s=start+(f ? .2 : 3.774),tail=f?1.113:1.114;
   bend(s,1.897,.05503,region);bend(s+1.897,.342,.007714,region);
   bend(s+2.259,tail,f ? .016712 : .014853,region);
   const l=2.259+tail;
   item('block',(i+1)+(f?'F':'D'),s+l/2,l,{focus:f});
  }
 }
 // The central insertions have separate bends and quadrupoles.
 const core=[.038293610,.034288228,.034288228,.031316246],end=[.010470390,.009376042,.009376042,.008564260];
 [85.762,90.737,93.177,97.184].forEach((mid,i)=>{
  bend(mid-.792,.662,core[i]);bend(mid-.13,.260,end[i]);bend(mid+.13,.662,core[i]);
  item('dipole','IM'+(i+1),mid,1.584);
 });
 row('quadrupole','IL',[87.787,91.957,94.707,98.479],.288);
 row('bpm','IP',[87.573,94.487],.02);
 // Experimental magnets are specified by distance from the IP.
 const fromIP=positions=>positions.map(d=>rawHalf-d);
 row('quadrupole','EL',fromIP([2.732,4.75,17.6435,23.4205,28.0405]),[1.06,1.308,1.287,1.287,1.287]);
 row('sextupole','ES',fromIP([3.525,5.88,29.829]),.17);
 row('skew','EQ',fromIP([3.77,20.822,29.549]),[.08,.17,.17]);
 item('octupole','EO2',rawHalf-19.392,.17);
 row('bpm','EP',fromIP([3.39,9.081,16.35,24.654,30.464]),.02);
 item('wiggler','EZM',rawHalf-25.47,1.1,{poles:3});
 for(const [i,d]of [6.102,10.102,26.047].entries()){
  const a=i===2 ? .121 : .422,b=i===2?1.032:1.832,gap=i===2?0:.035,s=rawHalf-d;
  bend(s-a-gap-b,b,i===2 ? .084561 : .066654);bend(s-a,a,i===2 ? .0037 : .00651);
  item('dipole','EM'+(i+1),s-(a+gap+b)/2,a+gap+b);
 }
 // Convert the sparse list of bends into tangent-connected arcs and drifts.
 const slices=[];
 cursor=0;
 for(const b of parts.sort((p,q)=>p.s-q.s)){
  if(b.s-cursor>1e-8)slices.push({l:b.s-cursor,angle:0,region:0});
  slices.push(b);cursor=b.s+b.l;
 }
 slices.push({l:rawHalf-cursor,angle:0,region:0});
 function advance(p,l,a){
  const k=Math.abs(a)>1e-12?2*Math.sin(a/2)/a:1,mid=p.theta+a/2;
  return {x:p.x+l*k*Math.cos(mid),z:p.z+l*k*Math.sin(mid),theta:p.theta+a};
 }
 const sum=group=>slices.reduce((s,b)=>s+(b.region===group?b.angle:0),0);
 const fixed=sum(0),arcA=sum(1),arcB=sum(2);
 // Printed optics values accumulate a small closure error. Two scale factors
 // on just the regular arcs enforce a half-turn and x(IP)=0, leaving the
 // spectrometer, insertions, straights and all tabulated stations unchanged.
 const complementary=a=>(Math.PI-fixed-arcA*a)/arcB;
 function propagate(a,save=false){
  const weights=[1,a,complementary(a)];
  let p={x:0,z:0,theta:0},s=0;
  for(const b of slices){
   const angle=b.angle*weights[b.region],length=b.l*scale;
   if(save)Object.assign(b,{start:s,origin:p,turn:angle,length});
   p=advance(p,length,angle);s+=length;
  }
  return p;
 }
 let coeff=1;
 for(let i=0;i<4;i++){const dx=propagate(coeff).x;coeff-=dx*1e-6/(propagate(coeff+1e-6).x-dx);}
 const endPoint=propagate(coeff,true),z0=endPoint.z/2;
 function pose(s){
  const t=(s%length+length)%length,right=t<=half,d=right?t:length-t;
  let lo=0,hi=slices.length;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(slices[mid].start>d)hi=mid;else lo=mid;}
  const b=slices[lo],u=d-b.start;
  const p=advance(b.origin,u,b.turn*u/b.length);
  return {x:right?p.x:-p.x,z:p.z-z0,theta:right?p.theta:2*Math.PI-p.theta};
 }
 const at=s=>{const p=pose(s);return [p.x,0,p.z];};
 const dir=s=>{const a=pose(s).theta;return [Math.cos(a),0,Math.sin(a)];};
 const elements=[],families={};
 for(const sign of [1,-1])for(const entry of inventory){
  if(sign<0&&entry.id==='RF3')continue;
  const s=sign>0?entry.s*scale:length-entry.s*scale;
  const obj={...entry,id:(sign>0?'S':'N')+entry.id,s,length:entry.length*scale,p:at(s),d:dir(s)};
  elements.push(obj);(families[entry.kind]??=[]).push(obj);
 }
 elements.sort((a,b)=>a.s-b.s);
 return {length,half,at,dir,point:t=>at(t*length),tangent:t=>dir(t*length),center:[0,0,0],technical:at(0),ip:at(half),elements,families,
  closure:{scaleA:coeff,scaleB:complementary(coeff),halfX:endPoint.x,halfAngle:endPoint.theta,rawHalfAngle:arcA+arcB+fixed}};
}
export const mainRing=makeMainRing();
