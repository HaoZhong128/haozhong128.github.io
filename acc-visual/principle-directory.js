// Native links own activation; these optional keys only accelerate directory browsing.
export function isDirectoryLinkVisible(link){
 // Chromium can report non-empty layout boxes inside a closed details element.
 return !!link.getClientRects().length&&!link.closest('[hidden],details:not([open])');
}

// Keep only small values: a rebuilt directory must not depend on detached nodes.
export function captureDirectoryState(directory,{query='',beforeSearch=null,previous=null}={}){
 const state={query,beforeSearch,closedGroups:[...directory.querySelectorAll('[data-group]')].filter(group=>!group.open).map(group=>group.dataset.group),scrollTop:previous?.scrollTop??0,anchor:previous?.anchor??null,offset:previous?.offset??0};
 if(!directory.clientHeight)return state;
 const top=directory.getBoundingClientRect().top,focused=directory.ownerDocument.activeElement;
 const anchor=directory.contains(focused)&&focused?.matches?.('a')&&isDirectoryLinkVisible(focused)?focused:[...directory.querySelectorAll('a')].find(link=>isDirectoryLinkVisible(link)&&link.getBoundingClientRect().bottom>top);
 return {...state,scrollTop:directory.scrollTop,anchor:anchor?.dataset.principle??null,offset:anchor?anchor.getBoundingClientRect().top-top:0};
}

export function restoreDirectoryScroll(directory,state){
 if(!state||!directory.clientHeight)return;
 directory.scrollTop=state.scrollTop;
 const anchor=state.anchor&&[...directory.querySelectorAll('a')].find(link=>link.dataset.principle===state.anchor&&isDirectoryLinkVisible(link));
 if(anchor)directory.scrollTop+=anchor.getBoundingClientRect().top-directory.getBoundingClientRect().top-state.offset;
}

export function directoryKeyAction(event,{fromSearch,index,count,searching}){
 if(event.defaultPrevented||event.isComposing||event.keyCode===229||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return null;
 const key=event.key;
 if(fromSearch){
  if(key==='Escape'&&searching)return {clear:true};
  if(!count)return null;
  if(key==='Enter')return {open:0};
  if(key==='ArrowDown')return {focus:0};
  if(key==='ArrowUp')return {focus:count-1};
  return null;
 }
 if(index<0||!count)return null;
 if(key==='Escape'||key==='ArrowUp'&&index===0)return {focus:'search'};
 if(key==='ArrowUp')return {focus:index-1};
 if(key==='ArrowDown')return {focus:Math.min(count-1,index+1)};
 if(key==='Home')return {focus:0};
 if(key==='End')return {focus:count-1};
 return null;
}
