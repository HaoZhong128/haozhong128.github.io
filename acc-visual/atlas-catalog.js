import {facilities} from './atlas-data.js';
export const local=(value,locale='en')=>typeof value==='string'?value:value?.[locale]??value?.en??'';
export function facilityById(id){return facilities.find(r=>r.id===id)||null;}
const categories={
 light:{en:'Light source',zh:'同步辐射光源'},
 collider:{en:'Collider',zh:'对撞机'},
 fel:{en:'Free-electron laser',zh:'自由电子激光'},
 proton:{en:'Proton accelerator',zh:'质子加速器'},
 ion:{en:'Ion accelerator',zh:'离子加速器'},
 electron:{en:'Electron accelerator',zh:'电子加速器'}
};
export const facilityType=(r,locale='en')=>local(categories[r.type]??r.typeLabel,locale)||null;
const bases=['beamTotal','kinetic','perNucleon','cm','unknown'];
export function sortFacilities(records,key='name',direction='asc',locale='en'){
 const sign=direction==='desc'?-1:1,collator=new Intl.Collator(locale==='zh'?'zh-CN':'en',{numeric:true,sensitivity:'base'});
 const value=r=>key==='size'?r.size?.valueM:key==='energy'?r.energy?.valueGeV:key==='country'?local(r.country,locale):key==='institution'?r.institution:key==='type'?facilityType(r,locale):local(r.name,locale);
 return records.map((r,i)=>({r,i})).sort((a,b)=>{
  const av=value(a.r),bv=value(b.r),an=av==null,bn=bv==null;
  if(an||bn)return an===bn?a.i-b.i:an?1:-1;
  if(key==='energy'){const group=bases.indexOf(a.r.energy.basis)-bases.indexOf(b.r.energy.basis);if(group)return group;}
  const diff=typeof av==='number'&&typeof bv==='number'?av-bv:collator.compare(av,bv);
  return diff*sign||a.i-b.i;
 }).map(x=>x.r);
}
