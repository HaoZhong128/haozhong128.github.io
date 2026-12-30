import {switchFrame,pattern} from './xfel-switchyard.js';
import {bunchProfile} from './xfel-layout.js';
import {sensors,readoutState} from './xfel-physics.js';
import {xfelChapters,xfelNotes,xfelSources} from './xfel-content.js';
import {XFEL_DURATION,xfelFrame,mainEnergy,experimentState,clamp} from './xfel-physics.js';
import {felState,solveFEL} from './xfel-fel.js';
import {local} from './atlas-catalog.js';
import {getLanguage} from './i18n.js';
import {advanceTime} from './state.js';
import {dockPrinciplePlayback} from './principle-transport.js';
const words=(en,zh)=>getLanguage()==='zh'?zh:en;
export function mountXFEL(host,{onPause=()=>{},quality=()=> 'fine',startView='model',startStep=null}={}){
 const abort=new AbortController();let time=0,overview=startView!=='tour',scene=null,disposed=false,failed=false,loading=false,attempt=0,lastContent='',lastReadout='';
 const selected=xfelChapters.find(c=>c.id===startStep);if(selected){time=selected.start;overview=false;onPause();}
 host.innerHTML=`<div class="super-shell xfel-shell"><header class="super-heading" translate="no"><div><a class="atlas-back" href="#/home" data-label="back"></a><span class="atlas-kicker">EUROPEAN XFEL / HAMBURG–SCHENEFELD</span><h1></h1></div><a class="super-facts-link" href="#/facility?id=european-xfel" data-label="facts"></a></header>
 <div class="super-workspace"><aside class="super-story" translate="no"><button class="super-overview" data-overview></button><ol class="super-chapters">${xfelChapters.map((c,i)=>`<li><button data-step="${i}"><span>${String(i+1).padStart(2,'0')}</span><b></b></button></li>`).join('')}</ol><div class="super-explanation"><span class="atlas-kicker" id="xfel-tag"></span><h2 id="xfel-title"></h2><p id="xfel-copy"></p></div></aside>
 <section class="super-view"><div class="super-stage" id="xfel-stage"></div><div class="super-recovery" role="status" translate="no"><p></p><button id="xfel-retry" hidden></button></div><div class="super-tools" translate="no"><button id="xfel-reset"></button><button id="xfel-top"></button></div>
 <div class="xfel-observation" translate="no" hidden><span></span><strong></strong><small></small><div class="xfel-meter"><i></i></div><svg class="xfel-profile" viewBox="0 0 170 52" aria-hidden="true"><path d="M4 26H166 M85 1V51" stroke="#b7cbde"/>${Array.from({length:72},()=>'<circle r="1.7"/>').join('')}</svg><div class="xfel-train">${pattern.map(x=>'<b data-target="'+x+'">'+(x==='tld'?'D':x.slice(-1))+'</b>').join('')}</div></div>
 <div class="xfel-fel-panel" translate="no" hidden><b></b><svg viewBox="0 0 200 74" role="img" aria-label="Relative SASE power against scaled undulator distance"><path class="xfel-axes" d="M8 3V64H194"/><path class="xfel-gain"/><circle r="3"/><text x="10" y="12">P</text><text x="182" y="73">z̄</text></svg><small></small></div>
 <div class="super-caption" translate="no"><span id="xfel-metric"></span><span id="xfel-process"></span></div>
 <div class="xfel-records" translate="no" hidden><div class="xfel-record-heading"><strong></strong><small></small></div><div class="xfel-frames"></div></div>
 <div class="super-legend" translate="no"><span><i class="super-electron"></i>e⁻</span><span><i class="super-photon"></i>γ / X-ray</span><span data-label="manipulate"></span></div><div class="super-transport"><div class="super-timeline" translate="no"><button id="xfel-restart" aria-label="Restart">↺</button><label for="xfel-time"></label><input id="xfel-time" type="range" min="0" max="${XFEL_DURATION}" step=".01" value="0"><output id="xfel-clock"></output></div></div></section></div>
 <details class="super-notes" translate="no"><summary></summary><p></p><div>${xfelSources.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`).join('')}</div></details></div>`;
 const $=s=>host.querySelector(s),on=(el,event,fn)=>el.addEventListener(event,fn,{signal:abort.signal}),restore=dockPrinciplePlayback(host.closest('.explorer'),$('.super-transport'));
 let snapCamera=true;
 function seek(t){snapCamera=true;overview=false;time=clamp(t,0,XFEL_DURATION);onPause();paint();}
 on($('#xfel-time'),'input',e=>seek(+e.target.value));on($('#xfel-restart'),'click',()=>seek(0));on($('[data-overview]'),'click',()=>{snapCamera=true;overview=true;onPause();paint();});host.querySelectorAll('[data-step]').forEach(el=>on(el,'click',()=>seek(xfelChapters[+el.dataset.step].start)));
 on($('#xfel-reset'),'click',()=>scene?.reset());on($('#xfel-top'),'click',()=>scene?.top());
 function language(){
  $('[data-label=back]').textContent=words('← All facilities','← 全部装置');$('[data-label=facts]').textContent=words('Parameters & sources ↗','参数与来源 ↗');$('.super-heading h1').textContent=words('From a laser pulse to an X-ray laser.','从激光脉冲，到 X 射线激光。');$('[data-overview]').textContent=words('↗ Explore the complete machine','↗ 探索完整装置');host.querySelectorAll('[data-step]').forEach(el=>el.querySelector('b').textContent=local(xfelChapters[+el.dataset.step].title,getLanguage()));
  $('#xfel-reset').textContent=words('Reset view','复位视角');$('#xfel-top').textContent=words('Top view','俯视');$('#xfel-retry').textContent=words('Reload model','重新加载模型');$('[data-label=manipulate]').textContent=words('Drag to orbit · Scroll to zoom · Space to play/pause','拖动旋转 · 滚动缩放 · 空格播放／暂停');$('.super-timeline label').textContent=words('Tour time','导览时间');$('.super-notes summary').textContent=words('Model scope & primary references','模型范围与原始资料');$('.super-notes p').textContent=local(xfelNotes,getLanguage());recovery();
 }
 function recovery(){if(!loading&&!failed)return;$('.super-recovery').hidden=false;$('.super-recovery p').textContent=loading?words('Building European XFEL…','正在构建 European XFEL…'):words('The 3D model was interrupted. Reload to continue from this position.','三维模型中断，重新加载后可从当前位置继续。');$('#xfel-retry').hidden=loading;}
 function fail(error){if(disposed)return;failed=true;loading=false;onPause();scene?.dispose();scene=null;recovery();console.error('European XFEL unavailable',error);}
 async function load(){if(disposed||loading)return;loading=true;failed=false;recovery();try{const n=attempt++,{mountXFELScene}=await import('./xfel-scene.js'+(n?'?retry='+n:''));if(disposed)return;scene=mountXFELScene($('#xfel-stage'),{quality,onState:state=>{if(disposed)return;failed=state==='lost';if(failed){onPause();recovery();}else $('.super-recovery').hidden=true;}});loading=false;$('.super-recovery').hidden=true;paint();}catch(error){fail(error);}finally{loading=false;}}
 on($('#xfel-retry'),'click',()=>{scene?.dispose();scene=null;load();});on(document,'languagechange',()=>{language();paint();});
 function observe(label,value,note,fraction){const el=$('.xfel-observation');el.hidden=false;el.querySelector('span').textContent=label;el.querySelector('strong').textContent=value;el.querySelector('small').textContent=note;el.querySelector('i').style.width=clamp(fraction)*100+'%';}
 function paint(dt=.016){if(disposed)return;const frame=overview?{stage:'overview',local:time,index:-1}:xfelFrame(time),chapter=xfelChapters[frame.index],locale=getLanguage(),key=frame.stage+locale,t=frame.local;
  if(key!==lastContent){lastContent=key;$('#xfel-tag').textContent=overview?'EUROPEAN XFEL / COMPLETE MACHINE':chapter.tag;$('#xfel-title').textContent=overview?words('One pass. Two branches. Three SASE lines.','单次通过，两条支路，三条 SASE 线。'):local(chapter.title,locale);$('#xfel-copy').textContent=overview?words('Follow the laser-driven electron source through superconducting acceleration, compression and self-amplified X-ray emission. The two electron branches feed three undulators. SPB/SFX continues the story from mirrors to a sample and individual detector frames. Select a process on the left to begin.','从激光驱动电子源开始，跟随束流经历超导加速、压缩和 X 射线自放大。两条电子支路连接三条波荡器线，SPB/SFX 将故事延续到反射镜、样品与独立探测帧。点击左侧过程开始。'):local(chapter.copy,locale);$('#xfel-metric').textContent=overview?words('17.5 GeV nominal · 784 cavities · 3 SASE lines','标称 17.5 GeV · 784 个腔 · 3 条 SASE 线'):local(chapter.metric,locale);host.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-current',String(+el.dataset.step===frame.index)));$('[data-overview]').setAttribute('aria-pressed',String(overview));}
  $('#xfel-time').value=time;$('#xfel-time').disabled=overview;$('#xfel-clock').textContent=time.toFixed(1)+' / '+XFEL_DURATION+' s';$('.xfel-observation').hidden=true;$('.xfel-fel-panel').hidden=frame.stage!=='sase';$('.xfel-records').hidden=!['sample','records'].includes(frame.stage);let process='';
  $('.xfel-profile').style.display=frame.stage==='compression'?'block':'none';
  $('.xfel-train').hidden=frame.stage!=='distribution';
  switch(frame.stage){
   case 'gun':process=t<2?words('UV pulse → photocathode','紫外脉冲 → 光阴极'):words('Photoemission → RF extraction','光电发射 → 射频引出');break;
   case 'cavity':process=words('Nine cells per cavity · axial electric field','每腔九单元 · 轴向电场');break;
   case 'chirp':process=words('Gold: fundamental / Blue: harmonic compensation','金色：基频 / 蓝色：谐波补偿');observe(words('Bunch energy colours','束团能量颜色'),words('Blue < Purple','蓝色 < 紫色'),words('Tail energy is higher · spread magnified','尾部能量较高 · 能散放大'),t/14);break;
   case 'compression':{
    const profile=bunchProfile(t/18);
    observe(words('Relative rms length','相对 rms 束长'),'σ / σ₀  '+profile.ratio.toFixed(2),words('Energy offset vs position · fixed scale','能量偏差与纵向位置 · 固定尺度'),profile.ratio);
    $('.xfel-profile').querySelectorAll('circle').forEach((el,i)=>{
     const p=profile.samples[i];el.setAttribute('cx',85+p.s*50);el.setAttribute('cy',26-p.delta*62);
     el.setAttribute('fill',p.delta>0?'#994eb7':'#1266ca');
    });
    process=words('High-energy tail takes a shorter path','高能尾部沿较短路径追上束头');break;
   }
   case 'linac':observe(words('Illustrative nominal beam energy','示例标称束流能量'),mainEnergy(48+200*clamp(t/20)).toFixed(2)+' GeV',words('One-pass acceleration · speed stays near c','单次加速 · 速度始终接近光速'),t/20);break;
   case 'distribution':{
    const sw=switchFrame(t),b=sw.selected;
    const msg=b.target==='tld'?words('KS extracts this bunch','KS 剔除该束团'):b.target==='sase2'?words('KL flat top · T1','KL 平顶 · T1'):words('KL off · T2','KL 关闭 · T2');
    observe(words('Illustrative train','示例束列')+' · '+b.id+' / 6',b.target.toUpperCase(),msg,sw.kl);
    $('.xfel-train').querySelectorAll('b').forEach((el,i)=>el.classList.toggle('selected',i+1===b.id));
    process=b.target==='tld'?words('Single-bunch extraction to TLD','单束踢出至 TLD'):b.target==='sase2'?'T1 → SASE2 → T5D':words('SASE1 and SASE3 share the same electron path','SASE1 与 SASE3 共用电子路径');break;
   }
   case 'undulator':process=words('Upper array opened · radiation travels forward','上阵列剖开 · 辐射向前传播');break;
   case 'sase':{const f=clamp(t/24),state=felState(f),frames=solveFEL().filter(a=>a.z<=8*f);observe(words('Microbunching |⟨e⁻ⁱθ⟩|','微聚束因子 |⟨e⁻ⁱθ⟩|'),state.bunching.toFixed(3),words('Radiation wavelength greatly enlarged','辐射波长大幅放大'),state.bunching);$('.xfel-fel-panel b').textContent=words('Relative optical power','相对光功率');$('.xfel-fel-panel small').textContent=words('Coupled 1D FEL · scaled distance','一维耦合 FEL · 缩放距离');$('.xfel-gain').setAttribute('d',frames.map((a,i)=>(i?'L':'M')+(8+a.z/8*182).toFixed(1)+' '+(64-clamp(a.power/1.5)*57).toFixed(1)).join(' '));const dot=$('.xfel-fel-panel circle');dot.setAttribute('cx',8+182*f);dot.setAttribute('cy',64-clamp(state.power/1.5)*57);process=words('Energy modulation → density peaks → coherent gain','能量调制 → 密度峰 → 相干增益');break;}
   case 'separation':process=words('γ stays straight / e⁻ follows T4 to SASE3','光子沿直线 / 电子经 T4 前往 SASE3');break;
   case 'optics':process=words('Aperture → vertical focus → horizontal focus → sample','孔径 → 竖直聚焦 → 水平聚焦 → 样品');break;
   case 'sample':case 'records':{
    const read=frame.stage==='records',state=read?readoutState(t):experimentState(t),addr=state.focus?.pixel;
    const readKey=[key,state.frames,state.hits.length,state.frame,addr?.module,addr?.row,addr?.column].join('/');
    process=read?words('Read stored pixels · ray traced back to sample','读取像素 · 连回样品推断方向'):words('Separate pulse frames · synthetic diffraction','独立脉冲帧 · 合成衍射');
    if(lastReadout!==readKey){
     lastReadout=readKey;
     $('.xfel-record-heading strong').textContent=read?words('Memory cell ','存储单元 ')+(state.frame+1)+' / 352':words('AGIPD · independent frames','AGIPD · 独立探测帧');
     $('.xfel-record-heading small').textContent=read&&addr?words('Synthetic · module ','合成数据 · 模块 ')+(addr.module+1)+' · ('+(addr.column+1)+', '+(addr.row+1)+')':words('Synthetic orientations · no measured data','合成取向 · 非实测数据');
     $('.xfel-frames').innerHTML=[0,1,2].map(i=>{
      const hs=state.hits.filter(h=>h.frame===i);
      return `<figure class="${read&&i===state.frame?'reading':''}"><svg viewBox="0 0 80 80" role="img" aria-label="${words('Synthetic frame','合成探测帧')} ${i+1}">${sensors.map(r=>`<rect x="${40+13*(r.z-r.width/2)}" y="${40-13*(r.y+r.height/2)}" width="${13*r.width}" height="${13*r.height}"/>`).join('')}${hs.map(h=>`<circle cx="${40+h.z*13}" cy="${40-h.y*13}" r="${state.focus===h?3:1.55}"/>`).join('')}</svg><figcaption>${words('Frame','帧')} ${i+1} · ${hs.length?hs.length+' '+words('spots','斑点'):'—'}</figcaption></figure>`;
     }).join('');
    }break;
   }
  }
  $('#xfel-process').textContent=process;if(scene&&!failed)try{scene.update(frame,dt,snapCamera);snapCamera=false;}catch(error){fail(error);}
 }
 language();paint();load();
 return {advance(dt,playing,speed){if(!scene||failed||!playing)return;time=advanceTime(time,dt,true,speed);if(time>=XFEL_DURATION){if(overview)time%=XFEL_DURATION;else{time=XFEL_DURATION;onPause();}}},update:paint,restartIfEnded(){if(time>=XFEL_DURATION){time=0;overview=false;}},dispose(){disposed=true;abort.abort();restore();scene?.dispose();scene=null;}};
}
