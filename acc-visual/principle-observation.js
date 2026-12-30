// One continuous particle/cohort, plus the most recent integer-turn BPM sample.
const TAU=2*Math.PI;
export function observationTurn(r,time){const t=Math.max(0,Math.min(24,Number.isFinite(time)?time:0)),turn=t/24*r.turns,nearest=Math.round(turn);return Math.abs(turn-nearest)<1e-12?nearest:turn;}
export function tuneObservation(r,time){
 const turn=observationTurn(r,time),n=Math.floor(turn),u=turn-n,{amplitude:A,qx,qy}=r.params;
 return {turn,n,u,x:A*Math.cos(TAU*qx*turn),p:-A*Math.sin(TAU*qx*turn),y:A*Math.cos(TAU*qy*turn),py:-A*Math.sin(TAU*qy*turn),sample:r.history[n]};
}
export function chromaticObservation(r,time){
 const turn=observationTurn(r,time),n=Math.floor(turn),u=turn-n;
 const at=t=>r.groups.map(g=>({...g,x:.8*Math.cos(TAU*g.q*t),p:-.8*Math.sin(TAU*g.q*t)}));
 const groups=at(turn),sampleGroups=at(n),meanX=sampleGroups.reduce((s,g)=>s+g.x,0)/sampleGroups.length,meanP=sampleGroups.reduce((s,g)=>s+g.p,0)/sampleGroups.length;
 return {turn,n,u,groups,sampleGroups,meanX,meanP,coherence:Math.hypot(meanX,meanP)/.8};
}
