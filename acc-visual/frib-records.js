import {lossForZ,PID_DZ} from './frib-physics.js';
// Fixed domains allow comparison while seeking. The translucent bands show
// the Z cut only. The final classification also requires the measured A/q.
export const xT=t=>40+(t-65.2)*270/1.2,yE=e=>150-(e-500)*120/220;
const xD=t=>390+t/40*270,yN=n=>150-n/160*120;
function band(z,color){
 const pts=[];
 for(const d of [1,-1])for(let i=0;i<=24;i++){
  const t=65.2+(d>0?i:24-i)/20;
  pts.push(xT(t).toFixed(2)+','+yE(lossForZ(z+d*PID_DZ,t)).toFixed(2));
 }
 return '<polygon points="'+pts.join(' ')+'" stroke="'+color+'" stroke-opacity=".66" stroke-width="1" fill="'+color+'" fill-opacity=".12"/>';
}
export function recordSVG(state){
 let svg='<path class="frib-axis" d="M40 25V150H310M390 25V150H660"/>'
  +band(12,'#168f83')+band(13,'#b87843');
 for(const t of [65.2,65.6,66,66.4])svg+='<text x="'+(xT(t)-13)+'" y="169">'+t.toFixed(1)+'</text>';
 for(const e of [500,600,700])svg+='<path class="frib-guide" d="M40 '+yE(e)+'H310"/><text x="4" y="'+(yE(e)+4)+'">'+e+'</text>';
 for(const x of [0,10,20,30,40])svg+='<text x="'+(xD(x)-6)+'" y="169">'+x+'</text>';
 for(const n of [0,80,160])svg+='<path class="frib-guide" d="M390 '+yN(n)+'H660"/><text x="355" y="'+(yN(n)+4)+'">'+n+'</text>';
 svg+='<text x="40" y="15">ΔE / a.u.</text><text x="236" y="186">TOF / ns</text><text x="390" y="15">³⁶Mg · N / 2 ms</text><text x="570" y="186">Δt / ms</text><text x="145" y="15" fill="#168f83">³⁶Mg</text><text x="220" y="15" fill="#b87843">³⁹Al</text>';
 for(const e of state.identified){
  const color=e.gate==='mg'?'#168f83':e.gate==='al'?'#b87843':'#808b9b';
  svg+='<circle cx="'+xT(e.tofNS).toFixed(2)+'" cy="'+yE(e.loss).toFixed(2)+'" r="1.45" fill="'+color+'" opacity=".4"/>';
 }
 const reference=[];
 for(const b of state.bins){
  if(b.count)svg+='<rect x="'+(xD(b.timeMS-1)+1)+'" y="'+yN(b.count)+'" width="11.5" height="'+(150-yN(b.count))+'" fill="#65b29f" opacity=".85"/>';
  if(b.expected>0)reference.push(xD(b.timeMS)+','+yN(b.expected).toFixed(2));
 }
 if(reference.length)svg+='<polyline points="'+reference.join(' ')+'" fill="none" stroke="#254d67" stroke-width="2"/>';
 return svg;
}
