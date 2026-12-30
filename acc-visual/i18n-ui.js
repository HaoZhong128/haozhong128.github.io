import {getLanguage,setLanguage,syncLanguageFromURL,t} from './i18n.js';
import {createDOMLocalizer} from './i18n-dom.js';

export function installLanguageUI(){
 const localizer=createDOMLocalizer(document,t);
 function refresh(){
  const scrolls=[...document.querySelectorAll('.principle-directory,.principle-controls,.principle-visual-scroll,.story')].map(node=>[node,node.scrollTop]);
  const lang=getLanguage();document.documentElement.lang=lang==='en'?'en':'zh-CN';
  for(const button of document.querySelectorAll('[data-language]'))button.setAttribute('aria-pressed',String(button.dataset.language===lang));
  localizer.refresh();
  for(const [node,top]of scrolls)node.scrollTop=top;
 }
 for(const button of document.querySelectorAll('[data-language]'))button.addEventListener('click',()=>setLanguage(button.dataset.language));
 document.addEventListener('languagechange',refresh);setLanguage(getLanguage());
 window.addEventListener('popstate',()=>syncLanguageFromURL());
 window.addEventListener('hashchange',()=>syncLanguageFromURL());
 return localizer;
}
