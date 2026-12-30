// One selection drives both views; saved results are never recomputed from live sliders.
export function selectPrincipleComparison(current,pair={},requested='current'){
 const mode=requested==='ab'&&pair.a&&pair.b?'ab':requested==='a'&&pair.a?'a':requested==='b'&&pair.b?'b':'current';
 return {mode,primary:mode==='a'||mode==='ab'?pair.a:mode==='b'?pair.b:current,secondary:mode==='ab'?pair.b:null};
}
export function tintPrincipleBeam(kit,color){
 kit.beam.traverse(o=>{
  const mats=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
  for(const m of mats){if(!m.color)continue;if(m.userData.baseBeamColor==null)m.userData.baseBeamColor=m.color.getHex();const base=m.userData.baseBeamColor;
   if([0x008e96,0x69e8df,0x85e4cf,0x8ed8c4].includes(base)||m.userData.comparisonBeam){m.color.setHex(color??base);if(o.instanceColor&&color!=null){const instanceTint=m.color.clone();m.color.setHex(0xffffff);for(let i=0;i<o.count;i++)o.setColorAt(i,instanceTint);o.instanceColor.needsUpdate=true;}}
  }
 });
}
export function visibleInHierarchy(object){for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;}
export function principleChartContext(ctx,mode){
 if(mode==='current')return ctx;
 const tint=mode==='b'?'#8350bc':'#008e96',bound=new Map();
 return new Proxy(ctx,{get(target,key){const value=Reflect.get(target,key,target);if(typeof value!=='function')return value;if(!bound.has(key))bound.set(key,value.bind(target));return bound.get(key);},set(target,key,value){if((key==='fillStyle'||key==='strokeStyle')&&typeof value==='string')value=value.replace(/^#(?:008e96|85e4cf|69e8df|8ed8c4)/i,tint);return Reflect.set(target,key,value,target);}});
}
