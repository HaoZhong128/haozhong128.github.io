import {braggAngle} from './mechanism-state.js';

// Expanded teaching optics: angular acceptance and grazing angles are enlarged.
// This is a general beamline layout, not engineering dimensions of a HEPS line.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,t)=>a.map(v=>v*t);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
const angleDirection=angle=>[Math.cos(angle),Math.sin(angle),0];
const alpha=.2,source=[-114,12,0],collimator=[-40,12,0],direction=angleDirection(alpha);
const crystal1=[-6,12+34*Math.tan(alpha),0],exitOffset=1.7;
const focus=[40,crystal1[1]+46*Math.tan(alpha),exitOffset],sample=[96,18,exitOffset];

export const BEAMLINE_GEOMETRY=Object.freeze({
 source,mask:{x:-80,halfHeight:.82,halfWidth:1.25,depth:1.8},slit:{x:-66,halfHeight:1.15,halfWidth:.9,depth:1.2},
 collimator,collimatorAngle:alpha,collimatedDirection:direction,crystal1,exitOffset,focus,sample,
 fanAngles:[-.075,-.045,-.022,-.011,0,.011,.022,.045,.075],duration:48,
});
const g=BEAMLINE_GEOMETRY;
export function beamlineEnergy(value=12){return clamp(finite(value,12),5,25);}
const atX=(origin,ray,x)=>add(origin,mul(ray,(x-origin[0])/ray[0]));
const planeHit=(origin,ray,center,normal)=>add(origin,mul(ray,dot(sub(center,origin),normal)/dot(ray,normal)));

/** A parabola with its focus at the source turns the incident fan into parallel rays. */
export function collimatorHit(angle){
 const incoming=angleDirection(angle),k=Math.hypot(...sub(collimator,source))-dot(direction,sub(collimator,source));
 const distance=k/(1-dot(direction,incoming));
 return {position:add(source,mul(incoming,distance)),normal:unit(sub(incoming,direction))};
}

/** The reciprocal parabola reflects each parallel incident ray toward the sample. */
export function focusingHit(origin){
 const centerRelative=sub(focus,sample),relative=sub(origin,sample);
 const k=Math.hypot(...centerRelative)+dot(direction,centerRelative),a=k-dot(direction,relative);
 const distance=(a*a-dot(relative,relative))/(2*k),position=add(origin,mul(direction,distance));
 return {position,normal:unit(sub(direction,unit(sub(sample,position))))};
}

export function beamlineOptics(photonEnergy=12){
 const energy=beamlineEnergy(photonEnergy),theta=braggAngle(energy)*Math.PI/180,crystalAngle=theta;
 // Diffraction is in the longitudinal / z plane, perpendicular to the fan's
 // focusing plane. This keeps the two crystals compact across the energy range.
 const reflected=[direction[0]*Math.cos(2*theta),direction[1]*Math.cos(2*theta),Math.sin(2*theta)];
 const normal=[-direction[0]*Math.sin(theta),-direction[1]*Math.sin(theta),Math.cos(theta)];
 const crystal2=add(crystal1,mul(reflected,exitOffset/Math.sin(2*theta)));
 return {energy,theta,crystalAngle,normal,reflected,crystal1:[...crystal1],crystal2};
}

/** Every bend is attached to a physical optical hit; rejected paths terminate at an absorber. */
export function beamlineRays(photonEnergy=12){
 const optics=beamlineOptics(photonEnergy);
 return g.fanAngles.map((angle,index)=>{
  const incoming=angleDirection(angle),mask=atX(source,incoming,g.mask.x);
  const accepted=Math.abs(mask[1]-source[1])<g.mask.halfHeight;
  const selected=accepted&&Math.abs(angle)<=.0111;
  const nodes=[{kind:'source',time:2.2,position:[...source]},{kind:'mask',time:8,position:mask}];
  if(accepted){
   nodes.push({kind:'slit',time:13,position:atX(source,incoming,g.slit.x)});
   const coll=collimatorHit(angle);nodes.push({kind:'collimator',time:20, ...coll});
   const first=planeHit(coll.position,direction,optics.crystal1,optics.normal);
   nodes.push({kind:'crystal-1',time:26,position:first,normal:[...optics.normal]});
   if(selected){
    const second=planeHit(first,optics.reflected,optics.crystal2,optics.normal);
    nodes.push({kind:'crystal-2',time:29,position:second,normal:[...optics.normal]});
    nodes.push({kind:'focus',time:35,...focusingHit(second)});
    nodes.push({kind:'sample',time:46,position:[...sample]});
   }else nodes.push({kind:'energy-stop',time:29,position:atX(first,direction,10)});
  }
  return {id:`beamline-ray-${index}`,index,angle,initialDirection:incoming,accepted,blocked:!accepted,selected,energy:optics.energy*(selected?1:angle<0?.86:1.15),nodes};
 });
}

