import {storage,linac,beamline,ringPoint,ringDirection,boosterPlacement,storageInjectionPlacement,transportAngles} from './layout.js';
import {TOUR_SOURCE_INDEX,hepsCellAngle} from './heps-config.js';
import {transformVector,transformPoint,applyPlacement} from './placement.js';
export {transformVector,transformPoint,applyPlacement} from './placement.js';
const axisY=4.8;
export const tourModelDevice=device=>device==='endstations'?'beamlines':device;
const length=Math.hypot(linac.end[0]-linac.start[0],linac.end[1]-linac.start[1]);
const optics=beamline(TOUR_SOURCE_INDEX);
const placement=(scale,angle,anchor,local)=>({scale,angle,anchor,local});
export const TOUR_PLACEMENTS={
 linac:placement(length/172,-Math.atan2(linac.end[1]-linac.start[1],linac.end[0]-linac.start[0]),[linac.start[0],axisY,linac.start[1]],[-104,8.3,0]),
 booster:boosterPlacement,
 beamlines:placement(optics.length/210,-Math.atan2(optics.direction[1],optics.direction[0]),[optics.start[0],axisY,optics.start[1]],[-114,12,0]),
};
export const sourcePosition=[optics.start[0],axisY,optics.start[1]];
export const sourceDirection=[optics.direction[0],0,optics.direction[1]];
export const injectionAngle=transportAngles.storageIn;
export const injectionPlacement=storageInjectionPlacement;
export function rfPoint(cell,offset=0){const a=hepsCellAngle(cell),p=ringPoint(storage,a),d=ringDirection(a);return [p[0]+d[0]*offset,axisY,p[1]+d[2]*offset];}
export function tourWorldPoint(device,point,shot=''){
 if(device==='storage'){
  if(shot==='storage-in')return transformPoint(injectionPlacement,point);
  if(shot==='storage-orbit')return [storage.x,point[1]*.6,storage.z];
  if(shot==='storage-rf')return rfPoint(37.5,point[0]*.25);
  return transformPoint(placement(.15,TOUR_PLACEMENTS.beamlines.angle,sourcePosition,[9,8,80]),point);
 }
 return transformPoint(TOUR_PLACEMENTS[tourModelDevice(device)],point);
}
export function tourWorldKey(device,key,shot=''){
 if(shot==='booster-return'||shot==='booster-merge')return key;
 const target=tourWorldPoint(device,key[0],shot);let offset;
 if(shot==='storage-orbit')offset=[99,130,165];
 else if(shot==='storage-rf')offset=[24,30,58];
 else if(shot==='radiation')offset=transformVector(placement(.15,TOUR_PLACEMENTS.beamlines.angle,[],[]),key[1]);
 else if(shot==='storage-in')offset=transformVector(injectionPlacement,key[1]);
 else offset=transformVector(TOUR_PLACEMENTS[tourModelDevice(device)],key[1]);
 return [target,offset];
}
export const facilityCamera={target:[8,2,0],position:[145,215,245]};
