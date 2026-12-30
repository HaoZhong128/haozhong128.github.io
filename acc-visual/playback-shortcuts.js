// Space belongs to the page transport unless the focused control needs it.
export function shouldTogglePlayback(event,{playButton,dialogOpen=false,visible=true}={}){
 if((event.code!=='Space'&&event.key!==' ')||event.repeat||event.defaultPrevented||event.isComposing||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||dialogOpen||!visible)return false;
 const target=event.target;
 if(target?.isContentEditable)return false;
 const interactive=target?.closest?.('input,textarea,select,button,a[href],summary,[role="button"],[role="slider"],[role="textbox"],[contenteditable]:not([contenteditable="false"])');
 return !interactive||interactive===playButton;
}
export function installPlaybackShortcut(document,playButton){
 let consumed=false;
 const keydown=event=>{
  if(!shouldTogglePlayback(event,{playButton,dialogOpen:!!document.querySelector('dialog[open]'),visible:!!playButton.getClientRects().length&&!playButton.disabled}))return;
  event.preventDefault();consumed=true;playButton.click();
 };
 const keyup=event=>{if(consumed&&(event.code==='Space'||event.key===' ')){event.preventDefault();consumed=false;}};
 const blur=()=>{consumed=false;};
 document.addEventListener('keydown',keydown);document.addEventListener('keyup',keyup);document.defaultView?.addEventListener('blur',blur);
 playButton.setAttribute('aria-keyshortcuts','Space');playButton.title='播放 / 暂停（空格）';
 return ()=>{document.removeEventListener('keydown',keydown);document.removeEventListener('keyup',keyup);document.defaultView?.removeEventListener('blur',blur);};
}
