// A trail depends on a computed parameter state and, for ring models, a turn.
// Keep one entry per line; released model objects also release their cache.
const cache=new WeakMap();

export function updatePrincipleTrail(kit,line,result,buildPoints,options={},segment=0){
 let state=cache.get(line);
 if(!state){
  const ancestors=new Set();for(let p=line.parent;p;p=p.parent)ancestors.add(p);
  state={ready:false,layers:(kit.layers||[]).filter(l=>ancestors.has(l.group))};cache.set(line,state);
 }
 line.visible=options.trails!==false;
 // mountPrincipleModel applies parent visibility after model.update. Resolve
 // the incoming settings here so a paused hide/reveal never uses old flags.
 if(!line.visible||state.layers.some(l=>(options.layers?.[l.id]??l.defaultVisible??true)===false))return;
 if(state.ready&&state.result===result&&state.segment===segment)return;
 const points=buildPoints();
 let geometry=line.geometry,position=geometry.attributes.position;
 if(!position||position.count!==points.length){
  const next=new kit.THREE.BufferGeometry();
  position=new kit.THREE.Float32BufferAttribute(new Float32Array(points.length*3),3);
  next.setAttribute('position',position);geometry.dispose();line.geometry=geometry=next;
 }
 for(let i=0;i<points.length;i++)position.setXYZ(i,...points[i]);
 position.needsUpdate=true;
 geometry.computeBoundingSphere();if(geometry.boundingBox)geometry.computeBoundingBox();
 state.ready=true;state.result=result;state.segment=segment;
}
