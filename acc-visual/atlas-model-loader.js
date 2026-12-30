// Own a retryable module load independently of the memory-only route. A retry
// gets a new attempt number so a failed browser module-map entry can be bypassed.
export function createFacilityModelLoader({load,onReady=()=>{},onError=()=>{},onLoading=()=>{}}){
 let state='idle',attempt=0,disposed=false,pending=null;
 return {get state(){return state;},retry(){
  if(disposed||state==='ready')return Promise.resolve();if(pending)return pending;
  state='loading';onLoading();const current=attempt++;
  pending=(async()=>{try{const module=await load(current);if(disposed)return;onReady(module);state='ready';}catch(error){if(disposed)return;state='failed';onError(error);}finally{pending=null;}})();return pending;
 },dispose(){disposed=true;}};
}
