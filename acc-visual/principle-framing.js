import * as THREE from './vendor/three.module.js';

const boxCorners=(min,max)=>[min[0],max[0]].flatMap(x=>[min[1],max[1]].flatMap(y=>[min[2],max[2]].map(z=>[x,y,z])));
// Circumscribed polygons enclose circular cross sections between sample angles.
const crossSection=(x,r)=>Array.from({length:64},(_,i)=>[x,r*Math.cos(i*Math.PI/32)/Math.cos(Math.PI/64),r*Math.sin(i*Math.PI/32)/Math.cos(Math.PI/64)]);
const solenoidEnvelope=[
 // Input radius 1.35; largest supported downstream radius <2.19; marker margin .12.
 ...crossSection(-6.12,1.47),...crossSection(0,1.47),...crossSection(6.12,2.31),
 ...crossSection(-3.7,2.05),...crossSection(.1,2.05),
 ...boxCorners([-3.9,-2.66,-1.4],[.3,-1.9,1.4]),
 ...boxCorners([-3.95,1.59,-.11],[.35,1.81,.11]),[-1.8,-3,0],[-1.8,2.9,0]
];
const spaceChargeEnvelope=[
 // R(s) is convex. The endpoint chord encloses every supported beam envelope;
 // radii include the .85 outward arrows, with extra particle/rounding margin.
 ...crossSection(-6.1,1.5),...crossSection(6.1,5.35),
 ...boxCorners([-6.7,-5.3,-1.7],[6.7,-4.45,1.7]),[0,4.9,0],[-6,1.15,0],
 ...[-6.1,6.1].flatMap(x=>Array.from({length:33},(_,i)=>[x,4.48*Math.sin((225+i*90/32)*Math.PI/180),4.48*Math.cos((225+i*90/32)*Math.PI/180)]))
];

// Immutable display envelopes include apparatus and the supported beam range.
// No current physics value, time, layer state or comparison enters the fit.
const profiles={
 'collision-overlap':{position:[2,7,14],target:[0,0,0],min:[-6.3,-2,-2],max:[6.3,2,2]},
 'detector-event':{position:[4.3,3.5,5.6],target:[0,0,0],points:[...crossSection(-1.78,2.15),...crossSection(1.78,2.15),[-3.35,.4,0],[3.35,.4,0]]},
 cavity:{position:[3,7,16],target:[0,.5,0],min:[-5.2,-1.8,-1.8],max:[5.2,3.2,1.5]},
 'beam-loading':{position:[3,7,16],target:[0,.5,0],min:[-5.2,-1.8,-1.8],max:[5.2,3.2,1.5]},
 'radiation-excitation':{position:[8,10,19],target:[1.8,0,-.5],min:[-5.3,-2.7,-3.1],max:[8.5,3.4,3.1]},
 magnet:{position:[0,11,12],target:[-.2,0,1.2],min:[-3.8,-1.4,-.8],max:[3.7,1.7,4.1]},
 dispersion:{position:[7,11,18],target:[.3,0,0],min:[-6.5,-2.5,-3.2],max:[6.5,2.8,3.2]},
 achromat:{position:[7,11,18],target:[.3,0,0],min:[-6.5,-2.5,-3.2],max:[6.5,2.8,3.2]},
 tune:{position:[9,10,14],target:[0,0,0],min:[-5.2,-1.4,-5.2],max:[5.2,1.7,5.2]},
 chromaticity:{position:[6,9,16],target:[0,.3,0],min:[-5.2,-2,-5.2],max:[5.2,2.9,5.2]},
 coupling:{position:[10,8,17],target:[0,0,0],min:[-5.6,-2.9,-2.9],max:[5.6,2.9,2.9]},
 emittance:{position:[0,5,19],target:[0,0,0],min:[-5.6,-4,-1.8],max:[5.6,4,1.8]},
 matching:{position:[0,5,19],target:[0,0,0],min:[-5.6,-4.9,-1.8],max:[5.6,4.9,1.8]},
 fodo:{position:[7,9,22],target:[7,0,0],min:[-6.6,-2.8,-2.8],max:[20,2.8,2.8]},
 'rf-bucket':{position:[0,10.5,13.5],target:[.6,0,0],min:[-5.3,-2.7,-4.5],max:[6.2,3.5,4.5]},
 bunching:{position:[0,6.5,15],target:[0,.1,0],min:[-8,-2.4,-1.3],max:[9,2.2,1.3]},
 'slip-factor':{position:[0,12,15],target:[0,0,0],min:[-4.2,-1.6,-4.2],max:[4.2,1.2,4.2]},
 chicane:{position:[1,7,18],target:[0,-.5,0],min:[-7.1,-3.5,-.8],max:[7.1,3,.8]},
 'slit-diffraction':{position:[-12,8,20],target:[0,0,0],points:[...boxCorners([-6.4,-2.5,-1.2],[-1.6,2.5,1.2]),...boxCorners([-2.3,-3.4,-1.1],[-1.7,3.4,1.1]),...boxCorners([5.8,-4.5,-1.8],[6.3,4.5,1.8]),...boxCorners([-6.4,-4.9,-1.8],[6.4,-4.7,1.8]),[-2,4.1,0],[6,5,0]]},
 solenoid:{position:[11,7,17],target:[0,0,0],points:solenoidEnvelope},
 'space-charge':{position:[9,7,18],target:[0,-.2,0],points:spaceChargeEnvelope},
 'bending-radiation':{position:[1,16,12],target:[1,.1,.8],min:[-6.4,-2.6,-1],max:[8.5,1.6,3.2]},
 monochromator:{position:[2.5,7,18],target:[0,.2,0],min:[-6.4,-2,-1.5],max:[6.4,2.6,1.8]},
 rf:{position:[1.8,4.2,17],target:[0,.05,0],min:[-10.5,-2.4,-2.2],max:[10.5,2.8,2.2]},
 'radiation-damping':{position:[5,11,18],target:[2,-.05,-.1],min:[-4.1,-3.3,-3.1],max:[8.3,3.2,2.7]},
 bpm:{position:[-4,4.8,18],target:[.5,-.05,0],min:[-5.5,-3.3,-1.9],max:[6.5,3.3,1.7]},
 vacuum:{position:[1.5,5,17],target:[0,0,0],min:[-5.6,-3.3,-1.9],max:[5.6,3.4,1.7]},
 feedback:{position:[1.5,5,18],target:[0,.1,-.4],min:[-6.3,-3.3,-1.7],max:[6.3,4.7,.8]},
 undulator:{position:[2,5.5,20],target:[1.7,0,-.3],min:[-6.4,-3.5,-1.5],max:[10.3,3.5,.9]}
};
export function principlePresentation(id,aspect){
 const p=Object.hasOwn(profiles,id)?profiles[id]:null;if(!p)return null;
 const camera=new THREE.PerspectiveCamera(40,Math.max(.25,Number.isFinite(aspect)?aspect:1),.05,200);
 camera.position.fromArray(p.position);camera.lookAt(...p.target);camera.updateMatrixWorld(true);
 let extent=0;
 for(const point of p.points||boxCorners(p.min,p.max)){
  const v=new THREE.Vector3(...point).project(camera);extent=Math.max(extent,Math.abs(v.x),Math.abs(v.y));
 }
 return {position:[...p.position],target:[...p.target],zoom:.88/extent};
}

