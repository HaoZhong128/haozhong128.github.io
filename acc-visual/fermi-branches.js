import {spreader} from './fermi-switch.js';
import {mountBranchPanel} from './facility-fork.js';
export function branchMap(lang){
 const zh=lang==='zh';
 const rows=spreader.map((r,i)=>{
  const points=Array.from({length:100},(_,j)=>{
   const [x,,z]=r.at(r.C*j/99);
   return ((x-174)*3+2).toFixed(2)+','+(80+32*z).toFixed(2);
  });
  const color=i?'#008679':'#2365a6',y=16+32*i;
  return '<polyline fill="none" stroke="'+color+'" stroke-width="2.6" points="'+points.join(' ')+' 114,'+y+'"/><circle cx="111" cy="'+y+'" r="4" fill="'+color+'"/>';
 });
 const title=zh?'分束段 · 横向放大':'Switchyard · transverse spacing expanded';
 return '<small>'+title+'</small><div><svg viewBox="0 0 116 88" aria-hidden="true">'+rows.join('')+
  '<path d="M 2 80 H 114" stroke="#95a9ba" stroke-dasharray="3 4"/><text x="64" y="75" fill="#5a778e" font-size="10">Linac</text></svg>'+
  '<button data-route="firstLine"><b>FEL-1</b> EEHG <span>−2 m ↗</span></button>'+
  '<button data-route="secondLine"><b>FEL-2</b> HGHG <span>−1 m ↗</span></button></div>';
}
export const mountBranches=(host,scene,onSelect)=>mountBranchPanel(host,scene,onSelect,branchMap);
