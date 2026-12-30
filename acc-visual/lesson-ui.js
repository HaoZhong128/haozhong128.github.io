import { observations, projectionFeatures, lessonDuration } from './learning.js';
import {getLessonSteps} from './content.js';
import {mechanismMarkup} from './mechanism-ui.js';

const clock=seconds=>`00:${String(Math.floor(seconds)).padStart(2,'0')}`;
const segments=steps=>steps.map(([name],i)=>`<button data-lesson-seek="${i}" aria-label="跳转到${name}"><span>0${i+1}</span>${name}</button>`).join('');
export function lessonMarkup(device,variant='ring'){
 const imaging=device.id==='endstations',steps=getLessonSteps(device,variant),duration=lessonDuration(device.id,variant);
 return `<section class="lesson-panel" aria-label="当前原理演示">
  <div class="lesson-kicker"><span>OBSERVE / 观察重点</span><span id="lesson-count">01 / 0${steps.length}</span></div>
  <h2 id="lesson-observation">${observations[device.id][0][0]}</h2>
  <p id="lesson-explanation">${observations[device.id][0][1]}</p>
  ${imaging?`<div id="projection-live"><canvas id="scan-screen" width="360" height="240" aria-label="与三维样品同步的几何投影示意"></canvas><div class="range-row"><label for="scan-angle">样品角度 <output id="scan-output">0°</output></label><input id="scan-angle" type="range" min="0" max="180" value="0" aria-label="样品旋转角度"></div><button class="text-action" id="auto-scan">重新自动采集 ↻</button></div><div id="tomography-host" hidden></div>`:`<div class="lesson-metric"><span id="lesson-metric-label"></span><div id="lesson-value"></div><div class="metric-track"><i id="lesson-meter"></i></div></div>`}
  ${mechanismMarkup(device.id)}
  <div class="lesson-caveat">${imaging?'合成样品与数据 · 二维切片 FBP 重建':['linac','booster'].includes(device.id)?'能量曲线为教学简化 · 非实测升能时序':'教学演示 · 时间与空间已缩放'}</div>
 </section>
 <section class="lesson-timeline" aria-label="分步演示控制">
  <div class="lesson-timeline-heading"><span>原理演示 <b id="lesson-stage-name">${steps[0][0]}</b></span><button id="restart-lesson" class="text-action" aria-label="重新播放原理演示">↻ 重播</button></div>
  <div class="lesson-segments" style="--lesson-count:${steps.length}">${segments(steps)}</div>
  <div class="lesson-scrub-row"><input id="lesson-scrub" type="range" min="0" max="${duration}" step="0.1" value="0" aria-label="原理演示进度"><time id="lesson-time">00:00 / ${clock(duration)}</time></div>
 </section>`;
}
export function syncLessonControls(device,variant='ring'){
 const steps=getLessonSteps(device,variant),host=document.querySelector('.lesson-segments');
 host.innerHTML=segments(steps);host.style.setProperty('--lesson-count',steps.length);
 document.querySelector('#lesson-scrub').max=lessonDuration(device.id,variant);
}
export function updateLessonPanel(frame,device,scanAngle){
 const $=s=>document.querySelector(s),step=frame.step,steps=getLessonSteps(device,frame.variant),observation=device.id==='storage'&&frame.variant!=='ring'?steps[step]:observations[device.id][step];
 $('#lesson-count').textContent=`0${step+1} / 0${frame.count}`;
 $('#lesson-observation').textContent=observation[0];
 $('#lesson-explanation').textContent=observation[1];
 $('#lesson-stage-name').textContent=frame.complete?'演示完成':steps[step][0];
 $('#lesson-time').textContent=`${clock(frame.elapsed)} / ${clock(frame.duration)}`;
 $('#lesson-scrub').value=frame.elapsed;
 $('#lesson-scrub').setAttribute('aria-valuetext',`${steps[step][0]}，${Math.round(frame.elapsed)} 秒`);
 document.querySelectorAll('[data-lesson-seek]').forEach(b=>{const active=+b.dataset.lessonSeek===step;b.classList.toggle('active',active);b.setAttribute('aria-current',active?'step':'false')});
 if(device.id==='endstations'){
  $('#projection-live').hidden=step===2;$('#scan-screen').hidden=step!==0;$('#tomography-host').hidden=step===0;
  $('#scan-angle').value=scanAngle;$('#scan-output').textContent=Math.round(scanAngle)+'°';
  drawProjection($('#scan-screen'),scanAngle);
 }else{
  const energy=frame.energy;
  $('#lesson-metric-label').textContent=energy===null?(device.id==='beamlines'?'光学处理阶段':'束流状态'):'电子束能量';
  $('#lesson-value').textContent=energy===null?(device.id==='beamlines'?['有限角接收','限束 · 准直','选能 · 聚焦','到达样品'][step]:['电子源','形成束团','加速'][step]):device.id==='linac'?`${Math.round(energy*1000)} MeV`:`${energy.toFixed(2)} GeV`;
  $('#lesson-meter').style.width=(energy===null?(step+frame.progress)/frame.count:energy/(device.id==='linac'?.5:6))*100+'%';
 }
}
export function drawProjection(canvas,angle){
 const ctx=canvas?.getContext('2d');if(!ctx)return;
 const w=canvas.width,h=canvas.height,scale=h/20;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#d7e2ee';ctx.lineWidth=1;
 for(let x=0;x<w;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
 for(let y=0;y<h;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
 ctx.save();ctx.translate(w/2,h/2);
 const grad=ctx.createLinearGradient(-5*scale,0,5*scale,0);grad.addColorStop(0,'#dbe7f1');grad.addColorStop(.5,'#f5f8fc');grad.addColorStop(1,'#dbe7f1');
 ctx.fillStyle=grad;ctx.fillRect(-5*scale,-7*scale,10*scale,14*scale);
 for(const p of projectionFeatures(angle)){ctx.fillStyle='#008e964d';ctx.beginPath();ctx.arc(p.horizontal*scale,-p.y*scale,p.r*scale,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#008e96';ctx.stroke()}
 ctx.restore();
 if(w>200){ctx.font='12px monospace';ctx.fillStyle='#60768e';ctx.fillText('GEOMETRIC PROJECTION',12,19);ctx.fillText(Math.round(angle)+' DEG',12,h-12)}
}
