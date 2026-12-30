// Independent, deterministic accelerator models. Distances are SI internally.
import {twoPanelChartLayout} from './principle-chart-layout.js';
import {transverseState,ellipseCov} from './principle-transverse-state.js';
import {computeDipole,dipoleControls,dipoleState} from './principle-dipole.js';
import {computeDispersion,dispersionControls,dispersionState} from './principle-dispersion.js';
import {drawDispersionOptics} from './principle-optics-charts.js';
const C = {mint:'#008e96',gold:'#b87816',blue:'#1763d5',compare:'#8350bc',muted:'#60768e',grid:'#d7e2ee',ink:'#ffffff',white:'#172c48',red:'#c45159'};
const TAU = 2 * Math.PI;
const REST_GEV = .00051099895;
const rigidity = energy => Math.sqrt(energy * (energy + 2 * REST_GEV)) / .299792458;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const control = (key,label,min,max,step,value,unit) => ({key,label,min,max,step,value,unit});
function normalize(controls, input = {}) {
  return Object.fromEntries(controls.map(c => {
    const raw = input?.[c.key];
    const n = raw === null || raw === '' ? NaN : Number(raw);
    return [c.key, clamp(Number.isFinite(n) ? n : c.value, c.min, c.max)];
  }));
}
const metric = (label,value,unit='') => ({label,value,unit});
const mul = (a,b) => [a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3]];
const apply = (m,x,p) => [m[0]*x+m[1]*p,m[2]*x+m[3]*p];
const drift = s => [1,s,0,1];
function quad(k,l) {
  if (Math.abs(k)<1e-14) return drift(l);
  const q=Math.sqrt(Math.abs(k)), a=q*l;
  return k>0 ? [Math.cos(a),Math.sin(a)/q,-q*Math.sin(a),Math.cos(a)] : [Math.cosh(a),Math.sinh(a)/q,q*Math.sinh(a),Math.cosh(a)];
}
const covariance = (eps,beta,alpha) => [eps*beta,-eps*alpha,-eps*alpha,eps*(1+alpha*alpha)/beta];
function transport(s,m) { return mul(mul(m,s),[m[0],m[2],m[1],m[3]]); }
const samples = (n,fn) => Array.from({length:n},(_,i)=>fn(i/(n-1),i));
const opticsSource = {title:'CERN · 横向线性束流动力学',url:'https://arxiv.org/abs/2107.02614'};
const twissSource = {title:'USPAS / LBNL · 横向运动与相空间',url:'https://www2.als.lbl.gov/als_physics/Fernando/USPASJan2023/Lectures/Simon/USPAS_Winter2023_5_Transverse_II.pdf'};

const magnet = {
  id:'magnet',group:'magnets',title:'二极磁铁与磁刚度',english:'Dipole & magnetic rigidity',
  summary:'同一磁场里，动量越高的电子，弯转半径越大。',
  explanation:'磁场改变电子运动方向而不直接改变其动能。磁刚度把电子动量与弯转能力联系起来；磁场和有效长度共同决定偏转角。',
  formula:'pc = √[K(K + 2mₑc²)]；Bρ [T·m] = p [GeV/c] / 0.299792458；θ = BL / (Bρ)',
  modelNote:'K 是电子动能，mₑc² = 0.000510999 GeV。均匀硬边扇形二极场，圆弧和磁极使用相同的固定几何比例；改变参数表示不同磁铁设计，非同一真空室内的任意轨道。参数范围使总偏转小于 75°，默认 1 GeV 用于看清曲率。忽略边缘聚焦、辐射与能量损失；并非 HEPS 工程尺寸。',
  device:'booster',keywords:['二极铁','弯转','动量','磁刚度','洛伦兹力'],
  sources:[{title:'CERN · 加速器工程与技术：磁刚度',url:'https://cds.cern.ch/record/2743158/files/Bordry2020_Chapter_AcceleratorEngineeringAndTechn.pdf'}],
  controls:dipoleControls,compute:computeDipole,draw:drawMagnet,
  moment(r,time){const p=dipoleState(r,time);return `s = ${p.s.toFixed(3)} / ${r.params.length.toFixed(3)} m · θ = ${(p.angle*1000).toFixed(2)} mrad · K = ${r.params.energy.toFixed(2)} GeV`;}
};

