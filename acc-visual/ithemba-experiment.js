import * as L from './ithemba-layout.js';
import {clamp,smooth} from './ithemba-physics.js';
import {DETECTOR,FOCUS_WIRE,syntheticEvent,measureTrack,researchMeasurement,wireResponse,paddleResponse} from './ithemba-spectrometer.js';
const event=syntheticEvent(7);
// Latent geometry for the illustrated event, kept separate from the currently
// available event records passed to the displayed reconstruction.
export const selectedTrack=measureTrack(event.wires);
export function reconstructedTrackPoint(track,depthMm){
 const {normal,width}=L.K600.detector,x=track.xMm+(DETECTOR.centralSlope+track.dxDz)*depthMm,y=track.yMm+track.dyDz*depthMm;
 return L.add(L.K600.focal,L.add(L.mul(normal,depthMm*L.SCALE/1000),L.add(L.mul(width,x*L.SCALE/1000),[0,y*L.SCALE/1000,0])));
}
export const trackPoint=depthMm=>reconstructedTrackPoint(selectedTrack,depthMm);
export function driftElectron(hit,progress){
 const station=hit.plane.endsWith('2')?1:0,offset=hit.plane.startsWith('U')?16:0,plane=selectedTrack.planes.find(p=>p.name===hit.plane),z=(hit.wireMm-plane.interceptMm)/plane.slope,depthMm=station*300+offset+z,start=trackPoint(depthMm),u=clamp(progress);
 return {position:L.add(start,L.mul(L.K600.detector.normal,-z*L.SCALE/1000*u)),depthMm,station,plane:hit.plane,wire:hit.wire,arrived:u===1};
}
export function spectrometerRay(progress,kind='selected'){
 const u=clamp(progress),route=L.PATHS.spectrometer,d=u*route.length,last=route.parts.at(-1),exit=route.length-last.length;
 if(kind==='primary'){
  const p=L.K600.primary,along=d<=exit?d:exit+(d-exit)*L.K600.primaryExit.length/last.length;
  return p.point(along/p.length);
 }
 // Correct the reference trajectory at the measured focal-plane intercept.
 // Final drift is straight, both optical axes are identical upstream of D1.
 const first=route.parts[0].length,offset=L.add(trackPoint(-8),L.mul(route.point(1),-1));
 return L.add(route.point(u),L.mul(offset,smooth((d-first)/(exit-first))));
}
export const PADDLES=[500,650].map((depthMm,index)=>({index,depthMm,center:L.detectorPoint(depthMm/300,0,0,0),width:L.K600.detector.width,normal:L.K600.detector.normal}));
export const DAQ=L.add(L.detectorPoint(1,0,430,0),[0,.65,0]);
export function ithembaExperiment(stage,local=0){
 const p={protons:[],primary:[],electrons:[],photons:[],signals:[],neutrals:[]},state={stage,local,particles:p,selectedPosition:null,fitVisible:false,measurement:researchMeasurement(stage,local)};
 const marker=position=>{state.selectedPosition=position;p.protons=[position];};
 if(stage==='target'){
  const u=.10*smooth((local-4)/16);marker(spectrometerRay(u));p.primary=[spectrometerRay(.10*smooth(local/20),'primary')];state.reaction=local>=4;state.focus=L.K600.target;
  if(local>=4&&local<9)for(let i=0;i<12;i++){const a=i*2.4,r=.04+(local-4)*.035;p.signals.push(L.add(L.K600.target,[r*Math.cos(a),r*Math.sin(a),r*Math.sin(a*1.3)]));}
 }else if(stage==='analysis'){
  const u=.10+.90*smooth(local/21);marker(spectrometerRay(u));state.analyzerProgress=u;state.primaryStopped=local>=21;if(!state.primaryStopped)p.primary=[spectrometerRay(u,'primary')];state.focus=state.selectedPosition;
 }else if(stage==='ionization'){
  const depth=-8+332*smooth(local/20);marker(trackPoint(depth));state.focus=trackPoint(clamp(depth,0,316));
  p.electrons=event.wires.map(h=>driftElectron(h,0)).filter(h=>h.depthMm<=depth).map(h=>h.position);state.ionizedWireCount=p.electrons.length;
 }else if(stage==='scintillation'){
  const depth=324+376*clamp(local/22);marker(trackPoint(depth));state.focus=PADDLES[0].center;state.paddleStates=[];
  for(const paddle of PADDLES){const response=paddleResponse(paddle.index,local),hit=response.hit;state.paddleStates.push({hit,depthMm:paddle.depthMm});if(!hit)continue;
   const impact=trackPoint(paddle.depthMm),extent=1.8,along=L.add(impact,L.mul(paddle.center,-1)).reduce((s,v,i)=>s+v*paddle.width[i],0);
   for(const pickup of response.ends){const end=L.add(paddle.center,L.mul(paddle.width,pickup.side*extent)),u=pickup.lightFraction;for(let i=0;i<8;i++){const f=clamp(u-i*.035),point=L.lerp(impact,end,f);p.photons.push(L.add(point,[0,.008*Math.sin(i*2.4),0]));}if(pickup.pulseReady)p.signals.push(L.add(end,L.mul(paddle.normal,.06)));}
  }
 }else if(stage==='drift'||stage==='avalanche'){
  const focusResponse=wireResponse(FOCUS_WIRE,stage,local);state.focus=driftElectron(FOCUS_WIRE,focusResponse.progress).position;state.focusWire=FOCUS_WIRE;state.focusResponse=focusResponse;state.driftFraction=focusResponse.progress;state.multiplication=focusResponse.gain;
  for(const hit of event.wires){const response=wireResponse(hit,stage,local),center=driftElectron(hit,response.progress).position;for(let j=0;j<response.gain;j++){const a=j*2.4+local,r=response.gain>1?.002:0;p.electrons.push(L.add(center,[r*Math.cos(a),r*Math.sin(a),r*.5*Math.cos(a*1.7)]));}}
  for(const hit of state.measurement.event.wires)p.signals.push(driftElectron(hit,1).position);
 }else if(['records','track','calibration','spectrum'].includes(stage)){
  state.focus=stage==='records'?DAQ:L.K600.focal;state.fitVisible=stage!=='records'&&state.measurement.track.ready;
  p.signals=state.measurement.event.wires.map(h=>driftElectron(h,1).position);
 }
 return state;
}
