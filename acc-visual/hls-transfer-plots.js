import {chart,line,dot,label,navy,teal,orange,blue,grey,violet} from './facility-chart.js';
import {sub,rad} from './hls-time.js';
import {transfer,analysis,straight,sep,scan,imagePoint,lateral,BPM3,dispersion,energyOffset,envelope} from './hls-transfer.js';
const project=(p,u)=>p.reduce((v,x,i)=>v+x*u[i],0);
const foil=analysis.at(analysis.C),axis=lateral(analysis,analysis.C);
const spot=scan.map(item=>{
 const p=sub(imagePoint(item),foil);
 return [1000*project(p,axis),1000*p[1]];
});
const guide=(a,x)=>line([[a.X(x),39],[a.X(x),193]],navy,1.35,'4 4');
const planOrigin=transfer.at(0);
const planar=(a,p)=>[a.X(p[0]-planOrigin[0]),a.Y(planOrigin[2]-p[2])];
export function transferPlot(id,s,lang='en'){
 if(!s)return null;
 const l=(en,zh)=>lang==='zh'?zh:en;
 const metre=l('Path length from SM / m','自 SM 起路程 / m');
 const card=(a,body,title,description,note)=>({title,description,note,svg:'<g class="hls-axes">'+a.svg+'</g>'+body});
 if(id==='choosePath'||id==='route'){
  const a=chart([0,1,2,3,4,5,6],[-1.5,-.75,0,.75,1.5],l('Along the linac axis / m','沿直线轴投影 / m'),l('Offset in plan view / m','俯视图横向偏移 / m'));
  const shot=id==='choosePath'?analysis:transfer;
  let body='';
  for(const [r,c,name]of [[analysis,violet,'OTR'],[straight,navy,l('Straight','直通')],[transfer,blue,'BM1']]){
   const pts=Array.from({length:84},(_,j)=>planar(a,r.at(5.68*j/83)));
   const [x,y]=pts.at(-1);
   body+=line(pts,r===shot?c:grey,r===shot?3:2)+label(x+6,y+4,name,c,'start');
  }
  if(s.point)body+=dot(...planar(a,s.point),orange,6);
  return card(a,body,id==='choosePath'?l('Select the spectrometer','选择能谱分析支线'):l('Select the injection line','选择注入输运线'),
   l('The orange dot marks a pulse in flight. Grey lines are empty. The plot exaggerates the transverse scale so the three exits are easy to distinguish.','橙点代表正在飞行的一发束流。灰线表示空支路。图中横向偏移已放大，便于区分三个出口。'),
   l('Fitted switch geometry','开关磁铁几何拟合'));
 }
 if(id==='analyse'){
  const a=chart([1,2,3,4,5,6,7,8],[0,2,4,6,8,10],metre,l('Bend after SM / °','离开 SM 后的累计偏角 / °'));
  const heading=x=>{const d=analysis.dir(x);return Math.atan2(d[2],d[0])/rad;};
  const turn=x=>heading(1)-heading(x);
  return card(a,a.curve(turn,violet)+a.cursor(s.s,turn(s.s),orange),
   l('Two turns of four degrees','两次各转过四度'),
   l('Only the two analysing bends change the reference direction here. The total angle in the readout also includes the fitted SM bend upstream.','图中从离开 SM 开始累计偏角，两次上升对应两块分析弯铁。读数中的模型总偏角还包括上游 SM 的拟合偏转。'),
   l('Illustrative magnet positions','磁铁位置示意'));
 }
 if(id==='otr'){
  const a=chart([-40,-20,0,20,40],[-20,-10,0,10,20],l('Across the foil / mm','靶面水平位置 / mm'),l('Height on foil / mm','靶面竖直位置 / mm'));
  const pixels=spot.slice(0,s.count).map(([x,y])=>dot(a.X(x),a.Y(y),teal,2.9)).join('');
  return card(a,pixels,l('The spot builds up on the foil','光斑在靶面上出现'),
   l('The plot and foil share the same synthetic samples. Points appear gradually to reveal the distribution from one exposure. The two image scales are illustrative.','图中与三维靶面使用同一组模拟采样点。逐点显示的是一次曝光的分布，两个方向的成像尺度均为示意。'),
   l('Synthetic OTR image','合成 OTR 光斑'));
 }
 if(id==='disperse'||id==='achromat'){
  const a=chart([3,4.2,6,8,10.45,12],[-2.5,-1.25,0,1.25,2.5],metre,l('Dispersive offset / mm','色散引起的偏移 / mm'));
  let body=guide(a,s.s);
  for(const [k,c]of [[-1,orange],[0,blue],[1,teal]]){
   const x=t=>k*1.8*dispersion(t);
   body+=a.curve(x,c)+dot(a.X(s.s),a.Y(x(s.s)),c,4.5);
  }
  return card(a,body,id==='disperse'?l('The gap opens at BM1','BM1 后三条轨迹分开'):l('The gap closes at BM2','BM2 后三条轨迹汇合'),
   l('Teal and orange show +0.18% and −0.18% momentum errors, relative to the blue reference. The gap is largest near BPM3. The 3D separation is enlarged.','青绿色和橙色分别表示相对蓝色参考束的 +0.18% 和 −0.18% 动量偏差。在 BPM3 附近，两侧间距最大。三维图已放大间距。'),
   l('Illustrative dispersion','示意色散函数'));
 }
 if(id==='threeBPM'){
  const a=chart([-.2,-.1,0,.1,.2],[-4,-3,-2,-1,0,1,2],l('Reconstructed δ / %','反推相对动量偏差 δ / %'),l('BPM3 position / mm','BPM3 水平位置 / mm'));
  const [x1,x2,x3]=s.bpm,delta=energyOffset(x1,x2,x3),D=dispersion(BPM3);
  const base=x3-1000*D*delta,y=p=>base+10*D*p;
  const body=a.curve(y,blue)+line([[64,a.Y(base)],[648,a.Y(base)]],navy,1.45,'5 4')+
   line([[a.X(100*delta),a.Y(base)],[a.X(100*delta),a.Y(x3)]],orange,3.4)+dot(a.X(100*delta),a.Y(x3),teal,6);
  return card(a,body,l('Subtract the incoming orbit','扣除入射轨道的贡献'),
   l('The dashed line is the BPM3 prediction from BPM1 and BPM2 at δ = 0. The vertical difference gives Dδ. The marker compares successive example pulses with the same entrance orbit.','虚线是用前两只探头预测的零偏差位置。测点与虚线的竖直差值就是 Dδ。移动的点比较入射轨道相同、动量不同的几发示例束流。'),
   l('Simulated BPM readings and optics','模拟探头读数与传输关系'));
 }
 if(id==='match'){
  const a=chart([11,16,21,26,31,37],[0,1,2,3,4],metre,l('RMS beam size / mm','均方根束宽 / mm'));
  let body=guide(a,s.s);
  for(const [j,c]of [[0,blue],[1,orange]]){
   const size=x=>envelope(x)[j];
   body+=a.curve(size,c)+dot(a.X(s.s),a.Y(size(s.s)),c);
  }
  return card(a,body,l('Two widths, one channel','同一条输运线上的两种束宽'),
   l('Blue follows the horizontal width and orange the vertical width. Their minima occur at different positions. Both approach the chosen exit values on this fixed scale.','蓝线表示水平束宽，橙线表示竖直束宽。两者在不同位置达到最小值，随后在同一固定标尺上接近示例设定的出口束宽。'),
   l('Illustrative envelopes','束流包络示意'));
 }
 if(id==='rise'){
  const a=chart([36,38,40,42,44,46,48],[0,.75,1.5,2.25,3],metre,l('Rise above entrance / m','相对入口的高度 / m'));
  return card(a,a.curve(t=>transfer.at(t)[1],blue)+a.cursor(s.s,s.height,orange),
   l('Two opposite bends raise the beam','反向弯转抬高束流'),
   l('The middle section climbs at constant pitch. The top of the curve becomes level again. The 2.9 m rise is estimated from floor elevations.','两块弯铁之间的束流以固定仰角上行，曲线顶端重新变平。模型中的 2.9 米抬升量由地坪高差估算。'),
   l('Approximate height profile','高度剖面示意'));
 }
 if(id==='approach'){
  const a=chart([47,49,51,53,55,56],[0,250,500,750,1000],metre,l('Distance outside straight axis / mm','至注入直节轴线的外侧距离 / mm'));
  const end=sep.at(sep.C),out=lateral(sep,sep.C).map(v=>-v);
  const gap=t=>34+1000*project(sub(t<=transfer.C?transfer.at(t):sep.at(t-transfer.C),end),out);
  const path=Array.from({length:150},(_,j)=>{const t=47+(transfer.C+sep.C-47)*j/149;return [a.X(t),a.Y(gap(t))];});
  return card(a,line(path,blue)+guide(a,transfer.C)+label(a.X(transfer.C)-7,60,l('Septum','隔板'),navy,'end')+a.cursor(s.s,gap(s.s),orange),
   l('Close in from outside','从外侧靠近直节'),
   l('Zero is the extended axis of the injection straight. The orange marker stops upstream of the septum. The blue line continues through the magnet to the model exit offset of 34 mm.','零点对应注入直节轴线的延长线。橙点先停在隔板上游。蓝线继续画出隔板内的路径，模型出口仍有 34 毫米的横向间距。'),
   l('Fitted approach geometry','入射几何拟合'));
 }
 return null;
}
