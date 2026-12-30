import {getLanguage} from './i18n.js';
import {modelKeyboardAction} from './principle-model-navigation.js';
export function mountBranchPanel(host,scene,onSelect,branchMap,extraClass=''){
 const panel=document.createElement('aside'),abort=new AbortController(),signal=abort.signal;
 panel.className=('fermi-fork '+extraClass).trim();panel.translate=false;panel.hidden=true;host.append(panel);
 let previous='',language='',free=false;
 panel.addEventListener('click',e=>{const b=e.target.closest('button[data-route]');if(b)onSelect?.(b.dataset.route);},{signal});
 function hide(){free=true;panel.hidden=true;}
 const canvas=host.querySelector('canvas');
 for(const event of ['pointerdown','wheel'])canvas.addEventListener(event,hide,{signal,passive:true});
 // Inspect the same shortcuts before the canvas navigation listener consumes them.
 canvas.addEventListener('keydown',event=>{
  if(event.target!==canvas)return;
  const action=modelKeyboardAction(event);
  if(action==='reset')free=false;
  else if(action)hide();
 },{signal,capture:true});
 return {...scene,top(){hide();scene.top();},reset(){free=false;scene.reset();},
  update(frame,dt,scrub=false){
   const s=scene.update(frame,dt,scrub);
   if(previous!==frame.stage){previous=frame.stage;free=false;}
   panel.hidden=free||previous!=='overview'||!s;
   if(!panel.hidden&&language!==getLanguage()){language=getLanguage();panel.innerHTML=branchMap(language);}
   return s;
  },dispose(){abort.abort();panel.remove();scene.dispose();}};
}