const quadrupole = {
  id:'quadrupole',group:'magnets',title:'四极磁铁的双平面作用',english:'Quadrupole focusing',
  summary:'同一四极铁在一个横向平面聚焦，同时在另一个平面散焦。',
  explanation:'近轴磁场随偏离磁中心的距离线性增长。正梯度在本图的符号约定下聚焦 x 平面、散焦 y 平面；翻转梯度会交换两个平面的作用。',
  formula:'k = G / (Bρ)；x″ + kx = 0，y″ − ky = 0；薄透镜近似 1/f = kL',
  modelNote:'固定电子动能 6 GeV，正梯度定义为水平聚焦。使用硬边四极铁的精确线性矩阵，后接 3 m 漂移。初始 x = y = 偏移量，x′ = y′ = 0。忽略耦合、边缘场和色差。',
  device:'storage',keywords:['四极铁','聚焦','散焦','磁梯度','横向'],sources:[opticsSource],
  controls:[control('gradient','有符号梯度',-40,40,1,20,'T/m'),control('length','磁铁长度',.2,1,.05,.5,'m'),control('offset','入口横向偏移',.2,4,.1,2,'mm')],
  compute(input) {
    const params=normalize(this.controls,input),{gradient,length,offset}=params,k=gradient/rigidity(6),mx=quad(k,length),my=quad(-k,length),x0=offset*1e-3;
    const [exitX,exitXP]=apply(mx,x0,0),[exitY,exitYP]=apply(my,x0,0);
    const path=samples(161,t=>{const s=-1+t*(length+4),mX=s<0?[1,0,0,1]:s<=length?quad(k,s):mul(drift(s-length),mx),mY=s<0?[1,0,0,1]:s<=length?quad(-k,s):mul(drift(s-length),my);return {s,x:apply(mX,x0,0)[0],y:apply(mY,x0,0)[0]};});
    return {params,k,mx,my,exitX,exitY,exitXP,exitYP,path,metrics:[metric('归一化梯度 k',k,'m⁻²'),metric('x 出口角',exitXP*1000,'mrad'),metric('y 出口角',exitYP*1000,'mrad'),metric('x 平面作用',k>0?'聚焦':k<0?'散焦':'漂移')]};
  },draw:drawQuadrupole
};

const fodo = {
  id:'fodo',group:'transverse',title:'FODO 与稳定区',english:'Alternating-gradient lattice',
  summary:'聚焦与散焦磁铁交替排列，两个横向平面都可以获得稳定输运。',
  explanation:'一个平面的 F 在另一个平面就是 D。整周期矩阵决定长期稳定性；聚焦过强时，逐周期偏移仍可能增长。',
  formula:'M = QF · O(L) · QD · O(L)；Tr(M) = 2 − (L/f)²；cos μ = Tr(M)/2；稳定条件 |Tr(M)| < 2',
  modelNote:'等焦距、零长度薄透镜 FODO；L 是相邻四极铁间的漂移长度，一周期长 2L。从 F 后开始跟踪。x₀ = 0.4 mm，x′₀ = 0.15 mrad，两平面相同。边界 |Tr| = 2 不计作稳定。曲线横向范围固定 ±4 mm，超范围处标记边界并报告实际峰值；这不是物理孔径或粒子损失。',
  device:'booster',keywords:['FODO','交替梯度','周期','相移','稳定性'],sources:[opticsSource],
  controls:[control('focalLength','焦距绝对值 f',.6,5,.1,2,'m'),control('drift','相邻磁铁间距 L',.5,2,.1,1,'m'),control('cells','周期数',2,10,1,6,'个')],
  compute(input) {
    const params=normalize(this.controls,input);params.cells=Math.round(params.cells);
    const {focalLength:f,drift:L,cells}=params,F=[1,0,-1/f,1],D=[1,0,1/f,1],O=drift(L),mx=mul(mul(mul(F,O),D),O),my=mul(mul(mul(D,O),F),O),trace=mx[0]+mx[3],stable=Math.abs(trace)<2-1e-12,phase=stable?Math.acos(trace/2):0;
    const path=[{s:0,x:.0004,y:.0004}];let x=.0004,xp=.00015,y=.0004,yp=.00015;
    for(let cell=0;cell<cells;cell++) for(let half=0;half<2;half++) {
      for(let j=1;j<=12;j++) path.push({s:(cell*2+half)*L+j*L/12,x:x+xp*j*L/12,y:y+yp*j*L/12});
      x+=xp*L;y+=yp*L;xp+=(half===0?1:-1)*x/f;yp+=(half===0?-1:1)*y/f;
    }
    const maxAmplitude=Math.max(...path.flatMap(p=>[Math.abs(p.x),Math.abs(p.y)]));
    return {params,mx,my,trace,stable,phase,path,maxAmplitude,metrics:[metric('矩阵迹 Tr(M)',trace),metric('单周期相移',stable?phase*180/Math.PI:'无稳定相移','°'),metric('线性稳定性',stable?'稳定':'不稳定 / 边界'),metric('周期长度',2*L,'m')]};
  },draw:drawFodo
};

