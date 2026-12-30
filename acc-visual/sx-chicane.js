// Projected stations in metres. For a hard-edge rectangular bend let
// u=sin(theta). With fixed fields the off-momentum ray has u/(1+δ).
// -dℓ/dδ = ∫ u² (1-u²)^(-3/2) dx. The primitive in u is tan θ − θ.
// This is a path derivative along each reference ray, not a Twiss fit.
export function longitudinalMap(a,w,g,L,angle){
 const sine=Math.sin(angle),F=u=>u/Math.sqrt(1-u*u)-Math.asin(u);
 const section=(l,p,q)=>Math.abs(q-p)<1e-12?l*p*p/(1-p*p)**1.5:l*(F(q)-F(p))/(q-p);
 const pieces=[];let x=a,R=0;
 for(const [l,p,q] of [[w,0,1],[g,1,1],[w,1,0],[L-4*w-2*g,0,0],[w,0,-1],[g,-1,-1],[w,-1,0]]){
  if(l<0)throw Error('Invalid chicane geometry');
  pieces.push({x,l,p:p*sine,q:q*sine,start:R});
  x+=l;R+=section(l,p*sine,q*sine);
 }
 function partial(d){
  if(d<=a)return 0;if(d>=x)return R;
  const v=pieces.find(p=>p.x+p.l>=d),s=d-v.x;
  return v.start+section(s,v.p,v.p+(v.q-v.p)*s/v.l);
 }
 return {total:R,partial,fraction:d=>R===0?0:Math.max(0,Math.min(1,partial(d)/R))};
}
