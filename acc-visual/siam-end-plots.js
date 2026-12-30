import {chart,label,line,dot,teal,blue,orange,navy,grey} from './facility-chart.js';
import {SI as G,rays,measure,reference,features,temperatures,means} from './siam-end.js';

const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);




export function endPlot(stage,s,lang){
 const l=(e,z)=>lang==='zh'?z:e,{i,s:x,data,channel,temp,result,cool}=s;
 const sim=l('Illustration · synthetic spectra','示意图 · 合成吸收谱'),E=l('Photon energy / eV','光子能量 / eV');
 const unit=l('Position / m','位置 / m');
 if(i<=8){
  const a=chart([0,2,4,6,8,10],[-20,-10,0,10,20],unit,l('Horizontal / mm','横向位置 / mm'));
  const pos=(j,x)=>1000*rays[j].at(x)[2];
  let svg='';
  for(const q of [1.82,2.2,2.88,3.47,3.73,4.07,5.3,8.9])svg+=bar(a,q,-19,q,19,grey,1.7,'3 4');
  for(const [j,c]of [[0,blue],[1023,orange]])svg+=bar(a,0,0,9.7,pos(j,9.7),c);
  svg+=bar(a,0,0,9.7,0,teal)+a.cursor(x,0,navy);
  return output(a,l('Front-end acceptance','前端接收角'),l('Each guide ray reaches a different point on the same crystal.','各条参考光线分别落到同一块晶体的不同位置。'),l('Transverse scale enlarged','横向比例放大'),svg);
 }
 if(i<=13){
  const a=chart([0,.3,.6,.9,1.2,1.5],[-20,-10,0,10,20],l('From crystal / m','距晶体 / m'),l('Across the arm / mm','旋臂横向 / mm'));
  let svg='';
  for(const [j,c]of [[0,blue],[511,teal],[1023,orange],[channel,navy]]){
   const x=rays[j].x*1e3;
   svg+=bar(a,0,-x*G.q/G.L,G.q+G.L,x,c,j===channel?2.7:1.8);
  }
  svg+=pt(a,G.q,0,teal,6)+label(a.X(G.q),a.Y(16),l('Sample','样品'),navy);
  return output(a,l('One spatial focus, many energies','同一焦点、不同能量'),l('Unfold the Bragg reflection to see why the order reverses across the focus.','将反射光路展开，可以看到光束越过焦点后左右次序互换。'),l('Small-angle view along the arm','沿旋臂观察的小角度示意'),svg);
 }
 if(i<=16){
  const a=chart([0,50,100,150,200,250],[273,373,473,573,673,773],l('Heating time / min','加热时间 / min'),'T / K');
  const t=(temp-293)/2;
  return output(a,l('Temperature and elapsed time','升温时间和温度'),l('The spectra are sampled more densely near the expected transition interval.','预期结构变化的温区内，光谱采样更加密集。'),l('Room temperature assumed to be 293 K','示例室温取 293 K'),
   bar(a,0,293,215,723,teal)+temperatures.map(k=>pt(a,(k-293)/2,k,blue,2.5)).join('')+a.cursor(t,temp,orange));
 }
 if(i===21||i===22||i===23||i===24){
  const a=chart([0,256,512,768,1024],[4850,4900,4950,5000,5050,5100,5150],l('Detector channel','探测器通道'),E);
  return output(a,l('Geometric energy calibration','光子能量几何标定'),l('Each ray has a different local Bragg angle. The sensor reads the resulting energies in sequence.','每条光线对应不同的局部布拉格角。传感器按通道顺序读出这些能量。'),l('Elliptical ray trace · 25 µm pitch','椭圆光路追迹 · 25 µm 像素间距'),
   a.curve(x=>rays[Math.max(0,Math.round(x)-1)].E,blue)+a.cursor(channel+1,data.E,orange));
 }
 if(i===25||i===26){
  const a=chart([0,256,512,768,1024],[0,5000,10000,15000,20000,25000],l('Detector channel','探测器通道'),l('Signal','信号'));
  const curve=(key,c)=>line(result.data.filter((u,j)=>j%3===0).map((u,j)=>[a.X(j*3+1),a.Y(u[key])]),c,1.74);
  return output(a,l('Matched detector readings','同一通道的两次读数'),l('The blank intensity varies along the array. Divide the sample exposure by this reference after dark subtraction.','空白强度随像素变化。扣除暗场后，用样品信号除以各通道自己的参考。'),sim,
   curve('I0',blue)+(i===26?curve('I',teal):'')+label(463,24,'I₀',blue)+(i===26?label(538,24,'I',teal):'')+
   bar(a,channel+1,0,channel+1,data.I0,orange,1.7,'3 3')+pt(a,channel+1,data.I0,blue,5)+(i===26?pt(a,channel+1,data.I,teal,5):''));
 }
 if(i===31||i===32){
  const a=chart([293,393,493,593,693,743],[0,.25,.5,.75,1],'T / K',l('Anatase weight','锐钛矿权重'));
  const seq=c=>temperatures.map((T,j)=>[a.X(T),a.Y(measure(j,c).weights[1])]);
  return output(a,l('Compare heating and cooling','比较升温与冷却'),l('The orange heating curve rises over a narrow interval. The green cooling curve stays high.','橙色升温曲线在较窄温区内上升。绿色冷却曲线维持高位。'),sim,line(seq(false),orange)+(cool?line(seq(true),teal):'')+a.cursor(temp,result.weights[1],navy));
 }
 const pre=i===17||i===18||i===19||i===28,domain=pre?[4965,4968,4971,4974,4977]:[4960,4970,4980,4990,5000,5010];
 const a=chart(domain,pre?[0,.1,.2,.3,.4]:[0,.35,.7,1.05,1.4],E,'μt');
 const shown=result.data.filter(d=>d.E>=domain[0]&&d.E<=domain.at(-1));
 let svg=line(shown.map(d=>[a.X(d.E),a.Y(d.absorbance)]),teal,2.4);
 if(i===27||i===30)svg+=a.curve(x=>means(x,result.weights),blue,1.43);
 if(i===29)svg+=a.curve(x=>reference(x,2),orange,1.6);
 if(i===33)svg+=line(measure(0).data.filter(d=>d.E>=domain[0]&&d.E<=domain.at(-1)).map(d=>[a.X(d.E),a.Y(d.absorbance)]),orange,1.7);
 if(i===28||i===29){
  const k=pre?0:4;
  for(let j=0;j<3;j++)svg+=label(a.X(features[k+j]),pre?62:31,(pre?'A':'C')+(j+1),navy);
 }
 if(data.E>=domain[0]&&data.E<=domain.at(-1))svg+=pt(a,data.E,data.absorbance,orange);
 return output(a,pre?l('The pre-edge region','吸收边前区'):l('Ti K-edge spectrum','钛 K 边吸收谱'),
  i===19?l('A₂ · One pre-edge energy. Markers indicate initial and final states.','A₂ · 选取前峰中的一个能量。标记表示电子状态，位置为示意。'):i===33?l('Orange is the starting material. Green is the cooled pellet.','橙色为初始样品，绿色为冷却后的样品。'):i===29?l('Compare the green trace with the orange rutile reference.','比较绿色测量曲线与橙色金红石参考谱。'):i===27||i===30?l('Blue is the fitted shape. Green is the simulated reading.','蓝色为拟合谱形，绿色为模拟读数。'):l('Pre-edge and main-edge features respond to the environment of Ti.','前峰和主边结构都会随钛原子的局部环境改变。'),sim,svg);
}

