const han=/[\u3400-\u9fff]/u;
const supported=value=>value==='en'||value==='zh';
const canvasTranslator=Symbol('heps.canvasTranslator');
export function canvasText(context,value){
 const translated=context?.[canvasTranslator]?.(String(value));
 return typeof translated==='string'?translated:String(value);
}
export function resolveLanguage(search='',saved=null){
 const linked=new URLSearchParams(search).get('lang');
 return supported(linked)?linked:supported(saved)?saved:'en';
}
export function languageURL(url,language){
 const result=new URL(url);result.searchParams.set('lang',supported(language)?language:'en');return result.href;
}
export function createTranslator(messages){
 const keys=Object.keys(messages).filter(key=>key&&han.test(key)).sort((a,b)=>b.length-a.length);
 const pattern=new RegExp(keys.map(key=>key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'gu');
 const cache=new Map();
 return (value,language='en')=>{
  const source=String(value??'');if(language==='zh'||!han.test(source))return source;
  if(cache.has(source))return cache.get(source);
  const trimmed=source.trim(),exact=messages[trimmed];
  let result=exact!==undefined?source.slice(0,source.indexOf(trimmed))+exact+source.slice(source.indexOf(trimmed)+trimmed.length):source.replace(pattern,key=>messages[key]);
  result=result.replace(/，/g,', ').replace(/。/g,'.').replace(/；/g,'; ').replace(/：/g,': ').replace(/（/g,' (').replace(/）/g,')').replace(/、/g,', ').replace(/「|“/g,'“').replace(/」|”/g,'”');
  if(cache.size>=2000)cache.clear();cache.set(source,result);return result;
 };
}
export function localizeCanvasContext(context,translate){
 if(!context)return context;
 const methods=new Map();
 return new Proxy(context,{
  get(target,key){
   if(key===canvasTranslator)return translate;
   const value=Reflect.get(target,key,target);if(typeof value!=='function')return value;
   if(!methods.has(key))methods.set(key,['fillText','strokeText','measureText'].includes(key)?(text,...args)=>value.call(target,translate(text),...args):value.bind(target));
   return methods.get(key);
  },
  set(target,key,value){return Reflect.set(target,key,value,target);}
 });
}
