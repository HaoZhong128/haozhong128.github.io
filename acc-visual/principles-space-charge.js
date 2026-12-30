import {computeSpaceCharge,spaceChargeSnapshot,spaceChargeSamples,spaceChargeControls} from './principle-space-charge.js';
import {twoPanelChartLayout} from './principle-chart-layout.js';

export const spaceChargeEntries=[{
 id:'space-charge',group:'collective',title:'空间电荷与束流膨胀',english:'Space charge & beam expansion',
 summary:'低能电子束的自场产生净排斥力；电流与能量共同决定漂移中的横向膨胀。',
 explanation:'电子之间的电斥力使束流向外展开，同向运动形成的磁吸力抵消其中一部分。能量越高，磁力抵消越强，横向惯性也越大；在同一电流下，单位漂移距离内的膨胀减弱。此处箭头表示电子受力：电子束的电场向内，电力却向外。',
 formula:'γ = 1 + Ekin/(mc²)，β = √(1 − γ⁻²)\nFB = β²FE，F净 = FE/γ²\nR″ = K/R，K = 2|I|/[IA(βγ)³]，IA ≈ 17.0 kA\n均匀圆束：σx = σy = R/2',
 modelNote:'均匀圆截面的连续冷电子束；固定入口边界半径 R₀ = 1 mm、入口斜率 R′₀ = 0，漂移长度 0.30 m。保持电流与能量恒定，忽略发射度、外部聚焦、纵向端部场和管壁镜像力；采用近轴包络方程。电流为幅值；零电流表示试探电子极限。标记点表示截面样本，横向尺度放大。力图按各组电力归一，只比较抵消比例。示例参数不代表 HEPS 实际运行值。',
 device:'linac',keywords:['空间电荷','自场','束流膨胀','电斥力','磁吸力','导流系数','perveance','space charge'],
 sources:[{title:'CERN CAS · Space Charge in Circular Machines',url:'https://e-publishing.cern.ch/index.php/CYRSP/article/view/413'},{title:'USPAS · 均匀圆束与包络方程',url:'https://uspas.fnal.gov/materials/08UMD/Phase%20Space%20Tomography%20Lecture%20Notes.pdf'}],
 controls:spaceChargeControls,compute:computeSpaceCharge,
 presets:[{id:'zero',label:'零电流参考',params:{currentMA:0,kineticKeV:50}},{id:'low-energy',label:'低能膨胀',params:{currentMA:100,kineticKeV:50}},{id:'high-energy',label:'提高能量',params:{currentMA:100,kineticKeV:500}}],
 events:[{id:'entrance',label:'入口截面',time:0},{id:'middle',label:'漂移中点',time:12},{id:'exit',label:'漂移出口',time:24}],
 moment(r,time){const s=spaceChargeSnapshot(r,time);return `漂移 ${s.sM.toFixed(3)} / 0.300 m · 边界半径 R=${(s.radiusM*1000).toFixed(3)} mm，σx=σy=${(s.radiusM*500).toFixed(3)} mm；边界净力 ${(s.netN*1e15).toFixed(2)} fN，${r.params.currentMA===0?'零电流极限下无自场膨胀':`磁力抵消 ${(r.beta*r.beta*100).toFixed(1)}% 的电力`}。`;},
 draw:drawSpaceCharge
}];
const mint='#008e96',purple='#8350bc',gold='#b87816',blue='#527fa8',gray='#8192a8',grid='#dce5f1';
const samples=spaceChargeSamples();
function text(ctx,str,x,y,color=gray,size=11,align='left'){ctx.font=`${size}px system-ui, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(str,x,y);}
function path(ctx,pts,color,width=1.5,dash=[]){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function dot(ctx,x,y,color,r=2){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function circle(ctx,x,y,r,color,dash=[]){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function arrow(ctx,x,y,dx,color){if(Math.abs(dx)<.2)return;path(ctx,[[x,y],[x+dx,y]],color,2);const sign=Math.sign(dx),head=Math.min(5,Math.abs(dx)*.35);path(ctx,[[x+dx-sign*head,y-3],[x+dx,y],[x+dx-sign*head,y+3]],color,2);}
export function drawSpaceCharge(ctx,w,h,r,time,options={}){
 const {diagram:d,plot:p}=twoPanelChartLayout(w,h),s=spaceChargeSnapshot(r,time),other=options.compare,bs=other&&spaceChargeSnapshot(other,time);
 text(ctx,'连续冷圆束 · 无外部聚焦',14,23,'#294360',13);text(ctx,'固定比例',w-14,23,gray,11,'right');
 const sectionHeight=d.h-112,cx=d.x+d.w/2,cy=d.y+25+sectionHeight/2,unit=Math.max(1,Math.min((d.w-70)/2,sectionHeight/2-4))/8;
 text(ctx,'当前横截面 · R 为边界半径',d.x+8,d.y+13);
 path(ctx,[[cx-8*unit,cy],[cx+8*unit,cy]],grid,1);path(ctx,[[cx,cy-8*unit],[cx,cy+8*unit]],grid,1);
 circle(ctx,cx,cy,unit,gray,[3,3]);text(ctx,'横向 ±8 mm',d.x+8,d.y+27,gray,9);
 const drawSection=(state,color,secondary=false)=>{
  const radius=state.radiusM*1000*unit;circle(ctx,cx,cy,radius,color,secondary?[4,3]:[]);
  for(const [x,y] of samples)dot(ctx,cx+x*radius,cy+y*radius,color,secondary?1.25:1.6);
 };
 drawSection(s,mint);if(other)drawSection(bs,purple,true);
 const forces=other?[[r,'A',mint],[other,'B',purple]]:[[r,options.mode==='b'?'B':options.mode==='a'?'A':'当前',mint]],column=(d.w-16)/forces.length;
 forces.forEach(([result,label,color],i)=>{
  const left=d.x+8+i*column,start=left+32,length=Math.min(105,column-44),bottom=d.y+d.h;
  text(ctx,label+' · '+(result.params.currentMA?'电力归一为 1':'试探极限 F = 0'),left,bottom-61,color,10);
  const electric=result.params.currentMA?1:0,magnetic=electric*result.beta**2,net=electric/(result.gamma**2);
  text(ctx,'电力',left,bottom-42,gold,10);arrow(ctx,start,bottom-45,electric*length,gold);
  text(ctx,'磁力',left,bottom-24,blue,10);arrow(ctx,start+magnetic*length,bottom-27,-magnetic*length,blue);
  text(ctx,'合力',left,bottom-6,color,10);arrow(ctx,start,bottom-9,net*length,color);
 });
 const x=p.x+42,y=p.y+30,pw=p.w-57,ph=p.h-66,X=v=>x+v/.3*pw,Y=v=>y+ph-v/8*ph;
 text(ctx,'边界半径 R [mm]',x,p.y+12,gray,11);
 for(let i=0;i<=4;i++){path(ctx,[[x+pw*i/4,y],[x+pw*i/4,y+ph]],grid,1);path(ctx,[[x,y+ph*i/4],[x+pw,y+ph*i/4]],grid,1);text(ctx,(.3*i/4).toFixed(3),x+pw*i/4,y+ph+15,gray,10,'center');text(ctx,String(8-i*2),x-7,y+ph*i/4+4,gray,10,'right');}
 text(ctx,'漂移距离 s [m]',x+pw,y+ph+31,gray,10,'right');
 ctx.save();ctx.beginPath();ctx.rect(x,y,pw,ph);ctx.clip();
 path(ctx,[[x,Y(1)],[x+pw,Y(1)]],gray,1,[3,4]);
 if(options.trails!==false){path(ctx,r.envelope.map(v=>[X(v.sM),Y(v.radiusM*1000)]),mint,2);if(other)path(ctx,other.envelope.map(v=>[X(v.sM),Y(v.radiusM*1000)]),purple,2,[5,3]);}
 path(ctx,[[X(s.sM),y],[X(s.sM),y+ph]],gray,1,[3,4]);dot(ctx,X(s.sM),Y(s.radiusM*1000),mint,4);if(bs)dot(ctx,X(bs.sM),Y(bs.radiusM*1000),purple,4);ctx.restore();
 text(ctx,'灰虚线：零电流 1 mm',x,p.y+26,gray,10);
}
