import {computeSolenoid,solenoidAt,solenoidSnapshot,solenoidTransport,solenoidSamples,solenoidControls,SOLENOID} from './principle-solenoid.js';
import {twoPanelChartLayout} from './principle-chart-layout.js';
const degrees=n=>(n*180/Math.PI).toFixed(1),signed=n=>(n<0?'−':'+')+Math.abs(n).toFixed(1);
export const solenoidEntries=[{
 id:'solenoid',group:'magnets',title:'螺线管聚焦与拉莫尔旋转',english:'Solenoid focusing & Larmor rotation',
 summary:'轴向磁场让电子束旋转并收束；反转磁场会反转旋转方向，聚焦强度保持相同。',
 explanation:'入口边缘场先给电子方位方向的偏转，轴向磁场中的运动同时呈现旋转与收束，出口边缘场再改变方位速度。用椭圆束斑和入口 +x 方向的标记射线看清旋转。两横向方向在旋转坐标系中受到相同聚焦；离开磁场后，束流继续会聚，穿过焦点后展开。静磁场不改变电子动能。',
 formula:'k = |e|Bₛ/(2p)，θ = kℓ\nu″ + k²u = 0，v″ + k²v = 0\nx + iy = (u + iv) exp(iθ)\n反转 Bₛ：θ → −θ，k² 不变',
 modelNote:'理想近轴硬边螺线管：磁场区 s = 0.08–0.20 m，包含两端边缘作用；总输运长度 0.40 m。入口为平行、均匀椭圆电子束，半轴 1.5 / 0.7 mm，初始发射度为零；不含空间电荷、能散、像差或真实边缘场分布。理想零发射度焦点可收缩为点，实际束流不会无限收缩。θ 是磁场累计旋转，不包含穿焦后的倒像。正 Bₛ 沿 +s；截面 x 向右、y 向上，电子正旋转从 +x 朝 +y。几何横向放大；示例不代表 HEPS 实际参数。',
 device:'linac',keywords:['螺线管','拉莫尔旋转','轴向磁场','Larmor','solenoid','双平面聚焦'],
 sources:[{title:'JACoW · Measuring Beam Energy with Solenoid',url:'https://accelconf.web.cern.ch/ibic2017/papers/mopcc05.pdf'},{title:'APS · 射频与螺线管场的传输矩阵',url:'https://journals.aps.org/prab/abstract/10.1103/PhysRevSTAB.15.024002'}],
 controls:solenoidControls,compute:computeSolenoid,
 presets:[{id:'off',label:'关闭磁场',params:{fieldMT:0,kineticMeV:1}},{id:'forward',label:'正向磁场',params:{fieldMT:60,kineticMeV:1}},{id:'reverse',label:'反向磁场',params:{fieldMT:-60,kineticMeV:1}}],
 events(r){return [{id:'enter',label:'进入磁场',time:4.8},{id:'exit',label:'离开磁场',time:12},...(r.focusM!==null&&r.focusM<=.4?[{id:'focus',label:'理想焦点',time:r.focusM/.4*24}]:[]),{id:'end',label:'下游截面',time:24}];},
 moment(r,time){const s=solenoidSnapshot(r,time);return `${s.region} · s=${s.sM.toFixed(3)} m；磁场累计旋转 θ=${degrees(s.angle)}°，截面长半轴 a=${(s.majorM*1000).toFixed(3)} mm；${s.motion}。`;},
 draw:drawSolenoid
}];
const mint='#008e96',purple='#8350bc',gray='#8192a8',grid='#dce5f1',samples=solenoidSamples();
function text(ctx,str,x,y,color=gray,size=11,align='left'){ctx.font=`${size}px system-ui, sans-serif`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(str,x,y);}
function path(ctx,points,color,width=1.5,dash=[]){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function dot(ctx,x,y,color,r=2){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
export function drawSolenoid(ctx,w,h,r,time,options={}){
 const {diagram:d,plot:p}=twoPanelChartLayout(w,h),s=solenoidSnapshot(r,time),other=options.compare,bs=other&&solenoidSnapshot(other,time);
 text(ctx,'束斑旋转与收束',14,23,'#294360',13);text(ctx,'固定比例',w-14,23,gray,11,'right');
 const cx=d.x+d.w/2,cy=d.y+d.h/2-2,unit=Math.max(1,Math.min((d.w-80)/2,(d.h-100)/2))/3;
 text(ctx,'当前截面 · x / y [mm]',d.x+8,d.y+14);text(ctx,'±3 mm · 大点标记入口 +x',d.x+8,d.y+29,gray,10);
 path(ctx,[[cx-3*unit,cy],[cx+3*unit,cy]],grid,1);path(ctx,[[cx,cy-3*unit],[cx,cy+3*unit]],grid,1);text(ctx,'x',cx+3*unit+8,cy+4,gray,10);text(ctx,'y',cx-3,cy-3*unit-8,gray,10);
 const ellipse=(state,color,reference=false)=>{
  const points=Array.from({length:65},(_,i)=>{const a=i*Math.PI/32,x=SOLENOID.majorM*Math.cos(a),y=SOLENOID.minorM*Math.sin(a),q=reference?[x,0,y,0]:solenoidTransport(state,s.sM,[x,0,y,0]);return[cx+q[0]*1000*unit,cy-q[2]*1000*unit];});path(ctx,points,color,1.5,reference?[3,3]:[]);
  if(reference)return;
  for(const [x,y]of samples){const q=solenoidTransport(state,s.sM,[x,0,y,0]);dot(ctx,cx+q[0]*1000*unit,cy-q[2]*1000*unit,color,1.4);}
  const marker=solenoidTransport(state,s.sM,[SOLENOID.majorM,0,0,0]);path(ctx,[[cx,cy],[cx+marker[0]*1000*unit,cy-marker[2]*1000*unit]],color,1.7);dot(ctx,cx+marker[0]*1000*unit,cy-marker[2]*1000*unit,color,3.3);
 };
 ellipse(r,gray,true);ellipse(r,mint);if(other)ellipse(other,purple);
 text(ctx,`${other||options.mode==='a'?'A':options.mode==='b'?'B':'当前'} θ ${signed(s.angle*180/Math.PI)}°`,d.x+8,d.y+d.h-22,mint,11);if(bs)text(ctx,`B θ ${signed(bs.angle*180/Math.PI)}°`,d.x+d.w/2,d.y+d.h-22,purple,11);text(ctx,'灰虚线：入口椭圆 · θ 不含穿焦倒像',d.x+8,d.y+d.h-5,gray,10);
 const x=p.x+40,y=p.y+32,pw=p.w-55,ph=p.h-68,X=v=>x+v/.4*pw,Y=v=>y+ph-v/3*ph;
 text(ctx,'椭圆长半轴 a [mm]',x,p.y+12);text(ctx,'浅色区：螺线管磁场',x,p.y+26,gray,10);
 ctx.fillStyle='#edf2f7';ctx.fillRect(X(.08),y,X(.2)-X(.08),ph);
 for(let i=0;i<=4;i++){path(ctx,[[X(.1*i),y],[X(.1*i),y+ph]],grid,1);text(ctx,(.1*i).toFixed(1),X(.1*i),y+ph+15,gray,10,'center');}
 for(let i=0;i<=3;i++){path(ctx,[[x,Y(i)],[x+pw,Y(i)]],grid,1);text(ctx,String(i),x-8,Y(i)+4,gray,10,'right');}
 text(ctx,'沿束流方向 s [m]',x+pw,y+ph+31,gray,10,'right');
 ctx.save();ctx.beginPath();ctx.rect(x,y,pw,ph);ctx.clip();
 const curve=(a,color,secondary=false)=>{if(options.trails!==false)path(ctx,a.envelope.map(q=>[X(q.sM),Y(q.majorM*1000)]),color,2,secondary?[5,3]:[]);const q=solenoidAt(a,s.sM);dot(ctx,X(q.sM),Y(q.majorM*1000),color,4);};
 curve(r,mint);if(other)curve(other,purple,true);path(ctx,[[X(s.sM),y],[X(s.sM),y+ph]],gray,1,[3,3]);ctx.restore();
}
