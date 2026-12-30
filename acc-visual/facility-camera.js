import {PLAYBACK_BASE_RATE} from './state.js';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,m)=>a.map(v=>v*m);
const unit=v=>mul(v,1/(Math.hypot(...v)||1)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function moveCamera(camera,target,next,dt){
 const previous=camera.userData.tourView;
 const dtSafe=clamp(dt,.001,.11);
 const separation=Math.hypot(...sub(target.toArray(),next.target));
 if(previous&&previous.stage!==next.stage){
  const before=camera.position.distanceTo(target);
  const above=separation>Math.max(2,1.4*before,1.4*next.distance);
  const zoom=Math.max(before/next.distance,next.distance/before)>4;
  camera.userData.tourFlight=above||zoom?
   {start:target.toArray(),direction:unit(sub(camera.position.toArray(),target.toArray())),before,separation,above,elapsed:0}:null;
 }
 const trip=camera.userData.tourFlight;
 if(trip){
  // When moving between distant close-ups, lift over the actual ring instead
  // of flying under its hardware. The destination may itself be moving.
  const rate=previous.stage===next.stage?clamp((next.local-previous.local)/(dtSafe*PLAYBACK_BASE_RATE),1,2):1;
  trip.elapsed+=dtSafe*rate;
  const u=clamp(trip.elapsed/(trip.above?1.26:.99));
  const lift=trip.above?Math.sin(Math.PI*u)**2:0,zoom=smooth(u);
  // In a large zoom, move the target while the visible scale is widest.
  const dist=trip.before*(next.distance/trip.before)**zoom;
  const swing=trip.above?smooth((u-.14)/.72):Math.abs(next.distance-trip.before)<1e-7?zoom:clamp((dist-trip.before)/(next.distance-trip.before));
  const end=unit(sub(next.position,next.target)),direction=unit(mix(mix(trip.direction,end,swing),[.04,1,.28],lift*.91));
  const d=trip.above?trip.before+(next.distance-trip.before)*swing+trip.separation*1.14*lift:dist;
  target.fromArray(mix(trip.start,next.target,swing));camera.position.fromArray(add(target.toArray(),mul(direction,d)));
  camera.userData.tourView=next;if(u===1)camera.userData.tourFlight=null;return;
 }
 if(previous?.stage===next.stage&&Math.abs(previous.local-next.local)<.6){
  const shift=sub(next.target,previous.target);
  camera.position.fromArray(add(camera.position.toArray(),shift));target.fromArray(add(target.toArray(),shift));
 }
 camera.userData.tourView=next;
 const speed=previous?.stage===next.stage?clamp((next.local-previous.local)/(dtSafe*PLAYBACK_BASE_RATE),1,2):1;
 const w=1-Math.exp(-dtSafe*6.7*speed);
 const offset=sub(camera.position.toArray(),target.toArray()),dest=sub(next.position,next.target);
 const dist=Math.hypot(...offset),end=Math.hypot(...dest);
 const dir=unit(mix(unit(offset),unit(dest),w));
 target.fromArray(mix(target.toArray(),next.target,w));
 // Stay outside the assembly as the camera crosses between opposite sides.
 camera.position.fromArray(add(target.toArray(),mul(dir,dist>0&&end>0?dist*(end/dist)**w:dist+(end-dist)*w)));
}