const emittance = {
  id:'emittance',group:'transverse',title:'发射度与 Twiss 参数',english:'Emittance & phase space',
  summary:'相空间椭圆的面积刻画发射度，形状和倾斜由 Twiss 参数决定。',
  explanation:'束流大小由发射度与 β 共同决定；相同发射度可以对应不同的束斑尺寸和角散度。无耦合线性输运会改变椭圆形状，但保留其面积。',
  formula:'Σ = ε[[β, −α], [−α, γ]]；βγ − α² = 1；ε = √detΣ；σₓ = √(εβ)',
  modelNote:'几何 rms 发射度，单一无耦合横向平面。实线是当前切面的 1 rms 椭圆，面积 πε；灰线为入口参考。散点是协方差精确匹配的确定性样本，并非全部位于 1 rms 内。模型和曲线跟踪同一批粒子，x(s)=x₀+sx′₀，角度不变。坐标固定，散点超范围时裁切；不计加速、散射、色散或非线性。',
  device:'linac',keywords:['发射度','相空间','Twiss','束斑','协方差'],sources:[twissSource,opticsSource],
  controls:[control('emittance','几何 rms 发射度',.1,1,.1,.5,'nm·rad'),control('beta','β 函数',3,8,.5,5,'m'),control('alpha','α 参数',-1,1,.1,1,'')],
  compute(input) {
    const params=normalize(this.controls,input),{emittance,beta,alpha}=params,eps=emittance*1e-9,gamma=(1+alpha*alpha)/beta,cov=covariance(eps,beta,alpha),sigmaX=Math.sqrt(cov[0]),sigmaPrime=Math.sqrt(cov[3]);
    const envelope=samples(121,t=>{const s=t*10,cov=transport(covariance(eps,beta,alpha),drift(s));return {s,sigma:Math.sqrt(cov[0]),covariance:cov};});
    return {params,eps,gamma,covariance:cov,sigmaX,sigmaPrime,envelope,metrics:[metric('入口 rms 束斑 σₓ',sigmaX*1e6,'μm'),metric('入口 rms 角散度 σₓ′',sigmaPrime*1e6,'μrad'),metric('椭圆面积 πε',Math.PI*emittance,'nm·rad'),metric('入口 γ 函数',gamma,'m⁻¹')]};
  },draw:drawEmittance
};

const matching = {
  id:'matching',group:'transverse',title:'束流包络与光学匹配',english:'Envelope & optical matching',
  summary:'初始 Twiss 参数偏离通道的匹配条件时，束流包络会周期性起伏。',
  explanation:'匹配描述束流椭圆与聚焦通道的相容性。失配会增加局部束斑的峰值；在本线性模型中，它并不使细粒度发射度增长。',
  formula:'M(s) = [[cos(s/βₘ), βₘsin(s/βₘ)], [−sin(s/βₘ)/βₘ, cos(s/βₘ)]]；Σ(s) = MΣ₀Mᵀ；Bmag = (β₀/βₘ + γ₀βₘ)/2',
  modelNote:'恒定聚焦通道，βₘ = 4 m，αₘ = 0；全长 40 m。控制 β₀/βₘ 与 α₀。相空间、移动切面和包络使用同一线性矩阵与同一批粒子。金色椭圆为匹配参考，包络为 ±1 rms；坐标固定。Bmag = 1 时椭圆不变，粒子仍然运动。线性失配不增加发射度；不包含非线性相混合、空间电荷、辐射或孔径损失。',
  device:'booster',keywords:['匹配','失配','包络','Twiss','Bmag'],sources:[{title:'USPAS · 光学失配',url:'https://uspas.fnal.gov/materials/15Rutgers/lecture_Tu6.pdf'},twissSource],
  controls:[control('ratio','入口 β₀ / βₘ',.5,2,.05,1.8,''),control('alpha','入口 α₀',-1.5,1.5,.1,.8,''),control('emittance','几何 rms 发射度',.1,1.5,.1,.6,'nm·rad')],
  compute(input) {
    const params=normalize(this.controls,input),{ratio,alpha,emittance}=params,betaM=4,beta=betaM*ratio,eps=emittance*1e-9,cov=covariance(eps,beta,alpha),matchedSigma=Math.sqrt(eps*betaM),mismatch=(ratio+(1+alpha*alpha)/ratio)/2;
    const envelope=samples(201,t=>{const s=40*t,mu=s/betaM,m=[Math.cos(mu),betaM*Math.sin(mu),-Math.sin(mu)/betaM,Math.cos(mu)],c=transport(cov,m);return {s,sigma:Math.sqrt(c[0]),covariance:c,matrix:m};});
    return {params,betaM,beta,eps,covariance:cov,matchedSigma,mismatch,envelope,metrics:[metric('失配因子 Bmag',mismatch),metric('匹配束斑 σₘ',matchedSigma*1e6,'μm'),metric('峰值 / 匹配束斑',Math.sqrt(mismatch+Math.sqrt(Math.max(0,mismatch*mismatch-1)))),metric('几何 rms 发射度',emittance,'nm·rad')]};
  },draw:drawMatching
};

