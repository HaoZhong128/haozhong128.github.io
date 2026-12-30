import {selectPrincipleComparison} from './principle-comparison.js';
import {getPrincipleEvents} from './principle-interactions.js';

// Keep both sets on the same display clock; only their event times differ.
export function principleEventTimeline(entry,current,pair={},requested='current',basis='a'){
 const view=selectPrincipleComparison(current,pair,requested);
 const sources=view.mode==='ab'?[['a',view.primary],['b',view.secondary]]:[[view.mode,view.primary]];
 const groups=sources.map(([id,result])=>({id,label:id==='current'?'当前':id.toUpperCase(),events:getPrincipleEvents(entry,result).map(event=>({...event,key:id+':'+event.id}))}));
 const loopBasis=view.mode==='ab'&&basis==='b'?'b':'a',loopGroup=view.mode==='ab'?groups[loopBasis==='b'?1:0]:groups[0];
 return {mode:view.mode,groups,events:groups.flatMap(group=>group.events),loopBasis,loopEvents:loopGroup.events};
}

export function principleLoopSelection(events,start='',end='',enabled=false){
 if(!events.some(event=>event.id===start))start=events[0]?.id||'';
 if(!events.some(event=>event.id===end))end=events.at(-1)?.id||'';
 const a=events.find(event=>event.id===start)?.time,b=events.find(event=>event.id===end)?.time;
 const valid=Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b<=24&&b>a;
 return {start,end,valid,range:enabled&&valid?[a,b]:null};
}
