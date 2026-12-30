import { createTomography, reconstructTomography } from './tomography.js';
import {cleanTomographySettings} from './tomography-settings.js';

// Eighteen buckets bound reconstruction work while scrubbing or playing.
export function tomographyFrame(frame,angles){
 const phase=Math.max(0,Math.min(2,Math.floor(Number.isFinite(frame?.step)?frame.step:0)));
 const progress=Math.max(0,Math.min(1,Number.isFinite(frame?.progress)?frame.progress:0));
 const acquired=phase===0?0:phase===1?Math.floor(progress*angles):angles;
 const reconstructed=phase===2?Math.floor(Math.floor(progress*18)/18*angles):0;
 return {acquired,reconstructed,phase};
}

export function mountTomography(host,settings){
 host.innerHTML=`<section class="tomo-panel" aria-label="合成数据层析重建实验">
  <div class="tomo-heading"><strong>从投影到层析切片</strong><span>实际计算 FBP</span></div>
  <p class="tomo-status" data-tomo="status" role="status" aria-live="off"></p>
  <div class="tomo-slice"><label for="tomo-slice">切片高度 y</label> <output data-tomo="height" for="tomo-slice">0.0</output><input id="tomo-slice" data-tomo="slice" aria-label="切片高度 y" type="range" min="-5" max="5" step=".5" value="0"></div>
  <div class="tomo-controls"><label>投影数 <select data-tomo="angles" aria-label="投影数量"><option value="15">稀疏 15</option><option value="90" selected>密集 90</option></select></label><button type="button" data-tomo="reset">重置参数</button></div>
  <figure class="tomo-sinogram"><canvas data-tomo="sinogram" width="96" height="90" aria-label="正弦图：横向是探测器位置，纵向是采集角度"></canvas><figcaption>正弦图 · 横向位置 / 纵向 0–180°</figcaption></figure>
  <div class="tomo-images"><figure><canvas data-tomo="truth" width="64" height="64" aria-label="合成样品的真实切片，仅供对照"></canvas><figcaption>输入切片 · 对照</figcaption></figure><figure><canvas data-tomo="result" width="64" height="64" aria-label="从投影计算的滤波反投影重建切片"></canvas><figcaption>FBP 重建 · x/z 平面</figcaption></figure></div>
  <p class="tomo-note">同一三维样品的合成衰减数据；非实测。切换高度看不同层，增加角度减少条纹。</p>
 </section>`;
 const find=name=>host.querySelector(`[data-tomo="${name}"]`);
 const status=find('status'),height=find('height'),slice=find('slice'),angleSelect=find('angles'),reset=find('reset');
 const initial=cleanTomographySettings(settings);slice.value=String(initial.sliceY);angleSelect.value=String(initial.angles);
 const sino=find('sinogram'),truth=find('truth'),result=find('result'),images=host.querySelector('.tomo-images');
 let disposed=false,frame=null,scan=null,sinogramImage=null,lastKey='',partial=new Map();

 function pixels(values,width,height,maximum){
  const buffer=new ImageData(width,height);
  for(let i=0;i<values.length;i++){
   // Same fixed density scale for truth and reconstruction. Negative ringing is
   // clipped only for display; the numerical reconstruction retains its sign.
   const v=Math.max(0,Math.min(1,values[i]/maximum)),j=i*4;
   buffer.data[j]=Math.round(8+v*138);buffer.data[j+1]=Math.round(22+v*214);buffer.data[j+2]=Math.round(34+v*177);buffer.data[j+3]=255;
  }
  return buffer;
 }
 function rebuild(){
  if(disposed)return;
  scan=createTomography({angles:Number(angleSelect.value),sliceY:Number(slice.value)});
  height.value=scan.sliceY.toFixed(1);
  sino.width=scan.bins;sino.height=scan.angles;
  sinogramImage=pixels(scan.sinogram,scan.bins,scan.angles,8);
  truth.getContext('2d').putImageData(pixels(scan.truth,scan.size,scan.size,1.82),0,0);
  partial.clear();partial.set(scan.angles,scan.reconstruction);partial.set(0,new Float32Array(scan.size*scan.size));
  lastKey='';paint();
 }
 function paint(){
  if(disposed||!scan)return;
  const state=tomographyFrame(frame,scan.angles),key=`${state.phase}:${state.acquired}:${state.reconstructed}`;
  if(key===lastKey)return;
  lastKey=key;
  images.hidden=state.phase!==2;
  const context=sino.getContext('2d');context.putImageData(sinogramImage,0,0);
  context.fillStyle='#081622';context.fillRect(0,state.acquired,scan.bins,scan.angles-state.acquired);
  if(state.acquired>0&&state.acquired<scan.angles){context.fillStyle='#b87816';context.fillRect(0,state.acquired-1,scan.bins,1);}
  if(!partial.has(state.reconstructed))partial.set(state.reconstructed,reconstructTomography(scan,state.reconstructed));
  result.getContext('2d').putImageData(pixels(partial.get(state.reconstructed),scan.size,scan.size,1.82),0,0);
  status.textContent=state.phase===0?'下一步：旋转样品，逐角度采集投影':state.phase===1?`投影采集 ${state.acquired} / ${scan.angles} · 随样品旋转`:`层析切片 · 已反投影 ${state.reconstructed} / ${scan.angles} 个角度`;
  result.setAttribute('aria-label',`从 ${state.reconstructed} 个角度计算的滤波反投影重建切片，高度 ${scan.sliceY}`);
 }
 function onReset(){slice.value='0';angleSelect.value='90';rebuild();}
 slice.addEventListener('input',rebuild);angleSelect.addEventListener('change',rebuild);reset.addEventListener('click',onReset);
 rebuild();
 return {
  getSettings(){return cleanTomographySettings({sliceY:slice.value,angles:angleSelect.value});},
  update(nextFrame){if(disposed)return;frame=nextFrame;paint();},
  dispose(){if(disposed)return;disposed=true;slice.removeEventListener('input',rebuild);angleSelect.removeEventListener('change',rebuild);reset.removeEventListener('click',onReset);partial.clear();scan=null;sinogramImage=null;host.replaceChildren();}
 };
}
