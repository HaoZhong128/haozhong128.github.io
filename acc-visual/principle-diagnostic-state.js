const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const diagnosticTime=time=>clamp(Number.isFinite(time)?time:0,0,24);
export function bpmDisplayState(result,time){
 const localTime=diagnosticTime(time)/2,envelope=Math.exp(-.5*((localTime-6)/.8)**2);
 return {localTime,envelope,signals:result.signals.map(s=>s.amplitude*envelope)};
}
export function feedbackDisplayState(result,time){
 const index=Math.min(120,Math.floor(diagnosticTime(time)*5)),current=result.history[index],measurementIndex=index-result.params.delay;
 const measurement=result.history[measurementIndex]?.closed||0,increment=-result.params.gain*measurement;
 const measurementAvailable=measurementIndex>=0,queue=Array.from({length:6},(_,lag)=>({index:index-lag,available:index>=lag,value:result.history[index-lag]?.closed||0,used:lag===result.params.delay}));
 return {index,current,measurementIndex,measurement,increment,nextCorrection:current.correction+increment,nextIndex:index+1,measurementAvailable,measurementTime:measurementAvailable?result.history[measurementIndex].time:null,age:result.params.delay*result.samplePeriod,queue};
}
// Fixed 10^-9–10^-4 Pa scale includes every pressure attainable by the controls.
export const vacuumPressureFraction=pressure=>(Math.log10(pressure)+9)/5;
// Clip interpolated sample segments, not their endpoints: clamping values would
// invent plateaus and shift crossings when an unstable feedback trace diverges.
export function clipSeriesY(points,min,max){
 const segments=[];for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dy=b[1]-a[1];
  if(dy===0){if(a[1]>=min&&a[1]<=max)segments.push([a,b]);continue;}
  const u=(min-a[1])/dy,v=(max-a[1])/dy,from=Math.max(0,Math.min(u,v)),to=Math.min(1,Math.max(u,v));
  if(from>to)continue;
  // Assign the exact clipping boundary to avoid cancellation for huge values.
  segments.push([[a[0]+from*(b[0]-a[0]),from===0?a[1]:dy>0?min:max],[a[0]+to*(b[0]-a[0]),to===1?b[1]:dy>0?max:min]]);
 }return segments;
}
