// Translate presentation nodes in place. Original strings stay separate from
// parameters, identifiers and controllers, so changing language never remounts a view.
export function createDOMLocalizer(document,translate,{attributes=['title','aria-label','aria-description','aria-valuetext','placeholder','alt','content','data-message']}={}){
 const originals=new WeakMap(),observerClass=document.defaultView?.MutationObserver??globalThis.MutationObserver;
 const excluded=node=>{
  const element=node.nodeType===1?node:node.parentElement;
  return element?.closest?.('script,style,textarea,[translate="no"],[contenteditable="true"]');
 };
 function value(node,key,current,write){
  let record=originals.get(node);if(!record){record=new Map();originals.set(node,record);}
  const prior=record.get(key),source=prior&&current===prior.rendered?prior.source:current;
  const rendered=translate(source);record.set(key,{source,rendered});if(current!==rendered)write(rendered);
 }
 function localize(node){
  if(!node||excluded(node))return;
  if(node.nodeType===3){value(node,'text',node.nodeValue,text=>{node.nodeValue=text;});return;}
  if(node.nodeType===1)for(const key of attributes)if(node.hasAttribute(key))value(node,key,node.getAttribute(key),text=>node.setAttribute(key,text));
  for(const child of node.childNodes??[])localize(child);
 }
 const observer=observerClass?new observerClass(records=>{
  const nodes=new Set();for(const record of records){if(record.type==='childList')for(const node of record.addedNodes)nodes.add(node);else nodes.add(record.target);}
  for(const node of nodes)if(node.isConnected!==false)localize(node);
 }):null;
 localize(document.documentElement);
 observer?.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
 return {refresh(){localize(document.documentElement);},dispose(){observer?.disconnect();}};
}
