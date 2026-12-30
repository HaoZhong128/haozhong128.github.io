import {t} from './i18n.js';
import {visibleInHierarchy} from './principle-comparison.js';

export function projectModelReadouts(primary=[],secondary=[],mode='current'){
 const scope=['a','b','ab'].includes(mode)?mode:'current';
 const sources=scope==='ab'?[['a',primary],['b',secondary]]:[[scope,primary]];
 return sources.map(([id,labels])=>{
  const readouts=labels.filter(label=>label.placement==='readout'),visible=readouts.filter(label=>label.visible!==false&&visibleInHierarchy(label.parent));
  return {id,label:id==='current'?'当前':id.toUpperCase(),available:!!readouts.length,visible:!!visible.length,text:visible.map(label=>String(label.text??'').replace(/\s*\n\s*/g,' · ')).join(' · ')};
 });
}

// Reuse two slots with a fixed footprint for this principle, even when values,
// layers or modes change. Assign text literally, never insert it as HTML.
export function createModelReadouts(container){
 const document=container.ownerDocument;
 container.setAttribute('aria-label','模型动态读数');
 const slots=Array.from({length:2},()=>{
  const group=document.createElement('div'),badge=document.createElement('b'),value=document.createElement('span');
  group.className='principle-model-readout-group';group.setAttribute('role','group');badge.className='principle-model-readout-scope';badge.setAttribute('aria-hidden','true');value.className='principle-model-readout';
  group.append(badge,value);container.append(group);return {group,badge,value};
 });
 return groups=>{
  container.hidden=!groups.some(group=>group.available);container.dataset.mode=groups.length===2?'ab':groups[0]?.id??'current';
  slots.forEach(({group,badge,value},i)=>{
   const item=groups[i];group.hidden=!item;
   if(!item){badge.textContent='';value.textContent='';value.title='';return;}
   group.dataset.scope=item.id;group.setAttribute('aria-label',item.label+(item.id==='current'?'':' ')+'的模型读数');group.setAttribute('aria-hidden',String(!item.visible));group.style.visibility=item.visible?'':'hidden';
   const label=t(item.label),text=t(item.text);
   if(badge.textContent!==label)badge.textContent=label;
   if(value.textContent!==text)value.textContent=text;
   value.title=text;
  });
 };
}
