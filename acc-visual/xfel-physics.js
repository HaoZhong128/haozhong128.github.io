import {clamp,mix,EXPERIMENT,opticalPoint,experimentPoint} from './xfel-layout.js';
export {clamp};
export {harmonicVoltage} from './xfel-layout.js';
export const XFEL_STAGES=['gun','cavity','chirp','compression','linac','distribution','undulator','sase','separation','optics','sample','records'];
export const XFEL_LENGTHS=[12,16,14,18,20,22,18,24,20,20,16,20];
export const XFEL_STARTS=XFEL_LENGTHS.map((_,i)=>XFEL_LENGTHS.slice(0,i).reduce((a,b)=>a+b,0));
export const XFEL_DURATION=XFEL_LENGTHS.reduce((a,b)=>a+b,0);
export function xfelFrame(time){time=clamp(time,0,XFEL_DURATION);let index=XFEL_STAGES.length-1;for(let i=0;i<index;i++)if(time<XFEL_STARTS[i+1]){index=i;break;}return {stage:XFEL_STAGES[index],local:time-XFEL_STARTS[index],index};}
export function mainEnergy(x){if(x<48)return .13;if(x<=57)return mix(.13,.7,clamp((x-48)/9));if(x<79)return .7;if(x<=104)return mix(.7,2.4,clamp((x-79)/25));if(x<128)return 2.4;return mix(2.4,17.5,clamp((x-128)/120));}
// Four movable quadrants, four vertical 512 × 128 sensor modules per quadrant.
// Dimensions, gap width and memory addresses are schematic. Both the rendered
// tiles and the simulated diffraction mask use this same set of rectangles.
export const AGIPD=Object.freeze({width:128,height:512,depth:352,gap:.04,inner:.19,outer:2.95});
const tileHeight=AGIPD.outer-AGIPD.inner,tileWidth=(tileHeight-3*AGIPD.gap)/4;
export const sensors=Array.from({length:16},(_,id)=>{
 const quadrant=Math.floor(id/4),row=id%4;
 return {id,quadrant,height:tileHeight,width:tileWidth,
  y:(quadrant<2?-1:1)*(AGIPD.inner+tileHeight/2),
  z:(quadrant%2?-1:1)*(AGIPD.inner+tileWidth/2+row*(tileWidth+AGIPD.gap))};
});
export function pixelAddress(y,z){
 const tile=sensors.find(r=>Math.abs(y-r.y)<r.height/2&&Math.abs(z-r.z)<r.width/2);
 return tile?{module:tile.id,row:Math.floor(((y-tile.y)/tile.height+.5)*AGIPD.height),column:Math.floor(((z-tile.z)/tile.width+.5)*AGIPD.width)}:null;
}
export function detectorActive(y,z){return pixelAddress(y,z)!==null;}
export function crystalRotation(frame){return {alpha:.24+frame*.31,beta:.18+frame*.17};}
export function rotateCrystal(v,frame){const {alpha,beta}=crystalRotation(frame),[x0,y0,z0]=v,x1=x0*Math.cos(alpha)-y0*Math.sin(alpha),y=x0*Math.sin(alpha)+y0*Math.cos(alpha);return [x1*Math.cos(beta)+z0*Math.sin(beta),y,-x1*Math.sin(beta)+z0*Math.cos(beta)];}
export function crystalSpots(frame){
 const k=2*Math.PI,step=2*Math.PI/8,spots=[];
 for(let h=-6;h<=6;h++)for(let l=-6;l<=6;l++)for(let m=-6;m<=6;m++){
  if(h===0&&l===0&&m===0)continue;
  const [x,y,z]=rotateCrystal([h*step,l*step,m*step],frame),out=[k+x,y,z],norm=Math.hypot(...out);
  if(out[0]<=0||Math.abs(norm-k)>.12)continue;
  const dy=9*y/out[0],dz=9*z/out[0];if(detectorActive(dy,dz))spots.push({y:dy,z:dz,pixel:pixelAddress(dy,dz),memory:frame,hkl:[h,l,m],intensity:1/(1+Math.hypot(h,l,m)),d:8/Math.hypot(h,l,m),q:[x,y,z],frame});
 }
 return spots;
}
const exposures=[0,1,2].map(crystalSpots);
export function experimentState(t){
 const hits=[],rays=[];let incident=null,sampleFrame=-1;
 for(let frame=0;frame<3;frame++){
  const birth=frame*5+.5,scatter=birth+1.5,arrival=scatter+1.4;
  if(t>=birth&&t<scatter)incident=opticalPoint(mix(425,EXPERIMENT.sample,(t-birth)/1.5));
  if(t>=scatter){sampleFrame=frame;for(const s of exposures[frame]){if(t>=arrival)hits.push({...s,arrival});else {const f=(t-scatter)/1.4;rays.push(experimentPoint(9*f,s.y*f,s.z*f));}}}
 }
 return {hits,rays,incident,sampleFrame,frames:Math.min(3,Math.max(0,Math.floor((t-3.4)/5)+1)),phase:t<2?'arrival':t<13.4?'exposure':'readout',orientations:exposures};
}

// Records review the three frames stored during the preceding exposure.
// Readout is separate from physical transport. No fourth crystal is injected.
export function readoutState(t){
 const frame=Math.min(2,Math.floor(clamp(t,0,20)*3/20));
 const spots=exposures[frame],focus=spots[Math.min(spots.length-1,Math.floor((clamp(t,0,20)*3/20-frame)*spots.length))];
 return {frame,spots,focus,hits:exposures.flat(),frames:3,phase:'readout'};
}
