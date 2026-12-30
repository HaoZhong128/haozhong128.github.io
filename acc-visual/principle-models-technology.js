// Local principle assemblies. Geometry scales stay fixed as controls change.
import {undulatorRadiationState} from './principle-radiation-state.js';
import {undulatorInterferenceState} from './principle-undulator-interference.js';
import {buildDampingStochastic} from './principle-models-damping.js';
import {bpmDisplayState,feedbackDisplayState,vacuumPressureFraction} from './principle-diagnostic-state.js';
const C={electron:0x008e96,photon:0xb87816,steel:0x8da8bf,dark:0xdce6ef,copper:0xb97d62,blue:0x527fa8,white:0xf5f8fc};
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),clock=t=>clamp(Number.isFinite(t)?t:0,0,24);
const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
function named(o,name){o.name=name;return o;}
function setLine(o,points){o.geometry.setFromPoints(points.map(p=>new o.userData.THREE.Vector3(...p)));o.geometry.computeBoundingSphere();}
function dynamicLine(kit,points,color=C.electron,parent=kit.beam,opacity=.75){const o=kit.line(points,color,parent,opacity);o.userData.THREE=kit.THREE;return o;}
function shell(kit,x,y,z,r,length,color=C.steel,parent=kit.equipment){
  const geometry=new kit.THREE.CylinderGeometry(r,r,length,40,1,true,.75,TAU-1.5);geometry.rotateZ(Math.PI/2);
  const m=new kit.THREE.Mesh(geometry,new kit.THREE.MeshStandardMaterial({color,metalness:.7,roughness:.32,side:kit.THREE.DoubleSide}));
  m.position.set(x,y,z);parent.add(m);return m;
}
function flange(kit,x,r=1.25){return shell(kit,x,0,0,r,.13,C.copper);}
function feet(kit,x,z=-.65){kit.box(x,-2,z,.26,2,.35,C.dark);kit.box(x,-3.05,z,1,.12,.85,C.steel);}
function scope(kit,x,y,z,width=3,height=2){kit.box(x,y,z,width,height,.18,C.dark);for(let i=0;i<=4;i++)kit.line([[x-width/2+i*width/4,y-height/2,z+.11],[x-width/2+i*width/4,y+height/2,z+.11]],C.steel,kit.equipment,.45);for(let i=0;i<=4;i++)kit.line([[x-width/2,y-height/2+i*height/4,z+.11],[x+width/2,y-height/2+i*height/4,z+.11]],C.steel,kit.equipment,.45);}

