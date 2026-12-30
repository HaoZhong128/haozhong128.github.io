import {hxr,sxr,split,station,worldToLocal,localToWorld,undulators,cells,seededHxr} from './lcls-orbit.js';
import {clamp,ease,unit,sub,lerp,mix,TAU} from './lcls-time.js';
import {twiss} from './lcls-twiss.js';
import {solveFEL} from './xfel-fel.js';
import {chart,line,dot,blue,teal,orange,violet,grey,hot} from './facility-chart.js';
export const paths={HXR:hxr,SXR:sxr};
const configure=(branch,energy,output,width)=>{
 const U=undulators[branch],period=U[0].period,gamma=8000/.51099895,lambda=1239.841984e-9/energy;
 const K=Math.sqrt(2*(2*gamma*gamma*lambda/period-1)),amp=period*K/(TAU*gamma);
 return {branch,energy,period,gamma,lambda,K,amp,output,width,L:U.length*U[0].L,end:U.at(-1).b,start:U[0].a};
};
export const settings={HXR:configure('HXR',8000,1,40),SXR:configure('SXR',480,1.2,60)};
export function opticsAt(branch,s){
 const table=twiss[branch];let a=0,b=table.length-1;
 while(b-a>1){const j=(a+b)>>1;if(table[j][0]<s)a=j;else b=j;}
 const [,bx,by,ex,ey]=mix(table[a],table[b],clamp((s-table[a][0])/(table[b][0]-table[a][0])));
 const scale=1e6*Math.sqrt(1e-6/settings[branch].gamma);
 return {bx,by,ex,ey,sx:scale*Math.sqrt(bx),sy:scale*Math.sqrt(by)};
}
export const magneticLength=(b,s)=>undulators[b].reduce((L,d)=>L+clamp(s-d.a,0,d.L),0);
export const slip=(b,s)=>magneticLength(b,s)*settings[b].lambda/settings[b].period;
export function periodicPoint(b,s,scale=1){
 const d=undulators[b].find(q=>s>=q.a&&s<q.b),p=settings[b],r=d?Math.sin(TAU*(s-d.a)/p.period)*p.amp*scale:0;
 return b==='HXR'?[0,r,0]:[0,0,r];
}
// Scaled 1D universal solution. Interpolate the complex field and phase,
// then derive energy loss and bunching again at the requested position.
const frames=solveFEL(),peak=frames.reduce((k,v,i)=>v.power>frames[k].power?i:k,0);
export function radiation(b,s){
 const n=clamp(magneticLength(b,s)/settings[b].L)*peak,i=Math.min(peak-1,Math.floor(n)),v=frames[i],w=frames[i+1],t=n-i;
 const ar=lerp(v.ar,w.ar,t),ai=lerp(v.ai,w.ai,t),power=ar*ar+ai*ai;
 const theta=mix(v.theta,w.theta,t),energy=mix(v.energy,w.energy,t),N=theta.length;
 const mean=energy.reduce((x,y)=>x+y,0)/N;
 let cr=0,ci=0;
 for(let j=0;j<N;j++){energy[j]-=mean+power;cr+=Math.cos(theta[j]);ci-=Math.sin(theta[j]);}
 return {power,ar,ai,theta,energy,bunching:Math.hypot(cr,ci)/N,relative:power/frames[peak].power};
}
const side=unit([-.12,.26,1]),high=unit([-.13,1,.18]),three=unit([-.31,.73,1]),front=unit([-.2,.61,1]),exit=unit([-.27,.75,1]),initial=unit([-.32,.74,1]);
const H=settings.HXR,S=settings.SXR,mid=seededHxr.centre-seededHxr.delay/2;
// Forward Bragg diffraction impulse response, Amann et al. (2012),
 // Eq. 1. Choose T0 so the delayed maximum matches this orbit example;
 // it is not the measured response of the installed crystal.