const dispersion = {
  id:'dispersion',group:'transverse',title:'色散与动量偏差',english:'Dispersion & momentum spread',
  summary:'有色散的位置，动量偏差会转换为横向位置偏差，并增大束斑。',
  explanation:'束流位置由横向振荡与色散偏移叠加。平均动量偏差移动束流质心；动量展宽使不同动量的粒子占据不同横向位置。',
  formula:'δ = Δp/p₀；x(s) = xβ(s) + D(s)δ\nσₓ²(s) = εβ(s) + D²(s)σδ²（两项不相关）',
  modelNote:'对称薄弯消色差示例：B1 在 s=0、Q 在 6 m、B2 在 12 m；K=1/3 m⁻¹，每次参考弯角 θ=Dmax/6。由漂移和薄元件映射产生三角形色散隆起，出口 D=D′=0。初始 ε=0.5 nm·rad、β=5 m、α=0，横向振荡也按同一矩阵输运。96 个确定性样本精确匹配均值和协方差，并非高斯随机抽样。模型、散点和 rms 读数跟踪同一当前切面；坐标固定。忽略高阶色差、边缘场和辐射，不表示 HEPS 实际磁格。',
  device:'storage',keywords:['色散','动量展宽','能散','束斑','δ'],sources:[opticsSource,twissSource],
  controls:dispersionControls,compute:computeDispersion,draw:drawDispersionOptics,
  moment(r,time){const q=dispersionState(r,time);return `s = ${q.s.toFixed(3)} m · D = ${q.d.toFixed(3)} m · ⟨x⟩ = ${(q.x*1000).toFixed(3)} mm · σₓ = ${(q.sigma*1000).toFixed(3)} mm`;}
};

const orbit = {
  id:'orbit',group:'transverse',title:'闭合轨道与轨道校正',english:'Closed orbit & correction',
  summary:'局部偏转误差影响整个闭合轨道；多个校正铁通过响应矩阵共同减小偏差。',
  explanation:'位置监测器测得闭轨偏差后，可利用每个校正铁对各监测点的响应求解校正量。校正比例控制已计算修正量的施加程度。',
  formula:'R(s,j) = √(βsβj) cos(|ψs−ψj|−πν) / [2sin(πν)]；x = Rθ；θc = −g(RcᵀRc)⁻¹RcᵀxBPM',
  modelNote:'示例环周长 C = 120 m，恒定聚焦 β = C/(2πν)。一个误差踢位于 s = 0；两个校正铁位于 0.22C、0.68C；16 个等间隔 BPM。用最小二乘减小 BPM rms。忽略噪声、执行器限幅、耦合及非线性；并非 HEPS 实际轨道。环图夸大横向位移。',
  device:'storage',keywords:['闭轨','轨道校正','响应矩阵','校正铁','BPM'],sources:[opticsSource,{title:'USPAS · 储存环响应矩阵',url:'https://uspas.fnal.gov/programs/2005/UCB/courses/Response-Matrix.shtml'}],
  controls:[control('kick','误差偏转角',-150,150,5,80,'μrad'),control('tune','横向工作点 ν',2.1,2.9,.01,2.28,''),control('correction','校正施加比例',0,1,.05,.85,'')],
  compute(input) {
    const params=normalize(this.controls,input),{kick,tune,correction}=params,circumference=120,beta=circumference/(TAU*tune),correctorPositions=[.22*circumference,.68*circumference];
    const response=(s,j)=>beta*Math.cos(TAU*tune*Math.abs(s-j)/circumference-Math.PI*tune)/(2*Math.sin(Math.PI*tune));
    const bpms=Array.from({length:16},(_,i)=>{const s=(i+.5)*circumference/16;return {s,before:response(s,0)*kick*1e-6,row:correctorPositions.map(j=>response(s,j))};});
    let aa=0,ab=0,bb=0,ax=0,bx=0;
    for(const p of bpms) {const [a,b]=p.row;aa+=a*a;ab+=a*b;bb+=b*b;ax+=a*p.before;bx+=b*p.before;}
    const determinant=aa*bb-ab*ab,correctorKicks=[-correction*(bb*ax-ab*bx)/determinant,-correction*(aa*bx-ab*ax)/determinant];
    const point=s=>{const before=response(s,0)*kick*1e-6;return {s,before,after:before+correctorPositions.reduce((sum,j,i)=>sum+response(s,j)*correctorKicks[i],0)};};
    const bpmReadings=bpms.map(p=>point(p.s)),path=samples(241,t=>point(t*circumference)),rmsBefore=Math.sqrt(bpmReadings.reduce((s,p)=>s+p.before*p.before,0)/16),rmsAfter=Math.sqrt(bpmReadings.reduce((s,p)=>s+p.after*p.after,0)/16);
    return {params,circumference,beta,correctorPositions,correctorKicks,bpmReadings,orbit:path,rmsBefore,rmsAfter,metrics:[metric('校正前 BPM rms',rmsBefore*1000,'mm'),metric('校正后 BPM rms',rmsAfter*1000,'mm'),metric('校正铁 C1',correctorKicks[0]*1e6,'μrad'),metric('校正铁 C2',correctorKicks[1]*1e6,'μrad')]};
  },draw:drawOrbit
};

export const transverseEntries = [magnet,quadrupole,fodo,emittance,matching,dispersion,orbit];

