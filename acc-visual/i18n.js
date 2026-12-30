import atlas from './i18n-en-atlas.js';
import cas4a from './i18n-en-cas4a.js';
import field from './i18n-en-field.js';
import collider from './i18n-en-collider.js';
import en1 from './i18n-en-1.js';
import en2 from './i18n-en-2.js';
import en3 from './i18n-en-3.js';
import extra from './i18n-en-extra.js';
import reviewed from './i18n-en-reviewed.js';
import cas2 from './i18n-en-cas2.js';
import cas2b from './i18n-en-cas2b.js';
import cas3a from './i18n-en-cas3a.js';
import cas3b from './i18n-en-cas3b.js';
import cas3c from './i18n-en-cas3c.js';
import {createTranslator,resolveLanguage,localizeCanvasContext} from './i18n-core.js';

export const messages={...en1,...en2,...en3,...extra,...reviewed,...cas2,...cas2b,...cas3a,...cas3b,...cas3c,...cas4a,...field,...collider,...atlas};
// Readout cards join model-label lines with a middle dot; retain the same
// sentence fragments after that existing display-only normalization.
for(const [source,english]of Object.entries(messages))if(source.includes('\n')){
 const single=source.replace(/\s*\n\s*/g,' · ');
 if(!(single in messages))messages[single]=english.replace(/\s*\n\s*/g,' · ');
}
const translate=createTranslator(messages),key='heps-language';
let saved=null;try{saved=globalThis.localStorage?.getItem(key);}catch{}
let language=resolveLanguage(globalThis.location?.search??'',saved);
export const getLanguage=()=>language;
export const t=(text,locale=language)=>translate(text,locale);
export const localizedContext=context=>localizeCanvasContext(context,t);
export function syncLanguageFromURL(search=globalThis.location?.search??''){
 const next=resolveLanguage(search,language);if(next!==language)setLanguage(next);
}
export function setLanguage(next){
 if(next!=='en'&&next!=='zh')return;
 language=next;
 try{globalThis.localStorage?.setItem(key,next);}catch{}
 if(globalThis.document)document.dispatchEvent(new CustomEvent('languagechange',{detail:{language:next}}));
}
