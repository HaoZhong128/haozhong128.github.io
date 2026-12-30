import {chart,label,line,dot,teal,blue,violet,orange,navy,grey,hot} from './facility-chart.js';
import {CHX as G,qAt,form,halfWidth,braggAt,phasors,analyse,diffusion,timeTone,qBands} from './ns-chx.js';
import {lerp,clamp} from './ns-time.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);
const scale=l=>l('Illustrative rays · transverse scales enlarged','示例光线 · 横向尺度放大');

const palette=[teal,blue,orange,violet];
const sim=l=>l('Synthetic sequence · 52 equal spheres','合成序列 · 52 个等大微球');
function optics(s,l){
 const {i,t,s:d}=s;
 if(i<=1){
  const a=chart([-60,-40,-20,0,20,40,60],[0,.25,.5,.75,1],l('Horizontal angle / µrad','水平角 / µrad'),l('Intensity / relative units','相对强度'));
  const g=x=>Math.exp(-.5*(x/22)**2),x=lerp(-60,60,t),w=300/20.5;
  return output(a,l('The white-beam acceptance','白光接收角'),l('At 20.5 m a 600 µm gap admits angles up to about 14.6 µrad on either side of the central ray.','光源下游 20.5 m 的 600 µm 开口，对应中心轴两侧各约 14.6 µrad。'),
   l('Example angular distribution · point source','示例角分布 · 点光源'),rect(a.X(-w),44,a.X(w)-a.X(-w),149,teal,.12)+a.curve(g,blue)+a.cursor(x,g(x),Math.abs(x)>w?hot:teal));
 }
 const j=[2,4,7,11,14].indexOf(i);
 if(j>=0){
  const [name,c,w,h]=G.apertures[j];
  const ox=236,oy=117,k=170/Math.max(w,h),W=w*k,H=h*k;
  const wf=2*halfWidth(c,0)*k,hf=2*halfWidth(c,1)*k;
  const r=lerp(0,1,t),x=(.5-r)*W;
  let g=rect(108,12,256,210,navy)+rect(ox-W/2,oy-H/2,W,H,'#eaf7fe');
  g+='<ellipse cx="236" cy="117" rx="'+wf/2+'" ry="'+hf/2+'" fill="'+orange+'"/>';
  g+=label(423,72,name,navy,'start')+label(423,106,w+' × '+h+' µm',blue,'start')+
   label(423,145,l('Accepted beam','通过光束'),orange,'start')+label(423,176,(wf/k).toFixed(1)+' × '+(hf/k).toFixed(1)+' µm',orange,'start');
  g+=dot(ox+x,oy,Math.abs(x)>wf/2?teal:orange,4.3);
  return output(null,l('View through the aperture','沿光轴看开口'),l('The pale rectangle is the aperture. The orange ellipse traces the rays accepted by all five slits in the model.','浅色矩形是开口，橙色椭圆表示模型中能依次通过五组狭缝的光束。'),l('Opening H × V · beam size estimated','开口为水平 × 竖直 · 光斑大小为估算'),g);
 }
 if(i===3){
  const a=chart([27,27.4,28,28.5,29,29.5,30],[-18,-12,-6,0],l('Path / m','光程 / m'),l('Horizontal offset / mm','水平偏移 / mm'));
  const drift=x=>-1000*Math.sin(G.graze*2)*Math.max(0,x-27.4);
  return output(a,l('Grazing deflection','掠入射偏转'),l('At a grazing angle α the reflected path turns through 2α. The undeviated path remains at zero offset.','掠入射角为 α 时，反射后的传播方向偏转 2α。未偏转轴线的偏移始终为零。'),
   scale(l),bar(a,27,0,30,0,orange,1.6,'5 4')+a.curve(drift,blue)+a.cursor(d,drift(d)));
 }
 if(i===5){
  const a=chart([9.1,9.4,9.65,9.9,10.2],[11,11.5,12,12.5,13],l('Photon energy / keV','光子能量 / keV'),l('Required angle / °','所需角度 / °'));
  const angle=x=>braggAt(x)*180/Math.PI,E=lerp(9.12,10.18,t);
  return output(a,l('Bragg condition','布拉格条件'),l('The blue curve gives the angle needed at each energy. Its intersection with the fixed orange setting selects 9.65 keV.','蓝线为不同能量所需的布拉格角，与固定橙线的交点对应 9.65 keV。'),
   '2d sin θ = λ · Si(111)',a.curve(angle,blue)+bar(a,9.1,angle(9.65),10.2,angle(9.65),orange,2,'5 5')+a.cursor(E,angle(E))+pt(a,9.65,angle(9.65),orange,5));
 }
 if(i===6){
  const a=chart([31.55,31.6,31.65,31.7],[0,5,10,15,20,25],l('Path / m','光程 / m'),l('Elevation / mm','高度 / mm'));
  const y=x=>clamp((x-31.55)/.05)*50*Math.sin(2*G.bragg);
  return output(a,l('Parallel exit','平行出射'),l('The vertical shift is the distance between reflections multiplied by sin(2θ). The second diffraction cancels the angular turn.','两次反射点之间的距离乘以 sin(2θ) 得竖直抬升量。第二次衍射抵消第一次的角偏转。'),
   l('Assumed 50 mm travel between crystals','双晶间传播距离示意取 50 mm'),a.curve(y,blue)+a.cursor(d,y(d)));
 }
 if(i===8){
  const a=chart([-2,-1,0,1,2],[0,.5,1,1.5,2],l('Phase difference / 2π','相位差 / 2π'),l('Relative flux','相对光通量'));
  const g=(q,k)=>1+k*Math.cos(2*Math.PI*q),x=lerp(-2,2,t);
  return output(a,l('Fringe visibility','条纹可见度'),l('At equal mean intensity a larger degree of coherence gives a stronger modulation. Teal uses 0.9 and orange uses 0.2.','在平均强度相同时，相干度越高条纹越明显。青色取 0.9，橙色取 0.2。'),
   l('Two equal beams · illustrative values','两束等强光 · 相干度为示例值'),a.curve(q=>g(q,.2),orange)+a.curve(q=>g(q,.9),teal)+a.cursor(x,g(x,.9)));
 }
 if(i===9||i===10){
  const a=chart([1,2,3,4,5,6,7,8],[0,.03,.06,.09,.12],l('Lenses in series','串联透镜数'),l('Optical power / m⁻¹','光焦度 / m⁻¹'));
  let k=0,q=[];for(let j=0;j<8;j++){k+=2*G.delta*1000/G.curvature[j];q.push([a.X(j+1),a.Y(k)]);}
  return output(a,l('Sum the optical powers','叠加光焦度'),l('For a thin stack each lens contributes 2δ/R. Smaller radii give a larger step in optical power.','薄透镜组中每片贡献 2δ/R。曲率半径越小，光焦度增量越大。'),
   l('Effective δ chosen for the illustrated focus','有效 δ 按示例焦点反推'),line(q,blue)+q.map(([x,y],j)=>dot(x,y,j<s.count?orange:blue,j===s.count-1?6:3.4)).join(''));
 }
 if(i===12){
  const a=chart([-1,-.5,0,.5,1],[0,1,2,3,4],l('Horizontal coordinate / relative units','相对水平位置'),l('Phase delay / 2π','相位延迟 / 2π'));
  const v=x=>x*x*4,X=2*t-1;
  return output(a,l('Wrap the phase','相位折叠'),l('The orange stepped profile differs from the blue parabola by integer cycles. Both impose the same phase at the design energy.','橙色阶梯轮廓与蓝色抛物线相差整数个周期。在设计能量下，二者给出的相位相同。'),
   l('Illustrative grooves · four full cycles','刻槽示例 · 四个整周期'),a.curve(v,blue)+a.curve(x=>v(x)%1,orange,2.5,401)+a.cursor(X,v(X)%1));
 }
 const a=chart([35.4,39,42,45,48.7],[0,80,160,240,320],l('Path / m','光程 / m'),l('Full width / µm','光束全宽 / µm'));
 let g=bar(a,d,0,d,320,navy,1.25,'4 3');
 for(let j=0;j<2;j++){
  const c=j?orange:teal;
  g+=a.curve(z=>2*halfWidth(z,j),c)+pt(a,d,2*halfWidth(d,j),c);
 }
 return output(a,l('Crossed focusing','正交聚焦'),l('Orange traces the vertical span after the compound lens. Teal traces horizontal focusing at the kinoform.','橙色为复合透镜后的竖直束宽，青色为阶梯透镜控制的水平束宽。'),l('Thin-optics envelope · estimated waist position','薄透镜包络 · 束腰位置为估算'),g);
}