function label(ctx,text,x,y,color=C.muted,size=12,align='left') {ctx.fillStyle=color;ctx.font=`${size}px system-ui, sans-serif`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillText(String(text),x,y);}
function line(ctx,points,color=C.mint,width=2,dash=[]) {if(!points.length)return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);}
function dot(ctx,x,y,color=C.mint,r=3) {ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill();}
function box(ctx,x,y,w,h,color=C.grid,fill='#f5f8fc') {ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.strokeStyle=color;ctx.lineWidth=1;ctx.strokeRect(x,y,w,h);}
function arrow(ctx,x1,y1,x2,y2,color=C.mint) {line(ctx,[[x1,y1],[x2,y2]],color,1.5);const a=Math.atan2(y2-y1,x2-x1);line(ctx,[[x2-6*Math.cos(a-.5),y2-6*Math.sin(a-.5)],[x2,y2],[x2-6*Math.cos(a+.5),y2-6*Math.sin(a+.5)]],color,1.5);}
function fmt(n) {return Math.abs(n)>=10000?n.toExponential(1):Math.abs(n)>=100?Math.round(n).toString():Math.abs(n)>=10?n.toFixed(1):Math.abs(n)>=1?n.toFixed(2):Math.abs(n)>=.01?n.toFixed(3):n===0?'0':n.toExponential(1);}
function plot(ctx,x,y,w,h,xmin,xmax,ymin,ymax,xlabel,ylabel) {
  const X=v=>x+(v-xmin)/(xmax-xmin)*w,Y=v=>y+h-(v-ymin)/(ymax-ymin)*h;
  for(let i=0;i<=4;i++) {const px=x+i*w/4,py=y+i*h/4;line(ctx,[[px,y],[px,y+h]],C.grid,1);line(ctx,[[x,py],[x+w,py]],C.grid,1);label(ctx,fmt(xmin+(xmax-xmin)*i/4),px,y+h+17,C.muted,11,'center');label(ctx,fmt(ymax-(ymax-ymin)*i/4),x-9,py+4,C.muted,11,'right');}
  if(ymin<0&&ymax>0)line(ctx,[[x,Y(0)],[x+w,Y(0)]],C.muted,1,[4,4]);
  label(ctx,xlabel,x+w,y+h+34,C.muted,11,'right');label(ctx,ylabel,x,y-11,C.muted,11);
  return {X,Y,x,y,w,h};
}
function chartLine(ctx,p,data,xkey,ykey,color=C.mint,dash=[]) {ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();line(ctx,data.map(d=>[p.X(d[xkey]),p.Y(d[ykey])]),color,2,dash);ctx.restore();}
function legend(ctx,x,y,items,width) {const step=Math.min(108,width/items.length);items.forEach(([text,color,dashed],i)=>{const cx=x+i*step;line(ctx,[[cx,y-4],[cx+12,y-4]],color,2,dashed?[4,3]:[]);label(ctx,text,cx+18,y,C.muted,11);});}
function phaseTime(time) {return clamp(Number.isFinite(time)?time:0,0,24)/24;}
function moving(ctx,pts,X,Y,t,color=C.mint,count=7) {for(let i=0;i<count;i++){const phase=i===0?t:(t+i/count)%1,n=Math.floor(phase*(pts.length-1)),p=pts[n];dot(ctx,X(p),Y(p),color,i===0?4:2.4);}}
function caption(ctx,w,title,sub) {label(ctx,title,26,25,C.white,14);label(ctx,sub,w-25,25,C.muted,11,'right');}
function frame(ctx,w,h,title,sub) {caption(ctx,w,title,sub);const layout=twoPanelChartLayout(w,h),d=layout.diagram;box(ctx,d.x,d.y,d.w,d.h,'#e6edf5','#f8fafd');return layout;}
function clipped(ctx,area,draw) {ctx.save();ctx.beginPath();ctx.rect(area.x,area.y,area.w,area.h);ctx.clip();draw();ctx.restore();}
function panelPlot(ctx,area,range,names,items=[],note='') {
  const head=items.length||note?48:26,p=plot(ctx,area.x+48,area.y+head,area.w-66,area.h-head-38,...range,names[0],'');
  label(ctx,names[1],p.x,area.y+14,C.muted,11);
  if(items.length)legend(ctx,p.x,area.y+33,items,p.w);
  if(note)label(ctx,note,p.x,area.y+33,C.muted,11);
  return p;
}

function drawMagnet(ctx,w,h,r,time,options={}) {
  const layout=frame(ctx,w,h,'磁场中的电子圆弧',''),d=layout.diagram;
  const other=options.compare?.path||[],availableW=d.w-32,availableH=d.h-48,scale=Math.min(availableW/1.9,availableH/1.15),px=d.x+16,py=d.y+26,originX=px,originY=py+availableH;
  for(let x=px+12;x<px+availableW;x+=27)for(let y=py+13;y<py+availableH;y+=27){dot(ctx,x,y,C.grid,1.7);}
  const X=p=>originX+p.x*scale,Y=p=>originY-p.y*scale;
  if(options.trails!==false&&other.length)line(ctx,other.map(p=>[X(p),Y(p)]),C.compare,1.6,[5,4]);
  if(options.trails!==false)line(ctx,r.path.map(p=>[X(p),Y(p)]),C.mint,3);
  for(const [result,color] of [[r,C.mint],...(options.compare?[[options.compare,C.compare]]:[])]){const p=dipoleState(result,time);dot(ctx,X(p),Y(p),color,4);}
  label(ctx,'y: 0–1.15 m',px,py-11,C.muted,11);label(ctx,'x: 0–1.9 m',px+availableW,py-11,C.muted,11,'right');
  label(ctx,`B ⊙ ${fmt(r.params.field)} T`,d.x+d.w-13,d.y+d.h-9,C.gold,12,'right');
  const p=panelPlot(ctx,layout.plot,[.1,1.2,0,1350],['场强 B [T]','偏转角 θ [mrad]'],[],'弧长固定：θ 随 B 线性变化');
  chartLine(ctx,p,r.sweep,'field','angle');dot(ctx,p.X(r.params.field),p.Y(r.angle*1000),C.gold,4);
  if(options.compare?.sweep)chartLine(ctx,p,options.compare.sweep,'field','angle',C.compare,[5,4]);
}

