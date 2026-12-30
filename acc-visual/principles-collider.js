import {beamOverlap,eventSnapshot,eventData,EVENT_STAGES,EVENT_TIMES,BEPC_SOURCE,muonTrack,fittedTrackPoint} from './bepc-physics.js';
const overlapControls=[{key:'sigma',label:'束斑 RMS 尺寸',min:.7,max:1.5,step:.05,value:1,unit:'σ₀'},{key:'offset',label:'横向中心偏移',min:-3,max:3,step:.1,value:0,unit:'σ₀'}];
const eventControls=[{key:'pT',label:'横向动量 pT',min:.6,max:1.8,step:.1,value:1,unit:'GeV/c'},{key:'field',label:'螺线管磁场 B',min:.5,max:1.5,step:.1,value:1,unit:'T'}];
function params(controls,input){return Object.fromEntries(controls.map(c=>{const v=input?.[c.key],n=v==null||v===''||typeof v==='boolean'?NaN:Number(v);return[c.key,Number.isFinite(n)?Math.max(c.min,Math.min(c.max,n)):c.value];}));}
function computeOverlap(input={}){const p=params(overlapControls,input),overlap=beamOverlap(p.sigma,p.offset);return {params:p,overlap,metrics:[{label:'相对重叠亮度',value:overlap,unit:'L₀'},{label:'束斑 RMS 尺寸',value:p.sigma,unit:'σ₀'},{label:'横向中心偏移',value:p.offset,unit:'σ₀'}]};}
function computeEvent(input={}){const p=params(eventControls,input);return {params:p,radius:p.pT/(.299792458*p.field),metrics:[{label:'横向曲率半径',value:p.pT/(.299792458*p.field),unit:'m'},{label:'横向动量 pT',value:p.pT,unit:'GeV/c'},{label:'螺线管磁场 B',value:p.field,unit:'T'}]};}
export const colliderEntries=[{
 id:'collision-overlap',group:'collisions',title:'对撞区与束流重叠',english:'Interaction region & beam overlap',
 summary:'两束粒子在聚焦后相遇；束斑尺寸与中心偏移改变它们的横向重叠。',
 explanation:'对撞概率与两束粒子的空间重叠有关。在束团粒子数和交会频率固定时，压小束斑可以提高亮度，横向偏移会降低重叠。三维模型显示最终聚焦磁铁和穿过彼此的束团，截面图使用固定坐标；改变参数时，束斑会真实地变大、变小或移开。',
 formula:'L / L₀ = (σ₀ / σ)² exp[−d²/(4σ²)]\n等大圆高斯束 · 固定粒子数与频率',
 modelNote:'重叠计算采用等大圆高斯束的正面对撞近似，不含交叉角、沙漏效应、束束力与束团纵向结构。三维交叉角仅用于识别入射与出射路径，明显放大；不参与旁侧重叠公式。σ₀ 是参考尺寸，不是 BEPCⅡ 的真实束斑。绝大部分粒子穿过对方束团，不会整体湮灭。',
 device:'collider',keywords:['对撞','亮度','luminosity','beam overlap','final focus','IP'],sources:[{title:'CERN · Concept of Luminosity',url:'https://cds.cern.ch/record/941318/files/p361.pdf'},{title:'BESⅢ · Design and Construction',url:BEPC_SOURCE}],controls:overlapControls,compute:computeOverlap,
 presets:[{id:'aligned',label:'中心对准',params:{sigma:1,offset:0}},{id:'small',label:'更小束斑',params:{sigma:.7,offset:0}},{id:'offset',label:'偏离中心',params:{sigma:1,offset:2.5}}],
 events:()=>[{id:'approach',label:'束团接近',time:0},{id:'cross',label:'中心交会',time:12},{id:'leave',label:'束团离开',time:24}],
 moment(r,time){return ['束团接近','中心交会','束团离开'][time<10?0:time<=14?1:2];},draw:drawOverlap
},{
 id:'detector-event',group:'collisions',title:'一次对撞怎样变成数据',english:'From a collision to an event',
 summary:'从粒子运动到探测信号，再到触发、原始数据和重建径迹。',
 explanation:'先看蓝色电子和橙色正电子接近，对撞后出现绿色与紫色的缪子对。新粒子穿过探测器留下金色命中点；触发、读出与存储之后，软件仅使用漂移室的测量点拟合圆弧，由曲率推算动量，并在缪子身份假设下推算能量。调大动量，弯曲减弱；调大磁场，弯曲增强。',
 formula:'pT [GeV/c] = 0.2998 |q/e| B [T] R [m]\n磁场不改变粒子的动能',
 modelNote:'合成 μ⁺μ⁻ 事例，非真实 BESⅢ 数据。均匀轴向磁场，示例粒子在横向平面运动，因此 p = pT；对称入射能量随所选缪子动量确定，忽略交叉角。命中点加入固定的小扰动，再执行最小二乘圆拟合，未模拟真实分辨率、散射、能量损失或探测效率。E = √(p² + mμ²)，不是量能器中的沉积能量。外层命中用于示意缪子识别；信号、触发规则和时间均为示意。',
 device:'collider',keywords:['BESIII','探测器','触发','事例重建','DAQ','detector','muon','event reconstruction'],sources:[{title:'BESⅢ · Design and Construction',url:BEPC_SOURCE}],controls:eventControls,compute:computeEvent,
 presets:[{id:'nominal',label:'参考事例',params:{pT:1,field:1}},{id:'soft',label:'较小动量',params:{pT:.6,field:1}},{id:'weak',label:'较弱磁场',params:{pT:1,field:.5}}],events:()=>EVENT_STAGES.map((label,i)=>({id:'event-'+i,label,time:EVENT_TIMES[i]})),moment:(r,time)=>EVENT_STAGES[eventSnapshot(r.params.pT,r.params.field,time).stage],draw:drawEvent
}];
function text(c,s,x,y,color='#71869c',size=11){c.font=`${size}px system-ui,sans-serif`;c.fillStyle=color;c.textAlign='left';c.fillText(s,x,y);}
function line(c,points,color,width=1){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=width;c.stroke();}
function circle(c,x,y,r,color,fill=false){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=color;c.fill();}else{c.strokeStyle=color;c.lineWidth=1.5;c.stroke();}}
export function drawOverlap(c,w,h,r,time,options={}){
 const cx=w*.5,cy=h*.43,unit=Math.min(w*.095,h*.072),p=r.params;
 text(c,'固定截面 · 横向重叠',16,24,'#29455e',13);text(c,'固定坐标 · ±5 σ₀',16,43);
 for(let i=-5;i<=5;i++){line(c,[[cx+i*unit,cy-3*unit],[cx+i*unit,cy+3*unit]],'#e2eaf2');if(i%2===0)text(c,String(i),cx+i*unit-4,cy+3*unit+16,'#8da0b1',10);}
 line(c,[[cx-5*unit,cy],[cx+5*unit,cy]],'#d3dfe9');
 function beam(p,color,side){for(let k=3;k>=1;k--)circle(c,cx+side*p.offset*.5*unit,cy,p.sigma*unit*k/1.5,color,true);}
 beam(p,'#367ee81a',-1);beam(p,'#e56a581a',1);
 circle(c,cx-p.offset*.5*unit,cy,p.sigma*unit,'#367ee8');circle(c,cx+p.offset*.5*unit,cy,p.sigma*unit,'#e56a58');
 if(options.compare){const b=options.compare.params;circle(c,cx-b.offset*.5*unit,cy,b.sigma*unit,'#8350bc');circle(c,cx+b.offset*.5*unit,cy,b.sigma*unit,'#8350bc');}
 const y=h-73; text(c,'相对重叠亮度',16,y,'#365a78',12);c.fillStyle='#e8eef5';c.fillRect(16,y+12,w-32,10);c.fillStyle='#4d8dc0';c.fillRect(16,y+12,(w-32)*Math.min(1,r.overlap/2.1),10);
 text(c,`L / L₀ = ${r.overlap.toFixed(3)}`,16,y+42,'#3676a4',12);if(options.compare)text(c,`B = ${options.compare.overlap.toFixed(3)}`,Math.max(180,w*.6),y+42,'#8350bc',11);
}
export function drawEvent(c,w,h,r,time,options={}){
 const s=eventSnapshot(r.params.pT,r.params.field,time),data=eventData(r.params.pT,r.params.field,time),compact=h<300,cx=w*.5,cy=h*(compact?.35:.39),unit=Math.min(w*.19,(h-(compact?140:155))/4.7);
 text(c,s.stage<2?'入射束流 · 纵向示意':'探测命中 · 横向截面',14,22,'#29455e',12);
 text(c,'e⁻ + e⁺ → μ⁻ + μ⁺',14,43,'#697b91',12);
 if(s.stage<2){
  line(c,[[22,cy],[w-22,cy]],'#b6c8d8',2);
  if(s.stage===0){const d=s.incomingDistance/3.1*(w/2-35);circle(c,cx-d,cy,7,'#2775df',true);circle(c,cx+d,cy,7,'#ed725b',true);text(c,'e⁻',cx-d-7,cy-20,'#2775df',16);text(c,'e⁺',cx+d-7,cy-20,'#ed725b',16);}
  if(s.collisionVisible)circle(c,cx,cy,12+3*Math.sin(time*10),'#f3c975',true);
  if(s.productsVisible){const spread=15+Math.min(1,(time-3.3)/1.2)*20;line(c,[[cx,cy],[cx-spread,cy+20]],'#069b80',2);line(c,[[cx,cy],[cx+spread,cy+20]],'#8854ca',2);circle(c,cx-spread,cy+20,5,'#069b80',true);circle(c,cx+spread,cy+20,5,'#8854ca',true);text(c,'μ⁻',cx-spread-10,cy+43,'#069b80',16);text(c,'μ⁺',cx+spread-10,cy+43,'#8854ca',16);}
 }else{
  for(const [radius,color]of [[.81,'#aac3d6'],[.9,'#81b8af'],[1.25,'#d2b67e'],[1.5,'#c0b4d4'],[1.95,'#9baebe']])circle(c,cx,cy,radius*unit,color);
  function tracks(result,override){const d=eventData(result.params.pT,result.params.field,time);[-1,1].forEach((q,j)=>{const points=Array.from({length:65},(_,i)=>{
   const p=s.reconstructed&&d.fits[j]?fittedTrackPoint(d.fits[j],i/64*1.98*s.fitProgress):muonTrack(q,result.params.pT,result.params.field,i/64*s.travel);return[cx+p[1]*unit,cy-p[2]*unit];
  });line(c,points,override||(q<0?'#069b80':'#8854ca'),2);});}
  if(s.productsVisible||s.reconstructed)tracks(r);
  if(options.compare&&(s.productsVisible||s.reconstructed))tracks(options.compare,'#b477ae');
  for(const hit of s.hits)circle(c,cx+hit.measured[1]*unit,cy-hit.measured[2]*unit,3,'#d29b38',true);
  if(!compact)text(c,'固定坐标 · 单位 m',14,cy+unit*2+20,'#8698aa',10);
 }
 const y=h-104,bw=(w-38)/4;
 for(const [i,id]of ['MDC','TOF','EMC','MUC'].entries()){const x=14+i*(bw+3);c.fillStyle=data.counts[id]?'#fff4dd':'#ecf1f6';c.fillRect(x,y,bw,29);text(c,`${id} ${data.counts[id]}`,x+4,y+18,'#658099',10);}
 if(s.reconstructed){
  data.fits.forEach((fit,i)=>{text(c,`${i?'μ⁺':'μ⁻'}  p = ${fit.pT.toFixed(3)} GeV/c`,14,y+49+i*18,i?'#8854ca':'#069b80',11);text(c,`E ${fit.energy.toFixed(3)} GeV`,w*.57,y+49+i*18,'#536c82',10);});
 }else if(s.stage===5||s.stage===6){
  data.records.slice(0,2).forEach((record,i)=>text(c,`${record.detector} ch${String(record.channel).padStart(2,'0')}  y ${record.position[1].toFixed(3)}  ADC ${record.signal}`,14,y+46+i*17,'#637b90',9));
 }else{
  line(c,[[20,y+46],[w-20,y+46]],'#c9d7e4',2);
  if(s.stage>=3&&s.stage<=6){const start=EVENT_TIMES[s.stage],end=EVENT_TIMES[s.stage+1],f=(time-start)/(end-start);circle(c,20+(w-40)*f,y+46,4,'#d29b38',true);}
  text(c,EVENT_STAGES[s.stage],14,y+70,'#4e6e8a',11);
 }
 text(c,`SIM-0001 · ${data.channels} hits · ${data.tracks} tracks`,14,h-12,'#8497a9',10);
}