const firstLobe=5.135622301840683,Ts=seededHxr.delayFs;
export const crystalScale=Ts/(firstLobe**2);
export const bragg004=Math.asin(H.lambda*1e10/(2*3.567/4));
function kernel(t){
 if(t<0)return 0;
 const x=-t/(4*crystalScale);
 let result=1,term=1;
 for(let i=1;i<32;i++){term*=x/(i*(i+1));result+=term;}
 return result;
}
const firstMax=kernel(Ts);
export const wakeField=t=>kernel(t)/firstMax;
export const wakePower=t=>wakeField(t)**2;
export const currentWindow=(t,centre)=>Math.exp(-4*Math.LN2*((t-centre)/6)**2);
const h=[
 ['pass',1045.48,1.92,three,0,'BKRCUS',21],['bpm',1050.669,.245,front,1.95,'BPMCUS',21],
 ['port',1061.62,.18,front,3.8,'BLRCUS',25],['blade',1062.62,.18,front,.033,'BLRCUS',23],
 ['parallel',1109,7,three,10,'Q50Q3',26],['collimator',1188.2,4,three,12,'PC90',29],
 ['pitch',1238.24,7,side,8,'BY1',24],['bend',1272.1,6.4,high,9,'BX31',24],
 ['bump',1329.55,4,three,11,'BYKIK1',26],['close',1361.101,5,high,8,'BX36',22],
 ['wake',1363.101,1.78,side,.76,'DCHIRPV',23],['cancel',1366.5,2,high,1,'DCHIRPH',23],
 ['match',1463,7,three,13,'QEM3',30],['focus',1548.44,8,three,14,'QUM2',29],
 ['empty',H.start,1.05,front,1.8,'BCXCBX12',22],
 ['poles',H.start+.126,.152,side,0,'UMAHXH14',24],['slip',H.start+.282,.172,side,0,'UMAHXH14',23],
 ['noise',H.start+3.64,1.03,three,1.4,'RFBHX14',22],
 ['phase',H.start+4.05,.33,front,.54,'PSHXH14',22],
 ['exchange',1580.57,4.5,three,8,'UMAHXH18',26],['gain',1608.736,2.94,three,6,'UMAHXH25',26],
 ['bypass',mid-.041,.19,high,.62,'BCXHS1',23],['diamond',mid+.041,.19,high,.027,'BCXHS2',24],
 ['tail',1612.06,1.72,high,.44,'BCXHS4',24],
 ['density',1649.19,1.82,three,7,'UMAHXH34',26],['peaks',1649.62,.255,side,0,'UMAHXH38',24],
 ['coherent',1678.8,4.8,three,7,'UMAHXH43',26],
 ['saturate',H.end,8,exit,3,'UMAHXH47',24]
];
const w=[
 ['kick',1045.48,1.48,three,0,'BKRCUS',22],['bpm',1050.669,.245,front,1.95,'BPMCUS',23],
 ['port',1061.62,.18,front,3.8,'BLRCUS',25],['blade',1062.62,.18,front,.033,'BLRCUS',25],
 ['rise',1109.77,5,three,9,'QCUS2',26],['correct',1115.64,3.4,side,1,'BYCUS2',22],
 ['level',1163,4.5,three,10,'BRCUS1',25],['dogleg',1236,5,high,14,'BX31B',29],
 ['cross',1280.8,4.7,three,8,'SDL1',26],['protect',1314.55,4.1,high,6,'BYKIK1S',23],
 ['exit',1341.2,4,high,6,'BX32B',23],['pitch',1375,5,side,6,'BY2B',22],
 ['straight',1425,5.5,three,8,'UMXL1H',23],['bypass',1504,6,three,12,'BCXXL1',26],
 ['focus',1553.34,6.1,three,10,'QSXH16',25],['poles',S.start+.19,.34,high,0,'UMASXH17',23],
 ['tune',S.start+.56,.39,high,.04,'UMASXH17',24],['slip',S.start+3.46,1.6,high,1.25,'UMASXH17',22],
 ['phase',S.start+4.45,.53,three,.4,'PSSXH17',21],['power',1598.3,5.2,three,9,'UMASXH22',26],
 ['noise',1632.61,4,three,7,'UMASXH31',25],['inactive',1636.21,2.35,high,.93,'BCXSS2',22],
 ['density',1655.37,1.66,three,6,'UMASXH38',24],['coherent',1655.91,.4,high,0,'UMASXH40',24],
 ['polar',1685.6,2,high,7,'UMASXH44',25],['saturate',S.end,8,exit,2,'UMASXH47',24]
];
export const shots={};
function sequence(list,branch,base){
 let prev=['',split,6.4,initial];
 return list.map((v,i)=>{
  const [key,b,end,dir,arc,tag,duration]=v,[,a,start,from]=prev,id=base+'-'+key;
  const system=branch==='HXR'?(i<14?'ht':'hu'):(i<15?'st':'su');
  shots[id]={id,key,branch,a,b,start,end,from,dir,arc,tag,duration,system};prev=v;return id;
 });
}
export const hardRun=sequence(h,'HXR','h'),softRun=sequence(w,'SXR','s');
export function lineState(id,f){
 const q=shots[id],{a,b,branch,start,end,from,dir,arc,key,system}=q,p=settings[branch],path=paths[branch];
 const stop=key==='bpm'||key==='port',detail=key==='peaks'||id==='s-coherent'||key==='poles';
 const u=stop?1-(1-ease(f))**3.6:key==='tail'?.71*ease(f,0,.625)+.29*ease(f,.54,1):ease(f),s=lerp(a,b,u),direction=unit(mix(from,dir,detail?ease(f,0,.49):u));
 const z=detail?ease(f,0,.47):u;
 const close=key==='diamond'?-.17*(Math.sin(Math.PI*f)**2):key==='tail'?-.47*Math.sin(Math.PI*u)**2:0;
 const distance=Math.exp(lerp(Math.log(start),Math.log(end),z))+arc*4*u*(1-u)+close;
 const seed=branch==='HXR'&&['bypass','diamond','tail'].includes(key);
 const arcS=seed?seededHxr.stationToArc(s):s;
 const seedOffset=seed?worldToLocal(hxr,s,seededHxr.at(arcS))[2]:0;
 const seedDelay=seed?(arcS-s)*1e15/299792458:0;
 const field=system.endsWith('u')?radiation(branch,s):null;
 const gain=field?.relative||0,L=magneticLength(branch,s),lag=slip(branch,s)*1e15/299792458;
 const scale=branch==='HXR'?12800:4380;
 const guide=periodicPoint(branch,s,scale);
 const point=seed?seededHxr.at(arcS):localToWorld(path,s,guide);
 const focus=seed?mix(path.at(s),point,.43):path.at(s);
 const offset=Math.hypot(...sub(focus,hxr.at(s))),opt=opticsAt(branch,s);
 const cell=cells[branch].find(c=>s>=c.a&&s<c.b)?.cell;
 return {stage:id,system,key,branch,f,u,s,q,p,focus,point,direction,distance,field,L,lag,gain,opt,cell,offset,scale,seed,seedDelay,seedOffset};
}
const hardCopy=[
['Pass straight through','第一发直通','The first of two 8 GeV bunches reaches the pulsed kicker between field pulses. It stays on the copper axis. The second bunch will arrive 8.33 ms later.','第一束 8 GeV 电子赶上快踢磁铁的无场时段，沿铜直线轴线通过。第二束将在 8.33 ms 后到达。','120 Hz'],
['Read the common pickup','共用探头测位置','The beam induces a signal on each electrode at BPMCUS. A centred beam gives equal signals on opposite sides. This is our reference for the next shot.','束团经过 BPMCUS 时在各电极上感应出信号。居中时两侧等强，下一发的偏移以此为参照。','BPMCUS'],
['Two openings, one magnet','两个通道共用一块磁铁','At the entrance to BLRCUS, the beam stays in the field-free opening. Look just above it for the opening used by the kicked bunch.','电子抵达 BLRCUS 入口，沿无场一侧前进。斜上方另一个通道留给下一发被踢开的电子。','BLRCUS'],
['Keep the first orbit straight','第一束穿过无场孔','A thin septum separates the openings. The hard-line pulse crosses the full magnet without the extra bend. The violet guide traces the alternative path.','薄隔板把两侧分开。硬线这一发穿过整块磁铁，不再偏转。紫线描出另一条可能的轨道。','0 mrad'],
['A separate set of lenses','硬线独立匹配','The two vacuum paths separate. Quadrupoles Q50Q3 and Q4 change the beam width in opposite senses in the two transverse planes. Watch the two envelope curves.','两条真空管道逐渐分离。Q50Q3 和 Q4 四极铁在两个横向平面中作用相反，对照图中两条包络曲线。','Q50Q3 / Q4'],
['Clear the protection apertures','穿过保护孔径','Collimators define how far a trajectory may stray before it strikes material. The reference bunch fits through PC90 and PC119 and continues to the transport line.','准直器限制偏离轨道的粒子。参考束团从 PC90 和 PC119 的孔中通过，进入输运线。','PC90 / PC119'],
['Tilt the transport axis','两次改变俯仰角','BY1 and BY2 turn the beam up in two steps. Watch the vertical coordinate change while the beam keeps its 8 GeV energy.','BY1 和 BY2 使束流分两次向上偏转。竖直坐标随路程改变，能量保持 8 GeV。','BY1 / BY2'],
['Two bends in the same direction','两次同向偏转','Each of the first two horizontal bends changes the heading by half a degree. Particles with higher momentum turn a little less in the same field.','前两块水平弯铁各让束流转过半度。同样的磁场中，动量偏高的电子偏转较少。','2 × 0.5°'],
['Through the protection kickers','通过保护快踢','BYKIK1 and BYKIK2 can interrupt transmission. They remain off for this shot. The short magnetic detours nearby are separate four-bend assemblies.','BYKIK1 和 BYKIK2 可用于中断供束，这一发保持关闭。邻近的小幅绕行来自独立的四弯铁组件。','BYKIK'],
['Recover the heading','恢复原水平航向','BX35 and BX36 undo the first two changes in heading. The hard line is now displaced sideways. The output is parallel in plan to the incoming axis.','BX35 和 BX36 逐次抵消前两次转角。硬线在水平面内恢复原方向，同时保留横向位移。','BX35 / 36'],
['A wake acts on the tail','波纹板使束尾减速','The head excites a wake between two corrugated surfaces. The tail encounters a stronger decelerating field. In this example that reduces a positive energy slope.','束头在一对波纹板之间激发尾场，靠后的电子感受到更强的减速场。示例中的正能量斜率因此减小。','2 m'],
['Rotate the second pair','第二对波纹板转过直角','The second structure rotates the gap by 90°. Its longitudinal wake adds to the first. With matched gaps their transverse quadrupole wakes partly cancel.','第二组间隙转过 90°，纵向尾场继续叠加。调好两组间隙，还能让横向四极尾场部分抵消。','2 × 2 m'],
['Measure the two widths','沿线观察束宽','The spacing of the lenses changes along the matching section. The curves use the published optical functions with an assumed normalized emittance of 1 µm in each plane.','匹配段透镜的间隔沿线变化。图中采用公布的光学函数，两个平面均取 1 µm 归一化发射度计算束宽。','1 µm'],
['Meet the hard array','匹配进硬线阵列','The last matching quadrupoles set the beam size and slope at the array entrance. Both arrays now run side by side at nearly the same height, 2.5 m apart.','末段四极铁调节束宽和进入阵列时的发散。两条阵列此时近乎等高，横向相距 2.5 m。','2.5 m'],
['Count the magnetic sections','槽位和波荡器段','Slots 13 through 47 make 35 positions. Three contain chicanes. Pass slot 13 with its field off and enter the first of 32 radiating modules at slot 14.','13 至 47 号共有 35 个槽位，其中三个装磁偏移段。穿过未启用的 13 号槽，从 14 号开始进入 32 段波荡器。','35 − 3 = 32'],
['A vertical oscillation','电子上下摆动','The jaws face one another from the sides. Alternating horizontal field reverses the vertical force every half period. The near jaw opens in the drawing to reveal the motion.','磁极左右相对，交替的水平磁场每半周期改变一次竖直受力方向。画面剖去近侧磁极，露出电子上下摆动的轨迹。','26 mm'],
['Light gains one wavelength','光每周期超前一个波长','Light travels straight while the electrons weave. At resonance the light gains 0.155 nm in one period, so successive fields add along the axis. The gold wave is stretched for visibility.','光沿直线传播，电子走曲线。共振时每个周期光超前约 0.155 nm，沿轴发出的场逐周期相加。金色波形沿纵向放大。','8 keV'],
['Start with random phases','从随机相位开始','A bunch contains many electrons with slightly uneven spacing. Their radiation mostly cancels at first. A small residual field seeds self-amplified spontaneous emission, or SASE.','束内电子间隔略有起伏，初始辐射大多彼此抵消。微弱的剩余场成为自放大自发辐射（SASE）的起点。','SASE'],
['Restore the relative phase','调节段间相位','In the break an RF pickup samples position and a quadrupole acts as a lens. The phase shifter can add a small path delay so the electrons rejoin the wave at a useful phase.','段间射频探头测位置，四极铁充当透镜。相移器可增加微小路程，让电子在合适的相位重新遇上光场。','PSHXH14'],
['Sort by energy','光场调制电子能量','Electrons oscillating with and against the electric force exchange different amounts of energy with the wave. The vertical spread on the phase plot starts to depend on phase.','电子横向运动与电场力的相对方向不同，和光场交换的能量就不同。相图里能量高低开始呈现对相位的依赖。','ΔE'],
['Grow from noise','微弱辐射逐渐增强','Energy differences change the longitudinal speed slightly. More electrons collect at preferred phases. Watch the field grow only inside active magnets.','能量不同让纵向速度出现微小差别，更多电子逐渐聚到特定相位。只有经过有效磁段时，图上的场才继续增长。','SASE'],
['Compare the self-seeding bypass','对照自种子旁路','Compare a separate hard X-ray setting. Four dipoles steer the blue electrons around a diamond along the violet path. The light travels straight through.','切换到另一种硬线设置。四块弯铁让蓝色电子沿紫色旁路绕过金刚石。光束沿直线穿过晶体。','HXRSS'],
['Light crosses the diamond','光穿过金刚石','In the seed setting the electron path misses the crystal by about 2.9 mm. Forward diffraction leaves a narrow-band wake after the transmitted X-ray pulse.','自种子设置下，电子从晶体旁约 2.9 mm 处绕过。前向衍射在透射脉冲后留下窄带尾波。','2.90 mm'],
['Overlap the delayed wake','让电子赶上窄带尾波','The last two bends close the bypass. In this example the delayed electron slice meets a wake maximum about 25.6 fs after the prompt pulse. Then we return to the separate SASE setting.','后两块磁铁使旁路闭合。本例中，延迟的电子切片遇到直通光之后约 25.6 飞秒的尾波峰。下一步回到独立的 SASE 设置。','25.6 fs'],
['Density peaks appear','电子密度峰形成','The energy modulation turns into a density modulation. Follow the phases of the same simulated electrons as they gather into narrow bands.','能量调制逐渐转为密度调制。跟踪同一批模拟电子的相位，可以看到它们开始挤进狭窄的条带。','|b|'],
['See the microbunches','观察微束团','The repeated blue bands show a few enlarged wavelengths inside one bunch. Each band represents a density maximum. The particle spacing here is on a different scale from the magnet spacing.','同一束团内，蓝色条带以光波长为间隔重复，每条对应一个密度峰。此处粒子间距与磁极间距采用不同放大比例。','0.155 nm'],
['Add fields in phase','同相叠加增强','As electron phases align, their electric fields reinforce one another. The gold trace strengthens in the forward direction. The energy comes from the electron bunch.','电子相位越集中，前向电场的叠加越强。金色光迹增强，能量来自电子束。','8 keV'],
['Reach saturation','增益趋于饱和','Strong interaction spreads electron energies and slows the gain. The example pulse leaving module 47 carries 1 mJ with a 40 fs width. Follow both the photons and the spent bunch.','强相互作用使能散增大，增益趋缓。47 号段出射光脉冲示例取 1 mJ、半高全宽 40 fs。接着观察光子和剩余电子各自的去向。','1 mJ · 40 fs']
];
const softCopy=[
['Kick the next bunch','快踢选择下一束','8.33 ms later, BKRCUS pulses. Its field is rolled about the axis, so the second bunch moves both up and sideways. One bunch takes one route.','8.33 ms 后 BKRCUS 加上脉冲。磁场绕束轴倾斜，第二束同时向上和侧方偏移。每一束只走一条路线。','0.873 mrad'],
['Detect the offset','测出第二束的偏移','The small kick becomes a visible separation in the drift. At the same BPMCUS pickup the beam is now roughly 5 mm away from the first orbit.','快踢造成的小角度在漂移段逐渐变成空间距离。在同一只 BPMCUS 上，第二束已偏离原轨道约 5 mm。','BPMCUS'],
['Select the other opening','进入隔板另一侧','The offset grows to about 14.6 mm at the septum entrance. The violet reference line in this view marks where the first pulse passed.','到达隔板入口时偏移已增至约 14.6 mm。紫色参考线标出第一束通过的位置。','14.6 mm'],
['A stronger second bend','隔板磁铁继续偏转','The second bunch now feels the septum field. The deflection plane is perpendicular to the kick plane. The extra bend directs the bunch into its own pipe.','第二束进入隔板磁铁的有场侧。这里的偏转平面与快踢偏转平面垂直，新的偏角把电子引入独立束管。','9.111 mrad'],
['Climb away from the copper axis','离开铜直线轴线','The soft branch gains height and horizontal separation at the same time. Four matching quadrupoles keep this beam confined as the two channels open out.','软线同时升高并向侧面分离。两条束管逐渐拉开时，前四块匹配四极铁约束束斑。','QCUS1–4'],
['A small vertical correction','微调竖直位置','BYCUS1 and BYCUS2 give opposite 0.4 mrad kicks. Together they change the height slightly and cancel their extra change in angle.','BYCUS1 和 BYCUS2 施加相反的 0.4 mrad 偏转。两者合起来微调高度，同时抵消新增的角度。','±0.4 mrad'],
['Return to parallel','回到平行方向','The rolled bend BRCUS1 brings the soft beam parallel to the original axis, about 65 cm higher and 65 cm to one side.','倾斜放置的 BRCUS1 把束流转回与原轴平行的方向。此时竖直和水平偏移各约 65 cm。','BRCUS1'],
['A long horizontal dogleg','软线的长距离横移','BX31B turns the beam toward the opposite side of the tunnel. The second bend is about 102 m downstream, so a small angle gives a substantial lateral shift.','BX31B 使束流朝隧道另一侧偏转。第二块弯铁在下游约 102 m 处，小角度也能带来明显横移。','18.63 mrad'],
['Cross in plan, clear in height','俯视交叉处有高度差','A top view can make the paths appear to intersect. The soft beam passes above the hard line. The two centre lines never meet again after the switch.','从上方看，两条轨道似乎相交。实际软线从硬线上方通过，分开后的中心轨道始终保持间距。','LTUS'],
['Keep the soft pulse','软线保护与准直','The protection kickers remain off. Several apertures downstream protect the rest of the line. A screen near the end of this section stays out of the beam.','保护快踢保持关闭。下游多处孔径保护后续设备，靠近本段末端的观察屏退出束路。','BYKIK1S / 2S'],
['Close the lateral displacement','结束水平横移','BX32B cancels the heading change from BX31B. The soft and hard beams now run on opposite sides of the tunnel.','BX32B 抵消 BX31B 的偏转。软线和硬线至此位于隧道两侧。','BX32B'],
['Match the upward slope','匹配两线的上升坡度','BY1B and BY2B adjust the vertical angle farther downstream than on the hard line. The two electron axes have now reached virtually the same height.','软线的 BY1B 和 BY2B 在更靠下游的位置调整竖直角度。至此两条电子轨道高度已几乎相同。','BY1B / 2B'],
['Pass the extra modules','经过附加调制段','The soft transport includes additional magnetic modules for special pulse formats. The example pulse traverses the first group without intentional energy modulation.','软线输运段另有用于特殊脉冲模式的磁结构。本例穿过第一组时不开启额外能量调制。','UMXL1H'],
['Keep the ordinary SASE setting','保持常规 SASE 设置','The four magnets near the downstream modules could delay the beam in a different mode. Here the reference trajectory goes straight through the inactive chicane.','下游附加模块附近有一组可延迟电子的四弯铁。这里保持关闭，参考束流直行通过。','BCXXL'],
['Enter the soft array','进入软线阵列','Slots 17 through 47 have 30 radiating modules and one reserved chicane. The first magnet now sits across a vertical gap.','17 至 47 号槽位中有 30 段波荡器和一组专用磁偏移段。第一段的磁极隔着竖直间隙上下相对。','31 − 1 = 30'],
['Oscillate horizontally','电子改为水平摆动','Vertical field alternates every 28 mm. The force points sideways, so the oscillation and the linear polarization both rotate by 90° relative to the hard line.','竖直磁场每 28 mm 反向一次，力指向侧方。电子摆动和线偏振方向相对硬线都转过了 90°。','56 mm'],
['Same electron energy, softer light','相同电子能量产生更长的光波','A longer magnetic period and larger deflection parameter K reduce the forward velocity. The resonant wavelength is now 2.58 nm, even though the beam is still at 8 GeV.','更长的磁周期和更大的偏转参数 K 使平均前向速度降低。电子仍为 8 GeV，共振波长却增至 2.58 nm。','K ≈ 6.57'],
['Count 60 periods','数过 60 个周期','In a 3.36 m module the light gains 60 wavelengths, about 155 nm, on the electrons. This accumulated slip is larger than in a hard-line module.','每段 3.36 m 包含 60 个周期，光相对电子超前 60 个波长，约 155 nm。比硬线一段的累计滑移更大。','60 × 56 mm'],
['Cross a longer break','跨过更长的段间空隙','The soft line repeats every 4.4 m. After the poles, the bunch passes the phase shifter, a focusing magnet and a position pickup before entering the next module.','软线槽位节距 4.4 m。离开磁极后，电子依次经过相移器、四极铁和位置探头，再进入下一段。','4.4 m'],
['Build the soft field','软 X 射线场开始积累','The initial density fluctuations radiate at the soft resonance. The field and the electrons act on each other over many magnetic periods.','初始密度起伏在软线共振波长处产生辐射。经过许多磁周期，光场和电子反复相互作用。','480 eV'],
['Follow the phase distribution','跟随电子相位分布','The electrons form a tilted band in phase and energy. Their different velocities cause the band to fold as the beam advances.','电子在相位和能量图上逐渐形成倾斜条带。速度不同使条带随前进逐渐卷曲。','SASE'],
['Slot 35 stays open','35 号槽保持直通','The soft self-seeding position contains a chicane. Soft self-seeding is unavailable for Run 27. The bunch crosses the gap without a delay or a fresh seed.','软线自种子槽位装有磁偏移段。Run 27 不提供软线自种子模式，束团直接通过，不额外延迟或引入种子光。','SXRSS · off'],
['Increase the density contrast','密度起伏越来越明显','More electrons slip toward the same phases. The normalized bunching factor rises as the phase distribution narrows.','越来越多的电子滑向相近相位。分布变窄，归一化聚束因子随之上升。','|b|'],
['Resolve the soft bands','分辨软线微束团','Within a single bunch the blue bands repeat every 2.58 nm. The gold field and the density pattern use the same magnified longitudinal scale here.','同一束团内，蓝色密度条带以 2.58 nm 的间距重复。此处金色场波和电子密度沿纵向采用同一放大倍数。','2.58 nm'],
['Trace horizontal polarization','追踪水平偏振','The forward wave is now strong. Its electric field moves from side to side in the same plane as the electron oscillation. The central ray continues straight.','前向光场已经很强。电场沿电子水平摆动的方向左右变化，中心光线保持直行。','480 eV'],
['Leave the final soft module','离开最后一段软线磁极','The last module delivers an example 1.2 mJ pulse with a 60 fs width. The photons continue toward the near hall while the electrons enter their own diagnostic line.','末段出射示例脉冲为 1.2 mJ、半高全宽 60 fs。光子继续前往近厅，电子进入软线独立诊断段。','1.2 mJ · 60 fs']
];
export const lineText=Object.fromEntries([...hardRun,...softRun].map((id,i)=>[id,[...hardCopy,...softCopy][i]]));
const decimals=(x,d=2)=>Number(x).toFixed(d);
const which=(v)=>['pass','kick','port','bpm','blade'].includes(v.key);
export function lineReading(id,v,l){
 const {s,key,opt,field,branch,p,cell,L,lag,seedOffset,seedDelay}=v;
 const position=[l('From cathode','距阴极'),decimals(s)+' m'];
 if(which(v))return [position,[l('To HXR axis','距硬线轴'),decimals(v.offset*1000)+' mm'],[l('Pulse','脉冲'),branch==='HXR'?'A · HXR':'B · SXR']];
 if(v.seed)return [position,[l('Seed detour','旁路偏移'),decimals(seedOffset*1000)+' mm'],[l('Added delay','附加延迟'),decimals(seedDelay)+' fs']];
 if(!field)return [position,[l('Horizontal σ','水平束宽 σ'),decimals(opt.sx,1)+' µm'],[l('Vertical σ','竖直束宽 σ'),decimals(opt.sy,1)+' µm']];
 if(['poles','tune','slip','phase','empty','inactive'].includes(key))return [[l('Slot','槽位'),branch+' '+(cell??'—')],[l('Oscillation','摆幅'),decimals(p.amp*1e6)+' µm'],[l('Magnetic slip','磁段滑移'),decimals(lag,3)+' fs']];
 return [[l('Magnetic length','有效磁长'),decimals(L)+' m'],[l('Bunching','聚束因子'),decimals(field.bunching,3)],[l('Relative power','相对功率'),decimals(v.gain*100,v.gain<.01?4:1)+'%']];
}
const points=(a,b,n,fn)=>Array.from({length:n},(_,i)=>fn(lerp(a,b,i/(n-1))));
const phase=x=>((x/TAU%1)+1)%1;
const wake=x=>clamp((x-1361.10092)/2)*.48+clamp((x-1364.441057)/2)*.48;
export function linePlot(id,v,lang){
 const l=(a,b)=>lang==='zh'?b:a,{s,q,branch,key,p,opt,field,seed,seedDelay,seedOffset}=v;
 const metres=l('Distance from cathode  /  m','距阴极  /  m'),unit=l('Reference lattice · interpolated between stations','参考磁格 · 元件间插值');
 const show=(g,title,description,note,marks)=>({title,description,note,svg:g.svg+marks});
 const ticks=(a,b)=>points(a,b,5,x=>+x.toFixed(2));
 if(which(v)||['rise','level','correct','parallel','cross','exit','pitch','dogleg','bend','close'].includes(key)){
  const splitZone=which(v),cross=key==='cross'||key==='parallel'||key==='rise';
  const a=splitZone?1043.79:cross?1062:Math.floor(q.a),b=splitZone?1063:cross?1380:Math.ceil(q.b);
  const mult=splitZone?1000:1;
  const relative=x=>{let d=sub(sxr.at(x),hxr.at(x));return [mult*d[1],-mult*d[2]]};
  const g=chart(ticks(a,b),splitZone?[-5,0,5,10,15,20]:[-1,0,1,2,3],metres,l('Soft − hard   ·   height / horizontal  ','软线 − 硬线   ·   高度 / 水平  ')+(splitZone?'mm':'m'));
  let marks='';
  for(const [j,c] of [teal,violet].entries())marks+=g.curve(x=>relative(x)[j],c)+dot(g.X(s),g.Y(relative(s)[j]),c);
  return show(g,l('Two paths at the same station','比较两条参考轨道'),l('Green tracks the height difference. Purple measures horizontal separation in SLAC coordinates. Each dot follows the current station.','绿色为高度差，紫色为 SLAC 水平坐标差。两点标出当前纵向位置。'),l('Comparison of two pulses · equal distance along each orbit','对照两发脉冲 · 取各自轨道上的相同弧长'),marks);
 }
 if(['wake','cancel'].includes(key)){
  const g=chart([-2,-1,0,1,2],[-2,-1,0,1,2],l('Head → tail  /  σ','束头 → 束尾  /  σ'),l('Relative energy slope  /  scaled','相对能量斜率  /  标度值'));
  return show(g,l('Reduce the correlated energy spread','减小相关能散'),l('Grey shows the initial slope. As each pair of jaws acts on the bunch, the tail loses more energy than the head.','灰线为初始斜率。每组波纹板都使束尾损失更多能量，蓝线逐渐变平。'),l('Linear example · equal strength in each section','线性示例 · 两段强度相同'),g.curve(x=>x,grey)+g.curve(x=>x*(1-wake(s)),blue)+dot(g.X(1),g.Y(1-wake(s)),blue));
 }
 if(!field){
  const g=chart(ticks(q.a,q.b),[0,25,50,75,100],metres,l('RMS width  /  µm','均方根束宽  /  µm'));
  return show(g,l('Transport the beam envelope','沿线束流包络'),l('Blue is horizontal and green vertical. Widths include the betatron term for an assumed normalized emittance of 1 µm per plane.','蓝色表示水平、绿色表示竖直束宽。两平面各取 1 µm 归一化发射度，仅计 betatron 振动项。'),unit,['sx','sy'].map((k,j)=>g.curve(x=>opticsAt(branch,x)[k],[blue,teal][j])+dot(g.X(s),g.Y(opt[k]),[blue,teal][j])).join(''));
 }
 if(seed&&key==='tail'){
  const g=chart([12,20,28,36,44,52,60],[0,.25,.5,.75,1],l('Delay from prompt pulse  /  fs','相对直通光的延迟  /  fs'),l('Normalized response','归一化响应'));
  const tau=clamp(seedDelay,12,60);
  return show(g,l('Meet the delayed maximum','与延迟尾波重合'),l('Gold shows the delayed diffraction response. Blue follows a representative six-femtosecond slice. The straight-through spike lies outside this time window.','金色表示前向衍射尾波，蓝色表示选取的 6 飞秒电子切片。直通脉冲在这段时间窗之前。'),l('Illustrative impulse response · delay ','示意脉冲响应 · 延迟 ')+decimals(seedDelay)+' fs',
    g.curve(wakePower,orange,2.6)+g.curve(x=>currentWindow(x,tau),blue)+dot(g.X(tau),g.Y(wakePower(tau)),violet,5));
 }
 if(seed){
  const g=chart([1608.5,1609.5,1610.5,1611.5,1612.5],[0,1,2,3],metres,l('Transverse offset  /  mm','横向偏移  /  mm'));
  const y=x=>worldToLocal(hxr,x,seededHxr.at(seededHxr.stationToArc(x)))[2]*1000;
  const c=g.X(mid);
  return show(g,l('Two settings at slot 28','28 号槽的两种设置'),l('Violet traces the optional electron delay. The X-rays stay on axis at the gold crystal marker. Blue on the graph marks the straight SASE reference.','紫线表示可选的电子延迟旁路。金色处是晶体，光沿轴直行。图中蓝线标出直通的 SASE 参考轨道。'),l('HXRSS comparison · delay ','自种子对照 · 延迟 ')+decimals(seedDelay)+' fs',g.curve(()=>0,blue)+line([[c,194],[c,169]],orange,6)+g.curve(y,violet)+dot(g.X(s),g.Y(seedOffset*1000),violet)+dot(g.X(s),g.Y(0),blue));
 }
 if(['poles','slip','tune','polar'].includes(key)){
  const g=chart([0,1,2,3,4],[-1,0,1],l('Magnetic periods','磁周期数'),branch==='HXR'?l('Vertical motion  /  amplitude','竖直位移  /  摆幅'):l('Horizontal motion  /  amplitude','水平位移  /  摆幅'));
  const x=(v.L/p.period)%4;
  return show(g,l('The central ray travels straight','光沿中心方向直行'),l('The blue trajectory completes one oscillation per period. Gold marks the axis along which the radiation adds.','蓝色电子轨迹每周期完成一次摆动。金线标出辐射相加的轴向。'),l('One period of slip · ','每周期光超前 ')+decimals(p.lambda*1e9,3)+' nm',g.curve(t=>Math.sin(TAU*t),blue)+g.curve(()=>0,orange)+dot(g.X(x),g.Y(Math.sin(TAU*x)),blue));
 }
 if(['exchange','noise','density','peaks','coherent'].includes(key)){
  const g=chart([0,.25,.5,.75,1],[-4,-2,0,2,4],l('Phase  /  cycle','相位  /  周'),l('Energy deviation  /  scaled','能量偏差  /  标度值'));
  const marks=field.theta.map((a,i)=>dot(g.X(phase(a)),g.Y(field.energy[i]),field.energy[i]<0?blue:violet,2.8)).join('');
  return show(g,l('From energy modulation to density peaks','从能量调制到密度峰'),l('Follow the same electrons around a single optical cycle. A vertical group means many electrons share a phase.','在一个光学周期内跟踪同一批电子。点聚成竖带时，许多电子具有相近的相位。'),l('Scaled 1D FEL · 144 phase samples','一维标度模型 · 144 个相位样本'),marks);
 }
 const g=chart(ticks(q.a,q.b),[0,.25,.5,.75,1],metres,l('Bunching and relative power','聚束因子与相对功率'));
 const read=(x,k)=>{let n=clamp(magneticLength(branch,x)/p.L)*peak,i=Math.min(peak-1,Math.floor(n));return lerp(frames[i][k],frames[i+1][k],n-i)/(k==='power'?frames[peak].power:1)};
 return show(g,l('Follow the magnetic length','跟随有效磁长'),l('Blue measures density modulation. Gold tracks power relative to saturation. In a gap the scaled interaction pauses even though the beam keeps moving.','蓝色为密度调制，金色为相对饱和功率。跨越无磁间隙时，束流继续前进，模型中相互作用暂歇。'),l('1D solution scaled to each array · no facility gain fit','一维解按各阵列有效长度缩放 · 未拟合实测增益'),g.curve(x=>read(x,'bunching'),blue)+g.curve(x=>read(x,'power'),orange)+g.cursor(s,v.gain,orange)+dot(g.X(s),g.Y(field.bunching),blue));
}