function drawQuadrupole(ctx,w,h,r,time,options={}) {
  const layout=frame(ctx,w,h,'四极场与两平面轨迹','6 GeV 电子 · 硬边模型'),d=layout.diagram;
  const cx=d.x+d.w*.235,cy=d.y+(d.h-40)/2,rad=Math.min(50,d.w*.12,(d.h-76)/2),pole=Math.min(17,rad*.4);
  ctx.beginPath();ctx.arc(cx,cy,rad*.77,0,TAU);ctx.strokeStyle=C.grid;ctx.lineWidth=1;ctx.stroke();
  for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,x=cx+rad*Math.cos(a),y=cy+rad*Math.sin(a);ctx.save();ctx.translate(x,y);ctx.rotate(a);box(ctx,-pole,-pole,pole*2,pole*2,i%2?C.gold:C.blue,i%2?'#f7eedf':'#e9f1fc');ctx.restore();label(ctx,r.k===0?'·':(i%2===0)===(r.k>=0)?'N':'S',x,y+4,C.white,12,'center');}
  arrow(ctx,cx-rad*.78,cy,cx+rad*.78,cy,C.muted);arrow(ctx,cx,cy+rad*.78,cx,cy-rad*.78,C.muted);label(ctx,'x',cx+rad*.86,cy+4,C.muted,11);label(ctx,'y',cx+5,cy-rad*.86,C.muted,11);
  const focus=r.k>=0;
  if(r.k!==0)for(const sign of [-1,1]) {arrow(ctx,cx+sign*rad*.65,cy,cx+sign*rad*(focus ? .25 : .95),cy,C.mint);arrow(ctx,cx,cy+sign*rad*.35,cx,cy+sign*rad*(focus ? .78 : .12),C.blue);}
  dot(ctx,cx,cy,C.mint,3);label(ctx,'横截面',cx,d.y+d.h-31,C.muted,11,'center');
  label(ctx,'电子沿 s 入纸面；两平面作用相反',d.x+d.w/2,d.y+d.h-13,C.muted,11,'center');
  const x0=d.x+d.w*.50,x1=d.x+d.w-12;
  for(let plane=0;plane<2;plane++) {
    const y=d.y+40+plane*Math.min(76,Math.max(60,(d.h-100)*.65)),color=plane?C.blue:C.mint;label(ctx,plane?'y 平面':'x 平面',x0,y-23,color,11);line(ctx,[[x0,y],[x1,y]],C.grid,2,[3,4]);
    const vals=r.path.map(p=>plane?p.y:p.x),max=.045,left=x0,X=s=>left+(s+1)/(r.params.length+4)*(x1-left);
    box(ctx,X(0),y-20,X(r.params.length)-X(0),40,C.gold,'#f7eedf');
    const pts=r.path.map((p,i)=>[X(p.s),y-vals[i]/max*22]);if(options.trails!==false)line(ctx,pts,color,2);const n=Math.floor(phaseTime(time)*(pts.length-1));dot(ctx,pts[n][0],pts[n][1],color,4);
  }
  const combined=[...r.path,...(options.compare?.path||[])],range=50;
  const p=panelPlot(ctx,layout.plot,[-1,Math.max(...combined.map(p=>p.s)),-range,range],['位置 s [m]','横向偏移 [mm]'],[['x',C.mint],['y',C.blue],['磁铁区',C.gold]]);
  ctx.fillStyle='#b8781617';ctx.fillRect(p.X(0),p.y,p.X(r.params.length)-p.X(0),p.h);
  const data=r.path.map(p=>({s:p.s,x:p.x*1000,y:p.y*1000}));chartLine(ctx,p,data,'s','x',C.mint);chartLine(ctx,p,data,'s','y',C.blue);
  if(options.compare?.path){const previous=options.compare.path.map(q=>({s:q.s,x:q.x*1000,y:q.y*1000}));chartLine(ctx,p,previous,'s','x',C.compare,[5,4]);chartLine(ctx,p,previous,'s','y',C.compare,[2,5]);}
}