// Collect only controls that intersect the 3D viewport. Boxes use centre coordinates like labels.
export function stageObstacles(host,rect){
 const result=[];
 for(const el of host.parentElement.querySelectorAll('.bepc-stage-tools,.super-tools,.super-event-record,.esrf-observation,.xfel-observation,.alba-observation')){
  const b=el.getBoundingClientRect();
  if(!b.width||!b.height||b.right<=rect.left||b.bottom<=rect.top||b.left>=rect.right||b.top>=rect.bottom)continue;
  result.push({x:b.left-rect.left+b.width/2,y:b.top-rect.top+b.height/2,width:b.width,height:b.height});
 }
 return result;
}

export function layoutPrincipleLabels(items,width,height,obstacles=[]){
 const padding=Math.min(6,width/4,height/4),placed=[...obstacles];
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 for(const item of items){
  const w=Math.min(item.width,width-2*padding),h=Math.min(item.height,height-2*padding);
  const make=(dx,dy)=>({x:clamp(item.x+dx,padding+w/2,width-padding-w/2),y:clamp(item.y+dy,padding+h/2,height-padding-h/2),width:w,height:h,anchorX:item.x,anchorY:item.y});
  const candidates=[make(0,0)];
  for(let i=1;i<=5;i++)for(const sign of [-1,1])candidates.push(make(0,sign*i*(h+8)));
  for(const dx of [-w-10,w+10])for(const dy of [0,-h-8,h+8])candidates.push(make(dx,dy));
  for(const q of obstacles){
   for(const sign of [-1,1]){
    candidates.push(make(q.x-item.x+sign*((w+q.width)/2+6),0));
    candidates.push(make(0,q.y-item.y+sign*((h+q.height)/2+6)));
   }
  }
  const score=p=>placed.reduce((total,q)=>total+Math.max(0,(p.width+q.width)/2+4-Math.abs(p.x-q.x))*Math.max(0,(p.height+q.height)/2+4-Math.abs(p.y-q.y))*1000,0)+(p.x-item.x)**2+(p.y-item.y)**2;
  candidates.sort((a,b)=>score(a)-score(b));placed.push(candidates[0]);
 }
 return placed.slice(obstacles.length);
}
