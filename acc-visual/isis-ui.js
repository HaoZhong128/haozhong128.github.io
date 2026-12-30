import {isisChapters,isisNotes,isisSources} from './isis-content.js';
import {ISIS_DURATION,isisFrame,clamp,mix,ringState,distributionState,channelFrame,pulseTiming,muonSpin,muonCounts,muonRecordState,detectorSignal} from './isis-physics.js';
import {linacState,muonTravel,DTL} from './isis-layout.js';
import {isisModeration} from './isis-model.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
export function mountISIS(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=isisChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell isis-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">ISIS / RUTHERFORD APPLETON LABORATORY</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=isis" data-label="facts"></a></header>
 <div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${isisChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="isis-tag"></span><h2 id="isis-title"></h2><p id="isis-copy"></p></div></aside>
 <section class="super-view"><div class="super-stage" id="isis-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="isis-retry" hidden></button></div><div class="super-tools" translate="no"><button id="isis-reset"></button><button id="isis-top"></button></div>
 <div class="isis-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="isis-meter"><i></i></div></div>
 <div class="super-caption" translate="no"><span id="isis-metric"></span><span id="isis-process"></span></div>
 <div class="isis-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 700 190" role="img"></svg></div>
 <div class="super-legend" translate="no"><span><i class="isis-ion"></i>H⁻</span><span><i class="isis-proton"></i>p</span><span><i class="super-electron"></i>e⁻</span><span><i class="isis-neutron"></i>n</span><span><i class="isis-muon"></i>μ⁺</span><span><i class="isis-positron"></i>e⁺</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="isis-restart" aria-label="Restart">↺</button><label for="isis-time"></label><input id="isis-time" type="range" min="0" max="${ISIS_DURATION}" step=".01" value="0"><output id="isis-clock"></output></div></div></section></div>
 <details class="super-notes" translate="no"><summary></summary><p></p><div>${isisSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,ISIS_DURATION);onPause();paint();}
 on($('#isis-time'),'input',e=>seek(+e.target.value,true));on($('#isis-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(isisChapters[+el.dataset.step].start)));
 on($('#isis-reset'),'click',()=>scene?.reset());on($('#isis-top'),'click',()=>scene?.top());
 function language(){
  $('[data-label=back]').textContent=words('← All facilities','← 全部装置');$('[data-label=facts]').textContent=words('Parameters & sources ↗','参数与来源 ↗');$('.super-heading h1').textContent=words('Two bunches. Neutrons and muons.','两个束团，连接中子与缪子。');$('[data-overview]').textContent=words('↗ Explore the complete machine','↗ 探索完整装置');host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(isisChapters[+el.dataset.step].title,getLanguage()));
  $('#isis-reset').textContent=words('Reset view','复位视角');$('#isis-top').textContent=words('Top view','俯视');$('#isis-retry').textContent=words('Reload model','重新加载模型');$('[data-label=manipulate]').textContent=words('Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停');$('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(isisNotes,getLanguage());$('.isis-records svg').setAttribute('aria-label',words('Synthetic backward and forward muon counts and asymmetry on fixed time axes','固定时间坐标上的合成缪子前后向计数与不对称度'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building ISIS…','正在构建 ISIS…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#isis-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('ISIS unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountISISScene}=await import('./isis-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountISISScene($('#isis-stage'),{quality,onSelect:id=>{const c=isisChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#isis-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.isis-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function detectorDiagram(t,key){
  const s=detectorSignal(t),cache=key+s.phase;if(lastReadout===cache)return;lastReadout=cache;
  $('.isis-records strong').textContent=words('EMU · F37','EMU · 前向第 37 道');
  $('.isis-records p').textContent=words('Each bank has 16 triplets','每组有 16 个三联单元');
  $('.isis-records small').textContent=words('Axial rings unfolded · the selected event reappears in the count plot.','轴向三圈展开显示 · 选中事件也计入下一步统计图。');
  let svg='';
  for(let i=0;i<96;i++){
   const d=channelFrame(i),cx=i<48?164:510,r=39+d.ring*20,x=cx+r*d.x,y=91-r*d.y;
   const selected=i===36;
   svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(selected?8:4.8)+'" fill="'+(selected&&t>=8?'#e27820':i<48?'#b6789f':'#4c91b0')+'"/>';
   if(selected)svg+='<path d="M'+(x-10)+' 91H55" stroke="#bf762b"/><text x="22" y="95">37</text>';
  }
  svg+='<text x="160" y="96">F</text><text x="506" y="96">B</text><text x="307" y="77">1–48 / 49–96</text><text x="308" y="108">'+(s.recorded?'F37 +1':t<4?'μ⁺':t<8?'e⁺':t<13?'γ':'e⁻')+'</text>';
  $('.isis-records svg').innerHTML=svg;
 }
 function delivery(t,key){
  const s=distributionState(t),gate=pulseTiming(t),cache=key+Math.round(100*t);
  if(cache===lastReadout)return;lastReadout=cache;
  $('.isis-records strong').textContent=words('Pair routing · 50 Hz','双束团分流 · 50 Hz');
  $('.isis-records p').textContent=words('TS1 intervals 20 / 20 / 20 / 40 ms','TS1 间隔 20 / 20 / 20 / 40 ms');
  $('.isis-records small').textContent=words('K1 and K2 · 12 ms rise · 600 µs flat top','K1 与 K2 · 12 ms 上升 · 600 µs 平顶');
  const x=ms=>88+5.45*ms;
  let svg='<path class="isis-axis" d="M32 140H665"/><text x="32" y="20">K1 / K2</text><text x="625" y="175">t / ms</text>';
  for(let i=0;i<=5;i++){
   const p=x(i*20);
   svg+='<text x="'+(p-6)+'" y="159">'+(i*20)+'</text><text x="'+(p-13)+'" y="43">'+(i===4?'TS2':'TS1')+'</text>';
   for(const sign of [-1,1])svg+='<rect x="'+(p-1.5+sign*3)+'" y="57" width="3" height="59" fill="'+(i===4?'#b4518c':'#317787')+'"/>';
  }
  svg+='<path fill="none" stroke="#b4518c" stroke-width="2" d="M32 129 H'+x(67.7)+' L'+x(79.7)+' 51 H'+x(80.3)+' L'+x(92.3)+' 129 H665"/>';
  svg+='<circle cx="'+x(gate.ms)+'" cy="'+(129-78*gate.kick)+'" r="6" fill="#e49b35"/>';
  $('.isis-records svg').innerHTML=svg;
 }
 function records(t,key){const timeUS=clamp(t/28)*8,state=muonRecordState(timeUS),cache=key+':'+state.records.length;$('.isis-records p').textContent=state.records.length+' / 8192 '+words('recorded decays','已记录衰变')+' · '+timeUS.toFixed(2)+' μs';if(lastReadout===cache)return;lastReadout=cache;const bins=Array.from({length:20},(_,i)=>{const a=state.bins.slice(i*4,i*4+4),b=a.reduce((s,v)=>s+v.backward,0),f=a.reduce((s,v)=>s+v.forward,0);return {t:(i+.5)*.4,b,f,a:b+f?(b-f)/(b+f):null};});
  $('.isis-records strong').textContent=words('Decay counts → spin asymmetry','衰变计数 → 自旋不对称度');$('.isis-records p').textContent=state.records.length+' / 8192 '+words('recorded decays','已记录衰变')+' · '+timeUS.toFixed(2)+' μs';$('.isis-records small').textContent=words('Synthetic events · ideal equal banks · dots: counts · line: expected A(t)','合成事件 · 理想相同探测阵列 · 点：计数 · 线：预期 A(t)');
  const x=(t,p)=>p+40+t/8*270,yN=n=>150-n/1000*120,yA=a=>90-a/.6*60;let svg='';for(const p of [0,350]){svg+=`<path class="isis-axis" d="M${p+40} 25V150H${p+310}"/>`;for(const t of [0,2,4,6,8])svg+=`<text x="${x(t,p)-3}" y="169">${t}</text>`;svg+=`<text x="${p+265}" y="186">t / μs</text>`;}
  for(const n of [0,500,1000])svg+=`<path class="isis-guide" d="M40 ${yN(n)}H310"/><text x="4" y="${yN(n)+4}">${n}</text>`;for(const a of [-.6,0,.6])svg+=`<path class="isis-guide" d="M390 ${yA(a)}H660"/><text x="352" y="${yA(a)+4}">${a}</text>`;
  svg+=`<text x="40" y="15">N / 0.4 μs</text><text x="390" y="15">A = (Nᴮ − Nᶠ) / (Nᴮ + Nᶠ)</text><text x="175" y="15" fill="#4c91b0">B</text><text x="205" y="15" fill="#b6789f">F</text>`;
  for(const b of bins)if(b.t-.2<timeUS&&b.a!==null){svg+=`<circle cx="${x(b.t,0)-1.5}" cy="${yN(b.b)}" r="2.5" fill="#4c91b0"/><circle cx="${x(b.t,0)+1.5}" cy="${yN(b.f)}" r="2.5" fill="#b6789f"/><circle cx="${x(b.t,350)}" cy="${yA(b.a)}" r="2.5" fill="#4b8e83"/>`;}
  svg+=`<path d="${Array.from({length:161},(_,i)=>{const t=i/20;return (i?'L':'M')+x(t,350)+','+yA(muonCounts(t).asymmetry);}).join(' ')}" fill="none" stroke="#a7b7b8" stroke-width="1.5"/>`;
  const replay=state.records.find(e=>e.expanded);
  if(replay){const b=bins.find(b=>replay.decayUS>=b.t-.2&&replay.decayUS<b.t+.2);if(b)svg+='<circle cx="'+(x(b.t,0)+1.5)+'" cy="'+yN(b.f)+'" r="6.5" fill="none" stroke="#d38128"/>';}
  $('.isis-records svg').innerHTML=svg;
 }
 function paint(dt=.016){if(disposed)return;const frame=overview?{stage:'overview',local:time,index:-1}:isisFrame(time),chapter=isisChapters[frame.index],locale=getLanguage(),key=frame.stage+locale,t=frame.local;
  if(key!==lastContent){lastContent=key;$('.isis-records svg').setAttribute('aria-label',frame.stage==='detection'?words('Six rings of EMU detectors','EMU 的六圈探测器'):frame.stage==='distribution'?words('Pulse pairs sent to each target','分配给两靶的双束团脉冲'):words('EMU count and asymmetry','EMU 计数与不对称度'));$('#isis-tag').textContent=overview?words('ISIS / COMPLETE MACHINE','ISIS / 整体装置'):words(chapter.tag,chapter.tag.slice(0,5)+local(chapter.title,'zh'));$('#isis-title').textContent=overview?words('A synchrotron with two kinds of probe.','一台同步加速器，两种研究探针。'):local(chapter.title,locale);$('#isis-copy').textContent=overview?words('Follow H⁻ ions into a clockwise synchrotron, accelerate two proton bunches, and trace their routes to two neutron targets. Continue at the graphite target into polarized muon production, pulse selection and the EMU detector. Select a process or a labeled component.','跟随 H⁻ 进入顺时针同步加速环，观察两个质子束团加速并分配至两个中子靶站，再从石墨靶进入极化缪子的产生、脉冲选择与 EMU 探测过程。可选择左侧过程或带标签的元件。'):local(chapter.copy,locale);$('#isis-metric').textContent=overview?words('800 MeV · 163 m synchrotron · 50 Hz','800 MeV · 163 m 同步加速环 · 50 Hz'):local(chapter.metric,locale);host.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-current',String(+el.dataset.step===frame.index)));$('[data-overview]').setAttribute('aria-pressed',String(overview));}
  $('#isis-time').value=time;$('#isis-time').disabled=overview;$('#isis-clock').textContent=time.toFixed(1)+' / '+ISIS_DURATION+' s';$('.isis-observation').hidden=true;$('.isis-records').hidden=!['asymmetry','detection','distribution'].includes(frame.stage);let process='';
  switch(frame.stage){
   case 'source':process=t<4?words('Penning discharge · caesiated surface','Penning 放电 · 覆铯表面'):words('H⁻ extraction → three-solenoid transport','H⁻ 引出 → 三螺线管输运');break;
   case 'rfq':observe(words('RFQ energy · illustrative','RFQ 能量 · 示意'),mix(.035,.665,clamp(t/16)).toFixed(3)+' MeV',words('Phase focusing → RF bunches','相位聚焦 → 射频束团'),t/16);break;
   case 'linac':{const s=linacState(t);observe(words('H⁻ kinetic energy','H⁻ 动能'),s.kineticMeV.toFixed(2)+' MeV',words('Tank ','腔罐 ')+(s.tank+1)+' / 4 · '+words('gap ','间隙 ')+(s.index+1)+' / '+DTL[s.tank].gaps.length,s.fraction);break;}
   case 'injection':observe(words('Charge exchange','电荷交换'),t<7?'H⁻ · −1':'p · +1',t<7?words('HEDS · trim energy spread','高能输运 · 压缩能散'):words('≈150-turn injection · electrons collected','约 150 圈注入 · 电子被收集'),t/18);break;
   case 'capture':observe(words('Occupied RF buckets','占据的射频桶'),'2',words('h2 fundamental + h4 shaping','h2 基频＋h4 波形整形'),t/16);break;
   case 'acceleration':{const s=ringState(t/24);observe(words('Proton kinetic energy','质子动能'),s.kineticMeV.toFixed(0)+' MeV','β '+s.beta.toFixed(3)+' · RF '+s.rfMHz.toFixed(2)+' MHz',t/24);process=words('Rigidity / injection value','磁刚度／注入值')+' '+s.rigidityRatio.toFixed(2)+'× · '+words('two bunches on one orbit','两个束团保持同一轨道');break;}
   case 'extraction':process=t<5?words('Six fast elements → upward extraction','六个快引出单元 → 向上引出'):t<18?words('Both bunches enter the shared proton line','两个束团进入共用质子线'):words('Ring empty after extraction','引出后环内清空');break;
   case 'distribution':{delivery(t,key);const s=distributionState(t);observe(words('Entire two-bunch pulse','完整双束团脉冲'),String(s.slot+1)+' / 5 → '+s.branch.toUpperCase(),s.physicalMS+' ms · '+words('50 Hz master clock','50 Hz 主时钟'),s.fraction);process='TS1 → TS1 → TS1 → TS1 → TS2';break;}
   case 'ts1':process=words('Ten Ta-clad W plates · cooling channels · moderators','十片包钽钨板 · 冷却通道 · 慢化器');break;
   case 'ts2':process=words('Solid Ta-clad W rod · liquid H₂ / solid CH₄','实心包钽钨棒 · 液态 H₂／固态 CH₄');break;
   case 'moderation':{const i=Math.min(isisModeration.length-1,Math.floor(clamp(t/16)*(isisModeration.length-1))),e=isisModeration[i].energyEV;observe(words('Neutron kinetic energy','中子动能'),e>=1000?(e/1000).toFixed(1)+' keV':e>=1?e.toFixed(2)+' eV':(e*1000).toFixed(1)+' meV',words('Collision ','碰撞 ')+i+' · '+words('energy → recoil','能量 → 反冲'),t/16);break;}
   case 'pion':process=t<4?words('Proton → graphite target','质子 → 石墨靶'):t<8?words('π⁺ stops near the surface','π⁺ 在表面附近停止'):words('μ⁺ spin opposite momentum · neutrino escapes','μ⁺ 自旋反向于动量 · 中微子逸出');break;
   case 'muonline':{const u=muonTravel(t);observe(words('First pulse','第一脉冲'),u<.47?'26.5 MeV/c':words('EMU + HiFi','EMU 与 HiFi'),u<.47?words('Bend and select momentum','弯转并选择动量'):words('The selector divides the pulse','静电分束器将脉冲分流'),t/24);break;}
   case 'implantation':process=t<8?words('Energy loss → muon stops in sample','能量损失 → 缪子在样品中停止'):words('Spin retained · start the decay clock','保留自旋 · 开始衰变计时');break;
   case 'spin':{const s=muonSpin(t/22*8);observe(words('Time after implantation','注入样品后的时间'),s.timeUS.toFixed(2)+' μs','2 mT · '+s.frequencyMHz.toFixed(3)+' MHz',t/22);process=words('Polarization','极化度')+' '+s.polarization.toFixed(2)+' · '+words('surviving fraction','存活比例')+' '+s.survival.toFixed(2);break;}
   case 'detection':{detectorDiagram(t,key);const s=detectorSignal(t);observe(words('One expanded detector signal','一个放大的探测信号'),({muon:'μ⁺',positron:'e⁺',photons:'γ',charge:'e⁻',record:words('F37 +1','前向 37 道＋1')})[s.phase],words('F37 · inner ring','前向 37 道 · 内圈')+' · '+s.decayUS.toFixed(3)+' μs',t/22);break;}
   case 'asymmetry':records(t,key);process=words('Backward / forward counts · precession + relaxation','后向／前向计数 · 进动＋弛豫');break;
  }
  $('#isis-process').textContent=process;if(scene&&!failed)try{scene?.update(frame,dt,scrub);scrub=false;}catch(error){fail(error);}
 }
 language();paint();load();
 return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=ISIS_DURATION){if(overview)time%=ISIS_DURATION;else{time=ISIS_DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=ISIS_DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
