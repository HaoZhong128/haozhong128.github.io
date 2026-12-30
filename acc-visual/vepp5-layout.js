// VEPP-5 supplies both BINP colliders. Coordinates here are local to the injector.
const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),wrap=t=>((t%1)+1)%1;
export const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(x=>k*x),unit=a=>mul(a,1/(Math.hypot(...a)||1)),mix=(a,b,t)=>add(a,mul(sub(b,a),t));
export const sample=(fn,n=64)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const dir=h=>[Math.cos(h),0,Math.sin(h)],X=[1,0,0];
export function line(a,b){const d=sub(b,a);return {kind:'line',length:Math.hypot(...d),point:t=>mix(a,b,clamp(t)),tangent:()=>unit(d)};}
export function arc(a,h,r,angle){
 const sign=Math.sign(angle),o=add(a,mul(dir(h+sign*Math.PI/2),r));
 return {kind:'bend',length:r*Math.abs(angle),angle,radius:r,point:t=>add(o,mul(dir(h+clamp(t)*angle-sign*Math.PI/2),r)),tangent:t=>dir(h+clamp(t)*angle)};
}
// Arc-length parametrized Hermite connector. Only drifts and unsurveyed
// transfer optics use these curves. Storage paths keep their physical radii.
export function connector(a,da,b,db,l1,l2=l1){
 const p=add(a,mul(da,l1)),q=sub(b,mul(db,l2));
 const fn=t=>mix(mix(mix(a,p,t),mix(p,q,t),t),mix(mix(p,q,t),mix(q,b,t),t),t);
 const d=t=>unit(mix(mix(sub(p,a),sub(q,p),t),mix(sub(q,p),sub(b,q),t),t));
 const pts=sample(fn,128),s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]+Math.hypot(...sub(pts[i],pts[i-1])));
 const length=s.at(-1),at=u=>{const x=clamp(u)*length;let i=1;while(s[i]<x)i++;return (i-1+(x-s[i-1])/(s[i]-s[i-1]))/128;};
 return {kind:'connector',length,point:u=>fn(at(u)),tangent:u=>d(at(u))};
}
export function join(parts){
 const length=parts.reduce((n,p)=>n+p.length,0);
 function at(u){let s=clamp(u)*length;for(const p of parts){if(s<=p.length)return [p,s/p.length];s-=p.length;}return [parts.at(-1),1];}
 return {parts,length,point:u=>{const [p,f]=at(u);return p.point(f);},tangent:u=>{const [p,f]=at(u);return p.tangent(f);}};
}
export function ring(center,h0,r,lengths,sign=1){
 const a=sign*TAU/lengths.length;
 function build(start){
  let p=start,h=h0;const parts=[],straights=[],bends=[];
  for(const length of lengths){const s=line(p,add(p,mul(dir(h),length))),b=arc(s.point(1),h,r,a);parts.push(s,b);straights.push(s);bends.push(b);p=b.point(1);h+=a;}
  return {...join(parts),parts,straights,bends};
 }
 const first=build([0,0,0]),offset=mix(first.point(0),first.point(.5),.5),ring=build(sub(center,offset));
 const turn=(index,u=.5)=>(ring.parts.slice(0,index*2).reduce((s,p)=>s+p.length,0)+ring.straights[index].length*u)/ring.length;
 return {...ring,center,turn,at:t=>ring.point(wrap(t)),dir:t=>ring.tangent(wrap(t))};
}
const drShort=(27.4-TAU*1.25-9.6-4.8)/4;
export const DR=ring([-32,0,-1.7],0,1.25,[4.8,drShort,2.4,drShort,4.8,drShort,2.4,drShort]);
const z=DR.straights[0].point(0)[2];
export const gun=[-40.9,0,z+2],driver=line(gun,[-50,0,z+2]),turnaround=arc(driver.point(1),Math.PI,1,Math.PI);
export const converter=line(turnaround.point(1),[-48.6,0,z]),target=converter.point(.32),secondary=line(converter.point(1),[-39.5,0,z]);
export const source=join([driver,turnaround,converter,secondary]);
export const entry=[-24.2,0,-1.4];
function mode(positive){
 const sign=positive?-1:1,drSign=sign,ds=positive?4:0,drTurn=DR.turn(ds,positive?1:0),exitTurn=DR.turn(ds,positive?0:1);
 const drIn=join([connector(secondary.point(1),X,DR.at(drTurn),X,positive?1.55:1.6,positive?3.4:1.6)]);
 const drOut=join([connector(DR.at(exitTurn),X,entry,X,3.6,1.25)]);
 return {sign,drSign,source,drTurn,exitTurn,drIn,drOut};
}
export const injector={electron:mode(false),positron:mode(true)};
