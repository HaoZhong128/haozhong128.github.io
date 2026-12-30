import {XPCS,pixelP,shells} from './aps-xpcs.js';

export const xpcsText={
 sample:['Illuminate a colloid','照亮胶体样品',
  'A 6 µm coherent spot illuminates suspended particles in the sample cell. Watch the 64 contributions to the field at pixel P add or cancel. The diagram sums one frame step by step. A beamstop protects the sensor from the direct beam.',
  '6 微米的相干光斑照亮样品池内的悬浮粒子。观察 64 个粒子在 P 点的散射电场怎样增强或相消。图中逐项累加同一帧的电场。挡束器遮住透射直射光，保护探测器。','8-ID-I · 9 keV'],
 brownian:['Watch Brownian motion','观察布朗运动',
  'The paths trace random steps in the sample plane. Each 5 ms step has a 31.6 nm spread along one axis. The mean squared displacement grows even though the mean drift is zero in expectation.',
  '细线记录粒子在样品平面内的随机位移。每隔 5 毫秒，单轴位移的均方根约为 31.6 纳米。粒子的平均漂移期望为零，均方位移却不断增加。','⟨Δr²⟩ = 4DΔt'],
 speckle:['Resolve the speckles','看清散斑',
  'Follow the scattered beam to the CdTe detector. A bright speckle forms where waves reinforce each other. As the particles move, the phases change and bright regions fade or grow.',
  '沿飞行管到达碲化镉探测器。来自不同粒子的散射波同相增强，形成亮斑。粒子移动改变相位，亮斑也随之变暗或变亮。','EIGER · 75 µm'],
 pairs:['Compare one pixel twice','同一像素的两次读数',
  'The teal inset holds the first frame. The orange inset follows the delayed frame. Multiply the two intensities at pixel P. Repeat at many start times and pixel positions to measure how quickly the pattern loses memory.',
  '青色小图保留参考帧，橙色小图跟随延迟帧。把像素 P 在这两个时刻的强度相乘。更换起始时刻和像素，重复取样，就能量出散斑随时间失去关联的速度。','I(P, t) × I(P, t + τ)'],
 shells:['Group by scattering angle','按散射角分组',
  'Colored arcs mark three scattering angles. Each dot selects a pixel for analysis. A larger radius means a larger scattering vector q and sensitivity to shorter length scales.',
  '彩色半圆弧标出三种散射角，弧上的小点是参与分析的像素。离中心越远，散射矢量的模 q 越大，对应的空间尺度越小。','q = (4π/λ) sin(2θ/2)'],
 relax:['Measure the decay','测量相关衰减',
  'Average same-pixel products over start times and angles, then normalize by both mean intensities. The outer circle loses correlation first. A value near one indicates uncorrelated intensities.',
  '把同一像素的强度乘积按起始时刻和同环方位平均，再除以两组强度平均值的乘积。外环的相关性最先消失，g₂ 接近 1 表示强度基本不相关。','g₂ − 1 = β exp(−2Γτ)'],
 diffusion:['Fit the diffusion coefficient','反推扩散系数',
  'Half the negative slope of ln(g₂ − 1) at short delays gives Γ. Fit Γ against q² through the origin. The slope estimates D. A finite sequence of synthetic frames leaves a sampling difference.',
  '用短延迟处 ln(g₂ − 1) 的斜率乘以 −½ 得到 Γ。再对 Γ 与 q² 做过原点的直线拟合，斜率就是扩散系数 D 的估计值。模拟帧数有限，拟合值与输入值有偏差。','Γ = Dq²']
};

export function xpcsReading(stage,s,l){
 const shell=shells[s.zone],time=(s.frame*XPCS.dt*1000).toFixed(0)+' ms';
 const zone=[l('Radius','半径'),shell.radius+' px'];
 switch(stage){
  case 'sample':return [[l('Illuminated width','初始照明宽度'),'6 µm'],[l('Energy','能量'),'9 keV'],[l('Scatterers','散射体'),'64']];
  case 'brownian':return [[l('Mean squared displacement','均方位移'),s.msd.toFixed(3)+' µm²'],[l('Elapsed','经过'),time],[l('Frame spacing','帧距'),'5 ms']];
  case 'speckle':return [[l('From sample','距样品'),(XPCS.distance*s.travel).toFixed(2)+' m'],[l('Pixel','像素'),'75 µm'],[l('Speckle','散斑'),'≈ 3.5 px']];
  case 'pairs':return [[l('Intensity product','强度乘积'),(s.pair[0]*s.pair[1]).toFixed(3)],['τ',s.lag*5+' ms'],['P','('+pixelP.join(', ')+')']];
  case 'shells':return [['q',shell.q.toFixed(5)+' nm⁻¹'],zone,[l('Pixels','取点'),String(Math.floor(shell.pixels.length*Math.min(1,s.scan-s.zone)))]];
  case 'relax':return [[l('Delay','延迟'),s.lag*5+' ms'],['g₂ · 20 px',s.series[0].g2[s.lag].toFixed(2)],['60 px',s.series[2].g2[s.lag].toFixed(2)]];
  case 'diffusion':return [[l('Fitted D','拟合 D'),s.D.toFixed(4)+' µm²/s'],[l('Radii','取样环'),s.zone+1+' / 3'],[l('Input','输入'),'0.100 µm²/s']];
 }
}
