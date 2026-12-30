import {entries,getEntry,readPrincipleRoute,principleHash} from './principles-catalog.js';

const presentationKeys=['_t','_speed','_layout','_focus','_trails','_hide','_mode','_a','_b','_loop','_camera'];
const controlKeys=new Set(entries.flatMap(entry=>entry.controls.map(control=>control.key)));

export function principleHistoryState(hash,state){return {...(state&&typeof state==='object'&&!Array.isArray(state)?state:{}),hepsPrincipleReturn:hash};}

// Store only normalized URL-sized values, never models, DOM nodes or renderers.
// A new document starts a new session; explicit links always remain authoritative.
export function createPrincipleSession(){
 const saved=new Map();let last=null;
 return {
  remember(id,params,presentation){
   if(getEntry(id).id!==id)return;
   saved.set(id,principleHash(id,params,{...presentation,focus:false}));last=id;
  },
  resolve(hash,historyState=null){
   const route=readPrincipleRoute(hash),query=new URLSearchParams(String(hash).split('?')[1]||'');
   const knownView=!query.has('view')||query.get('view')===route.entry.id;
   const shared=presentationKeys.some(key=>query.has(key));
   const explicit=[...query.keys()].some(key=>(query.has('view')?route.entry.controls.some(c=>c.key===key):controlKeys.has(key)));
   const id=query.has('view')?route.entry.id:last;
   const previous=saved.get(id);
   // Back/forward may revisit our own replaceState URL. Only reuse its frame
   // when the parameters still match; older parameter states stay authoritative.
   const internal=historyState?.hepsPrincipleReturn===hash&&previous&&principleHash(id,readPrincipleRoute(previous).params)===principleHash(id,route.params);
   const snapshot=knownView&&!shared&&(!explicit||internal)&&previous;
   return snapshot?{...readPrincipleRoute(snapshot),restored:true}:{...route,restored:false};
  }
 };
}