function undulator(kit){
  const radiationLayer=kit.layer('radiation','辐射光子 / 波包'),trailsLayer=kit.layer('trails','电子轨迹');
  const poles=[];for(let i=0;i<24;i++)for(const sign of [-1,1])poles.push(named(kit.box(0,sign*2.7,-.15,.25,.55,1.45,(i+(sign===1?0:1))%2?C.blue:C.copper),'undulator-pole'));
  const rails=[-1,1].map(sign=>kit.box(0,sign*3.15,-.8,1,.22,.35,C.steel));feet(kit,-4,-.9);feet(kit,4,-.9);
  const path=named(dynamicLine(kit,samples(361,()=>[0,0,0]),C.electron,trailsLayer),'undulator-path');
  const electron=named(kit.particles(1,.14,C.electron),'undulator-electron'),photons=named(kit.particles(64,.065,C.photon,radiationLayer),'undulator-photons');
  const waves=Array.from({length:12},(_,i)=>named(dynamicLine(kit,samples(51,()=>[0,0,0]),C.photon,radiationLayer,.55),`undulator-wave-${i}`));
  const sumWave=named(dynamicLine(kit,samples(81,()=>[0,0,0]),C.photon,radiationLayer),'undulator-field-sum');
  sumWave.material.userData.comparisonBeam=true;
  kit.label('观察频率的场和',[8,3.5,0],radiationLayer);
  kit.arrow([5.8,0,-1.2],[1,0,0],1.5,C.electron,kit.layer('velocity','前进方向'));kit.label('开放磁隙 · 交替磁极',[0,3.8,-.6],kit.equipment);
  // The caption explains the gold packets without covering their trajectory.
  const readout=kit.label('',[0,-3.7,0],kit.root,{placement:'readout'});
  return {camera:{position:[1,8,18],target:[0,.1,0]},caption:'一个电子穿过交替磁极并发出前向辐射。右侧独立波形表示观察频率的累计场和：共振时增大，第一谱零点时消失。它是傅里叶分量示意，不是光子轨迹或探测器时间波形。横向放大、空间标尺固定。',update(r,time,options={}){
    const t=clock(time),motion=undulatorRadiationState(r,t),{length,period}=motion,amp=r.amplitudeUm*.42;
    poles.forEach((p,i)=>{p.position.x=-length/2+(Math.floor(i/2)+.5)*length/24;p.scale.x=length/24/.25*.82;});rails.forEach(p=>p.scale.x=length+.4);
    const trajectory=x=>Math.abs(x)<=length/2?amp*Math.sin((x+length/2)/period*TAU):0;
    setLine(path,samples(361,u=>{const x=-6+u*12;return[x,trajectory(x),0];}));path.visible=options.trails!==false;
    const ex=motion.x;kit.setParticles(electron,[[ex,motion.displacement*.42,0]]);
    const points=[];
    waves.forEach((wave,i)=>{const packet=motion.packets.find(p=>p.id===i);
      wave.visible=!!packet;
      if(packet){setLine(wave,packet.points.map(([x,y])=>[x,y*.42,.25]));points.push(...packet.photons.map(([x,y])=>[x,y*.42,.25]));}
      else setLine(wave,samples(51,()=>[0,0,0]));
    });kit.setParticles(photons,points);
    const sum=undulatorInterferenceState(r,t);sumWave.visible=sum.count>0;
    setLine(sumWave,samples(81,u=>[6.5+3*u,1.2/12*(sum.real*Math.sin(u*TAU*3)-sum.imag*Math.cos(u*TAU*3)),0]));
    readout.text=`λ₁ = ${r.wavelengthNm.toFixed(3)} nm · n = ${sum.count}/12 · Eγ = ${sum.energyKeV.toFixed(3)} keV · |S|² = ${sum.intensity.toFixed(2)}`;
  }};
}

