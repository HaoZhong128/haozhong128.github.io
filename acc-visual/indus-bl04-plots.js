import {B,NX,NY,rows,pixels,spots,hue,spectrum,dcm,halfROI,inner,outer} from './indus-bl04.js';
import {chart,line,dot,label,navy,grey,blue,teal,orange,violet} from './facility-chart.js';
import {ease,lerp,clamp} from './indus-time.js';
const pct=x=>Math.round(100*x)+'%';
const at=(a,x,y)=>[a.X(x),a.Y(y)];
const bin=(x,y,w,h,c,alpha=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+alpha+'"/>';
const guide=(a,x,c=navy)=>line([[a.X(x),39],[a.X(x),193]],c,1.2,'4 4');
const axes=a=>'<g class="bl04-axes">'+a.svg+'</g>';
const mapXY=(p,k)=>[54+332*k+p.u*7,32+p.v*7];
const cell=p=>[0,1].map(k=>{
 const [x,y]=mapXY(p,k);
 const fill=k?hue(p):navy,opacity=k?(p.element<0?.7:.24+.76*Math.min(1,p.response/.6)):.07+(1-p.T)*1.5;
 return [fill+' '+(Math.round(64*opacity)/64).toFixed(3),'M'+x+' '+y+'h7v7h-7Z'];
});
const stamps=pixels.map(cell);
function maps(s,l){
 let frame='',data='';
 for(const i of [0,1]){
  const x=54+332*i;
  frame+=label(x+105,21,i?l('Fluorescence','元素荧光'):l('Transmission','透射率'))+bin(x,32,NX*7,NY*7,'#f1f6fa');
  for(let j=0;j<=NX;j+=5)frame+=line([[x+7*j,32],[x+7*j,207]],grey,1);
  for(let j=0;j<=NY;j+=5)frame+=line([[x,32+7*j],[x+NX*7,32+7*j]],grey,1);
 }
 for(const [i,r]of rows.entries())frame+=label(607,54+35*i,r.symbol,r.color,'start');
 frame+=label(159,231,l('Darker · less transmitted','深色 · 透射较弱'))+label(491,231,l('Stronger colour · larger peak','深色 · 峰强较高'));
 // One path per intensity class. Rendering and rewinding use the same ordered prefix.
 const layers=new Map();
 for(let i=0;i<s.written;i++)for(const [key,d]of stamps[i])layers.set(key,(layers.get(key)||'')+d);
 for(const [key,d]of layers){
  const [fill,opacity]=key.split(' ');
  data+='<path fill="'+fill+'" opacity="'+opacity+'" d="'+d+'"/>';
 }
 for(const i of [0,1]){
  const [x,y]=mapXY(s.pixel,i);
  data+='<rect x="'+(x-1)+'" y="'+(y-1)+'" width="9" height="9" fill="none" stroke="#fff" stroke-width="3"/><rect x="'+(x-1)+'" y="'+(y-1)+'" width="9" height="9" fill="none" stroke="#152f48" stroke-width="1.45"/>';
 }
 return axes({svg:frame})+data+label(325,112,s.written+' / 750',navy)+label(325,134,s.line?s.line.toFixed(3)+' keV':'—',hue(s.pixel));
}
export function bl04Plot(id,s,lang='en'){
 if(!s||s.stage!==id)return null;
 const l=(en,zh)=>lang==='zh'?zh:en;
 const {i,f}=s,sim=l('Illustrative geometry','几何示意'),syn=l('Synthetic data','合成数据');
 const card=(a,body,title,description,note=sim)=>({svg:(a?axes(a):'')+body,title,description,note});
 const m=l('Distance from tangent / m','距切点的轴向距离 / m');
 if(i<2){
  const a=chart([0,4.5,9,13.5,18.5],[0,25,50,75,100,110],m,l('Full extent / mm','光带全宽 / mm'));
  return card(a,a.curve(x=>5.5*x,blue)+a.curve(x=>.5*x,teal)+guide(a,s.x)+dot(...at(a,s.x,5.5*s.x),blue)+dot(...at(a,s.x,.5*s.x),teal),
   l('A broad, flat fan','扁平的扇形光束'),l('Blue shows width and teal height. The two grow at different rates because the horizontal acceptance is eleven times the vertical acceptance.','蓝线表示水平宽度，青绿线表示竖直高度。水平接收角是竖直接收角的 11 倍，两者也按不同斜率增大。'),l('Small-angle estimate','小角度近似'));
 }
 if(i===2){
  const a=chart([0,5,10,15,20,25,30],[0,.25,.5,.75,1],l('Photon energy / keV','光子能量 / keV'),l('Relative flux','相对通量'));
  const before=x=>x/5*Math.exp(1-x/5),after=x=>before(x)*Math.exp(-((4.1/Math.max(.1,x))**3));
  const e=1+27*f;
  return card(a,a.curve(before,orange)+a.curve(after,blue)+guide(a,e)+dot(...at(a,e,before(e)),orange)+dot(...at(a,e,after(e)),blue),
   l('Low energies lose more flux','低能部分衰减更多'),l('The gap between incident orange and transmitted blue is largest at low energies. This simplified spectral shape illustrates heat deposition in the foil.','橙色入射谱与蓝色透射谱在低能端相差最大。简化的谱形用来说明铍箔为何会吸热。'),syn);
 }
 if(i===3){
  const a=chart([-1,-.5,0,.5,1],[0,.25,.5,.75,1],'(R − L) / (R + L)',l('Fraction of summed current','占总电流的比例'));
  return card(a,a.curve(x=>(1-x)/2,blue)+a.curve(x=>(1+x)/2,orange)+guide(a,s.offset)+dot(...at(a,s.offset,s.left),blue)+dot(...at(a,s.offset,s.right),orange),
   l('Two opposite currents','相对两侧的电流'),l('Left is blue and right is orange. Their equality marks the centre in this balanced example.','蓝色表示左侧电流，橙色表示右侧电流。这个已平衡的示例中，两者相等时光束居中。'),syn);
 }
 if(i===4||i===9||i===12){
  const max=i===4?60:i===9?8:1.5,z=i===4?6:i===9?2:1;
  const a=chart([-max,-max/2,0,max/2,max],[-z,-z/2,0,z/2,z],l('Horizontal / mm','水平位置 / mm'),l('Vertical / mm','竖直位置 / mm'));
  const w=i===4?s.width:i===9?2+12*s.exitOpen:2-1.4*ease(f,.08,.88),h=i===4?s.height:i===9?1+2*s.exitOpen:1-.4*ease(f,.08,.88);
  const rectangle=(w,h,c,t)=>bin(a.X(-w/2),a.Y(h/2),a.X(w/2)-a.X(-w/2),a.Y(-h/2)-a.Y(h/2),c,t);
  const inc=i===4?[105,10]:i===9?[14,3]:[2,1];
  return card(a,rectangle(...inc,orange,.2)+rectangle(w,h,teal,.86),
   l('The opening defines the footprint','开口限定照射范围'),l('The pale area marks the initial opening. The coloured rectangle follows the current gap. The two axes use different scales.','浅色是初始开口，深色矩形跟随当前开口。水平和竖直方向的坐标比例不同。'));
 }
 if(i===5||i===7||i===8){
  const a=chart([0,50,100,150,200,250,300],[0,5,10,15,20,25,30],l('Distance past crystal 1 / mm','第一晶体下游距离 / mm'),l('Beam height / mm','光束高度 / mm'));
  const x2=1000*(s.x2-B.first),x=i===5?300*f:i===7?clamp((s.x-B.first)/.3)*300:x2;
  const y=i===5?0:25*clamp(x/x2);
  const route=i===5?[[0,0],[300,0]]:[[0,0],[x2,25],[300,25]];
  return card(a,line([at(a,0,25),at(a,300,25)],grey,2,'5 3')+line(route.map(p=>at(a,...p)),blue,3)+dot(...at(a,x,y),orange,5.8),
   i===5?l('Straight through','白光直通'):l('Two parallel axes','入射轴与出射轴平行'),
   i===5?l('The lower path alone carries the white beam. The dashed reference marks the height of the unused monochromatic path.','此刻只有下方直通光路有白光。虚线标出未启用的单色光出口高度。'):l('The horizontal distance between the reflections is 25 mm divided by tan(2θ). Changing this distance keeps the upper ray at a constant height.','两次反射点的水平距离是 25 毫米除以 tan(2θ)。改变这一距离，上方出射光束就能维持固定高度。'),l('Ray geometry','光路几何'));
 }
 if(i===6){
  const a=chart([8,12,16,20,24,28,32,35],[0,4,8,12,16],l('Photon energy / keV','光子能量 / keV'),l('Bragg angle / °','布拉格角 / °'));
  const y=x=>dcm(x).theta*180/Math.PI;
  return card(a,a.curve(y,blue)+a.cursor(12,y(12),teal)+label(630,62,l('Insertion ','晶体升起 ')+pct(s.lift),navy,'end')+bin(465,71,160*ease(f,.1,.84),5,teal),
   l('First-order Bragg reflection','一级布拉格反射'),l('The first setting is 12 keV. On silicon (111), higher photon energy means shorter wavelength and a smaller Bragg angle.','先选择 12 千电子伏。对硅（111）晶面，光子能量越高，波长越短，布拉格角越小。'),l('Bragg law','布拉格定律'));
 }
 if(i===10){
  const a=chart([22.6,22.8,23,23.2,23.45],[0,25,50,75,100,125],m,l('Height / mm','高度 / mm'));
  const bottom=-27.5+s.gate*89;
  return card(a,bin(a.X(B.gate-.1),a.Y(Math.min(125,bottom+80)),a.X(B.gate+.1)-a.X(B.gate-.1),a.Y(Math.max(0,bottom))-a.Y(Math.min(125,bottom+80)),navy,.6)+line([at(a,22.6,25),at(a,s.x,25)],blue,3)+dot(...at(a,s.x,25),orange)+label(630,59,pct(s.gate),navy,'end'),
   l('A physical stop','实体快门'),l('The shutter clears the upper axis before the beam advances to the exit window. The motion is shown in slow time.','快门让出上方光轴后，光束才继续向前到达出口窗。动作时间已放慢。'));
 }
 if(i===11){
  const a=chart([0,.25,.5,.75,1],[0,.25,.5,.75,1],l('Relative time','相对时间'),l('Normalized signal','归一化信号'));
  const signal=x=>.93+.056*Math.cos(ease(x)*2*Math.PI);
  return card(a,a.curve(signal,blue)+a.curve(t=>signal(t)*.57,orange)+a.curve(()=>.57,teal)+a.cursor(f,s.I0,blue),l('Normalize by I₀','用 I₀ 归一化'),l('Incident blue and transmitted orange drift together. Their ratio, shown in teal, stays fixed for an unchanged sample.','蓝色入射信号与橙色透射信号一起波动。样品不变时，青绿色的比值保持稳定。'),syn);
 }
 if(i===13){
  const a=chart([0,1,2,3,4,5],[1,2,3,4,5],l('Spot column from zero','从零开始的列号'),l('Row from the top','自上而下的排号'));
  const Y=v=>a.Y(6-v);
  // Keep Mo at the top, including the tick labels.
  const chartHead=a.svg.replace(/(<text x="55"[^>]*>)([1-5])(<\/text>)/g,(_,p,n,q)=>p+(6-Number(n))+q);
  const body=spots.map(p=>dot(a.X(p.j),Y(p.i+1),rows[p.i].color,5+p.percent*13)).join('')+guide(a,5*(1-f));
  return card({svg:chartHead},body,l('A known test pattern','已知组成的测试样品'),l('Marker size represents model concentration. From top to bottom the rows are Mo, Ni, Fe, Cu and Zn. Two rows have five spots.','标记大小表示示例浓度。自上而下是钼、镍、铁、铜、锌，其中两排各有五个圆斑。'),syn);
 }
 if(i===14){
  const a=chart([0,.25,.5,.75,1],[0,25,50,75,100],l('Fraction of one dwell','一次停留的时间占比'),l('Accumulated signal / relative units','累积信号 / 相对单位'));
  const n=s.pixel.T*100,k=s.pixel.windows[0];
  return card(a,a.curve(x=>n*x,blue)+a.curve(x=>k*x,violet)+guide(a,s.dwell)+dot(...at(a,s.dwell,n*s.dwell),blue)+dot(...at(a,s.dwell,k*s.dwell),violet),
   l('One time window','共用采集时段'),l('Blue is the forward signal. Violet is the Mo peak response. Both accumulate over the same dwell on separate relative scales.','蓝色是前向透射信号，紫色是钼峰响应。二者在同一时段累积，分别按相对单位表示。'),syn);
 }
 if(i===15){
  const a=chart([0,.3,.6,.9,1.2,1.5],[0,.25,.5,.75,1],'Σμt','I / I₀'),x=s.pixel.tau*s.arrival;
  return card(a,a.curve(x=>Math.exp(-x),blue)+a.cursor(x,Math.exp(-x),orange),l('Exponential attenuation','指数衰减'),l('The point follows a model ray through the material. At the far surface the transmission is exp(−Σμt).','标记表示光线穿过材料的过程。到达背面时，透射率为 exp(−Σμt)。'),syn);
 }
 if(i===16){
  const a=chart([0,50,100,150,200,250],[-200,-150,-100,-50,0],l('Forward distance / mm','前向距离 / mm'),l('Side distance / mm','侧向距离 / mm'));
  return card(a,line([at(a,0,0),at(a,216,0)],blue,3)+line([at(a,0,0),at(a,0,-182)],violet,3)+dot(...at(a,0,-182*s.arrival),violet)+dot(...at(a,216*s.arrival,0),blue)+label(128,87,'90°'),
   l('Two collection directions','两个探测方向'),l('The camera lies ahead of the sample. The violet marker follows a fluorescence photon along one accepted direction out of many possible directions.','相机位于样品正前方。荧光可向许多方向发射，紫点跟踪沿侧向探测器接收方向飞行的一颗光子。'));
 }
 if(i===18||i===19||i===22)return card(null,maps(s,l),
  i===22?l('One address in two images','对照两幅图的同一坐标'):l('Write both images together','同步写入两幅图'),
  l('The outlined squares share the same address. Pale grid cells are unrecorded. A coloured fluorescence pixel identifies the strongest line above background.','两个方框对应同一坐标。浅色网格还未记录。荧光图用背景之上最强特征线的颜色标记像素。'),syn);
 const a=chart([5,7,9,11,13,15,17,19],[0,25,50,75,100],l('Fluorescence energy / keV','荧光光子能量 / keV'),l('Relative peak response','相对峰强'));
 const p=s.pixel,c=hue(p),gain=i===17?ease(f,.08,.94):1;
 let body=rows.map(r=>line([at(a,r.line,0),at(a,r.line,100)],r.color,1,'3 5')).join('');
 const band=(x,y,col)=>bin(a.X(s.line+x),a.Y(100),a.X(s.line+y)-a.X(s.line+x),a.Y(0)-a.Y(100),col,.23);
 body+=band(-outer,-inner,orange)+band(-halfROI,halfROI,c)+band(inner,outer,orange);
 body+=a.curve(E=>gain*spectrum(p,E),c,2.7,445)+dot(...at(a,s.line,gain*spectrum(p,s.line)),c,4)+label(a.X(s.line)+(s.line>13?-15:15),61,rows[p.element].symbol+' '+s.line.toFixed(3)+' keV',c,s.line>13?'end':'start');
 return card(a,body,i===21?l('Compare Zn peak heights','比较锌峰高度'):l('Find the characteristic peak','识别特征峰位'),
  l('The central band collects the peak. Subtract the background estimated from the orange sidebands. A window must exceed the model threshold to colour a pixel.','中央色带积累峰区信号。橙色侧带估计每道背景，扣除后还要超过示例阈值，才给对应像素着色。'),syn);
}
