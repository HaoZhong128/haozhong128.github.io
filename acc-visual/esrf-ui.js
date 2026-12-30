import {esrfChapters,esrfNotes,esrfSources} from './esrf-content.js';
import {ESRF_DURATION,esrfFrame,boosterState,injectionState,rfState,diffractionState,gunState,linacState,latticeState,undulatorState,opticalFront,SI_THETA,clamp} from './esrf-physics.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
export function mountESRF(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='';
 const selected=esrfChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell esrf-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker" data-label="place">ESRF-EBS / GRENOBLE</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=esrf-ebs" data-label="facts"></a></header>
 <div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${esrfChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="esrf-tag"></span><h2 id="esrf-title"></h2><p id="esrf-copy"></p></div></aside>
 <section class="super-view"><div class="super-stage" id="esrf-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="esrf-retry" hidden></button></div><div class="super-tools" translate="no"><button id="esrf-reset"></button><button id="esrf-top"></button></div><div class="esrf-observation" translate="no" hidden><span id="esrf-observation-label"></span><strong id="esrf-observation-value"></strong><div class="esrf-meter"><i></i></div><small id="esrf-observation-note"></small></div>
 <div class="super-caption" translate="no"><span id="esrf-metric"></span><span id="esrf-process"></span></div><div class="esrf-readout" translate="no" hidden><div><span data-label="record"></span><strong id="esrf-hit-count"></strong><small data-label="synthetic"></small></div><div><span data-label="angle">2θ</span><strong id="esrf-angle"></strong><small>λ = 0.20664 Å</small></div><div><span data-label="spacing"></span><strong id="esrf-spacing"></strong><small>2d sinθ = λ</small></div></div>
 <div class="super-legend" translate="no"><span><i class="super-electron"></i>e⁻</span><span><i class="super-photon"></i><span data-label="xray">γ / X-ray</span></span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="esrf-restart" aria-label="Restart">↺</button><label for="esrf-time"></label><input id="esrf-time" type="range" min="0" max="${ESRF_DURATION}" step=".01" value="0"><output id="esrf-clock"></output></div></div></section></div>
 <details class="super-notes" translate="no"><summary></summary><p></p><div>${esrfSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 function seek(t){overview=false;time=clamp(t,0,ESRF_DURATION);onPause();paint();}
 on($('#esrf-time'),'input',e=>seek(+e.target.value));on($('#esrf-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(esrfChapters[+el.dataset.step].start)));
 on($('#esrf-reset'),'click',()=>scene?.reset());on($('#esrf-top'),'click',()=>scene?.top());
 function language(){
  $('[data-label=place]').textContent=words('ESRF-EBS / GRENOBLE','ESRF-EBS / 格勒诺布尔');
  $('[data-label=xray]').textContent=words('γ / X-ray','γ / X 射线');
  $('[data-label=angle]').textContent=words('Inner ring · 2θ','最内圈 · 2θ');
  $('#esrf-restart').setAttribute('aria-label',words('Restart tour','重新开始导览'));
  host.querySelectorAll('.super-notes a').forEach((link,i)=>{link.textContent=words(esrfSources[i][0],esrfSources[i][2])+' ↗';});
  $('[data-label=back]').textContent=words('← All facilities','← 全部装置');$('[data-label=facts]').textContent=words('Parameters & sources ↗','参数与来源 ↗');$('.super-heading h1').textContent=words('From electrons to a view inside matter.','从电子束，到物质内部的图景。');$('[data-overview]').textContent=words('↗ Explore the complete machine','↗ 探索完整装置');host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(esrfChapters[+el.dataset.step].title,getLanguage()));
  $('#esrf-reset').textContent=words('Reset view','复位视角');$('#esrf-top').textContent=words('Top view','俯视');$('#esrf-retry').textContent=words('Reload model','重新加载模型');$('[data-label=manipulate]').textContent=words('Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停');$('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(esrfNotes,getLanguage());$('[data-label=record]').textContent=words('Detected photons','光子计数');$('[data-label=synthetic]').textContent=words('Synthetic exposure','合成曝光');$('[data-label=spacing]').textContent=words('Inner ring · spacing','最内圈 · 晶面间距');recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building ESRF-EBS…','正在构建 ESRF-EBS…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#esrf-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('ESRF-EBS unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountESRFScene}=await import('./esrf-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountESRFScene($('#esrf-stage'),{quality,onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#esrf-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){$('.esrf-observation').hidden=false;$('#esrf-observation-label').textContent=label;$('#esrf-observation-value').textContent=value;$('#esrf-observation-note').textContent=note;$('.esrf-meter i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){if(disposed)return;const frame=overview?{stage:'overview',local:time,index:-1}:esrfFrame(time),chapter=esrfChapters[frame.index],locale=getLanguage(),key=frame.stage+locale,t=frame.local;
  if(key!==lastContent){lastContent=key;$('#esrf-tag').textContent=overview?words('ESRF-EBS / COMPLETE MACHINE','ESRF-EBS / 装置总览'):words(chapter.tag,chapter.tagZh);$('#esrf-title').textContent=overview?words('One machine, ten connected processes','同一座装置，十个连续过程'):local(chapter.title,locale);$('#esrf-copy').textContent=overview?words('The injector sits inside the 32-cell storage ring. Follow electrons through acceleration and injection, then follow the X-rays to the ID31 experiment. Select any process on the left, or restart the tour below.','注入器位于 32 单元储存环内部。先跟随电子经历加速和注入，再跟随 X 射线进入 ID31 实验。点击左侧任一过程，或用下方重播按钮从头运行。'):local(chapter.copy,locale);$('#esrf-metric').textContent=overview?words('6 GeV · 843.977 m · 32 × 7 bends','6 GeV · 843.977 m · 32 × 7 弯铁'):local(chapter.metric,locale);host.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-current',String(+el.dataset.step===frame.index)));$('[data-overview]').setAttribute('aria-pressed',String(overview));}
  $('#esrf-time').value=time;$('#esrf-time').disabled=overview;$('#esrf-clock').textContent=time.toFixed(1)+' / '+ESRF_DURATION+' s';$('.esrf-observation').hidden=true;$('.esrf-readout').hidden=frame.stage!=='diffraction';let process='';
  switch(frame.stage){
   case 'gun':{
    const g=gunState(t);
    process=t<2.2?words('Thermionic emission','热发射'):g.open?words('Grid transmitting','栅极选通'):t<4?words('Approaching the grid','靠近栅极'):words('Grid closed · anode extraction','栅极截止 · 阳极引出');
    observe(words('Grid','栅极'),g.open?words('Open','选通'):words('Closed','截止'),words('Green grid passes one pulse','绿色栅极让一个脉冲通过'),g.open?1:0);break;
   }
   case 'linac':{
    const l=linacState(t);
    process=t<2?words('Velocity modulation','速度调制'):t<5?words('Tail catches the head','尾部逐渐追上头部'):l.phase==='link'?words('Drift between structures','两段之间的漂移'):words('RF acceleration','射频加速');
    if(t<5)observe(words('Relative pulse length','相对脉冲长度'),Math.round(100*l.extent/.84)+'%',words('Illustrative bunching · 100 keV','聚束示意 · 100 keV'),l.extent/.84);
    else observe(words('Electron energy','电子能量'),l.energyMeV.toFixed(1)+' MeV',words('Equal section gain assumed','按两段等增益示意'),l.energyMeV/200);
    break;
   }
   case 'capture':{
    process=t<2?words('D1 · momentum separation','D1 · 按动量分开'):t<4.28?words('Slit stops both tails','狭缝挡住两侧偏离的电子'):t<6.9?words('D2 · match into booster','D2 · 匹配入环'):t<8.3?words('Septum → fast kicker','隔板磁铁 → 快踢铁'):words('First turn at 200 MeV','200 MeV 首圈');
    if(t<8)observe('TL1',(2*t).toFixed(1)+' m',words('16 m · 7 quadrupoles','16 m · 7 只四极铁'),t/8);
    break;
   }
   case 'booster':{
    const b=boosterState(t);
    observe(words('Electron energy','电子能量'),b.energyGeV.toFixed(2)+' GeV','v / c = '+b.beta.toFixed(7),b.energyGeV/6);
    process=t>14.86?words('Raise the extraction bump','建立引出凸轨'):words('Relative dipole field','相对弯转磁场')+' · '+(b.fieldFraction*100).toFixed(1)+'%';
    break;
   }
   case 'injection':{
    const state=injectionState(t);
    process=words({extract:'Ke → SE1 → SE2',transfer:'TL2 transport',septum:'Septa → injection',bump:'Same RF bucket',damping:'Relative oscillation damps'}[state.phase],{extract:'Ke → SE1 → SE2',transfer:'TL2 输运',septum:'隔板磁铁 → 注入',bump:'进入同一个射频桶',damping:'相对振荡阻尼'}[state.phase]);
    if(t<5.75)observe('TL2',(66*t/8).toFixed(1)+' m',words('5 bends · 14 quadrupoles','5 块弯铁 · 14 只四极铁'),t/8);
    else if(t<10.1)observe(words('Local orbit bump','局部凸轨'),Math.round(100*state.bump)+'%',words('K1–K4 · relative amplitude','K1–K4 · 相对幅度'),state.bump);
    else observe(words('Oscillation envelope','相对振幅'),(state.amplitude/.36*100).toFixed(1)+'%',words('Time rescaled · τₓ = 8.76 ms','时间缩放 · τₓ = 8.76 ms'),state.amplitude/.36);
    break;
   }
   case 'lattice':{
    const l=latticeState(t);
    process=words('DL · DL · DQ · DQ · DQ · DL · DL','纵梯 · 纵梯 · 复合 · 复合 · 复合 · 纵梯 · 纵梯');
    observe(words('Momentum separation','动量引起的分离'),l.disp>.37?words('High','较大'):words('Low','较小'),words('C24 · qualitative dispersion','C24 · 色散趋势示意'),l.disp/.92);
    break;
   }
   case 'rf':{
    const r=rfState(t);
    observe(words('RF gain this turn','本圈补回能量'),'+'+r.gainMeV.toFixed(2)+' MeV',words('Turn loss · 2.5 + 0.5 MeV','每圈损失 · 2.5＋0.5 MeV'),r.gainMeV/3);
    process=(r.inTransit?'→ ':'')+'C'+r.station+' · '+r.passed+words(' / 13 gaps crossed',' / 13 次过隙');break;
   }
   case 'undulator':{
    const u=undulatorState(t);
    process=u.transit?words('Follow the orbit to ID31','沿环行进到 ID31'):u.s<1.08?words('Forward wavefronts','前向波列'):words('Electron turns · X-rays go straight','电子偏转 · X 射线直行');
    break;
   }
   case 'optics':{
    const s=opticalFront(t);
    process=s<11?words('Define acceptance','限定接收角'):s<19?words('T1 · condition the beam','T1 · 调理白光'):s<22?words('C1 · separate energies','C1 · 选能'):s<26.5?words('C2 · parallel exit','C2 · 平行出射'):words('T2 → T3 · focus','T2 → T3 · 聚焦');
    if(s>17.5&&s<26)observe(words('Bragg angle · Si(111)','布拉格角 · Si(111)'),(SI_THETA*180/Math.PI).toFixed(3)+'°',words('60 keV · offset enlarged','60 keV · 偏移放大'),clamp((s-19)/3));
    break;
   }
   case 'diffraction':{const d=diffractionState(t);process=words({incident:'Incident X-rays',scatter:'Scattering cones',exposure:'Accumulating pixels',readout:'Readout',fit:'Ring fit → lattice spacing'}[d.phase],{incident:'X 射线入射',scatter:'形成散射锥',exposure:'像素积累',readout:'读出',fit:'衍射环拟合 → 晶面间距'}[d.phase]);$('#esrf-hit-count').textContent=String(d.hits.length);$('#esrf-angle').textContent=d.fitted?(d.peaks[0].twoTheta*180/Math.PI).toFixed(3)+'°':'—';$('#esrf-spacing').textContent=d.fitted?d.inferredD.toFixed(3)+' Å':'—';break;}
  }
  $('#esrf-process').textContent=process;if(scene&&!failed)try{scene.update(frame,dt);}catch(error){fail(error);}
 }
 language();paint();load();
 return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=ESRF_DURATION){if(overview)time%=ESRF_DURATION;else{time=ESRF_DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=ESRF_DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
