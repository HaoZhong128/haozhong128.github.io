import {chart,teal,orange,violet,blue,navy,grey,hot,label,dot,line} from './facility-chart.js';
import {U5 as G,MOTT as F,endPort,analyzer,spread} from './tls-end.js';
const out=(title,description,note,svg)=>({title,description,note,svg});
const seg=(a,x,y,r,q,c,w=2,d='none')=>line([[a.X(x),a.Y(y)],[a.X(r),a.Y(q)]],c,w,d);
const series=(a,data,x,y,c,w=2.3)=>line(data.map(m=>[a.X(x(m)),a.Y(y(m))]),c,w);
export function endPlot(id,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,t,m,data}=s;
 const sim=l('Synthetic Fe 3s spectra','铁 3s 合成谱'),ev=l('Binding energy / eV','结合能 / eV');
 if(i<3||i===6||i===7){
  const a=chart([0,5,10,15,20,25,30],[-200,-100,0,100,200,300],l('Position / m','位置 / m'),l('Vertical offset / mm','竖直偏离 / mm'));
  const xs=[0,...G.mirrors.map(q=>q.x),G.C];
  const p=Math.min(G.C,s.s);
  return out(l('U5 vertical section','U5 竖直截面'),l('Two movable slits flank the spherical grating.','球面光栅的两侧分别设置可动狭缝。'),l('Historical layout · vertical scale enlarged','沿用早期光学布局，竖直比例放大'),a.svg+line(xs.map(x=>[a.X(x),a.Y(endPort(x)[1]*1000)]),teal,2.6)+a.cursor(p,endPort(p)[1]*1000,orange)+label(a.X(G.sgm.x),158,'SGM',violet));
 }
 if(i<6){
  const a=chart([240,250,260,270,280,290],[-14,-7,0,7,14],l('Photon energy / eV','光子能量 / eV'),l('At exit slit / mm','相对狭缝中心 / mm'));
  const y=e=>1000*(spread(e)[1]-spread(265)[1]);
  return out(l('Dispersion at the exit slit','出射狭缝处的色散'),l('Only the selected energy reaches the aperture center.','只有选定的能量落在开口中心。'),l('First order · 400 lines/mm','一级衍射，每毫米 400 线'),a.svg+a.curve(y,blue)+seg(a,240,0,290,0,grey)+a.cursor(s.E,y(s.E),hot));
 }
 if(i<14){
  const a=chart([88,90,92,94,96,98],[162,165,168,171,174],ev,l('Kinetic energy / eV','动能 / eV'));
  return out(l('At fixed photon energy','固定入射光子能量'),l('Greater binding energy leaves less kinetic energy.','结合能越大，电子剩余动能越小。'),'Φ = 4.5 eV',a.svg+a.curve(e=>265-4.5-e,teal)+a.cursor(m.e,m.kin,hot));
 }
 if(i<20){
  const a=chart([0,45,90,135,180],[-10,-5,0,5,10],l('Angle / °','偏转角 / °'),l('Radius error / mm','半径偏离 / mm'));
  let svg=a.svg;
  for(const [e,c] of [[-.52,violet],[0,teal],[.52,orange]]){
   svg+=a.curve(q=>1000*G.R*((1+e/G.pass)/(1+e*Math.cos(q*Math.PI/180)/G.pass)-1),c);
   svg+=label(425+e*268,22,(e>0?'+':'')+e+' eV',c);
  }
  return out(l('Energy dispersion around the hemisphere','半球内的能量色散'),l('The central orbit alone follows the 150 mm reference radius.','只有中心轨道始终保持 150 mm 参考半径。'),l('Ideal spherical electric field','理想球形电场'),svg);
 }
 if(i===23){
  const a=chart([0,21,42,63,84,105,126],[0,5,10,15,20,25],l('Arm distance / mm','沿探测臂 / mm'),l('Kinetic energy / keV','动能 / keV'));
  let svg=a.svg;
  s.filter.forEach((q,j)=>{
   const x=Math.min(1,q.initial/q.barrier),c=j?hot:blue;
   svg+=seg(a,0,.001*q.initial,126*x,.001*Math.max(0,q.initial-x*q.barrier),c,2.7);
   svg+=dot(a.X(q.r*126),a.Y(q.kinetic*.001),c,5);
  });
  return out(l('The retarding barrier','减速电场的能垒'),l('Blue passes the barrier after losing 300 eV. Pink loses 3 keV, stops short of the counter and turns back.','蓝色电子损失 300 eV 后仍能通过。粉色电子损失 3 keV，在抵达计数器前停止并折返。'),l('23 keV · 700 eV window · ideal ramp','23 keV · 700 eV 窗口 · 理想线性电势'),svg);
 }
 if(i<24){
  const a=chart([-1,-.5,0,.5,1],[.8,.9,1,1.1,1.2],'P⊥',l('Relative probability','相对概率'));
  const p=s.mag*m.p;
  return out(l('Spin–orbit asymmetry','自旋轨道不对称'),l('Both arms stay active for any incident spin polarization.','无论入射电子的偏振如何，两侧都有计数。'),'S = 0.13',a.svg+a.curve(q=>1+F.S*q,blue)+a.curve(q=>1-F.S*q,hot)+a.cursor(p,1+F.S*p,blue)+dot(a.X(p),a.Y(1-F.S*p),hot)+label(354,23,'L',blue)+label(481,23,'R',hot));
 }
 if(i<=29){
  const a=chart([1,2,3,4],[0,50,100,150,200],l('Channel','通道'),l('Counts / 1000','计数 / 千次'));
  let svg=a.svg;
  [m.Lp,m.Rp,m.Lm,m.Rm].forEach((v,j)=>{
   const c=j%2?hot:blue,x=j+1;
   if(i>=27||j<2)svg+=seg(a,x,0,x,v/1e3,c,24)+label(a.X(x)+22,a.Y(v/1e3)+5,['L₊','R₊','L₋','R₋'][j],c,'start');
  });
  svg+=label(250,22,'A₊ = '+(100*m.raw).toFixed(1)+'%',violet)+label(493,22,i===27?'A₋ = '+(100*s.counts.raw).toFixed(1)+'%':i<28?'':'A = '+(100*m.asym).toFixed(1)+'%',teal);
  return out(l('Reverse and compare','反转后对照'),l('The two cross products contain equal gain factors.','两项交叉乘积包含相同的增益因子。'),sim,svg);
 }
 const a=chart([88,90,92,94,96,98],[0,.4,.8,1.2,1.6],ev,l('Intensity / a.u.','相对强度'));
 const all=i===30?data.rows.slice(0,s.j+1):data.rows;
 let svg=a.svg+series(a,all,q=>q.e,q=>q.I,navy,1.8)+label(335,22,'I',navy);
 if(i>=32)svg+=series(a,all,q=>q.e,q=>q.plus,blue)+label(445,22,'I↑',blue);
 if(i>=33)svg+=series(a,all,q=>q.e,q=>q.minus,hot)+label(537,22,'I↓',hot);
 if(i<=35)svg+=a.cursor(m.e,m.I,orange);
 if(i>=34)for(const x of [data.minor,data.high,data.low])svg+=seg(a,x,0,x,1.48,grey,1.3,'4 4');
 return out(l('Two spin channels in the same line','同一谱线中的两个自旋分量'),l('Vertical guides mark the independently recovered maxima.','竖直参考线标出分别求得的峰顶位置。'),sim,svg);
}
