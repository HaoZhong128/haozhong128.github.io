import {DEFAULT_ROUTE} from './state.js';

// Views belong to this open document, not to the browser's navigation history.
// Incoming legacy URLs are consumed once so old bookmarks still open correctly.
export function createAppNavigation({window:win=window,document:doc=document}={}){
 let hash=win.location.hash.startsWith('#/')?win.location.hash:'#/'+DEFAULT_ROUTE,state=null,onNavigate=()=>{},installed=false;
 function cleanAddress(){
  const url=new URL(win.location.href),before=url.href;
  if(url.hash.startsWith('#/'))url.hash='';
  // i18n has already read any incoming preference and saved it locally.
  url.searchParams.delete('lang');
  if(url.href!==before)win.history.replaceState(win.history.state,'',url.href);
 }
 cleanAddress();
 function navigate(next,startTour=false){
  if(!String(next).startsWith('#/')||next===hash)return false;
  hash=next;state=null;onNavigate(hash,startTour);return true;
 }
 function click(event){
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const link=event.target?.closest?.('a[href]');if(!link||link.hasAttribute('download'))return;
  const target=link.getAttribute('target');if(target&&target.toLowerCase()!=='_self')return;
  let url;try{url=new URL(link.getAttribute('href'),win.location.href);}catch{return;}
  const current=new URL(win.location.href);
  if(url.origin!==current.origin||url.pathname!==current.pathname||url.search!==current.search||!url.hash.startsWith('#/'))return;
  event.preventDefault();navigate(url.hash,link.hasAttribute('data-start-tour'));
 }
 function legacyHash(){
  const next=win.location.hash;if(!next.startsWith('#/'))return;
  cleanAddress();navigate(next);
 }
 return {
  get hash(){return hash;},get state(){return state;},navigate,
  replace(next,nextState=null){if(!String(next).startsWith('#/'))return;hash=next;state=nextState;},
  install(listener){onNavigate=listener;if(installed)return;installed=true;doc.addEventListener('click',click);win.addEventListener('hashchange',legacyHash);},
  dispose(){doc.removeEventListener('click',click);win.removeEventListener('hashchange',legacyHash);installed=false;onNavigate=()=>{};}
 };
}