function drawFodo(ctx,w,h,r,time,options={}) {
  const layout=frame(ctx,w,h,'交替梯度磁格','F / D 随观察平面互换'),d=layout.diagram;
  const x0=d.x+19,x1=d.x+d.w-19,total=2*r.params.drift*r.params.cells,X=s=>x0+s/total*(x1-x0),cy=d.y+(d.h-30)/2,half=Math.min(54,(d.h-78)/2);
  line(ctx,[[x0,cy],[x1,cy]],C.muted,1,[4,4]);
  for(let n=0;n<=r.params.cells*2;n++){const x=X(n*r.params.drift),f=n%2===0;box(ctx,x-5,cy-half,10,half*2,f?C.mint:C.gold,f?'#e3f3f2':'#f7eedf');if(r.params.cells<=7||f)label(ctx,f?'F':'D',x,cy-half-8,f?C.mint:C.gold,11,'center');}
  const scaleMax=.004,Y=v=>cy-v/scaleMax*half;
  for(const key of ['x','y']){const color=key==='x'?C.mint:C.blue;clipped(ctx,{x:x0,y:cy-half,w:x1-x0,h:2*half},()=>{if(options.trails!==false)line(ctx,r.path.map(p=>[X(p.s),Y(p[key])]),color,1.8);for(let i=0;i<6;i++){const t=i===0?phaseTime(time):(phaseTime(time)+i/6)%1,p=r.path[Math.floor(t*(r.path.length-1))];if(Math.abs(p[key])<=scaleMax)dot(ctx,X(p.s),Y(p[key]),color,i?2.4:4);}});}
  label(ctx,r.stable?'稳定：两平面有界振荡':'不稳定：超出图幅部分裁切',d.x+13,d.y+d.h-31,r.stable?C.mint:C.red,11);
  label(ctx,`Tr(M) = ${fmt(r.trace)}`,d.x+13,d.y+d.h-13,C.muted,11);
  const range=4,chartEnd=Math.max(total,...(options.compare?.path||[]).map(p=>p.s)),p=panelPlot(ctx,layout.plot,[0,chartEnd,-range,range],['位置 s [m]','横向偏移 [mm]'],[['x',C.mint],['y',C.blue]]),data=r.path.map(q=>({s:q.s,x:q.x*1000,y:q.y*1000}));
  chartLine(ctx,p,data,'s','x',C.mint);chartLine(ctx,p,data,'s','y',C.blue);
  if(options.compare?.path)for(const key of ['x','y'])chartLine(ctx,p,options.compare.path.map(q=>({s:q.s,[key]:q[key]*1000})),'s',key,C.compare,key==='x'?[5,4]:[2,4]);
  for(const [result,color] of [[r,C.red],...(options.compare?[[options.compare,C.compare]]:[])])for(const key of ['x','y']){const q=result.path.find(q=>Math.abs(q[key])*1000>range);if(q)dot(ctx,p.X(q.s),p.Y(Math.sign(q[key])*range),color,4);}
  label(ctx,`max |x,y| = ${fmt(r.maxAmplitude*1000)} mm`,d.x+d.w-13,d.y+d.h-13,r.maxAmplitude>.004?C.red:C.muted,10,'right');
}

function ellipsePoints(eps,beta,alpha,n=121) {return samples(n,t=>{const a=TAU*t;return {x:Math.sqrt(eps*beta)*Math.cos(a),xp:Math.sqrt(eps/beta)*(Math.sin(a)-alpha*Math.cos(a))};});}
function phasePanel(ctx,d,r,state,extentX,extentP,reference,color,time,options,id) {
  const p=panelPlot(ctx,{...d,h:d.h-42},[-extentX,extentX,-extentP,extentP],['位置 x [μm]','角度 x′ [μrad]']);
  const curve=c=>ellipseCov(c).map(q=>({x:q[0]*1e6,xp:q[1]*1e6}));
  chartLine(ctx,p,curve(reference),'x','xp',color,[4,4]);
  chartLine(ctx,p,curve(state.covariance),'x','xp',C.mint);
  if(options.compare?.eps)chartLine(ctx,p,curve(transverseState(options.compare,id,time).covariance),'x','xp',C.compare,[5,4]);
  clipped(ctx,p,()=>state.particles.forEach((q,i)=>dot(ctx,p.X(q[0]*1e6),p.Y(q[1]*1e6),i===0?C.gold:C.mint,i===0?3:1.4)));
  label(ctx,'s = '+fmt(state.s)+' m · β = '+fmt(state.beta)+' m',d.x+13,d.y+d.h-24,C.muted,10);
  label(ctx,'α = '+fmt(state.alpha)+' · ε = '+fmt(r.params.emittance)+' nm·rad',d.x+13,d.y+d.h-8,C.mint,10);
}
function drawEmittance(ctx,w,h,r,time,options={}) {
  const layout=frame(ctx,w,h,'位置—角度相空间',''),state=transverseState(r,'emittance',time);
  phasePanel(ctx,layout.diagram,r,state,350,70,r.covariance,C.muted,time,options,'emittance');
  const q=panelPlot(ctx,layout.plot,[0,10,0,320],['漂移距离 s [m]','rms 束斑 σₓ [μm]'],[],'灰虚线：入口 · 青色：当前切面');
  chartLine(ctx,q,r.envelope.map(p=>({s:p.s,sigma:p.sigma*1e6})),'s','sigma');
  if(options.compare?.envelope)chartLine(ctx,q,options.compare.envelope.map(p=>({s:p.s,sigma:p.sigma*1e6})),'s','sigma',C.compare,[5,4]);
  dot(ctx,q.X(state.s),q.Y(state.sigma*1e6),C.gold,4);
}
function drawMatching(ctx,w,h,r,time,options={}) {
  const layout=frame(ctx,w,h,'匹配参考与当前相空间',''),state=transverseState(r,'matching',time),reference=[r.eps*r.betaM,0,0,r.eps/r.betaM];
  phasePanel(ctx,layout.diagram,r,state,260,65,reference,C.gold,time,options,'matching');
  const q=panelPlot(ctx,layout.plot,[0,40,0,260],['位置 s [m]','rms 束斑 σₓ [μm]'],[['包络',C.mint],['匹配',C.gold,true]]);
  chartLine(ctx,q,r.envelope.map(p=>({s:p.s,sigma:p.sigma*1e6})),'s','sigma');
  line(ctx,[[q.X(0),q.Y(r.matchedSigma*1e6)],[q.X(40),q.Y(r.matchedSigma*1e6)]],C.gold,1.5,[5,4]);
  if(options.compare?.envelope)chartLine(ctx,q,options.compare.envelope.map(p=>({s:p.s,sigma:p.sigma*1e6})),'s','sigma',C.compare,[5,4]);
  dot(ctx,q.X(state.s),q.Y(state.sigma*1e6),C.gold,4);
}

