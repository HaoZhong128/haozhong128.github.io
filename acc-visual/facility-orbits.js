// Arc lengths in metres, positive angles in radians from +x towards +z.
// Bends are [centre station, effective length, signed turn]. Propagation is
// analytical, including in a partial bend, so local chambers can use at/dir.
const dir=t=>[Math.cos(t),0,Math.sin(t)];
const advance=(p,d,t,b=0)=>{
 const L=b?d*2*Math.sin(b/2)/b:d;
 return [p[0]+L*Math.cos(t+b/2),p[1],p[2]+L*Math.sin(t+b/2)];
};
export function openLine(origin,theta,C,bends=[],end=null){
 const sections=[];
 let p=origin,a=theta,s=0;
 function push(length,turn){
  if(length < -1e-8)throw RangeError('Overlapping magnetic lengths at '+s);
  if(length>1e-9){
   sections.push({p,s,a,k:turn/length});
   p=advance(p,length,a,turn);a+=turn;s+=length;
  }
 }
 for(const [m,l,t] of bends){push(m-l/2-s,0);push(l,t);}
 push(C-s,0);
 const trim=end?end.map((v,i)=>v-p[i]):[0,0,0];
 const find=u=>{
  if(u<0)return {p:origin,a:theta,s:0,k:0};
  if(u>=C)return {p,a,s:C,k:0};
  let l=0,r=sections.length;
  while(l+1<r){const i=(l+r)>>1;if(sections[i].s<=u)l=i;else r=i;}
  return sections[l];
 };
 function at(u){
  const t=find(u),d=u-t.s,x=Math.max(0,Math.min(1,u/C)),v=x*x*(3-2*x);
  return advance(t.p,d,t.a,d*t.k).map((y,i)=>y+trim[i]*v);
 }
 function tangent(u){
  const t=find(u),x=Math.max(0,Math.min(1,u/C)),dv=6*x*(1-x)/C;
  const v=dir(t.a+(u-t.s)*t.k).map((y,i)=>y+trim[i]*dv),len=Math.hypot(...v);
  return v.map(y=>y/len);
 }
 return {C,at,dir:tangent,trim,turn:a-theta};
}
export function periodicRing(centre,phi,C,count,bends){
 const L=C/count,step=Math.PI*2/count,q=openLine([0,0,0],0,L,bends);
 const [dx,,dz]=q.at(L),radius=dx/Math.sin(step);
 if(Math.abs(q.turn-step)>1e-8||Math.abs(radius*(1-Math.cos(step))-dz)>1e-8)throw RangeError('Cell does not close');
 function project(s,tangent){
  const j=Math.floor(s/L),a=phi+j*step,u=s-j*L,c=Math.cos(a),b=Math.sin(a);
  const [x,,z]=tangent?q.dir(u):q.at(u);
  const r=tangent?-z:radius-z;
  return [(tangent?0:centre[0])+r*c-x*b,tangent?0:centre[1],(tangent?0:centre[2])+r*b+x*c];
 }
 return {C,centre,radius,at:s=>project(s,false),dir:s=>project(s,true)};
}
