// Native details remain keyboard-operable, with predictable dismissal and focus.
export function bindPrincipleMenus(menus,{document,signal,onOpen=()=>{}}){
 const closeOutside=target=>{for(const menu of menus)if(menu.open&&!menu.contains(target))menu.open=false;};
 for(const menu of menus)menu.querySelector('summary').addEventListener('click',()=>{for(const other of menus)if(other!==menu)other.open=false;if(!menu.open)onOpen(menu);},{signal});
 document.addEventListener('pointerdown',e=>closeOutside(e.target),{signal});
 document.addEventListener('focusin',e=>closeOutside(e.target),{signal});
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const menu=menus.find(m=>m.open&&m.contains(document.activeElement))||menus.find(m=>m.open);
  if(!menu)return;
  menu.open=false;menu.querySelector('summary').focus({preventScroll:true});e.preventDefault();e.stopPropagation();
 },{signal,capture:true});
}
