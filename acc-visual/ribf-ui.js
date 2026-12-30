import {ribfChapters,ribfNotes,ribfSources} from './ribf-content.js';
import {RIBF_DURATION,ribfFrame,clamp} from './ribf-physics.js';
import {flightChart,solveChart,recordsChart} from './ribf-diagnostics.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const number=(n,d=2)=>Number.isFinite(n)?n.toFixed(d):'—';
export function mountRIBF(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=ribfChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell ribf-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">RIBF / RIKEN NISHINA CENTER</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=ribf" data-label="facts"></a></header><div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${ribfChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="ribf-tag"></span><h2 id="ribf-title"></h2><p id="ribf-copy"></p></div></aside><section class="super-view"><div class="super-stage" id="ribf-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="ribf-retry" hidden></button></div><div class="super-tools" translate="no"><button id="ribf-reset"></button><button id="ribf-top"></button></div><div class="ribf-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="ribf-meter"><i></i></div></div><div class="super-caption" translate="no"><span id="ribf-metric"></span><span id="ribf-process"></span></div><div class="ribf-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 700 210" role="img"></svg></div><div class="super-legend" translate="no"><span><i class="ribf-ion"></i><b data-label="uranium"></b></span><span><i class="ribf-fragment"></i><b data-label="fragment"></b></span><span><i class="ribf-electron"></i>e⁻</span><span><i class="ribf-hit"></i><b data-label="signals"></b></span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="ribf-restart" aria-label="Restart">↺</button><label for="ribf-time"></label><input id="ribf-time" type="range" min="0" max="${RIBF_DURATION}" step=".01" value="0"><output id="ribf-clock"></output></div></div></section></div><details class="super-notes" translate="no"><summary></summary><p></p><div>${ribfSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,RIBF_DURATION);onPause();paint();}
 on($('#ribf-time'),'input',e=>seek(+e.target.value,true));on($('#ribf-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});
 host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(ribfChapters[+el.dataset.step].start)));
 on($('#ribf-reset'),'click',()=>scene?.reset());on($('#ribf-top'),'click',()=>scene?.top());
 function language(){
  for(const [key,en,zh]of [['back','All facilities','全部装置'],['facts','Parameters & sources','参数与来源'],['uranium','Uranium','铀离子'],['fragment','RI fragments','稀有核素'],['signals','Signals','信号'],['manipulate','Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停']])$('[data-label='+key+']').textContent=words(en,zh);
  $('.super-heading h1').textContent=words('From uranium to rare isotopes.','从铀束到稀有核素。');$('[data-overview]').textContent=words('Explore the complete machine','探索完整装置');
  host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(ribfChapters[+el.dataset.step].title,getLanguage()));
  $('#ribf-reset').textContent=words('Reset view','复位视角');$('#ribf-top').textContent=words('Top view','俯视');$('#ribf-retry').textContent=words('Reload model','重新加载模型');
  $('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(ribfNotes,getLanguage());
  $('.ribf-records svg').setAttribute('aria-label',words('Synthetic detector signals and reconstructed Z–A/Q distribution, fixed axes','合成探测器信号与重建的 Z—A/Q 分布，坐标固定'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building RIBF…','正在构建 RIBF…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#ribf-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('RIBF unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountRIBFScene}=await import('./ribf-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountRIBFScene($('#ribf-stage'),{quality,onSelect:id=>{const c=ribfChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#ribf-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.ribf-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function plot(stage,t,state,key){
  const e=state.experiment||{},cache=key+':'+Math.floor(t*8);if(cache===lastReadout)return;lastReadout=cache;
  let title='',description='',note=words('Synthetic detector signals · fixed axes','合成探测器信号 · 固定坐标轴'),svg='',bars=[],max=1,unit='';
  if(stage==='tracking'){
   const p=e.ppacSecond?.hit?e.ppacSecond:e.ppac;title=words('Four delays → two coordinates','四路延迟 → 两个坐标');description=e.track?`x ${number(e.track.xMm)} mm · x′ ${number(e.track.angle*1000,3)} mrad`:p?.position?`x ${number(p.position.xMm)} mm · y ${number(p.position.yMm)} mm`:words('Wait for both ends of each delay line','等待每条延迟线的两端信号');
   bars=['tx1','tx2','ty1','ty2'].map(k=>({name:k,value:p?.signals?.[k]}));max=180;unit='ns';
  }else if(stage==='timing'){
   const q=e.timing;title=words('Two velocities, one flight time','两段速度，一个飞行时间');description=Number.isFinite(q?.stop.timeNs)?`TOF ${number(q.stop.timeNs-q.start.timeNs)} ns`:words('F3 plastic → F5 PPAC → F7 plastic','F3 闪烁体 → F5 PPAC → F7 闪烁体');
   svg=flightChart(q);note=words('F5 PPAC times refer to the degrader plane','F5 的 PPAC 时间折算至降能片平面');
  }else if(stage==='ionization'){
   title=words('Six independent charge samples','六路独立电荷采样');description=words('12 anodes paired into 6 channels','12 个阳极两两配对，形成 6 路通道');bars=Array.from({length:6},(_,i)=>({name:'CH'+(i+1),value:e.music?.channels[i]}));max=160;unit='MeV';note=words('Calibrated ΔE · not total kinetic energy','标定 ΔE · 不是离子总动能');
  }else if(stage==='identification'){
   const r=e.identification;title=words('Match the two flight times to the clock','两段用时之和与实测时间对照');
   description=r?.trial?'A/Q '+number(r.trial.aq,4)+' · Δt '+number(r.trial.residual,3)+' ns':words('Measure Bρ in both segments, then compare the total flight time','先量出两段磁刚度，再比较总飞行时间');
   note=r?.trial?words('Δt is predicted minus measured TOF','Δt 为预测用时减去实测飞行时间'):words('A needs a separate charge assumption','判断 A 还需假设电荷态');
   svg=solveChart(r);
  }else if(stage==='records'){
   const r=e.records||{points:[],completed:0,rejected:0},bad=r.chargeRejected?.length||0;
   title=words('Select events by charge consistency','检验前后电荷一致性');
   description=r.points.length+' / '+r.completed+' '+words('accepted','已接受')+' · F5 −'+bad+' · MUSIC −'+(r.musicRejected||0);
   note=words('Green band · stable charge. Orange · capture or stripping. Synthetic data.','绿色窗口保留电荷态稳定的事件，橙色表示俘获或剥离电子。数据为合成。');
   svg=recordsChart(r);
  }
  if(bars.length){const width=600/bars.length;svg='<path class="ribf-axis" d="M50 25V170H670"/>';for(const v of [0,max/2,max]){const y=170-v/max*135;svg+=`<path class="ribf-guide" d="M50 ${y}H670"/><text x="8" y="${y+4}">${v}</text>`;}svg+=`<text x="50" y="16">${unit}</text>`;bars.forEach((b,i)=>{const x=70+i*width,finite=Number.isFinite(b.value),h=finite?135*b.value/max:0;svg+=`<rect x="${x}" y="${170-h}" width="${width*.52}" height="${h}" rx="3" fill="#6caaa9"/><text x="${x}" y="${finite?Math.max(28,159-h):155}">${finite?number(b.value):'—'}</text><text x="${x}" y="190">${b.name}</text>`;});}
  $('.ribf-records strong').textContent=title;$('.ribf-records p').textContent=description;$('.ribf-records small').textContent=note;$('.ribf-records svg').innerHTML=svg;
 }
 function paint(dt=.016){
  if(disposed)return;const frame=overview?{stage:'overview',local:time,index:-1}:ribfFrame(time),chapter=ribfChapters[frame.index],locale=getLanguage(),key=frame.stage+locale,t=frame.local;
  if(key!==lastContent){lastContent=key;$('#ribf-tag').textContent=overview?'RIBF / COMPLETE MACHINE':chapter.tag;$('#ribf-title').textContent=overview?words('Four cyclotrons. A new nuclear identity.','四级回旋加速，生成新的原子核。'):local(chapter.title,locale);$('#ribf-copy').textContent=overview?words('Follow uranium from the ECR source and RILAC2 through RRC, fRC, IRC and SRC. Two strippers change its charge before a production target changes its nuclear identity. BigRIPS then separates fragments and reconstructs Z and A/Q from detector signals.','从 ECR 离子源和 RILAC2 出发，跟随铀束经过 RRC、fRC、IRC、SRC。两座剥离器先改变电荷态，生产靶再改变原子核身份；BigRIPS 随后分离碎片，并从探测器信号重建 Z 与 A/Q。'):local(chapter.copy,locale);$('#ribf-metric').textContent=overview?'RILAC2 → RRC → fRC → IRC → SRC → BigRIPS':local(chapter.metric,locale);host.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-current',String(+el.dataset.step===frame.index)));$('[data-overview]').setAttribute('aria-pressed',String(overview));}
  $('#ribf-time').value=time;$('#ribf-time').disabled=overview;$('#ribf-clock').textContent=time.toFixed(1)+' / '+RIBF_DURATION+' s';$('.ribf-observation').hidden=true;
  const chart=['tracking','timing','ionization','identification','records'].includes(frame.stage);$('.ribf-records').hidden=!chart;
  let state={};if(scene&&!failed)try{state=scene.update(frame,dt,scrub)||{};scrub=false;}catch(error){fail(error);}let process='';
  if(state.source){const s=state.source;observe(words('Uranium charge state','铀离子电荷态'),'Q = '+s.Q+'+',s.boundElectrons+' '+words('bound electrons remain','个束缚电子保留'),t/chapter.duration);process=s.extracted?words('Positive-ion extraction · 3.3 keV/u','正离子引出 · 3.3 keV/u'):words('Microwaves heat electrons → repeated ionization','微波加热电子 → 逐级电离');}
  else if(state.charges){observe(words('Selected charge state','选定电荷态'),'²³⁸U³⁵⁺',words('One extraction voltage · energy depends on Q','同一引出电压 · 能量随 Q 变化'),t/chapter.duration);process=words('Different Bρ → separated charge states','不同 Bρ → 电荷态分离');}
  else if(state.bunches){observe(words('Relative bunch extent','相对束团长度'),number(state.bunchWidth/2*100,0)+'%',words('Early ions slow down · late ions catch up','前方离子减速 · 后方离子追赶'),1-state.bunchWidth/2);}
  else if(state.linac){const s=state.linac;observe(words('Energy per nucleon','每核子动能'),number(s.energyMeVu*1000,1)+' keV/u',s.section.toUpperCase(),t/chapter.duration);process=s.activeGap?words('Electric field accelerates across a gap','穿过间隙时受电场加速'):words('Between gaps · kinetic energy held','间隙之间 · 动能保持');}
  else if(state.machine&&!overview){const s=state.machine;observe(words('Energy per nucleon','每核子动能'),number(s.energyMeVu)+' MeV/u',`Q ${s.Q}+ · β ${number(s.beta,3)} · T ${number(s.periodNs,1)} ns`,t/chapter.duration);process=s.gaps.some(g=>g.crossing)?words('RF gap crossing · energy gain','穿过射频间隙 · 获得能量'):words('Magnetic bending · energy held','磁场弯转 · 能量保持');}
  else if(state.stripper){const s=state.stripper;observe(words('Charge changes; nucleus remains','电荷态改变，原子核不变'),'²³⁸U'+s.Q+'+',number(s.energyMeVu)+' MeV/u · A 238 / Z 92',t/chapter.duration);process=words('Electron removal → charge analysis → selected orbit','剥离电子 → 电荷态分析 → 选定轨道');}
  else if(state.energyMeVu!==undefined&&!overview){observe(words('Energy per nucleon','每核子动能'),number(state.energyMeVu,3)+' MeV/u',words('Follow the injection / extraction channel','沿注入／引出通道运行'),t/chapter.duration);}
  const e=state.experiment||{};
  if(frame.stage==='production')process=t<4?words('Uranium reaches the production target','铀束到达生产靶'):'²³⁸U → ¹³²Sn + ¹⁰⁴Mo + 2n';
  if(frame.stage==='collection')process=e.primaryDumped?words('Residual uranium stopped · fragments continue','残余铀束已被截获 · 碎片继续前进'):words('Higher rigidity → less bending','磁刚度更高 → 偏转更小');
  if(e.rays){const s=e.rays[0];observe(words('Representative Sn energy','示例 Sn 束能量'),number(s.energyMeVu)+' MeV/u',words('Material changes energy · magnets select rigidity','材料改变能量 · 磁铁选择刚度'),t/chapter.duration);process=frame.stage==='degrader'?words('Same initial rigidity · different energy losses','初始磁刚度相同 · 材料中损能不同'):words('F2 slit rejects unwanted trajectories','F2 狭缝截获不接受的轨迹');}
  if(e.ppac)process=e.track?words('Two positions → measured trajectory angle','两个位置 → 测得轨迹角度'):e.ppac.position?words('First position read · second station needed for angle','首个位置已读出 · 角度还需第二测量位置'):e.ppac.hit?words('Gas avalanche → induced delay-line signals','气体雪崩 → 感应延迟线信号'):words('Ion approaching the PPAC','离子正在接近 PPAC');
  if(e.timing){
   const a=e.timing;
   process=a.stop.timeNs!==null?words('Both corrected hit times available','两端校正击中时刻均已读出'):
    t<9||t>=18?words('Scintillation → PMT multiplication → timing','闪烁光 → 光电倍增 → 计时'):
    a.f5.depth<-.39?words('F3 → F5 · first flight','F3 → F5 第一段飞行'):
    a.f5.depth<0?words('Upstream PPAC · horizontal slit','前组 PPAC 与水平狭缝'):
    a.f5.depth<.39?words('Energy loss · downstream PPAC','穿过降能片减速，后组 PPAC 读出'):words('F5 → F7 · slower second flight','F5 → F7 第二段速度降低');
  }
  if(e.music)process=t<8?words('Gas ionization along the track','沿轨迹产生气体电离'):t<16?words('Electron drift · no avalanche gain','电子漂移 · 不发生雪崩增益'):words('Paired anodes → calibrated samples','阳极配对 → 标定采样');
  if(e.record)observe(words('Reconstructed event tag','重建的事件标签'),`Z ${number(e.record.Z)} · A/Q ${number(e.record.aq,3)}`,words('A assignment requires a charge-state assumption','判断 A 需要电荷态假设'),t/chapter.duration);
  if(chart)plot(frame.stage,t,state,key);$('#ribf-process').textContent=process;
 }
 language();paint();load();return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=RIBF_DURATION){if(overview)time%=RIBF_DURATION;else{time=RIBF_DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=RIBF_DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
