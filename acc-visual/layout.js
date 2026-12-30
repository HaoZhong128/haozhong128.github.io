// Coordinates preserve the public HEPS topology; equipment and beamline lengths
// are enlarged for teaching. This is not a surveyed engineering layout.
import {HEPS_SOURCES,HEPS_RF,hepsCellAngle,TOUR_SOURCE_INDEX} from './heps-config.js';
import {boosterInjectionPoint} from './booster-state.js';
import {transformPoint,transformVector} from './placement.js';
export const storage = {x:12,z:0,r:66};
export const booster = {x:-24,z:-8,r:66*454.066/1360.4};
export const circulation=-1;
export const transportAngles={boosterIn:.72,boosterOut:Math.PI+.72,storageIn:3.0903,storageOut:3.3885,boosterReturn:2.19};
export const boosterPlacement={scale:booster.r/48,angle:Math.PI-transportAngles.boosterIn,mirrorZ:-1,anchor:[booster.x,4.8,booster.z],local:[0,8,0]};
const inlet=boosterInjectionPoint(0),inletPosition=transformPoint(boosterPlacement,[inlet.position.x,inlet.position.y,inlet.position.z]),direction=transformVector(boosterPlacement,[inlet.tangent.x,0,inlet.tangent.z]),norm=Math.hypot(...direction),unit=direction.map(x=>x/norm),metre=Math.PI*2*66/1360.4;
export const linac={end:[inletPosition[0]-unit[0],inletPosition[2]-unit[2]],start:[inletPosition[0]-unit[0]*(1+48.85*metre),inletPosition[2]-unit[2]*(1+49*metre)]};
const straightSectors=[...HEPS_SOURCES.filter(s=>s.types.length).map(s=>({angle:hepsCellAngle(s.cell),start:-s.types.length*2.7,end:0})),...[...new Set(HEPS_RF.map(r=>r.cell))].map(cell=>{const offsets=HEPS_RF.filter(r=>r.cell===cell).map(r=>r.offset);return {angle:hepsCellAngle(cell),start:Math.min(...offsets)-1.08,end:Math.max(...offsets)+1.08};})];
export function storageTrackPoint(angle){
 let radius=storage.r;
 for(const sector of straightSectors){
  const delta=Math.atan2(Math.sin(angle-sector.angle),Math.cos(angle-sector.angle)),s=circulation*storage.r*Math.tan(delta);
  if(Math.abs(delta)>.2)continue;
  const distance=Math.max(sector.start-s,s-sector.end,0),u=Math.max(0,1-distance/1.5),weight=u*u*u*(u*(u*6-15)+10);
  if(weight>0)radius=Math.max(radius,storage.r*(1+weight*(1/Math.cos(delta)-1)));
 }
 return [storage.x+Math.cos(angle)*radius,4.8,storage.z+Math.sin(angle)*radius];
}
export const ringPoint = (ring,angle) => ring===storage?((p)=>[p[0],p[2]])(storageTrackPoint(angle)):[ring.x+Math.cos(angle)*ring.r,ring.z+Math.sin(angle)*ring.r];
export const ringDirection=angle=>[-circulation*Math.sin(angle),0,circulation*Math.cos(angle)];
const capture=storageTrackPoint(transportAngles.storageIn),injectionDirection=ringDirection(transportAngles.storageIn);
export const storageInjectionPlacement={scale:.17,angle:-Math.atan2(injectionDirection[2],injectionDirection[0]),mirrorZ:-1,anchor:capture,local:[-16,8,80]};
export const transports = [
 {from:'linac',to:'booster',points:[linac.end,ringPoint(booster,transportAngles.boosterIn)]},
 {from:'booster',to:'storage',points:[ringPoint(booster,transportAngles.boosterOut),[-51,-9],ringPoint(storage,transportAngles.storageIn)]},
 {from:'storage',to:'booster',points:[ringPoint(storage,transportAngles.storageOut),[-50,-1],ringPoint(booster,transportAngles.boosterReturn)]}
];
export const beamAngles = HEPS_SOURCES.map(s=>hepsCellAngle(s.cell));
export const beamline = i => {
 const a=beamAngles[i],start=ringPoint(storage,a),direction=[-circulation*Math.sin(a),circulation*Math.cos(a)],length=({19:78,21:92,23:78})[HEPS_SOURCES[i].cell]??(35+(i%4)*5);
 return {start,direction,length,end:[start[0]+direction[0]*length,start[1]+direction[1]*length]};
};
export const focusPoints={linac:[(linac.start[0]+linac.end[0])/2,5,(linac.start[1]+linac.end[1])/2],booster:[booster.x,3,booster.z],storage:[12,2,0],beamlines:[53,4,52],endstations:[]};
const experiment=beamline(TOUR_SOURCE_INDEX).end;
focusPoints.endstations=[experiment[0],5,experiment[1]];
export const deviceColors={linac:0x008e96,booster:0x1763d5,storage:0x008e96,beamlines:0xb87816,endstations:0xc45159};
