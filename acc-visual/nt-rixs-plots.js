import {chart,label,line,dot,teal,blue,violet,orange,navy,grey,hot} from './facility-chart.js';
import {RIXS as G,width,inputAt,shiftAt,scanData,events,gate} from './nt-rixs.js';
import {lerp,clamp} from './nt-time.js';
const output=(a,title,description,note,svg)=>({title,description,note,svg:(a?.svg||'')+svg});
const sequence=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
const rect=(x,y,w,h,c,a=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity="'+a+'"/>';
const bar=(a,x,y,u,v,c,w=2,dash='none')=>line([[a.X(x),a.Y(y)],[a.X(u),a.Y(v)]],c,w,dash);
const pt=(a,x,y,c,r=4)=>dot(a.X(x),a.Y(y),c,r);
const scale=l=>l('Illustrative rays · transverse scales enlarged','示例光线 · 横向尺度放大');
function incident(s,l){
 const x=s.s,i=s.i;
 if(i<=1){
  const a=chart([-1.5,-1,-.5,0,.5,1,1.5],[0,.5,1],l('Angle / relative units','角度 / 相对单位'),l('Intensity / relative units','强度 / 相对单位'));
  const y=q=>Math.exp(-2*q*q),u=lerp(-1.5,1.5,s.t),v=.65;
  const aperture=rect(a.X(-v),44,a.X(v)-a.X(-v),149,teal,.1);
  return output(a,l('Front-end acceptance','前端接收范围'),l('The tinted band shows the central rays admitted by the aperture.','浅色区内的中央光线可通过前端开口。'),l('Illustrative profile · 853 eV','示例分布 · 853 eV'),
   aperture+a.curve(y,blue)+a.cursor(u,y(u),Math.abs(u)>v?hot:teal));
 }
 if(i<7||i===10||i===11){
  const xs=i<6?[16,20,22,26,31.1,34]:i===6?[30,35,40,45,50,55]:i===10?[75.4,75.55,75.7,75.85,76]:[75.8,75.85,75.9,75.95,76];
  const a=chart(xs,[0,250,500,750,1000],l('Optical path / m','光程 / m'),l('Half-width / μm','光斑半宽 / μm'));
  const u=clamp(x,xs[0],xs.at(-1));
  let p=line([[a.X(u),44],[a.X(u),193]],navy,1.15,'4 3');
  for(const j of [0,1]){
   const c=j?orange:teal;p+=a.curve(z=>width(z,j),c)+pt(a,u,width(u,j),c,5);
  }
  return output(a,l('Separate focal planes','两个方向的焦点'),l('Teal tracks horizontal width. Orange tracks vertical width. M3 images the horizontal slit onto the sample.','青色为水平半宽，橙色为竖直半宽。M3 将水平狭缝成像到样品。'),l('Synthetic envelope of one energy component','单一能量分量的示例包络'),p);
 }
 const a=chart([852.84,852.92,853,853.08,853.16],[-150,-75,0,75,150],l('Incoming photon / eV','入射光子 / eV'),l('Height / μm','高度 / μm'));
 const f=i<10?clamp((x-54.5)/21.5):1;
 const h=Array.from({length:7},(_,j)=>48*(j-3));
 const b=h.map(z=>[a.X(inputAt(z)),a.Y(z*f)]);
 return output(a,l('Incident energy and height','入射能量与高度'),l('Dispersion grows between the plane grating and the sample. Each height has a calibrated incident energy.','从平面光栅到样品，高度差逐渐展开。每个高度对应标定后的入射能量。'),l('BL-G900 · second order · idealized central groove','BL-G900 · 二级衍射 · 中央刻线近似'),
  line(h.map(z=>[a.X(inputAt(z)),a.Y(z)]),grey,2.4,'4 5')+line(b,blue)+b.map(([u,v],j)=>dot(u,v,[blue,blue,teal,violet,orange,orange,hot][j])).join('')+pt(a,G.target.ein,G.target.y*f,navy));
}
function resonance(s,l){
 const {i,target:q}=s;
 if(i<=15){
  const up=s.excite,down=s.relax;
  let svg=line([[98,190],[565,190]],blue,3)+line([[98,65],[565,65]],violet,3)+label(74,195,'2p₃/₂')+label(74,70,'3d');
  const y=lerp(190,65,up),z=lerp(65,190,down);
  svg+=dot(201,190,hot,8)+dot(201,y,orange,8)+dot(456,z,teal,8)+label(201,40,'Eᵢₙ = '+q.ein.toFixed(3)+' eV',orange)+label(456,40,'Eₒᵤₜ = '+q.eout.toFixed(3)+' eV',teal);
  svg+=line([[201,182],[201,74]],orange,1.4,'3 4')+line([[456,74],[456,182]],teal,1.4,'3 4');
  svg+=label(327,128,i===14?l('Absorb','吸收'):l('Emit','发射'),navy)+label(329,222,'ΔE = 1.10 eV',hot);
  return output(null,l('Resonant scattering at Ni L₃','镍 L₃ 边共振散射'),l('Gold marks the promoted electron. Teal marks a valence electron that fills the vacancy and emits a photon.','金色为被激发的电子，青色为随后填补空穴并引起发光的价电子。'),l('Level sketch · residual excitation energy shown separately','能级示意 · 末态激发能单独标出'),svg);
 }
 if(i===16){
  const o=[411,163],v=t=>[o[0]+200*Math.cos(t),o[1]-200*Math.sin(t)],p=v(Math.PI*5/6);
  let svg=line([[111,163],o],blue,3)+line([o,[615,163]],grey,1.4,'3 5')+line([o,p],orange,3);
  svg+=line(sequence(47,t=>[411+78*Math.cos(t*Math.PI*5/6),163-78*Math.sin(t*Math.PI*5/6)]),violet,1.8)+label(457,64,'150°',violet);
  svg+=line([[416,112],[416,208]],teal,7)+label(405,233,'NiPS₃')+label(114,143,'Eᵢₙ',blue)+label(205,62,'M4',orange)+dot(lerp(o[0],p[0],s.t),lerp(o[1],p[1],s.t),orange);
  return output(null,l('Scattering geometry','散射几何'),l('The 150° angle is measured between the incoming direction and the spectrometer axis.','150° 指入射光前进方向与散射光接收轴之间的夹角。'),l('Normal incidence · angle in the scattering plane','正入射 · 散射平面内的角度'),svg);
 }
 if(i<=18){
  const a=chart([-160,-80,0,80,160],[-8,-4,0,4,8],l('Height on sample / μm','样品高度 / μm'),l('Height on CCD / mm','CCD 高度 / mm'));
  const v=h=>-43*h/1000,h=320*s.t-160;
  return output(a,l('One stripe, many rows','一条竖线，多行信号'),l('The inverted image spans 13.76 mm for a 320 μm stripe. Row calibration converts the image back to sample height.','320 微米的竖线在像面上倒像，长度达 13.76 毫米。行标定可换算回样品高度。'),l('M4 · first-order imaging','M4 · 一阶成像'),a.curve(v,teal)+a.cursor(h,v(h),orange));
 }
 const a=chart([848,849,850,851,852,853,854],[500,650,800,950,1100],l('Outgoing photon / eV','出射能量 / eV'),l('CCD column','CCD 列号'));
 const g=e=>G.W/2+shiftAt(e)/G.pixel;
 return output(a,l('Calibrate the horizontal axis','标定水平坐标'),l('The second grating maps outgoing energy to column. Gold marks the selected inelastic photon.','第二块光栅把出射能量映射为列号。金色点对应选中的非弹性散射光子。'),l('Spec-G1000 · third order · example detector tilt 25°','Spec-G1000 · 三级衍射 · 示例探测器倾角 25°'),a.curve(g,blue)+a.cursor(q.eout,g(q.eout),orange));
}
function centroids(s,l){
 const [u,v]=G.center,A=Math.floor(u)+.5,B=Math.floor(v)+.5;
 const X=x=>225+(x-A)*34,Y=y=>122+(y-B)*34;
 let svg=label(225,20,l('Five by five pixels','5 × 5 像元'));
 for(const q of G.charge)svg+=rect(X(q.col)-16,Y(q.row)-16,32,32,teal,.1+s.pulse*q.weight*.88);
 const x=X(lerp(A,u,s.center)),y=Y(lerp(B,v,s.center));
 if(s.i===23)svg+=line([[x,36],[x,207]],orange,1.45)+line([[135,y],[315,y]],orange,1.45)+dot(x,y,orange,4.3);
 svg+=label(470,85,l('Charge centroid','电荷质心'),navy)+label(470,119,'u = '+u.toFixed(3),orange)+label(470,147,'v = '+v.toFixed(3),teal)+label(470,184,'ΔE = '+G.read.loss.toFixed(3)+' eV',blue);
 return output(null,l('One X-ray event','一次光子事件'),l('The centroid uses the charge in every cell. Fractional pixel coordinates give the energy and source height.','各像元电荷共同决定质心。带小数的像元坐标可换算光子能量与样品高度。'),l('Simulated charge packet · 16 μm pitch','模拟电荷团 · 像元间距 16 微米'),svg);
}
function scatter(s,l){
 const a=chart([-.5,0,1,2,3,4,5],[-160,-80,0,80,160],s.i===24?'853 eV − Eₒᵤₜ / eV':l('Energy loss / eV','能损 / eV'),l('Height on sample / μm','样品高度 / μm'));
 const u=.65+3.95*s.cut,open=s.i===26,xx=q=>lerp(853-q.eout,q.loss,s.correct);
 let svg=open?rect(a.X(.65),44,a.X(u)-a.X(.65),149,teal,.12):'';
 const paths=['',''];
 for(const q of events.slice(0,s.written)){
  if(xx(q)>5)continue;
  const on=!open||gate(q.loss,1)&&q.loss<=u;
  paths[+on]+='M'+a.X(xx(q)).toFixed(1)+' '+a.Y(q.y).toFixed(1)+'h.1';
 }
 svg+=paths.map((p,j)=>p?'<path d="'+p+'" stroke="'+(j?teal:grey)+'" stroke-width="3" stroke-linecap="round"/>':'').join('');
 svg+=bar(a,0,160,0,-160,violet,1.35,'4 3');
 if(s.i===24&&s.written)svg+=pt(a,xx(events[s.written-1]),events[s.written-1].y,orange);
 if(s.i===25)svg+=pt(a,xx(s.probe),s.probe.y,orange);
 return output(a,s.i===24?l('Before row correction','逐行校正之前'):l('Separate energy losses','分开不同能损'),l('The dashed line marks zero. Correcting the incident energy row by row straightens the elastic band.','虚线表示零点。按行校正入射能量，弹性峰所在的倾斜条带就会竖直对齐。'),l('Synthetic single exposure · positive loss convention','合成单次曝光 · 能损取正'),svg);
}
const palette=['#e6eef7','#c5deef','#93ceda','#5ab6bf','#208d9d','#19637f','#174369'];
const mapRows=Array.from({length:2},(_,k)=>scanData.map((c,x)=>{
 const paths=palette.map(()=>''),dx=38+330*k+5*x;
 for(let y=0;y<G.ny;y++){
  const v=Math.min(6,Math.floor(c.rows[y][k]/2));
  paths[v]+='M'+dx+' '+(205-4.4*y).toFixed(1)+'h5.2v-4.6h-5.2Z';
 }
 return paths;
}));
function maps(s,l){
 let svg='';
 for(let k=0;k<2;k++){
  const ox=38+330*k;
  svg+=label(ox+112,20,k?l('d–d signal','d–d 信号'):l('Elastic','弹性'),k===Math.round(s.mode)?teal:navy);
  svg+=rect(ox,29,225,176,'#f4f7fa');
  for(let c=0;c<palette.length;c++){
   const path=mapRows[k].slice(0,s.scan+1).map(q=>q[c]).join('');
   if(path)svg+='<path d="'+path+'" fill="'+palette[c]+'"/>';
  }
  if(s.scan<44)svg+=line([[ox+5*s.scan+2,29],[ox+5*s.scan+2,204]],orange,1.8);
  if(Math.round(s.mode)===k)svg+=line([[ox,208],[ox+225,208]],teal,2.6);
  svg+=label(ox+112,231,'360 × 320 μm');
 }
 for(let j=0;j<7;j++)svg+=rect(621,29+(6-j)*25,14,25,palette[j]);
 svg+=label(657,43,'12+')+label(657,202,'0');
 return output(null,l('One scan, two maps','一次扫描，两幅图'),l('Both windows use the same synthetic counts and color scale. The d–d channel selectively reveals the nickel-containing layers.','两图使用相同的合成事件和色标。d–d 通道可以辨出含镍的薄层。'),l('Counts per 8 μm bin · simulated sample','每个 8 微米分箱的计数 · 合成样品'),svg);
}
export function rixsPlot(id,s,lang){
 const l=(a,b)=>lang==='zh'?b:a;
 return (s.i<=13?incident:s.i<=21?resonance:s.i<=23?centroids:s.i<=26?scatter:maps)(s,l);
}
