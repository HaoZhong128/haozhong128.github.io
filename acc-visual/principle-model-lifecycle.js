// A failed model is retried only on request; it must never break the page clock.
export function createDeferredModel({create,onReady=()=>{},onState=()=>{}}){
 let state='idle',resource=null,generation=0;
 const publish=(next,error)=>{state=next;onState(next,error);};
 function release(beforeDispose){
  generation++;const old=resource;resource=null;
  try{beforeDispose?.();}finally{try{old?.dispose();}catch(error){console.warn('Model cleanup failed',error);}}
 }
 function fail(error){release(()=>publish('error',error));}
 function ensure(){
  if(state!=='idle')return resource;
  const current=++generation;publish('loading');
  try{
   resource=create(next=>{if(current===generation&&state!=='disposed'&&(next==='lost'||next==='ready'))publish(next);});
   onReady(resource);publish('ready');
  }catch(error){fail(error);}
  return resource;
 }
 function invoke(method,args){
  if(state!=='ready')return;
  try{return resource?.[method]?.(...args);}catch(error){fail(error);}
 }
 return {get state(){return state;},ensure,
  update:(...args)=>invoke('update',args),reset:()=>invoke('reset',[]),adjust:action=>invoke('adjust',[action]),
  capture:(...args)=>state==='ready'?resource?.capture?.(...args)??null:null,
  retry(){if(state==='disposed')return;release();state='idle';return ensure();},
  dispose(){if(state==='disposed')return;release();publish('disposed');}
 };
}

// Each allocation registers its own release immediately, including partial setup.
export function createModelCleanup(){
 let callbacks=[];
 return {add(fn){callbacks.push(fn);},dispose(){const releases=callbacks;callbacks=[];const errors=[];for(const release of releases.reverse())try{release();}catch(error){errors.push(error);}return errors;}};
}

export function createLayerSelection(sharedHidden){
 const values={},defaults={};let pending=sharedHidden?new Set(sharedHidden):null,bound=false,ids=[];
 return {values,bind(layers){
  ids=layers.map(layer=>layer.id);
  for(const layer of layers){defaults[layer.id]=layer.defaultVisible??true;if(!Object.hasOwn(values,layer.id))values[layer.id]=pending?!pending.has(layer.id):defaults[layer.id];}
  bound=true;
 },hidden(){return bound?ids.filter(id=>!values[id]):[...(pending||[])];},changed(){return ids.some(id=>values[id]!==defaults[id]);},restore(){pending=null;for(const id of ids)values[id]=defaults[id];}};
}

export function disposeModelObjects(root,{geometries:extraGeometries=[],materials:extraMaterials=[]}={}){
 const geometries=new Set(extraGeometries.filter(Boolean)),materials=new Set(extraMaterials.filter(Boolean)),textures=new Set(),shadows=new Set(),instances=new Set();
 root?.traverse(object=>{
  if(object.isInstancedMesh)instances.add(object);
  if(object.geometry)geometries.add(object.geometry);
  for(const material of object.material?(Array.isArray(object.material)?object.material:[object.material]):[])materials.add(material);
  if(object.shadow)shadows.add(object.shadow);
 });
 for(const material of materials)for(const value of Object.values(material))if(value?.isTexture)textures.add(value);
 const cleanup=createModelCleanup();
 for(const resource of [...geometries,...materials,...textures,...shadows,...instances])cleanup.add(()=>resource.dispose());
 return cleanup.dispose();
}
