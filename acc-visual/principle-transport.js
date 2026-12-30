import {uiIcon} from './ui-icons.js';

export function principleTransportMarkup(){
 return `<div class="principle-timeline">
  <div class="principle-timeline-row">
   <label class="principle-time-label" for="principle-time" title="动画中的示意时间，并非真实运行时间；点击下方节点可暂停定位。">演示时间</label>
   <button id="principle-restart" title="回到开始" aria-label="回到演示开始">↺</button>
   <button id="principle-prev" title="后退 0.1 秒" aria-label="后退 0.1 秒">‹</button>
   <input id="principle-time" type="range" min="0" max="24" step="0.01" value="0" aria-label="原理演示时间">
   <button id="principle-next" title="前进 0.1 秒" aria-label="前进 0.1 秒">›</button>
   <output id="principle-time-value">0.0 / 24 s</output>
   <label class="principle-trails"><input type="checkbox" id="principle-trails" checked>轨迹</label>
   <details class="principle-loop-menu"><summary>循环片段 <span class="principle-loop-state">关闭</span>${uiIcon('down')}</summary>
    <div class="principle-loop">
     <label><input id="principle-loop-enabled" type="checkbox">启用片段循环</label>
     <label class="principle-loop-bound" id="principle-loop-basis-row" hidden>节点依据<select id="principle-loop-basis" aria-label="循环节点依据"><option value="a">A 的节点</option><option value="b">B 的节点</option></select></label>
     <label class="principle-loop-bound">从<select id="principle-loop-start" aria-label="循环起点"></select></label>
     <label class="principle-loop-bound">到<select id="principle-loop-end" aria-label="循环终点"></select></label>
     <span id="principle-loop-note">选好后按空格播放</span>
    </div>
   </details>
  </div>
  <div class="principle-transport-row"><div id="principle-events" class="principle-events" aria-label="关键节点"></div></div>
 </div>`;
}

// Keep the same controls and listeners. Their original sibling position is
// restored before the next route replaces the principle overlay.
export function dockPrinciplePlayback(explorer,container){
 const controls=explorer.querySelector('.stage-controls');
 if(!controls||!container)return ()=>{};
 const marker=document.createComment('playback controls return here');
 controls.before(marker);container.prepend(controls);
 return ()=>{if(marker.isConnected)marker.replaceWith(controls);};
}