function sample(s,l){
 const {i,t,frame}=s;
 if(i===16){
  const a=chart([50,100,150,200,250],[0,1,2,3,4,5],l('Radius / nm','半径 / nm'),'D / µm² s⁻¹');
  const fn=x=>G.D*125/x;
  return output(a,l('Stokes–Einstein diffusion','斯托克斯–爱因斯坦扩散'),l('At fixed temperature and viscosity, doubling a sphere’s radius halves its diffusion coefficient. The dot marks this sample.','温度和黏度固定时，微球半径加倍，扩散系数减半。圆点标出当前样品。'),
   'T = 297.15 K · η = 0.929 mPa·s',a.curve(fn,blue)+a.cursor(125,fn(125),orange));
 }
 if(i===17){
  const a=chart([0,4,8,12,16.7],[0,.05,.1,.15,.2,.25],l('Elapsed time / ms','经过时间 / ms'),l('Mean square displacement / µm²','均方位移 / µm²'));
  const path=G.measuredMSD.slice(0,frame+1).map((d,j)=>[a.X(j*.1),a.Y(d)]);
  return output(a,l('A random walk in three dimensions','三维随机游走'),l('The observed mean square displacement in teal fluctuates around the orange prediction, 6Dt.','青线是模拟轨迹的均方位移，围绕橙色理论值 6Dt 波动。'),sim(l),a.curve(x=>6*G.D*x*.001,orange)+line(path,teal)+dot(...path.at(-1),teal));
 }
 if(i===18||i===19){
  const chain=phasors(frame),n=i===18?3:Math.round(t*G.size);
  const k=80/Math.max(...chain.flat().map(Math.abs)),p=chain.map(([x,y])=>[220+x*k,121-y*k]);
  let g=line([[107,121],[342,121]],grey,1.3)+line([[220,21],[220,221]],grey,1.3)+label(368,127,'Re')+label(220,17,'Im');
  g+=line(p.slice(0,n+1),blue,2)+line([p[0],p[n]],orange,3.3)+dot(...p[n],orange,4);
  const [x,y]=chain[n];
  g+=label(502,84,'N = '+n+' / 52',blue)+label(502,122,'|Σ A|² = '+(x*x+y*y).toFixed(2),orange)+label(502,162,'q = '+qBands[0].q.toFixed(2)+' µm⁻¹');
  return output(null,l('Vector sum at one pixel','一个像元处的矢量和'),l('Each blue segment has unit length and a phase q·r. The orange vector joins the first and last points.','蓝色线段长度均为 1，方向角为 q·r。橙色矢量从起点连到终点。'),
   l('Coherent term only · intensity in relative units','只显示相干项 · 相对强度'),g);
 }
 if(i<=22){
  const a=chart([0,32,64,96,128,160],[0,10,20,30,40],l('Radius / pixels','像元半径'),'q / µm⁻¹');
  const r=i===20?160*t:i===21?8:48;
  return output(a,l('Radius to scattering vector','由半径计算散射矢量'),l('With pixel pitch p and distance L, tan(2θ) = rp/L. The shaded region marks the illustrative stop.','像元间距为 p，样品到探测器距离为 L，则 tan(2θ) = rp/L。阴影标出示例挡光区。'),
   'q = 4π sin θ / λ · L = 16.715 m',rect(a.X(0),44,a.X(G.beamstop)-a.X(0),149,navy,.14)+a.curve(qAt,blue)+a.cursor(r,qAt(r),orange));
 }
 if(i===23){
  const a=chart([0,5,10,15,20,25,30,35],[0,.25,.5,.75,1],'q / µm⁻¹',l('Sphere form factor','球形因子'));
  return output(a,l('Scattering from a sphere','单个微球的散射'),l('A sphere’s form factor modulates the speckle field. Four dots mark the radii used for correlation.','球形因子调制散斑强度。四个彩色点标出后续相关分析使用的散射矢量。'),
   'P(q) = [3(sin u − u cos u) / u³]² · u = qR',a.curve(form,navy)+qBands.map(({q},j)=>pt(a,q,form(q),palette[j],5)).join(''));
 }
 const d=analyse(0).speckles;
 if(i===24){
  const z=d.map(a=>a[0]),v=Math.max(1,Math.ceil(Math.max(...z)/2));
  const a=chart([0,4,8,12,16.7],[0,v,2*v],l('Elapsed time / ms','经过时间 / ms'),l('Relative intensity','相对强度'));
  const p=z.map((x,j)=>[a.X(j*.1),a.Y(x)]);
  return output(a,l('A fixed pixel','固定像元的读数'),l('The dot advances along the intensity trace of the marked site 48 pitches to the right of the central beam.','圆点沿同一像元的强度曲线移动。该位置在光轴右侧 48 个像元间距处。'),
   sim(l),line(p,grey,1.7)+line(p.slice(0,frame+1),blue,2.2)+dot(...p[frame],orange));
 }
 const z=d[frame],v=2,k=Math.round(t*(z.length-1)),angles=analyse(0).azimuth;
 const a=chart([0,45,90,135,180],[0,v,2*v],l('Azimuth / °','方位角 / °'),l('Relative intensity','相对强度'));
 const mean=z.reduce((u,x)=>u+x,0)/z.length;
 return output(a,l('Many pixels, one q band','同一 q 带的多个像元'),l('The intensity varies around the ring. Divide each value by the orange mean before comparing frames.','强度沿半环起伏。先把每个强度除以橙线所示的均值，再比较不同帧。'),
  sim(l),line(z.map((x,j)=>[a.X(angles[j]),a.Y(x)]),blue,1.9)+bar(a,0,mean,180,mean,orange)+pt(a,angles[k],z[k],orange,5));
}
let mapImage;
function twoTime(s,l){
 const {C}=analyse(0);
 if(!mapImage){
  const bins=Array(24).fill('');
  for(let y=0;y<42;y++)for(let x=0;x<42;x++){
   let u=0;
   for(let a=0;a<4;a++)for(let b=0;b<4;b++)u+=C[4*x+a][4*y+b];
   const k=Math.round(clamp((u/16-.86)/.64)*23);
   bins[k]+='M'+(108+x*4)+' '+(196-y*4)+'h4v4h-4z';
  }
  mapImage=bins.map((p,j)=>'<path d="'+p+'" fill="rgb('+timeTone(.86+.64*j/23).join(',')+')"/>').join('');
 }
 const t=Math.round(s.t*167),u=167-t,x=108+t,y=199-u;
 const g=mapImage+line([[108,y],[276,y]],'#fbda6a',1.25)+line([[x,32],[x,200]],'#fff',1.25)+dot(x,y,orange,4);
 const labels=label(189,229,'t₁ / ms')+label(64,23,'t₂ / ms')+label(91,203,'0')+label(80,39,'16.7')+label(276,220,'16.7');
 let scale='';
 for(let j=0;j<24;j++)scale+=rect(320,193-7*j,14,7,'rgb('+timeTone(.86+.64*j/23).join(',')+')');
 return output(null,l('Two-time correlation matrix','二时相关矩阵'),l('Each value averages products of the normalized pixel intensities in a pair of frames. Brighter means more similar.','每个值是两帧对应像元归一化强度乘积的平均值。越亮表示越相似。'),
  l('4 × 4 averages in plot · full resolution on sensor overlay','图中按 4 × 4 平均 · 探测面叠图为全分辨率'),
  g+labels+scale+label(361,43,'1.5')+label(361,201,'0.86')+label(512,78,'t₁ = '+(t*.1).toFixed(1)+' ms')+label(512,113,'t₂ = '+(u*.1).toFixed(1)+' ms')+label(512,152,'C = '+C[t][u].toFixed(3),orange));
}
function infer(s,l){
 if(s.i===26)return twoTime(s,l);
 if(s.i<=28){
  const a=chart([0,1,2,3,4,5,5.5],[.9,1,1.1,1.2,1.3,1.4,1.5,1.6],'τ / ms','g₂(q, τ)');
  let g=bar(a,0,1,5.5,1,navy,1.3,'4 4');
  for(let j=0;j<=s.band;j++){
   const {g2,beta,rate}=analyse(j),selected=j===s.band,c=palette[j];
   if(s.i===28)g+=a.curve(x=>1+beta*Math.exp(-2*rate*x*.001),c,selected?2.9:1.4);
   if(selected){
    const data=g2.map((z,k)=>[a.X(k*.1),a.Y(z)]);
    g+=s.i===27?line(data.slice(0,s.lag+1),teal):data.map(p=>dot(...p,c,2.6)).join('');
    g+=dot(...data[s.lag],hot,5.1);
   }
  }
  return output(a,s.i===27?l('Moving the delay','改变延迟时间'):l('Four decay times','四个衰减时间'),
   s.i===27?l('Every diagonal average produces one point. Long delays approach the uncorrelated value of one.','每条对角线的平均值给出一个点。延迟时间较长时，相关函数接近无关联基线 1。'):l('Dots show diagonal averages for the selected ring. Solid lines fit the contrast β and field decay rate Γ for each q.','散点为选中半径下的对角线均值。各条实线分别拟合反差 β 和场衰减率 Γ。'),
   'g₂ = 1 + β exp(−2Γτ)',g);
 }
 const a=chart([0,200,400,600,800],[0,450,900,1350,1800],'q² / µm⁻²','Γ / s⁻¹'),n=s.i===29?s.band+1:4,d=diffusion(n);
 let g=bar(a,0,0,800,800*d,blue,2.5);
 if(s.i===30)g+=bar(a,0,0,800,800*G.D,orange,2,'5 5');
 for(let j=0;j<n;j++){const {q,rate}=analyse(j);g+=pt(a,q*q,rate,palette[j],5.8);}
 return output(a,l('Diffusion from the slope','由斜率求扩散系数'),
  s.i===29?l('Each new q ring contributes one point. The fitted blue line passes through the origin.','每加入一个 q 带，就多一个数据点。蓝线为强制过原点的线性拟合。'):l('The solid line is inferred from the synthetic frames. The dashed line uses the diffusion coefficient that generated them.','实线由合成数据拟合得出。虚线按生成粒子轨迹时使用的扩散系数计算。'),
  l('Through-origin fit · D = ','过原点拟合 · D = ')+d.toFixed(3)+' µm²/s',g);
}
export function chxPlot(id,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 return (s.i<=15?optics:s.i<=25?sample:infer)(s,l);
}

