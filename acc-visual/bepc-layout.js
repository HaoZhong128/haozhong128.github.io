// BEPCII topology: IPAC2010 TUPEB020 Fig. 1 / IPAC2012 TUYA03 Figs. 1–2.
// Right-handed world: x west, y up, z north; south IP is the origin. The internal
// 2D plan uses east/north and is reflected on output. Plan dimensions and placements
// approximate the published drawing, not a survey. Only the north height bump
// is exaggerated. The accepted source animation keeps its local x coordinate.
const R=24.75,W=38,H=64,A=W-R,V=H-2*R,Q=Math.PI*R/2;
export const RING_PLAN_LENGTH=4*A+2*V+4*Q;
export const INJECTOR_END=[0,0,112];
export const COMMON_FRACTION=.25;
const lengths=[A,Q,V,Q,2*A,Q,V,Q,A];
const starts=lengths.map((_,i)=>lengths.slice(0,i).reduce((a,b)=>a+b,0));
export const ringArcs=[1,3,5,7].map(i=>[starts[i]/RING_PLAN_LENGTH,(starts[i]+lengths[i])/RING_PLAN_LENGTH]);
const mod=x=>((x%1)+1)%1;
const clamp=x=>Math.max(0,Math.min(1,x));
function plan(u){
 let s=mod(u)*RING_PLAN_LENGTH,i=0;
 while(i<8&&s>lengths[i])s-=lengths[i++];
 const arc=(cx,cz,angle)=>{const a=angle+s/R;return[cx+R*Math.cos(a),cz+R*Math.sin(a),-Math.sin(a),Math.cos(a)];};
 if(i===0)return[s,0,1,0];
 if(i===1)return arc(A,R,-Math.PI/2);
 if(i===2)return[W,R+s,0,1];
 if(i===3)return arc(A,H-R,0);
 if(i===4)return[A-s,H,-1,0];
 if(i===5)return arc(-A,H-R,Math.PI/2);
 if(i===6)return[-W,H-R-s,0,-1];
 if(i===7)return arc(-A,R,Math.PI);
 return[-A+s,0,1,0];
}
function crossingOffset(x,span,slope){
 const t=clamp(Math.abs(x)/span),h=3*t*t-2*t*t*t;
 return Math.sign(x)*(.59*h+slope*span*(t*t*t-2*t*t+t));
}
// Smoothly match the common pipe ±11 mrad line to the two downstream apertures.
// The separation outside the central pipe is a drawing, not a measured trajectory.
function interactionOffset(x){
 const d=Math.abs(x),p=Math.tan(.011);
 if(d<=1.096)return x*p;
 const t=clamp((d-1.096)/(A-1.096)),base=p*1.096;
 return Math.sign(x)*(base+(.59-base)*t*t*(3-2*t)+p*(A-1.096)*t*(1-t)**2);
}
export function ringPoint(species,u){
 const [x,z,dx,dz]=plan(u);
 const offset=-species*(z<.001?interactionOffset(x):z>H-.001?crossingOffset(x,5,Math.tan(.1547)):.59*Math.sign(x));
 const y=z>H-.001&&Math.abs(x)<6?-species*.45*Math.pow(1-(x/6)**2,2):0;
 return[-x-offset*dz,y,z-offset*dx];
}
export const ringDirection=species=>species<0?-1:1;
export function ringTangent(species,u){
 const a=ringPoint(species,u-1e-6),b=ringPoint(species,u+1e-6),v=b.map((x,i)=>(x-a[i])*ringDirection(species)),n=Math.hypot(...v);
 return v.map(x=>x/n);
}
export const injectionJoin=species=>species<0?.25:.75;
export const rfLocation=species=>.5+(species<0?-7:7)/RING_PLAN_LENGTH;
export function injectionHardware(species){
 const join=injectionJoin(species),d=ringDirection(species);
 return {septum:join,kickers:[join-d*5.9/RING_PLAN_LENGTH,join+d*5.9/RING_PLAN_LENGTH]};
}
function cubic(points,t){const s=1-t;return[0,1,2].map(i=>s*s*s*points[0][i]+3*s*s*t*points[1][i]+3*s*t*t*points[2][i]+t*t*t*points[3][i]);}
export function injectionPoint(species,t){
 t=clamp(t);
 if(t<=COMMON_FRACTION)return[0,0,112-30*t/COMMON_FRACTION];
 const side=species<0?-1:1,end=ringPoint(species,injectionJoin(species)),v=(t-COMMON_FRACTION)/(1-COMMON_FRACTION);
 if(v<.5)return cubic([[0,0,82],[0,0,70],[side*48,0,78],[side*48,0,59]],v*2);
 return cubic([[side*48,0,59],[side*48,0,44],[end[0],0,44],end],(v-.5)*2);
}
// Preserve source stages while placing the 202 m linac on the north extension.
// Internal station spacings are illustrative, not measured engineering positions.
const sourceStations=[[-105,314],[-104,313.75],[-101.5,313.12],[-100,312.5],[-98,310],[-94,288],[-91,264.04],[-89.6,263.96],[-87,263.72],[-78,255.7],[-52,112]];
export function sourcePoint(x,y=0,transverse=0){
 let i=0;while(i<sourceStations.length-2&&x>sourceStations[i+1][0])i++;
 const [a,b]=sourceStations.slice(i,i+2),t=(x-a[0])/(b[0]-a[0]);
 return[-transverse,y,a[1]+(b[1]-a[1])*t];
}

export const rfLocations=q=>[7,10.51].map(s=>.5+q*s/RING_PLAN_LENGTH);
export const idAt=(q,s)=>injectionJoin(q)+q*s/RING_PLAN_LENGTH;
export const injectionAxis=(q,s,x=0)=>{const p=ringPoint(q,idAt(q,s));p[0]+=q*x;return p;};
export const flightPoint=(q,t)=>{
 const r=injectionPoint(q,t);
 r[0]+=q*.16*clamp((t-.72)/.28)**2*(3-2*clamp((t-.72)/.28));
 return r;
};
export const targetCenter=[0,0,264];
export const targetThickness=.132; // displayed longitudinal thickness only
export const aperture=(q,d)=>ringPoint(q,-q*d/RING_PLAN_LENGTH);
export const arcLength=Q;
export const station=(q,s)=>ringPoint(q,q*s/RING_PLAN_LENGTH);
export const RF_CENTRES=[7,10.51];
