import {scope as C,measure,corrected} from './bessy-speem.js';
export const speemText={
 surface:['Grazing light, upright microscope','斜入射光与表面法线',
  'Light skims the iron film at 16° to its surface. The microscope collects electrons above the film. Its field of view lies inside the illuminated patch, so the whole image can be exposed at once.',
  '软 X 射线以相对表面 16° 的角度照到含铁薄膜上。显微镜在样品上方收集电子。显微视场落在被照亮的区域内，整幅图像可以同时曝光。','707 eV · 16°'],
 absorption:['Excite an iron core electron','铁的 L₃ 边选择性吸收',
  'At the Fe L₃ edge, a photon promotes a 2p₃/₂ electron into an empty 3d state. The transition probability depends on both the light’s helicity and the local magnetization along the beam.',
  '在铁的 L₃ 吸收边，光子将一个 2p₃/₂ 电子激发到未占据的 3d 态。跃迁概率与光的螺旋度、局部磁化在光束方向上的投影均有关。','Fe L₃ · 2p₃/₂ → 3d'],
 cascade:['Secondary electrons escape','次级电子如何逸出',
  'The excited atom relaxes. Energetic electrons transfer energy to nearby electrons in collisions. Some reach the surface and escape. Those born deeper in the film are more likely to lose their energy on the way.',
  '激发后的原子发生弛豫。高能电子通过碰撞把能量传给附近的电子，其中一部分到达表面后逸出。产生位置越深，电子越容易在途中损失能量。','≈ 5 nm'],
 extractImage:['Pull electrons into the column','电场提取表面电子',
  'The film is held at a negative potential relative to the objective. Secondary electrons accelerate away from the film. Two colours track two emitting regions inside the same illuminated field.',
  '样品相对物镜处于负电势，逸出的次级电子受到电场作用，加速离开样品。蓝色和青色分别标记同一视场内的两处发射区域。','ΔV · 20 kV'],
 electronLens:['Re-image two surface points','电子透镜如何成像',
  'Rays from each point leave at different angles. The objective reunites each group in an inverted intermediate image. A second lens inverts it again and separates the two points farther on the detector.',
  '同一点出发的电子初始角度不同。物镜让各组电子分别在中间像面重新会聚，得到倒像。投影镜再次倒像，两个物点在探测器上的间距随之放大。','PEEM · −1.5× → +6×'],
 pixels:['One exposure across the field','全场投影到像素阵列',
  'Trace the two groups to their separate landing positions. The rest of the illuminated surface contributes at the same time. Each pixel counts electrons from a small region of the film.',
  '跟随两组电子到达探测器上各自的位置。被照亮的其他位置也同时贡献电子。每个像素记录来自样品一小片区域的电子计数。','TimePix3 · 5 µm'],
 positive:['First helicity exposure','正螺旋度下的图像',
  'The detector builds the first image under positive helicity. At the marked point the magnetization favours absorption for this helicity. Both the surface texture and the magnetic domains affect brightness.',
  '先用正螺旋度照明，探测器累积出第一幅图。标记位置的磁化方向使这种螺旋度下的吸收更强。表面纹理和磁畴都会改变像素亮度。','h = +1 · N₊'],
 negative:['Reverse the helicity','反转光的螺旋度',
  'Reverse the polarization at UE49 and repeat the exposure without moving the film. The marked domain becomes darker. Its neighbours brighten, while a diagonal surface mark stays dark in both images.',
  '在 UE49 反转光的螺旋度，保持样品位置不变，再次曝光。标记磁畴变暗，相邻磁畴变亮。斜向的表面痕迹在两幅图中都较暗。','h = −1 · N₋'],
 normalize:['Correct both exposures','校正两次曝光',
  'Return to the same pixel in both images. Subtract the dark signal D and divide by the incident flux factor F for each exposure. This removes a false brightness difference caused by unequal illumination.',
  '取两幅图中同一位置的像素。分别减去暗计数 D，再除以各次曝光的相对入射通量 F。这样可消除两次照明强度不同造成的亮度差。','I = (N − D) / F'],
 dichroism:['Reveal magnetic contrast','提取磁圆二色性反差',
  'Subtract the two corrected images pixel by pixel and divide by their sum. Common texture largely disappears. Orange and blue now mark opposite signs of magnetic contrast. Invalid pixels remain dark.',
  '将两幅校正图逐像素相减，再除以两者之和。共同的表面纹理大多消失。橙色和蓝色表示相反符号的磁性反差，深色保留给无效像素。','A = (I₊ − I₋) / (I₊ + I₋)'],
 projection:['Which way does it point?','能判断磁化的哪个分量',
  'Gold shows the in-plane beam direction. Teal shows one possible magnetization. Compare parallel, opposite and transverse domains. A near-zero signal does not rule out magnetization. Only one projection is measured.',
  '金色箭头指向光束的面内投影，青色箭头示范一种可能的磁化方向。比较同向、反向和横向三个磁畴。单一入射方向只能测得一个投影，反差接近零也可能有磁性。','XMCD · M̂ · k̂']
};
const signed=x=>(x>=0?'+':'')+x.toFixed(3);
export function speemReading(stage,s,l){
 const {f,y,p,h,step,probe,sample}=s;
 if(stage==='surface')return [[l('Grazing angle','掠射角'),'16°'],[l('From normal','与法线夹角'),'74°'],[l('Field of view','视场'),'5 × 5 µm']];
 if(stage==='absorption')return [[l('Photon','光子能量'),'707 eV'],[l('Initial state','初态'),'Fe 2p₃/₂'],[l('Transition','跃迁'),f<.40?l('Approach','光子入射'):f<.74?l('Excitation','激发'):l('3d occupied','3d 态占据')]];
 if(stage==='cascade')return [[l('Sensitive depth','表面敏感深度'),'≈ 5 nm'],[l('Collision chain','碰撞过程'),f<.24?l('Relaxation','弛豫'):f<.58?l('Cascade','级联'):l('Escape','逸出')],[l('Signal','成像信号'),l('Secondary e⁻','次级电子')]];
 if(stage==='extractImage')return [[l('Energy gained','获得动能'),(20*y/C.gap).toFixed(1)+' keV'],[l('Sample bias','样品电势'),'−20 kV'],[l('Electron force','电子受力'),l('Outwards','离开样品')]];
 if(stage==='electronLens')return [[l('Focus','成像区域'),y<C.objective?l('Objective','物镜'):y<C.projector?l('First image','中间像'):l('Projection','投影镜')],[l('First image','中间像倍率'),'−1.5×'],[l('Final image','示意总倍率'),'+6×']];
 if(stage==='pixels')return [[l('Image samples','合成网格'),'256 × 256'],[l('Sample pitch','样品采样间隔'),'19.53 nm'],[l('Field of view','视场宽度'),'5.00 µm']];
 if(stage==='positive'||stage==='negative')return [[h>0?'N₊':'N₋',String(sample.N)],[l('Exposure','曝光进度'),Math.round(100*step/C.steps)+'%'],[l('Monitor','通量因子'),sample.F.toFixed(3)]];
 const a=measure(probe,1),b=measure(probe,-1);
 if(stage==='normalize')return [[s.alpha===1?(h>0?'I₊':'I₋'):s.alpha<.5?l('Dark subtraction','扣暗场'):l('Flux correction','通量校正'),corrected(sample,s.alpha).toFixed(1)],[l('Counts − dark','计数减暗场'),sample.N+' − '+sample.D],['F',sample.F.toFixed(3)]];
 if(stage==='dichroism')return [[l('Asymmetry','不对称度'),signed(p.A)],['I₊ − I₋',(a.I-b.I).toFixed(1)],['I₊ + I₋',(a.I+b.I).toFixed(1)]];
 return [[l('Measured A','合成测量 A'),signed(p.A)],[l('Model · M̂ · k̂','模型 · M̂ · k̂'),signed(s.projection)],[l('Pixel','像素'),'('+(probe%256+1)+', 129)']];
}