function bpm(kit){
  const signalLayer=kit.layer('signals','四路电极信号'),errorLayer=kit.layer('readout-error','读数误差');
  shell(kit,0,0,0,1.55,3.5);[-1.85,1.85].forEach(x=>flange(kit,x,1.7));feet(kit,-1.5,-.6);feet(kit,1.5,-.6);
  const electrodeColors=[C.electron,C.photon,C.blue,C.copper],electrodes=[],bars=[];
  const positions=[[0,0,1.35],[0,0,-1.35],[0,1.35,0],[0,-1.35,0]];
  positions.forEach((p,i)=>{const e=kit.box(...p,.7,i<2?.65:.18,i<2?.18:.65,electrodeColors[i]);electrodes.push(e);kit.pipe([p,[2.4+i*.35,p[1],p[2]],[3.6+i*.5,2.2,0]],.035,electrodeColors[i]);bars.push(named(kit.box(3.9+i*.6,1,0,.28,1,.24,electrodeColors[i],signalLayer),`bpm-signal-${i}`));});
  scope(kit,4.8,1.5,-.25,3.1,3.1);const electrons=named(kit.particles(32,.07,C.electron),'bpm-electrons');
  const track=dynamicLine(kit,samples(81,()=>[0,0,0]),C.electron,kit.layer('trails','电子轨迹'));const error=named(kit.particles(1,.12,C.photon,errorLayer),'bpm-error-inset');
  scope(kit,-4.1,1,-.1,2.5,2.5);kit.label('读数误差 ×20',[-4.1,2.8,0],errorLayer);kit.label('R / L / T / B',[4.8,3.5,0],signalLayer);kit.label('四按钮电极 · 开放管壁',[0,-2.8,0],kit.equipment);const readout=kit.label('',[0,4.4,0],kit.root,{placement:'readout'});
  return{camera:{position:[-7,7,16],target:[0,.5,0]},caption:'青色束团通过四按钮电极，位置改变四路幅度；右侧立柱以固定 0–1.5 a.u. 标尺显示即时信号，随束团经过而起落。左侧金色点把读数误差放大 20 倍。束管孔径半径 20 mm。',update(r,time,options={}){
    const t=clock(time),y=r.params.y/20*1.35,z=r.params.x/20*1.35;
    const points=Array.from({length:32},(_,i)=>[-4+t/3+(i-16)*.018,y+.035*Math.sin(i*2.4),z+.035*Math.cos(i*2.4)]);kit.setParticles(electrons,points);
    setLine(track,samples(81,u=>[-4+8*u,y,z]));track.visible=options.trails!==false;
    const signal=bpmDisplayState(r,t);
    bars.forEach((b,i)=>{b.scale.y=signal.signals[i]*1.55;b.position.y=.1+b.scale.y*.5;electrodes[i].material.emissive.setHex(electrodeColors[i]);electrodes[i].material.emissiveIntensity=signal.signals[i]*.18;});
    kit.setParticles(error,[[-4.1+(r.measured.x-r.params.x)*20*.12,1+(r.measured.y-r.params.y)*20*.12,.2]]);
    readout.text=`x = ${r.params.x.toFixed(1)} mm，y = ${r.params.y.toFixed(1)} mm  |  读数 (${r.measured.x.toFixed(3)}, ${r.measured.y.toFixed(3)}) mm`;
  }};
}

function vacuum(kit){
  const gasLayer=kit.layer('gas','残余气体 / 抽气方向'),pressureLayer=kit.layer('pressure','压力分布');
  const body=named(shell(kit,0,0,0,1.15,10),'vacuum-shell');const flanges=[-5,-2.5,0,2.5,5].map(x=>flange(kit,x));
  const pumps=[];for(const x of [-4.65,4.65]){kit.cylinder(x,-1.3,0,.22,1,C.steel);pumps.push(kit.cylinder(x,-2.2,0,.65,1.1,C.steel));kit.cylinder(x,-2.85,0,.8,.15,C.copper);feet(kit,x,-.5);for(let i=0;i<6;i++)kit.box(x-.55+i*.22,-2.2,.56,.05,.7,.14,C.copper);}
  const molecules=named(kit.particles(240,.045,C.blue,gasLayer),'vacuum-molecules'),electrons=named(kit.particles(48,.065,C.electron),'vacuum-electrons');
  const pressure=dynamicLine(kit,samples(101,()=>[0,0,0]),C.photon,pressureLayer),beamline=dynamicLine(kit,[[-5,0,0],[5,0,0]],C.electron,kit.layer('trails','电子轨迹'));
  const arrows=[-1,1].map(sign=>kit.arrow([sign*2,-.7,.2],[sign,0,0],1.6,C.blue,gasLayer));
  kit.label('双端分子泵',[0,-3.5,0],kit.equipment);kit.label('金线：压力（对数固定标尺）',[0,3.7,0],pressureLayer);const readout=kit.label('',[0,4.5,0],kit.root,{placement:'readout'});
  return{camera:{position:[0,7,17],target:[0,0,0]},caption:'开放真空管里，青色电子沿轴传播，蓝色气体分子流向两端泵。流导改变管径（固定长度、同气种 C∝r³ 示意）；气载与抽速共同改变分子数量及金色压力曲线。压力标尺固定为 10⁻⁹–10⁻⁴ Pa。',update(r,time,options={}){
    const t=clock(time),radius=.72*Math.cbrt(r.params.conductance/100);body.scale.y=radius/1.15;body.scale.z=radius/1.15;flanges.forEach(f=>{f.scale.y=radius/1.15;f.scale.z=radius/1.15;});
    const density=clamp(vacuumPressureFraction(r.peakPressure),0,1),count=Math.round(8+density*225),points=[];
    for(let i=0;i<count;i++){const sign=i%2?1:-1,u=((i*.61803398875+t*.022)%1),x=sign*u*4.9,angle=i*2.39996+t*(i%3+.5),rr=radius*(.25+.65*((i*.317)%1));points.push([x,rr*Math.sin(angle),rr*Math.cos(angle)]);}kit.setParticles(molecules,points);
    kit.setParticles(electrons,Array.from({length:48},(_,i)=>[-5+((t/24+i/48)%1)*10,.035*Math.sin(i*2.4),.035*Math.cos(i*2.4)]));
    setLine(pressure,r.profile.map(p=>[-5+p.z,1.3+clamp(vacuumPressureFraction(p.pressure),0,1)*2,0]));beamline.visible=options.trails!==false;
    pumps.forEach(p=>p.material.emissive.setRGB(0,r.params.pumpSpeed/3000,r.params.pumpSpeed/4500));arrows.forEach(a=>a.setLength(.6+1.4*r.params.pumpSpeed/1000,.25,.14));
    readout.text=`P中央 = ${r.peakPressure.toExponential(2)} Pa  |  P泵口 = ${r.pumpPressure.toExponential(2)} Pa`;
  }};
}

