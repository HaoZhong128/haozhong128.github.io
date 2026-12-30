// A restored WebGL context reuses the scene and camera; it is not a new route.
export function bindFacilityContext({renderer,controls,onLost=()=>{},onRestored=()=>{},onError=()=>{}}){
 let lost=false,disposed=false,controlsEnabled=controls.enabled;
 // Browsers can return null for getExtension during loss. Acquire it while live.
 let restoreExtension=renderer.getContext().getExtension('WEBGL_lose_context');
 const abort=new AbortController();
 function handleLost(event){
  event?.preventDefault();if(disposed||lost)return;
  lost=true;controlsEnabled=controls.enabled;controls.enabled=false;onLost();
 }
 function handleRestored(){
  if(disposed||!lost)return;
  lost=false;controls.enabled=controlsEnabled;restoreExtension=renderer.getContext().getExtension('WEBGL_lose_context');onRestored();
 }
 renderer.domElement.addEventListener('webglcontextlost',handleLost,{signal:abort.signal});
 renderer.domElement.addEventListener('webglcontextrestored',handleRestored,{signal:abort.signal});
 if(renderer.getContext().isContextLost())handleLost();
 return {get lost(){return lost;},requestRestore(){
  if(disposed||!lost||!restoreExtension)return false;
  try{restoreExtension.restoreContext();return true;}catch(error){onError(error);return false;}
 },dispose(){if(disposed)return;disposed=true;abort.abort();}};
}

export function refreshFacilityRendering(scene){
 scene.needsRender=true;scene.particlesDirty=true;
 if(scene.renderer.shadowMap)scene.renderer.shadowMap.needsUpdate=true;
 scene.resize();
}

// Principle time has its own controller; never advance the facility clock there.
export function facilityPlaybackAllowed(route,playing,lost){return playing&&route!=='lab'&&!lost;}