function drawOrbit(ctx,w,h,r,time,options={}) {
  const layout=frame(ctx,w,h,'闭合轨道与校正铁响应','横向位移夸大 · 示意环'),d=layout.diagram;
  const bodyH=d.h-68,cx=d.x+d.w/2,cy=d.y+8+bodyH/2,rx=Math.min(d.w*.29,bodyH*.65),ry=bodyH*.31,max=.003,amplitude=22;
  const pos=(s,offset=0)=>{const a=TAU*s/r.circumference-Math.PI/2;return [cx+(rx+offset)*Math.cos(a),cy+(ry+offset*.65)*Math.sin(a)];};
  clipped(ctx,{x:d.x+5,y:d.y+5,w:d.w-10,h:bodyH+10},()=>{
  const reference=samples(121,t=>pos(t*r.circumference));line(ctx,reference,C.grid,12);line(ctx,reference,C.muted,1,[3,4]);
  line(ctx,r.orbit.map(p=>pos(p.s,p.before/max*amplitude)),C.gold,1.6,[4,3]);if(options.trails!==false)line(ctx,r.orbit.map(p=>pos(p.s,p.after/max*amplitude)),C.mint,2.3);
  for(const p of r.bpmReadings){const [x,y]=pos(p.s);dot(ctx,x,y,C.blue,2.7);}
  const [ex,ey]=pos(0);box(ctx,ex-6,ey-6,12,12,C.red,'#f9e9eb');label(ctx,'误差踢',ex,ey-14,C.red,11,'center');
  r.correctorPositions.forEach((s,i)=>{const [x,y]=pos(s);box(ctx,x-6,y-6,12,12,C.mint,'#e3f3f2');label(ctx,`C${i+1}`,x+(x>cx?14:-14),y+4,C.mint,11,x>cx?'left':'right');});
  const active=r.orbit[Math.floor(phaseTime(time)*(r.orbit.length-1))];dot(ctx,...pos(active.s,active.after/max*amplitude),C.mint,4);
  label(ctx,'120 m',cx,cy-6,C.white,18,'center');label(ctx,'16 BPM · 2 校正铁',cx,cy+16,C.muted,11,'center');
  });
  label(ctx,`校正前 rms ${fmt(r.rmsBefore*1000)} mm`,d.x+13,d.y+d.h-49,C.gold,12);
  label(ctx,`校正后 rms ${fmt(r.rmsAfter*1000)} mm`,d.x+13,d.y+d.h-30,C.mint,12);
  label(ctx,`β = ${fmt(r.beta)} m · 横向位移放大示意`,d.x+13,d.y+d.h-12,C.muted,11);
  const range=Math.max(.03,max*1000)*1.14,q=panelPlot(ctx,layout.plot,[0,r.circumference,-range,range],['环上位置 s [m]','闭轨偏移 x [mm]'],[['校正前',C.gold,true],['校正后',C.mint],['BPM',C.blue]]);
  const data=r.orbit.map(p=>({s:p.s,before:p.before*1000,after:p.after*1000}));chartLine(ctx,q,data,'s','before',C.gold,[5,4]);chartLine(ctx,q,data,'s','after',C.mint);for(const p of r.bpmReadings)dot(ctx,q.X(p.s),q.Y(p.after*1000),C.blue,2.6);
  if(options.compare?.orbit)chartLine(ctx,q,options.compare.orbit.map(p=>({s:p.s,after:p.after*1000})),'s','after',C.compare,[4,4]);
}
