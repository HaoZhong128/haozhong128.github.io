import {selectPrincipleComparison} from './principle-comparison.js';

export function principleReadoutUnit(value,unit){
 const numeric=typeof value==='number'||typeof value==='string'&&value.trim()!=='';
 return numeric&&Number.isFinite(Number(value))?unit??'':'';
}

// Readouts describe the displayed physics, while editable controls keep their live values.
export function principleReadouts(current,pair,requested){
 const view=selectPrincipleComparison(current,pair,requested),mode=view.mode;
 const label={current:'当前',a:'已存 A',b:'已存 B',ab:'A / B 对照'}[mode];
 const snapshots=[{id:mode==='current'?'current':mode==='b'?'b':'a',result:view.primary}];
 if(view.secondary)snapshots.push({id:'b',result:view.secondary});
 const rows=new Map();
 for(const {id,result} of snapshots)for(const metric of result.metrics){
  const unit=metric.unit??'',key=JSON.stringify([metric.label,unit]);
  if(!rows.has(key))rows.set(key,{label:metric.label,unit,values:snapshots.map(s=>({id:s.id,value:undefined}))});
  rows.get(key).values.find(value=>value.id===id).value=metric.value;
 }
 return {mode,label,rows:[...rows.values()],notice:mode==='current'?'':'画面与读数：'+label+'。调整当前参数后返回“当前”。'};
}
