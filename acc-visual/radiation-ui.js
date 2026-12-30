import {undulatorField} from './facility-state.js';
export function radiationMarkup(){
 return `<section id="radiation-coherence" class="radiation-coherence" hidden aria-label="同一电子的逐周期辐射叠加"><div class="coherence-heading">轴向共振分量 <span>同一电子</span></div><svg viewBox="0 0 180 110" role="img" aria-label="四个周期的电场同相相加，形成更大的合成电场">${[0,1,2,3].map(i=>`<text x="1" y="${15+i*17}">${i+1}</text><path data-period="${i}"/>`).join('')}<path class="coherence-separator" d="M0 77H180"/><text x="1" y="98">Σ</text><path data-result="true"/></svg><div class="coherence-strength">相对谱峰强度 <strong id="coherence-intensity">0</strong></div><p>各周期电场同相相加，前向辐射增强。波形与尺度均为示意。<a href="https://www.slac.stanford.edu/pubs/slacpubs/2500/slac-pub-2677.pdf" target="_blank" rel="noopener noreferrer" aria-label="查看波荡器干涉原理资料">原理 ↗</a></p></section>`;
}
export function updateRadiationPanel(panel,frame){
 if(!panel)return;
 const active=frame.shotId==='radiation';panel.hidden=!active;
 if(!active)return;
 const state=undulatorField(frame.progress),phase=frame.progress*Math.PI*10;
 const curve=(y,amplitude)=>Array.from({length:61},(_,i)=>{const x=25+i*2.5;return `${i?'L':'M'}${x.toFixed(1)},${(y-amplitude*Math.sin(i/60*Math.PI*6-phase)).toFixed(2)}`;}).join(' ');
 panel.querySelectorAll('[data-period]').forEach((path,i)=>{const weight=state.periods[i].weight;path.setAttribute('d',curve(12+i*17,3.3*weight));path.style.opacity=.12+.88*weight;});
 panel.querySelector('[data-result]').setAttribute('d',curve(94,state.amplitude*3.3));
 panel.querySelector('#coherence-intensity').textContent=state.intensity.toFixed(1);
}
