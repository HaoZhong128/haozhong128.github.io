import {acceleratorPlot} from './alba-accelerator-plots.js';
import {diffractionPlot} from './alba-diffraction-plot.js';
import {thetaB,SCW,rays,spot,axis,orbit,horizontalAngle} from './alba-light.js';
import {clamp,fraction} from './alba-time.js';
const ink='#294e69',dim='#57758c',soft='#d5e4ec',blue='#116bc4',teal='#00857e',amber='#cc6b11',violet='#7844b9';
const q=x=>+x.toFixed(2),col=e=>e===30?amber:e<30?'#cf4455':violet;
const txt=(x,y,t,c=dim,anchor='start',w=450)=>'<text x="'+q(x)+'" y="'+q(y)+'" text-anchor="'+anchor+'" style="fill:'+c+';font-size:14px;font-weight:'+w+'">'+t+'</text>';
const dot=(x,y,c,r=3.1)=>'<circle cx="'+q(x)+'" cy="'+q(y)+'" r="'+r+'" fill="'+c+'"/>';
const rect=(x,y,w,h,c)=>'<rect x="'+q(x)+'" y="'+q(y)+'" width="'+q(w)+'" height="'+q(h)+'" rx="3" fill="'+c+'"/>';
const line=(pts,c=soft,w=1.2,dash='none')=>'<polyline stroke="'+c+'" stroke-dasharray="'+dash+'" stroke-width="'+w+'" stroke-linejoin="round" fill="none" points="'+pts.map(p=>p.map(q).join(',')).join(' ')+'"/>';
const sample=(n,a,b,fn)=>Array.from({length:n},(_,i)=>fn(a+(b-a)*i/(n-1)));
export function albaPlot(stage,s,lang){
 if(!s||s.system==='overview')return null;
 if(s.system==='experiment')return diffractionPlot(stage,s.f,lang);
 if(s.system!=='optics')return acceleratorPlot(stage,s,lang);
 const l=(en,zh)=>lang==='zh'?zh:en;
 let v='',title,description,note;
 if(stage==='wiggler'){
  title=l('Motion and direction','位置与方向');description=l('The direction swings fastest at the outer edges of the orbit. At its centre the electron points furthest off axis.','电子在轨迹边缘改变方向最快。经过中心线时，电子方向相对轴线的偏角最大。');note=l('Four periods · local phase','放大四个周期 · 局部相位');
  const z=s.z,p=SCW.period,u=Math.floor(z/p)*p-p*1.5,x=t=>49+620*(t-u)/(4*p);
  for(const [i,y,color,fn]of [[0,72,blue,t=>y0(t)],[1,176,teal,t=>1000*horizontalAngle(t)]]){
   v+=txt(12,y-43,i?l('Tangent · mrad','瞬时偏角 · mrad'):l('Horizontal excursion · relative','横向位移 · 相对量'),color,'start',600);
   v+=line([[46,y],[670,y]])+line(sample(245,u,u+4*p,t=>[x(t),y-fn(t)*31]),color,2.1);
   v+=dot(x(z),y-fn(z)*31,color,5);
  }
  function y0(t){return orbit(t)[0]/.0115;}
  v+=line([[x(z),34],[x(z),216]],ink,1.1,'4 4')+txt(678,233,'4 × 30.16 mm',dim,'end');
 }else if(stage==='fan'||stage==='aperture'){
  const fan=stage==='fan';
  title=fan?l('Angular fan','扇束的角度范围'):l('Aperture cuts','孔径如何截光');
  description=fan?l('Each dot is an example direction. The shaded window is the fixed mask acceptance.','每个点表示一种示例方向，阴影区域对应固定掩模的角接受范围。'):l('The grey dots trace rejected rays. Only the colored samples continue.','灰点标出被挡住的光线，剩余的彩色样点继续沿光路前进。');
  note=l('Samples show paths, not flux','抽样只表示路径，不能换算通量');
  const X=h=>326+h*258,Y=v=>116-v*294;
  const halfX=fan||s.z<14?.0072/10.6*1000:7.2/14,halfY=fan||s.z<14?1.95/10.6:2.075/14;
  v+=rect(X(-halfX),Y(halfY),516*halfX,588*halfY,'#dbeef2')+line([[46,116],[610,116]])+line([[326,24],[326,201]]);
  v+=txt(21,19,l('Vertical · mrad','垂直 · mrad'))+txt(661,232,l('Horizontal · mrad','水平 · mrad'),dim,'end');
  for(const h of [-1,-.5,0,.5,1])v+=txt(X(h),220,h,dim,'middle');
  for(const r of rays)v+=dot(X(r.h),Y(r.v),r.stop<=s.z?'#c4cfd8':col(r.energy),r.stop<=s.z?2:2.65);
  for(const [i,e]of [24,30,36].entries())v+=dot(619,63+25*i,col(e),4)+txt(631,68+25*i,e+' keV',col(e));
 }else if(stage==='mirror'||stage==='monochromator'){
  const mono=stage==='monochromator';
  title=mono?l('Parallel exit','平行出射'):l('Grazing reflection','掠入射反射');
  description=mono?l('The same Bragg angle on two crystals restores the original direction. Only the selected band reaches the exit.','两块晶体的布拉格角相同，第二次反射恢复原有方向。出射光只保留选中能带。'):l('A 2 mrad grazing angle turns the central ray by 4 mrad. The mirror collimates vertically while the beam keeps spreading horizontally.','镜面以 2 mrad 掠入射，中心光线偏转 4 mrad。竖直方向先准直，水平方向仍在展开。');
  note=mono?'θB = '+(thetaB*180/Math.PI).toFixed(3)+'° · ΔE/E ≈ 2 × 10⁻⁴':l('Vertical scale enlarged','竖直方向已放大');
  const a=mono?24.56:19.2,b=mono?25.25:23.48,lo=mono?24.8:21,hi=mono?SCW.dcm2:b;
  const X=z=>48+(z-a)/(b-a)*615,Y=z=>176-(axis(z,false)[1]-axis(a,false)[1]-(mono?.004*(z-a):0))*(mono?5700:11700);
  const piece=(a,b,c,w)=>line([[X(a),Y(a)],[X(b),Y(b)]],c,w);
  v+=line([[46,176],[662,176]],dim,1.2,'3 6')+txt(47,24,mono?'Si (111) · 30 keV':'Si / Rh / Pt',ink,'start',600);
  for(const z of mono?[lo,hi]:[lo]){
   const x=X(z),y=Y(z)+(z===lo?7:-7);v+=line([[x-56,y+20],[x+56,y-20]],teal,7);
  }
  for(const [from,to]of [[a,lo],[lo,hi],[hi,b]])if(to>from){
   v+=piece(from,to,soft,3);if(s.z>=from)v+=piece(from,Math.min(to,s.z),amber,3);
  }
  const pos=clamp(s.z,a,b);
  v+=dot(X(pos),Y(pos),amber,5)+txt(X(lo),225,lo+' m',ink,'middle');
  if(mono)v+=line([[607,Y(hi)],[607,176]],blue)+txt(600,125,'20 mm',blue,'end');
  else {
   for(const sign of [-1,1]){
    const dy=t=>sign*.08*Math.min(t,lo)*11.7;
    const guide=t=>[X(t),Y(t)+dy(t)];
    v+=line([guide(a),guide(lo),guide(b)],teal,1.7,'4 3')+dot(...guide(pos),teal,3.5);
   }
   v+=txt(544,80,'4 mrad',amber)+txt(X(lo)-65,216,'2 mrad',teal,'middle');
  }
 }else{
  title=l('Two mirrors, one focus','正交聚焦');description=l('Compare the two RMS widths on the same scale. The height falls first. Both reach a minimum at the sample.','两条曲线使用相同刻度。光斑高度先减小，宽度随后收缩，二者在样品处同时达到最小值。');
  note=l('Illustrative ray envelope','示意光线包络');
  const X=z=>58+(z-29.5)*388,Y=r=>203-234*r;
  v+=txt(33,22,'RMS · mm')+txt(676,232,'z / m',ink,'end');
  for(const r of [0,.2,.4,.6])v+=line([[58,Y(r)],[640,Y(r)]])+txt(48,Y(r)+5,r,dim,'end');
  for(const z of [29.5,29.9,30.3,31])v+=txt(X(z),226,z,dim,'middle');
  const z=clamp(s.z,29.5,31);
  for(const [k,c]of [['x',blue],['y',teal]]){
   v+=line(sample(76,29.5,31,t=>[X(t),Y(spot(t)[k])]),c,2.7)+dot(X(z),Y(spot(z)[k]),c,4.7);
  }
  v+=line([[X(z),40],[X(z),202]],dim,1.2,'3 5')+txt(401,23,'σx',blue,'start',650)+txt(493,23,'σy',teal,'start',650);
 }
 return {title,description,note,svg:v};
}