function feedback(kit){
  const signalLayer=kit.layer('signals','测量缓存与所选读数');
  [-4,0,4].forEach(x=>{shell(kit,x,0,0,.68,1.6,x===0?C.copper:C.steel);flange(kit,x-.85,.8);flange(kit,x+.85,.8);feet(kit,x,-.4);});
  for(const sign of [-1,1])kit.box(0,sign*1.05,-.2,1.3,.45,.9,C.blue);
  const controller=kit.box(0,3.1,-1.35,6,2.1,.12,C.white,kit.equipment,{metalness:0,roughness:.9});
  for(let i=0;i<6;i++)kit.line([[2.5-i,2.25,-1.27],[2.5-i,3.95,-1.27]],C.steel,kit.equipment,.45);
  kit.line([[-3,3.1,-1.26],[3,3.1,-1.26]],C.steel,kit.equipment,.7);
  kit.line([[4,0,0],[4,3.1,-1],[3,3.1,-1]],C.blue,kit.equipment,.8);
  const history=Array.from({length:6},(_,i)=>{const bar=named(kit.box(2.5-i,3.1,-.9,.35,1,.1,C.electron,signalLayer),`feedback-history-${i}`);bar.material.userData.comparisonBeam=true;return bar;});
  const selection=named(kit.line([[-.43,2.2,0],[.43,2.2,0],[.43,4,0],[-.43,4,0],[-.43,2.2,0]],C.photon,signalLayer,1),'feedback-selected-measurement');selection.material.userData.comparisonBeam=true;
  const selectedLink=named(dynamicLine(kit,[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],C.photon,signalLayer,.7),'feedback-selected-link');selectedLink.material.userData.comparisonBeam=true;
  const path=dynamicLine(kit,samples(121,()=>[0,0,0]),C.electron,kit.layer('trails','闭环电子轨迹')),open=dynamicLine(kit,samples(121,()=>[0,0,0]),C.photon,kit.layer('reference','开环参考轨迹'),.5);
  const electrons=named(kit.particles(64,.075,C.electron),'feedback-electrons');
  const kick=kit.arrow([0,0,.25],[0,1,0],.5,C.copper,kit.layer('force','当前已用校正')),readout=kit.label('',[0,-3.9,0],kit.root,{placement:'readout'});kit.label('当前校正磁铁',[0,-2.8,.2],kit.equipment);kit.label('测量缓存：旧 ← 新',[0,4.6,-1],signalLayer);kit.label('BPM',[4,-1.1,0],kit.equipment);
  let lastResult,lastIndex,lastColumn;
  const number=v=>Math.abs(v)<1e4?v.toFixed(3):v.toExponential(2);
  return{camera:{position:[1,8,17],target:[0,.4,0]},caption:'缓存从右到左为 n 至 n−5，框选延迟 d 对应的旧测量；连线表示由它计算下一步校正，当前磁铁仍施加 uₙ。空白格表示初始零历史。缓存固定 ±2 mm、轨道 ±10 mm，越界只截示，读数保留实际值；A/B 柱并排分色。',update(r,time,options={}){
    const t=clock(time),s=feedbackDisplayState(r,t),state=s.current,scale=.24,limit=10,column=options.compare?(r===options.compare?-.7:-1.05):-.9,dx=options.compare?(r===options.compare?.22:-.22):0;
    const spatial=(x,value)=>clamp(value,-limit,limit)*scale*(.35+.65*(x+6)/12);
    setLine(path,samples(121,u=>{const x=-6+u*12;return[x,spatial(x,state.closed),0];}));setLine(open,samples(121,u=>{const x=-6+u*12;return[x,spatial(x,state.open),.12];}));path.visible=options.trails!==false;open.visible=options.trails!==false;
    kit.setParticles(electrons,Array.from({length:64},(_,i)=>{const x=-6+((t/24+i/64)%1)*12;return[x,spatial(x,state.closed)+.03*Math.sin(i*2.4),.03*Math.cos(i*2.4)];}));
    if(lastResult!==r||lastIndex!==s.index||lastColumn!==column){
      history.forEach((bar,i)=>{const sample=s.queue[i],height=clamp(sample.value,-2,2)*.4;bar.visible=sample.available;bar.scale.set(options.compare?.75:1,Math.max(.025,Math.abs(height)),1);bar.position.set(2.5-i+dx,3.1+height/2,column);});
      selection.position.set(2.5-r.params.delay+dx,0,column);selection.scale.x=options.compare?.48:1;const points=[[selection.position.x,2.2,column],[-3.4,2.2,column],[-3.4,.8,column],[0,.8,.25]],positions=selectedLink.geometry.attributes.position;points.forEach((p,i)=>positions.setXYZ(i,...p));positions.needsUpdate=true;selectedLink.geometry.computeBoundingSphere();
      lastResult=r;lastIndex=s.index;lastColumn=column;
    }
    kick.setDirection(new kit.THREE.Vector3(0,state.correction<0?-1:1,0));kick.setLength(.15+Math.min(2,Math.abs(state.correction)*scale),.25,.14);controller.material.emissive.setHex(r.stability==='unstable'?C.copper:C.electron);controller.material.emissiveIntensity=.08+r.params.gain*.12;
    const clipped=Math.abs(state.closed)>limit;readout.text=`n${s.index} · y ${number(state.closed)} · u ${number(state.correction)} mm${clipped?'（超量程）':''}\n${s.measurementAvailable?`取 n${s.measurementIndex}（${s.age.toFixed(1)} s 前）`:'取初始零历史'} · y ${number(s.measurement)} mm\nΔu ${number(s.increment)} → u${s.nextIndex} ${number(s.nextCorrection)} mm`;
  }};
}

export function buildTechnologyPrinciple(id,kit){
  if(id==='undulator')return undulator(kit);
  if(id==='radiation-damping')return buildDampingStochastic(kit);
  if(id==='bpm')return bpm(kit);
  if(id==='vacuum')return vacuum(kit);
  if(id==='feedback')return feedback(kit);
  return null;
}
