import {clamp,ease,lerp,mix,unit,TAU} from './sac-time.js';
import {bl1Line as path,bl1First as A,bl1Second as B,softModules,scssU,switchEntry} from './sac-feed-orbit.js';
import {chart,line,dot,label,teal,violet,orange,blue} from './facility-chart.js';
const K=2.1,gamma=780/.51099895,period=.018,half=259*period/2;
const wave=(E,k)=>.5*period*1e9*(1+.5*k*k)/((E/.51099895)**2);
const gap=wave(780,K),photon=1239.841984/gap;
export const softOrbit=x=>{
 const m=scssU.find(c=>Math.abs(x-c)<=half);
 if(!m)return 0;
 return K/gamma*period/TAU*(1-Math.cos(TAU*(x-m+half)/period));
};
export const softEnergy=x=>.5+softModules.reduce((e,m,i)=>e+(i===0?48.5:146.2)*m.cols.reduce((v,c)=>v+clamp((x-c.a)/c.L)*.5,0),0);
export const softWidth=x=>10-9.2*ease(x,A.a,A.b)-.3*ease(x,B.a,B.b);
const diag=switchEntry.direction,side=unit([-.23,.317,1]),over=unit([-.109,1,.206]);
const frames=[
 ['start',382,2.2,diag],
 ['source',387,.264,diag,13],['gate',387.881,.214,side,1.02],['bunch',389.99,.497,diag,2.38],
 ['rf',398.7,3.82,diag,7.78],['cut',A.mid,.483,over,2.44],['off',418.6,4.94,diag,18.2],
 ['compress',B.b,4.93,over,5.44],['crest',435.09,4.41,diag,10.9],['drift',579.04,6.17,diag,107],
 ['array',scssU[0]-half+.422,.104,over,4.8],['wave',scssU[0]-half+.625,.171,over,.247],
 ['train',scssU[2]+half,3.97,diag,12.9],['split',600.68,4.84,side,6.2],['return',382,2.2,diag,276]
];
export const softStages=frames.slice(1).map(([k])=>'soft-'+k);
const zoom=(a,b,t)=>a*(b/a)**t;
export function softState(id,f){
 const i=softStages.indexOf(id);if(i<0)return null;
 f=clamp(f);const u=ease(f),a=frames[i],b=frames[i+1],high=Math.max(a[2],b[2],b[4]);
 const q=ease(f,clamp(.074*Math.log(high/a[2]),0,.36),1-clamp(.074*Math.log(high/b[2]),0,.36));
 const distance=zoom(zoom(a[2],high,ease(f,0,.405)),b[2],ease(f,.595,1));
 const direction=unit(mix(unit(mix(a[3],b[3],u)),over,ease(distance,16,105)));
 const x=i===0?387:i===13?a[1]:lerp(a[1],b[1],q);
 const point=path.local(x,softOrbit(x)*740),focus=i===0?mix(switchEntry.focus,point,q):i===13?mix(point,switchEntry.focus,q):point;
 const n=scssU.reduce((v,c)=>v+259*clamp((x-c+half)/(2*half)),0);
 return {p:path,x,point,focus,direction,distance,i,f,q,u,key:b[0],id,stage:id,E:softEnergy(x),span:softWidth(x),n,gap,photon};
}
const rows=[
 ['A second electron gun','第二支电子枪','Look across the hall. SCSS+ has its own cathode and can feed BL1 while the main linac serves BL2 and BL3.','镜头移到大厅另一侧。SCSS+ 有独立阴极，主直线向 BL2、BL3 供束时，BL1 也可以同时运行。','SCSS+'],
 ['Select the middle','切出脉冲中心','The plates sweep the long pulse across an aperture. Only the central nanosecond passes.','偏转板让长脉冲扫过小孔，只有中间约一纳秒的电子穿过。','1 ns'],
 ['Catch up in a drift','漂移中的追赶','A 238 MHz cavity gives the tail more speed. After a 476 MHz booster and a drift, the pulse is about ten picoseconds wide.','238 MHz 预聚束腔使束尾更快。经过 476 MHz 提升腔和漂移段后，脉宽缩到约十皮秒。','238 / 476 MHz'],
 ['Set a slope in S-band','S 波段建立能量斜率','Two sections raise the energy to 49 MeV. The tail gets an extra push so its path through the first chicane will be shorter.','两根加速管将能量提升到 49 MeV。束尾获得较多能量，在第一组磁压缩器中走较短的路径。','49 MeV'],
 ['Trim both ends','裁掉首尾','Where dispersion is largest, an energy slit intercepts both extremes. About 0.2 nC continues.','色散较大的位置设有能量狭缝，拦下能量偏差最大的首尾部分，约 0.2 nC 继续前进。','0.2 nC'],
 ['Three units off crest','前三组偏离波峰','BC1 leaves a pulse about 0.8 ps wide. Three C-band units rebuild the energy slope for a second compression.','BC1 后脉宽约 0.8 ps。前三组 C 波段单元重新建立能量斜率，为第二次压缩做准备。','3 × 2'],
 ['A second shortcut','第二次压缩','Follow the two ends through BC2. The estimated width after compression is 0.5 ps. That value comes from a simulation.','跟随首尾通过 BC2。压缩后的脉宽约为 0.5 ps，来自粒子跟踪模拟。','≈ 0.5 ps'],
 ['The last two units','最后两组加速单元','The last four tubes run near the RF crest. This example ends at 780 MeV.','最后四根加速管在波峰附近运行。本例的电子能量升到 780 MeV。','780 MeV'],
 ['A long transport section','长距离漂移','Reserved space separates the compact accelerator and the first undulator. Lenses refocus the beam without raising its energy.','紧凑直线和首台波荡器之间留有扩展空间，沿途的磁透镜反复聚焦，束流能量保持不变。','≈ 140 m'],
 ['An 18 mm magnetic period','18 毫米的磁周期','The upper poles lift out of view. Each pair of opposite fields completes one horizontal oscillation.','剖开上磁极后，可以看到电子每经过一对反向磁场便完成一次水平摆动。','18 mm'],
 ['Why soft X-rays?','为什么是软 X 射线？','Hold K at 2.1. At 780 MeV the on-axis wavelength is about 12.4 nm. Raising the energy would shorten it.','固定 K 为 2.1，780 MeV 电子产生的轴上基频波长约 12.4 nm。增大电子能量，波长会缩短。','≈ 100 eV'],
 ['Three in-vacuum modules','三段真空内波荡器','Only the magnetic sections add periods. Across the three units the count reaches 777. The beam drifts in each break.','三组磁阵列合计 777 个磁周期。电子经过段间漂移空间时，磁周期计数保持不变。','777'],
 ['A windowless outlet','无窗光口','Electrons bend down to a stop. Soft X-rays continue straight in vacuum to avoid absorption.','电子向下偏转进入吸收体。软 X 射线沿直线进入无窗真空束管，减少吸收。','BL1'],
 ['Back at the selector','回到主直线开关','The BL1 pulse continues downstream. The next pulse at the main switch heads to BL2. Watch the separate tracks.','BL1 的光脉冲继续向下游传播。镜头回到主直线开关，即将偏转的另一发电子将进入 BL2。','BL2']
];
export const softText=Object.fromEntries(rows.map((r,j)=>[softStages[j],r]));
export function softReading(id,s,l){
 const {i,x,E,gap,photon,n}=s;
 if(i===0||i===13)return [[l('Line','支路'),'BL1'],[l('Source','电子源'),'SCSS+'],[l('Gun voltage','枪压'),'500 kV']];
 if(i===1||i===2)return [[l('Selection','切束'),'1 ns'],[l('Buncher','聚束腔'),'238 MHz'],[l('Booster','提升腔'),'476 MHz']];
 if(i>8)return [[l('Periods','磁周期'),Math.floor(n+1e-7)+' / 777'],[l('Wavelength','波长'),gap.toFixed(2)+' nm'],[l('Photon energy','光子能量'),photon.toFixed(1)+' eV']];
 return [[l('From source','距电子枪'),(x-387).toFixed(1)+' m'],[l('Energy','能量'),E.toFixed(1)+' MeV'],[l('Pulse width','脉宽'),s.span.toFixed(2)+' ps']];
}
export function softPlot(id,s,lang){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const [en,zh,e,z]=softText[id];let svg='',note;
 const {i,x,n}=s;
 if(i===0||i===13){
  svg=line([[55,66],[270,66],[385,101],[635,101]],blue,4)+line([[270,66],[635,66]],blue,4)+line([[302,158],[635,158]],teal,4)+label(178,48,'SACLA',blue)+label(369,185,'SCSS+',teal);
  [158,101,66].forEach((y,j)=>svg+=label(666,y+5,'BL'+(j+1)));
  svg+=dot(302+320*s.u,158,teal)+dot(60+198*s.u,66,blue);
  note=l('Separate sources. Positions and times are illustrative.','两路独立电子源，站位与时序为示意。');
 }else if(i<3){
  const c=chart([-2,-1,0,1,2],[0,.5,1],'ns',l('Transmission','透过率')),fn=t=>clamp(10*(.55-Math.abs(t))),t=4*s.u-2;
  svg=c.svg+c.curve(fn,teal)+c.cursor(t,fn(t),orange);
  note=l('Idealized chopper transmission. The opening spans 1 ns.','切束器的理想透过率，通行时间窗宽 1 ns。');
 }else if(i===4||i===6){
  const m=i===4?A:B,a=m.a-1,b=m.b+1,c=chart([0,25,50,75,100],i===4?[0,5,10]:[.4,.6,.8],'%',l('Width / ps','脉宽 / ps')),fn=t=>softWidth(lerp(a,b,t/100)),t=100*clamp((x-a)/(b-a));
  svg=c.svg+c.curve(fn,violet)+c.cursor(t,fn(t));
  note=l('Illustrative compression between reported widths. The last width is an estimate.','按公开脉宽插值。末段宽度取模拟估计值。');
 }else if(i<=8){
  const c=chart([0,10,20,30,40,50],[0,200,400,600,800],'m','MeV'),fn=t=>softEnergy(387+t),t=clamp(x-387,0,50);
  svg=c.svg+c.curve(fn,blue,2.5,453)+c.cursor(t,fn(t));
  note=l('The first 50 m. Gains between measured endpoints are interpolated.','前 50 米加速段，中间各站增能按示例插值。');
 }else if(i<=10){
  const c=chart([500,600,700,800],[10,20,30,40],'MeV','nm'),fn=t=>wave(t,K);
  svg=c.svg+c.curve(fn,teal)+c.cursor(780,gap,orange);
  note=l('K = 2.1 held fixed. The marker is the 780 MeV example.','固定 K = 2.1，标记对应 780 MeV 示例。');
 }else{
  const c=chart([0,4,8,12,16,20],[0,259,518,777],'m',l('Periods','磁周期')),fn=t=>scssU.reduce((v,b)=>v+259*clamp((t+578-b+half)/(2*half)),0);
  svg=c.svg+c.curve(fn,teal)+c.cursor(clamp(x-578,0,20),n,orange);
  note=l('The horizontal axis starts just before the first module.','横轴起点在第一段磁阵列前。');
 }
 return {svg,title:l(en,zh),description:l(e,z),note};
}
