import {fieldParams} from './radiation-field-physics.js';
import {drawRadiationField,fieldPreview} from './radiation-field-canvas.js';

export const fieldModes=['自由拖拽','顺时针圆周运动','90° 圆弧往返','波荡器轨迹'];
export const fieldHints=[
 '拖动电子或画布上的任意位置。停止拖动后，观察已经产生的弯折继续向外传播。',
 '电子始终顺时针运动；速度方向不断变化，场线弯折形成向外延伸的旋转结构。',
 '电子在 90° 圆弧两端平滑减速并反向。观察反向前后产生的场变化如何先后向外传播。',
 '电子穿过交替磁极，在前进中横向摆动。比较连续弯折产生的场结构与圆周运动的区别。'
];
export const radiationFieldEntries=[{
 id:'radiation-field',renderer:'field',group:'radiation',device:'storage',
 title:'电子运动与电磁场传播',english:'Electron motion & field propagation',
 summary:'移动一个电子，观察运动的变化以有限速度传向远处。',
 keywords:['电磁波','电场线','波前','retarded field','wavefront','Radiation2D','synrad','自由拖拽'],
 controls:[{key:'mode',label:'运动方式',min:0,max:3,step:1,value:0,unit:''},{key:'beta',label:'速率上限 v/c',min:.25,max:.95,step:.05,value:.8,unit:''},{key:'strength',label:'波荡幅度',min:.06,max:.25,step:.01,value:.16,unit:'a.u.'}],
 compute(values={}){const params=fieldParams(values);return {params,metrics:[{label:'速率上限 v/c',value:params.beta},{label:'光传播速度',value:'c = 1'}]};},
 draw(ctx,w,h,result,time){drawRadiationField(ctx,w,h,fieldPreview(result.params,time));},
 explanation:'电场线保留了电子过去的运动信息。电子加速或转向后，场线的弯折向外传播；远处不会立即跟随电子的新状态。',
 formula:'r_wave(t) = r_e(t_emit) + c (t − t_emit) n\n|n| = 1 · c = 1\nγ = 1 / √(1 − β²)',
 modelNote:'这是三维电场在运动平面内的场线示意，采用延迟波前构造。圆形波前表示信息传播范围，静止电子也有波前；线条亮度与密度不代表辐射功率。长度、时间与速度为示意值，不对应 HEPS 的真实能量；不计算光谱或多电子相干辐射。',
 sources:[{title:'T. Shintake · Wavelet method (LINAC 2002)',url:'https://accelconf.web.cern.ch/l02/PAPERS/TH426.PDF'},{title:'CAS · synrad-visualization (inspiration)',url:'https://github.com/szakeetm/synrad-visualization'}]
}];
