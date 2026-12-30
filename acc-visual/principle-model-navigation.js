export function modelKeyboardAction(event){
 if(event.defaultPrevented||event.isComposing||event.ctrlKey||event.metaKey||event.altKey)return null;
 const direction={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[event.key];
 if(direction)return(event.shiftKey?'pan-':'rotate-')+direction;
 if(event.key==='+'||event.key==='=')return'zoom-in';
 if(event.key==='-')return'zoom-out';
 return event.key==='Home'&&!event.shiftKey?'reset':null;
}

export function bindModelNavigation(canvas,{adjust,reset,signal}){
 canvas.addEventListener('keydown',event=>{
  if(event.target!==canvas)return;
  const action=modelKeyboardAction(event);if(!action)return;
  const handled=action==='reset'?reset():adjust(action);
  if(handled){event.preventDefault();event.stopPropagation();}
 },{signal});
 canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}),{signal});
}
