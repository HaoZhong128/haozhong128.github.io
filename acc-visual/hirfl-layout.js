// Ring outlines/inventory: PAC2005 pp273–274. RIBLL2: four25° bends,55m.
// Intra-drift spacing and absolute building coordinates are schematic, not CAD.
export const TAU=Math.PI*2,DEG=Math.PI/180;
export const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s),distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
export const norm=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),sample=(fn,n=100)=>Array.from({length:n+1},(_,i)=>fn(i/n));
export const wrap=(x,n=1)=>((x%n)+n)%n;
export function line(a,b){const length=distance(a,b),t=norm(add(b,mul(a,-1)));return {length,point:u=>lerp(a,b,u),tangent:()=>t};}
export function arc(start,heading,angle,radius){const hand=Math.sign(angle),length=Math.abs(angle)*radius,center=add(start,[-Math.sin(heading)*radius*hand,0,Math.cos(heading)*radius*hand]);return {length,angle,radius,point:u=>{const h=heading+angle*u;return add(center,[Math.sin(h)*radius*hand,0,-Math.cos(h)*radius*hand]);},tangent:u=>[Math.cos(heading+angle*u),0,Math.sin(heading+angle*u)]};}
export function cubic(a,b,c,d){const point=u=>{const v=1-u;return a.map((x,i)=>v**3*x+3*v*v*u*b[i]+3*v*u*u*c[i]+u**3*d[i]);},tangent=u=>norm(a.map((x,i)=>3*(1-u)**2*(b[i]-x)+6*(1-u)*u*(c[i]-b[i])+3*u*u*(d[i]-c[i])));let length=0,last=a;for(const p of sample(point,100)){length+=distance(last,p);last=p;}return {point,tangent,length};}
export function join(parts){const length=parts.reduce((s,p)=>s+p.length,0),locate=u=>{let s=Math.max(0,Math.min(1,u))*length;for(const p of parts){if(s<=p.length)return [p,s/p.length];s-=p.length;}return [parts.at(-1),1];};return {parts,length,point:u=>{const [p,t]=locate(u);return p.point(t);},tangent:u=>{const [p,t]=locate(u);return p.tangent(t);}};}
export function slice(path,a,b){const point=u=>path.point(a+(b-a)*u);let length=0,last=point(0);for(const p of sample(point,120)){length+=distance(last,p);last=p;}return {length,point,tangent:u=>path.tangent(a+(b-a)*u)};}
function ring(name,center,C,X,Z,R,dir,nq){
 const D=(C-2*(X+Z)+8*R-TAU*R)/(4-4*Math.SQRT2),H=X-2*R-Math.SQRT2*D,V=Z-2*R-Math.SQRT2*D,parts=[],drifts=[],dipoles=[];let p=add(center,[-H/2,0,-Z/2]),h=0,s=0;
 const oriented=cw=>dir>0?cw:wrap(C-cw,C);
 for(let i=0;i<8;i++){
  const len=i%2?D:(i%4===0?H:V),r=line(p,add(p,[len*Math.cos(h),0,len*Math.sin(h)]));r.start=s;r.index=i;drifts.push(r);parts.push(r);p=r.point(1);s+=len;
  for(let j=0;j<2;j++){const b=arc(p,h,Math.PI/8,R);b.start=s;b.s=oriented(s+b.length/2);b.name=name+'-D'+(dipoles.length+1);dipoles.push(b);parts.push(b);p=b.point(1);h+=Math.PI/8;s+=b.length;}
 }
 const route=join(parts),point=s=>route.point(wrap(dir*s,C)/C),tangent=s=>mul(route.tangent(wrap(dir*s,C)/C),dir);
 // Counts are measured inventories; drift allocations preserve triplet/doublet
 // pattern and leave functional long-straight centers unobstructed.
 const counts=name==='m'?[6,3,3,3,6,3,3,3]:[4,3,0,3,6,3,0,3],quadrupoles=[];
 for(const [i,d]of drifts.entries()){const n=counts[i];let fractions=n===0?[]:n===6?(name==='e'?[.16,.24,.32,.68,.76,.84]:[.08,.15,.22,.78,.85,.92]):n===4?[.15,.25,.75,.85]:n===3?[.16,.29,.84]:[.5];if(name==='m'&&i===7)fractions=[.1,.64,.85];for(const u of fractions)quadrupoles.push({s:oriented(d.start+u*d.length),position:d.point(u),name:name+'-Q'+(quadrupoles.length+1)});}
 if(quadrupoles.length!==nq)throw Error('HIRFL quadrupole inventory');
 return {name,center,length:C,widthX:X,widthZ:Z,radius:R,direction:dir,point,tangent,drifts,dipoles,quadrupoles,oriented,route};
}
const m=ring('m',[-25,0,30],161.0014,55.7101,41.8855,7.6,-1,30);
const station=(ring,cw)=>{const s=ring.oriented(cw);return {ring:ring.name,s,position:ring.point(s),direction:ring.tangent(s)};};
const mid=(ring,index)=>station(ring,ring.drifts[index].start+ring.drifts[index].length/2);
const mInjection=mid(m,5),mExtraction=mid(m,3),mCooler=mid(m,0),mRF=station(m,m.drifts[7].start+m.drifts[7].length*.3),mKicker=mid(m,4);
const exitDir=[Math.cos(-60*DEG),0,Math.sin(-60*DEG)],outM=[-mExtraction.direction[2],0,mExtraction.direction[0]],mExitEnd=add(mExtraction.position,add(add(mul(mExtraction.direction,4),mul(exitDir,4)),mul(outM,3))),mExit=cubic(mExtraction.position,add(mExtraction.position,mul(mExtraction.direction,2.7)),add(mExitEnd,mul(exitDir,-2.7)),mExitEnd),toTarget=line(mExitEnd,add(mExitEnd,mul(exitDir,4)));
function separator(){const parts=[],bends=[],foci={F0:{s:0,position:toTarget.point(1)}},quads=[];let p=toTarget.point(1),h=-60*DEG,s=0;
 const drift=len=>{const r=line(p,add(p,[len*Math.cos(h),0,len*Math.sin(h)]));r.start=s;parts.push(r);for(const u of s>=40.5?[.15,.38,.62,.85]:[.28,.72])quads.push({s:s+u*len,position:r.point(u),direction:r.tangent(u)});p=r.point(1);s+=len;};
 const bend=angle=>{const r=arc(p,h,angle*DEG,7);r.start=s;r.s=s+r.length/2;r.name='D'+(bends.length+1);parts.push(r);bends.push(r);p=r.point(1);s+=r.length;h+=angle*DEG;};
 for(let half=0;half<2;half++){const len=half?29:26,end=half?4.75:4,mid=(len-2*end-2*7*25*DEG)/2;drift(end);bend(half?25:-25);drift(mid);foci['F'+(half*2+1)]={s,position:p};drift(mid);bend(half?25:-25);drift(end);foci['F'+(half*2+2)]={s,position:p};}
 const r=join(parts);return {...r,bends,quads,foci};
}
export const RIBLL2=separator();
// The return transport bends are separate from RIBLL2's four 25° magnets.
// CSRe injection is on the left end of the cooler straight, with the kicker
// downstream at the other end (PAC2005 Fig.5 rotated into the common plan).
const endBend=arc(RIBLL2.point(1),-60*DEG,60*DEG,7),endDirection=endBend.tangent(1),toExperimental=join([endBend,line(endBend.point(1),add(endBend.point(1),mul(endDirection,6)))]),eInStart=toExperimental.point(1),eInEnd=add(eInStart,add(mul(endDirection,7),mul([-endDirection[2],0,endDirection[0]],3.5))),eInjection=cubic(eInStart,add(eInStart,mul(endDirection,2.8)),add(eInEnd,mul(endDirection,-2.8)),eInEnd);
const ePrototype=ring('e',[0,0,0],128.8011,49.0824,29.5714,6,1,22),eRelative=station(ePrototype,ePrototype.drifts[0].length*.04).position,eCenter=add(eInjection.point(1),mul(eRelative,-1)),e=ring('e',eCenter,128.8011,49.0824,29.5714,6,1,22),eIn=station(e,e.drifts[0].length*.04),eCooler=mid(e,0),eKicker=station(e,e.drifts[0].length*.96);
const bottom=e.drifts[4],tof1=station(e,bottom.start+bottom.length/2-18.046/2),tof2=station(e,bottom.start+bottom.length/2+18.046/2);
export const RINGS={m,e};
export const CENTERS={sfc:[-32,0,-30],ssc:[-68,0,-43],source:[-24,0,-24],linac:[-54,0,-57]};
const sfcOut=add(CENTERS.sfc,[3.29/Math.SQRT2,0,3.29/Math.SQRT2]),sfcDirection=norm([-1,0,1]),sfcExit=line(sfcOut,add(sfcOut,mul(sfcDirection,8))),mInStart=add(mInjection.position,add(mul(mInjection.direction,-9),mul([-mInjection.direction[2],0,mInjection.direction[0]],3.5))),mIn=cubic(mInStart,add(mInStart,mul(mInjection.direction,3)),add(mInjection.position,mul(mInjection.direction,-2.8)),mInjection.position),transfer=cubic(sfcExit.point(1),add(sfcExit.point(1),mul(sfcDirection,22)),add(mInStart,mul(mInjection.direction,-19)),mInStart);
const ec=mCooler.position,ed=mCooler.direction,es=add(ec,mul(ed,-3.8)),ee=add(ec,mul(ed,3.8)),gun=add(es,[0,0,-3]),collector=add(ee,[0,0,-3]);
const electrons=join([cubic(gun,add(gun,[0,0,2]),add(es,mul(ed,-1.5)),es),line(es,ee),cubic(ee,add(ee,mul(ed,1.5)),add(collector,[0,0,2]),collector)]);
export const STATIONS={mInjection,mExtraction,mCooler,mRF,mKicker,eInjection:eIn,eCooler,eKicker,tof1,tof2,target:{position:RIBLL2.foci.F0.position,direction:exitDir},gun:{position:gun},collector:{position:collector}};
const sourceLine=line(CENTERS.source,add(CENTERS.source,[-3,0,0])),axialBase=add(CENTERS.sfc,[0,-3,0]),inflectorEnd=add(CENTERS.sfc,[.24/Math.SQRT2,0,.24/Math.SQRT2]),inflector=cubic(axialBase,add(axialBase,[0,2.7,0]),add(inflectorEnd,mul(sfcDirection,-.5)),inflectorEnd),sourceTransfer=cubic(sourceLine.point(1),add(sourceLine.point(1),[-5,0,0]),add(axialBase,[0,-5,0]),axialBase);
const charge=join([sourceLine,slice(sourceTransfer,0,.45)]),axial=join([slice(sourceTransfer,.45,1),inflector]);
const f4Branch=line(RIBLL2.point(1),add(RIBLL2.point(1),mul(RIBLL2.tangent(1),10)));
export const PATHS={sourceLine,sourceTransfer,charge,axial,inflector,sfcExit,transfer,mInjection:mIn,mExit,toTarget,separator:RIBLL2,toExperimental,eInjection,electrons,f4Branch};
export function ringOffset(ring,s,offset=0,y=0){const p=ring.point(s),t=ring.tangent(s);return add(p,[-t[2]*offset,y,t[0]*offset]);}
// Outward offset changes handedness between oppositely circulating rings.
// Small offsets preserve all magnet and foil apertures; they are still enlarged
// relative to the real momentum-dependent closed-orbit differences.
export const dispersiveOrbit=(ring,s,delta)=>ringOffset(ring,s,-ring.direction*delta*22);
export function localBump(s,amplitude){const d=wrap(s-STATIONS.mInjection.s+RINGS.m.length/2,RINGS.m.length)-RINGS.m.length/2;return Math.abs(d)<6?amplitude*Math.cos(d*Math.PI/12)**2:0;}