/** Piecewise straight transport with exact, shared endpoints; time never wraps. */
export function beamlineTrajectory(ray,seconds){
 const time=clamp(finite(seconds),0,48),nodes=ray.nodes;
 let index=nodes.findIndex((node,i)=>i<nodes.length-1&&time<nodes[i+1].time);
 if(index<0)index=nodes.length-2;
 const a=nodes[index],b=nodes[index+1],t=clamp((time-a.time)/(b.time-a.time),0,1);
 const position=add(a.position,mul(sub(b.position,a.position),t));
 const trail=nodes.filter(node=>node.time<=time).map(node=>[...node.position]);
 if(time>=nodes[0].time&&(trail.length===0||Math.hypot(...sub(trail.at(-1),position))>1e-8))trail.push(position);
 const completed=time>=nodes.at(-1).time;
 return {id:ray.id,position,direction:unit(sub(b.position,a.position)),segment:a.kind,next:b.kind,visible:time>=nodes[0].time,completed,absorbed:completed&&!ray.selected,trail,accepted:ray.accepted,selected:ray.selected,blocked:ray.blocked};
}

export function beamlineElectron(seconds){
 const t=clamp(finite(seconds),0,48),originTime=2.2;
 if(t<=originTime){const x=source[0]-13+13*t/originTime,u=t/originTime;return {position:[x,12,.32*Math.sin(Math.PI*u)**2*Math.sin(u*Math.PI*8)],direction:[1,0,0],visible:true};}
 const angle=Math.min(1.55,(t-originTime)/8),radius=22;
 return {position:[source[0]+radius*Math.sin(angle),12,-radius*(1-Math.cos(angle))],direction:[Math.cos(angle),0,-Math.sin(angle)],visible:true};
}

export function beamlineFrame(seconds,photonEnergy=12){
 const time=clamp(finite(seconds),0,48),step=Math.min(3,Math.floor(time/12)),localTime=time-step*12;
 const energy=beamlineEnergy(photonEnergy),rays=beamlineRays(energy),photons=rays.map(ray=>beamlineTrajectory(ray,time));
 let phase,title,text;
 if(step===0&&localTime<3){phase='source';title='同步辐射已经产生，光子向前离开';text='电子在波荡器中摆动后继续沿储存环弧线运动；辐射沿前进方向的小角锥发出。接下来筛选、整理其中可用的同步辐射。';}
 else if(step===0){phase='acceptance';title='前端只接收有限角度内的辐射';text='金色射线穿过前端开孔；角度超出接收范围的暗琥珀色射线停在吸收掩模上。并不是所有辐射都被收集。';}
 else if(step===1&&localTime<5){phase='slits';title='狭缝进一步限定光束尺寸';text='已经接收的射线仍有发散角。上下、左右狭缝限定可通过的空间范围；开孔本身不会把光线变平行。';}
 else if(step===1){phase='collimation';title='掠入射反射镜改变角度，使光近似平行';text='发散射线在弯曲镜面的不同位置发生反射，离开镜面时方向近似相同。镜面位置就是光路转折处。';}
 else if(step===2&&localTime<6){phase='energy-selection';title='双晶单色器选出窄能带';text='两次布拉格衍射选出设定能量附近的 X 射线，并恢复平行出射方向。其余能量沿未衍射方向进入吸收端；能量调节会联动两个晶体。';}
 else if(step===2){phase='focusing';title='聚焦镜把选出的光导向样品';text='近似平行的窄带光在聚焦镜面再次反射，逐渐会聚至样品；光线方向只在真实光学表面处改变。';}
 else{phase=time>=46?'at-sample':'delivery';title=time>=46?'可用的同步辐射到达样品':'沿真空光路输送至样品';text='经过有限接收、限束、准直、选能和聚焦，可用光照到样品。真空输送段减少空气吸收与散射，并不会自行改变光线方向。';}
 const acceptedCount=rays.filter(ray=>ray.accepted).length,blockedCount=rays.length-acceptedCount,selectedCount=rays.filter(ray=>ray.selected).length;
 return {time,step,localTime,progress:localTime/12,phase,title,phaseLabel:title,text,photonEnergy:energy,energyKeV:energy,braggAngle:braggAngle(energy),rays,photons,electron:beamlineElectron(time),emittedCount:time>=2.2?rays.length:0,rayCount:rays.length,acceptedCount,blockedCount,selectedCount,energyRejectedCount:acceptedCount-selectedCount,downstreamCount:photons.filter(p=>p.accepted&&p.position[0]>g.mask.x).length,atSampleCount:photons.filter(p=>p.selected&&p.completed).length,acceptanceLabel:`${acceptedCount} / ${rays.length} 条示意射线通过`,energyNote:'光路展开、发散角与反射偏转均作教学放大；射线条数不代表实际收集效率。'};
}
