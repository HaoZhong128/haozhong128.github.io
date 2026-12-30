import {csnsChapters,csnsNotes,csnsSources} from './csns-content.js';
import {hitSecond} from './csns-layout.js';
import {CSNS_DURATION,rfqPhaseState,paintingState,targetDelayNS,chopperState,csnsFrame,clamp,mix,rcsState,moderationHistory,diffractionState,GPPD,tofMicroseconds} from './csns-physics.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
import {dtlState} from './csns-linac.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
const energy=e=>e>=1e3?(e/1e3).toFixed(1)+' keV':e>=1?e.toFixed(2)+' eV':(e*1e3).toFixed(2)+' meV';
export function mountCSNS(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=csnsChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell csns-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">CSNS / DONGGUAN</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=csns" data-label="facts"></a></header>
 <div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${csnsChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="csns-tag"></span><h2 id="csns-title"></h2><p id="csns-copy"></p></div></aside>
 <section class="super-view"><div class="super-stage" id="csns-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="csns-retry" hidden></button></div><div class="super-tools" translate="no"><button id="csns-reset"></button><button id="csns-top"></button></div>
 <div class="csns-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="csns-meter"><i></i></div></div>
 <div class="super-caption" translate="no"><span id="csns-metric"></span><span id="csns-process"></span></div>
 <div class="csns-records" translate="no" hidden><div><strong></strong><p></p><small></small></div><svg viewBox="0 0 520 106" role="img"></svg></div>
 <div class="super-legend" translate="no"><span><i class="csns-ion"></i>H⁻</span><span><i class="csns-proton"></i>p</span><span><i class="super-electron"></i>e⁻</span><span><i class="csns-neutron"></i>n</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="csns-restart" aria-label="Restart">↺</button><label for="csns-time"></label><input id="csns-time" type="range" min="0" max="${CSNS_DURATION}" step=".01" value="0"><output id="csns-clock"></output></div></div></section></div>
 <details class="super-notes" translate="no"><summary></summary><p></p><div>${csnsSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let scrub=false;
 function seek(t,direct=false){scrub=direct;overview=false;time=clamp(t,0,CSNS_DURATION);onPause();paint();}
 on($('#csns-time'),'input',e=>seek(+e.target.value,true));on($('#csns-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{overview=true;onPause();paint();});host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(csnsChapters[+el.dataset.step].start)));
 on($('#csns-reset'),'click',()=>scene?.reset());on($('#csns-top'),'click',()=>scene?.top());
 function language(){
  $('[data-label=back]').textContent=words('← All facilities','← 全部装置');$('[data-label=facts]').textContent=words('Parameters & sources ↗','参数与来源 ↗');$('.super-heading h1').textContent=words('From hydrogen to a neutron diffraction pattern.','从氢，到中子衍射图谱。');$('[data-overview]').textContent=words('↗ Explore the complete machine','↗ 探索完整装置');host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(csnsChapters[+el.dataset.step].title,getLanguage()));
  $('#csns-reset').textContent=words('Reset view','复位视角');$('#csns-top').textContent=words('Top view','俯视');$('#csns-retry').textContent=words('Reload model','重新加载模型');$('[data-label=manipulate]').textContent=words('Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停');$('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(csnsNotes,getLanguage());$('.csns-records svg').setAttribute('aria-label',words('Synthetic neutron counts versus crystal plane spacing, separated by detector bank','按探测器组显示的合成中子计数与晶面间距'));recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building CSNS…','正在构建 CSNS…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#csns-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('CSNS unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountCSNSScene}=await import('./csns-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountCSNSScene($('#csns-stage'),{quality,onSelect:id=>{const c=csnsChapters.find(c=>c.id===id);if(c)seek(c.start);},onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#csns-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.csns-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function records(state,key){const cache=key+state.records.length;if(lastReadout===cache)return;lastReadout=cache;const last=state.records.at(-1);$('.csns-records strong').textContent=words('Same powder · three detector angles','同一样品 · 三个探测角度');$('.csns-records p').textContent=state.records.length+' '+words('detected events','个探测事件')+(last?' · '+last.bank+'° · '+last.arrivalMS.toFixed(2)+' ms → '+last.inferredD.toFixed(2)+' Å':'');$('.csns-records small').textContent=words('Synthetic · L₂ (m) 2 / 2 / 1.4 · 0.7–4.7 Å','合成 · L₂ (m) 2 / 2 / 1.4 · 0.7–4.7 Å');
  const x=d=>60+(d-1.2)/1.7*400,colors=['#4c879f','#8665ad','#c59046'];$('.csns-records svg').innerHTML=GPPD.angles.map((bank,i)=>{const base=25+i*29;return `<text x="8" y="${base-5}">${bank}°</text><path class="csns-axis" d="M50 ${base}H480"/>`+GPPD.dSpacings.map(d=>{const n=state.records.filter(e=>e.bank===bank&&Math.abs(e.inferredD-d)<.03).length;return `<path stroke="${colors[i]}" stroke-width="5" d="M${x(d)} ${base}v${-n*2}"/>`;}).join('');}).join('')+GPPD.dSpacings.map(d=>`<path class="csns-guide" d="M${x(d)} 3V86"/><text x="${x(d)-7}" y="101">${d.toFixed(1)}</text>`).join('')+'<text x="460" y="101">d / Å</text>';
 }
 function phaseSpace(t,key){
  const cache=key+Math.round(t*18);if(cache===lastReadout)return;lastReadout=cache;
  const s=rfqPhaseState(t/18),rms=Math.sqrt(s.phase.reduce((a,v)=>a+v*v,0)/s.phase.length);
  $('.csns-records strong').textContent=words('RFQ longitudinal phase space','RFQ 纵向相空间');
  $('.csns-records p').textContent='σφ = '+rms.toFixed(2)+' rad';
  $('.csns-records small').textContent=words('Phase · scaled momentum offset · fixed axes','横轴相位 · 纵轴归一化动量偏差 · 固定坐标');
  $('.csns-records svg').innerHTML='<path class="csns-axis" d="M12 55H493M250 4V102"/><text x="260" y="14">Δp</text><text x="499" y="60">φ</text><text x="17" y="73">−1.2</text><text x="460" y="73">1.2</text>'+s.phase.map((v,i)=>'<circle cx="'+(250+v*188)+'" cy="'+(55-75*s.momentum[i])+'" r="2.7" fill="#007e89"/>').join('');
 }
 function footprints(s,key){
  const cache=key+s.n;if(cache===lastReadout)return;lastReadout=cache;
  $('.csns-records strong').textContent=words('Accumulation at the foil','剥离膜处累积注入');
  $('.csns-records p').textContent=words('Packets in p₁ and p₂','p₁ 与 p₂ 累积批次')+' · '+s.loads.join(' / ');
  $('.csns-records small').textContent=words('Transverse sections · ten example packets','横向截面 · 十批质子示意');
  $('.csns-records svg').innerHTML=s.loads.map((n,b)=>{
   const x=130+260*b;
   let dots='';
   for(let k=0;k<n;k++)for(let i=0;i<18;i++){
    const a=2.4*i+.3*k,r=5+7*k+3*Math.sin(1.7*i);
    dots+='<circle cx="'+(x+r*1.45*Math.cos(a))+'" cy="'+(50+r*Math.sin(a))+'" r="2.3" fill="'+(k===n-1?'#d66020':'#347897')+'"/>';
   }
   return '<text x="'+(x-110)+'" y="52">'+(b?'p₂':'p₁')+'</text><ellipse cx="'+x+'" cy="50" rx="61" ry="41" fill="none" stroke="#98adbc"/><path class="csns-axis" d="M'+(x-67)+' 50h134M'+x+' 6v88"/>'+dots;
  }).join('');
 }
 function paint(dt=.016){if(disposed)return;const frame=overview?{stage:'overview',local:time,index:-1}:csnsFrame(time),chapter=csnsChapters[frame.index],locale=getLanguage(),key=frame.stage+locale,t=frame.local;
  if(key!==lastContent){lastContent=key;
   $('.csns-records svg').setAttribute('aria-label',frame.stage==='rfq'?words('RF phase versus momentum offset','射频相位与动量偏差'):frame.stage==='painting'?words('Transverse footprints of two bunches','两个质子束团的横向截面'):words('Synthetic counts versus d spacing','合成计数与晶面间距'));
   $('#csns-tag').textContent=overview?words('CSNS / COMPLETE MACHINE','CSNS / 整体装置'):words(chapter.tag,chapter.tag.slice(0,5)+local(chapter.title,'zh'));$('#csns-title').textContent=overview?words('One proton ring. A pulsed neutron source.','一个质子环，一座脉冲中子源。'):local(chapter.title,locale);$('#csns-copy').textContent=overview?words('Trace H− through the linac and stripping foil, follow two proton bunches around the rapid-cycling synchrotron, then observe spallation, moderation and neutron diffraction at GPPD. Select a process to reveal its equipment and beam.','跟随 H⁻ 经过直线加速器与剥离膜，观察两个质子束团在快循环同步加速器中运行，再看散裂、慢化和 GPPD 中子衍射。选择左侧过程，显示对应元件和束流。'):local(chapter.copy,locale);$('#csns-metric').textContent=overview?words('227.92 m RCS · 1.6 GeV · 200 kW user operation','227.92 m RCS · 1.6 GeV · 200 kW 用户运行'):local(chapter.metric,locale);host.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-current',String(+el.dataset.step===frame.index)));$('[data-overview]').setAttribute('aria-pressed',String(overview));}
  $('#csns-time').value=time;$('#csns-time').disabled=overview;$('#csns-clock').textContent=time.toFixed(1)+' / '+CSNS_DURATION+' s';$('.csns-observation').hidden=true;$('.csns-records').hidden=!['diffraction','painting','rfq'].includes(frame.stage);let process='';
  switch(frame.stage){
   case 'source':process=t<4?words('RF plasma → negative-ion formation','RF 等离子体 → 负离子产生'):words('H⁻ extraction · p + 2e⁻','H⁻ 引出 · p＋2e⁻');break;
   case 'chopper':{const s=chopperState(t*.36);observe(words('LEBT field','低能斩波场'),s.transmitted?words('OFF · pass','关闭 · 通过'):words('ON · absorb','开启 · 吸收'),words('Two windows per revolution · scaled','每圈两个通过窗口 · 示意'),s.phase);break;}
   case 'rfq':phaseSpace(t,key);observe(words('RFQ output energy · illustrative ramp','RFQ 能量 · 示意加速'),mix(.055,3,clamp(t/18)).toFixed(2)+' MeV',words('Phase focusing → shorter bunches','相位聚焦 → 更短的束团'),t/18);break;
   case 'dtl':observe(words('H⁻ kinetic energy · representative gaps','H⁻ 动能 · 代表性间隙'),dtlState(t).kineticMeV.toFixed(1)+' MeV',dtlState(t).x< -61.5?words('Match size · limit longitudinal spread','匹配尺寸 · 控制纵向展宽'):t<14?words('Shielding in tubes · acceleration in gaps','管内屏蔽 · 间隙加速'):words('LRBT transports the 80 MeV beam','LRBT 输送 80 MeV 束流'),t/14);break;
   case 'foil':observe(words('Charge exchange','电荷交换'),t<6?'H⁻ · −1':'p · +1',t<6?words('Two bound electrons','带两个电子'):words('Two stripped electrons → collector','两个剥离电子 → 收集器'),t/16);break;
   case 'painting':{const s=paintingState(t);footprints(s,key);process=s.active?words('Next packet → ','下一批 → ')+(s.n%2?'p₁':'p₂'):words('Bump closes','凸轨闭合');break;}
   case 'rcs':{const s=rcsState(t/24);observe(words('Proton kinetic energy','质子动能'),s.kineticMeV.toFixed(0)+' MeV','β = '+s.beta.toFixed(3)+' · f₁ = '+s.frequencyMHz.toFixed(2)+' · f₂ = '+(2*s.frequencyMHz).toFixed(2)+' MHz',t/24);process=words('Two bunches · rising magnetic field & RF frequency','两个束团 · 磁场与射频频率上升');break;}
   case 'extraction':process=words('Two bunches · one extraction turn','两个束团 · 同一引出圈');break;
   case 'target':{const n=Number(t+18>hitSecond(0))+Number(t+18>hitSecond(1));observe(words('Bunches on target','抵达钨靶的束团'),n+' / 2',targetDelayNS.toFixed(0)+' ns · '+words('8 kJ per pulse pair','两束共 8 kJ'),n/2);process=words('Fast neutrons → moderator','快中子 → 慢化器');break;}
   case 'moderator':{const hs=moderationHistory(),i=Math.min(hs.length-1,Math.floor(clamp(t/22)*(hs.length-1)));observe(words('Neutron kinetic energy','中子动能'),energy(hs[i].energyEV),words('Collision','碰撞')+' '+i+' · '+words('recoil transfers energy','反冲带走能量'),clamp(-Math.log10(hs[i].energyEV/1e6)/9));break;}
   case 'tof':observe(words('Time after pulse · sample arrival','脉冲后时间 · 样品处到达'),(clamp(t/20)*40).toFixed(1)+' ms',[1,2,4].map(l=>l+' Å → '+(tofMicroseconds(l,30)/1000).toFixed(1)+' ms').join(' / '),t/20);process=words('Teal 1 Å · Violet 2 Å · Amber 4 Å','青 1 Å · 紫 2 Å · 橙 4 Å');break;
   case 'diffraction':{const state=diffractionState(clamp(t/24)*40);observe(words('Scintillator events','闪烁体探测事件'),String(state.records.length),(clamp(t/24)*40).toFixed(1)+' ms · '+words('time + bank position','时间＋探测器位置'),t/24);records(state,key);process=words('Flight time → λ → d spacing','飞行时间 → λ → 晶面间距 d');break;}
  }
  $('#csns-process').textContent=process;if(scene&&!failed)try{scene?.update(frame,dt,scrub);scrub=false;}catch(error){fail(error);}
 }
 language();paint();load();
 return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=CSNS_DURATION){if(overview)time%=CSNS_DURATION;else{time=CSNS_DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=CSNS_DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
