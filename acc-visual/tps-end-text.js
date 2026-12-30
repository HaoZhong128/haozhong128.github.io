import {endStages} from './tps-end.js';
const rows=[
 ["Hard X-rays from CU15","低温波荡器的硬 X 射线","Follow the tangent from the 2 m cryogenic undulator. For this tour the fifth harmonic supplies photons around 16 keV to powder station 19A1.","从 2 m 长的低温波荡器沿切线前进。这次取第五谐波中约 16 keV 的光，送往 19A1 粉末衍射站。","CU15"],
 ["Mask and collimator","掩模和准直器","The central fan clears a water-cooled aperture. A bremsstrahlung collimator follows at 22.07 m from the source.","中央光束穿过水冷孔径，接着经过距光源 22.07 m 的轫致辐射准直器。","21.60 m"],
 ["Reduce the heat load","减轻热负荷","Two filter positions sit upstream of the diamond window. Absorbing low-energy photons here protects the downstream optics.","金刚石窗上游有两组滤片。在这里吸收部分低能光，可以降低后续光学元件的热负荷。","F1 · F2"],
 ["A window of diamond","金刚石窗","The white beam passes through diamond on its way to the first slit. Its thickness is enlarged so the separating window stays visible.","白光穿过金刚石窗，前往第一道狭缝。为了看清这层隔窗，模型放大了它的厚度。","22.80 m"],
 ["Define the incident fan","限制入射角度","Opposite jaws trim the white beam before it reaches the monochromator. A retractable screen can check the beam position.","两对狭缝片裁剪进入单色器的白光。可插拔荧光屏用于检查光斑位置。","S1"],
 ["Pick one wavelength","挑选一个波长","On the first cold Si(111) crystal only a narrow band satisfies the Bragg condition for the chosen angle. The selected band bends upward. The pink transmitted fraction runs into shielding.","第一块冷却的硅 (111) 晶体按布拉格条件选出窄带光。选出的光向上偏转，粉色表示继续直行、最终被屏蔽体拦下的一部分光。","16 keV"],
 ["Restore the direction","让出射光恢复平行","A second parallel crystal reflects the selected band back along the original direction. The exit beam is now 25 mm higher in this layout.","第二块平行晶体再次衍射选出的光，让它沿原方向前进。按设计布局，出射光比入射光高 25 mm。","Si(111)"],
 ["Trim the monochromatic beam","整形单色光","The second slit limits the beam admitted to the focusing mirrors. The reflected path clears both sets of jaws.","第二道狭缝决定进入聚焦镜的光束范围。两次反射后的光穿过水平和竖直两组缝隙。","S2"],
 ["Collimate horizontally","水平方向准直","The first cylindrical mirror deflects the beam inward. It reduces the horizontal angular spread while retaining the small vertical divergence of the undulator beam.","第一面柱面镜让光束向环内偏转，减小水平角散，同时保留波荡器光束较小的竖直发散。","HCM"],
 ["Face the mirrors towards each other","两面镜相向放置","The second curved mirror turns the beam back outward. Its central ray leaves parallel to the source tangent as the outer rays converge horizontally.","第二面曲面镜把光束向环外折回。中心光线恢复与光源切线平行，两侧光线则沿水平方向收拢。","HFM"],
 ["Stop at the first station","来到第一实验站","The design puts the tight focus at ES2 farther downstream. At 19A1 the broader beam illuminates many powder grains at once.","设计把较小的焦点放在更下游的第二站。19A1 的光斑较宽，可以同时照亮大量粉末晶粒。","ES1"],
 ["One common centre","三圆共用一个中心","The sample spindle and detector arm turn about the same centre. Here the MYTHEN arc records many angles in one exposure. The crystal analyzer is an alternative configuration.","样品转轴与探测器臂绕同一中心转动。这里用 MYTHEN 弧形阵列同时记录许多角度，还可另选晶体分析器配置。","19A1"],
 ["Start with a standard","先放入标样","A LaB₆ capillary goes on the spindle. Its certified lattice parameter at 22.5 °C predicts where each line should appear.","把装有六硼化镧的毛细管放到转轴上。根据标样在 22.5 °C 的认证晶格常数，可以预先计算各峰的位置。","660c"],
 ["Turn the capillary","转动毛细管","As the tube rotates, different crystallites come into the right orientation. Rotation improves the average over the grains in the illuminated volume.","毛细管旋转时，不同微晶依次转到合适的方位。旋转可以改善照射区域内晶粒的取向统计。","500 rpm"],
 ["Many orientations","许多晶面朝向","Zoom into the powder. Grains with the same lattice spacing can point in different directions. Only some contribute to the selected reflection.","放大粉末。晶面间距相同的晶粒朝向各异，只有其中一部分能对选定的衍射峰作出贡献。","LaB₆"],
 ["Select reflecting planes","选出满足条件的晶面","For the (100) planes, the extra path from one plane to the next equals one wavelength. Scattered waves then add at twice the glancing angle.","对这里的 (100) 晶面，相邻层散射光的程差等于一个波长。散射波在两倍掠射角的方向上相长叠加。","2d sin θ"],
 ["A cone of solutions","从一条光线到衍射锥","Rotate that solution around the incident beam. Other grains satisfy the same condition at other azimuths. Their diffracted rays lie on a cone.","把这个解绕入射束旋转。其他晶粒可在不同方位角满足同一条件，所有这些衍射光线落在一个锥面上。","2θ"],
 ["Sample a narrow slice","用微条截取窄弧","At the detector the cone crosses a thin silicon strip array. Each strip contributes a count at its own angle. The marks on the model group 40 strips.","衍射锥与窄条状的硅阵列相交。每根微条为各自的角度提供计数。模型中每 40 根微条标一格。","50 µm"],
 ["Move the detector arm","移动探测器臂","Eighteen flat modules follow the arc. A second exposure at a shifted angle samples rays that slipped between modules in the first exposure.","18 个平面模块沿圆弧排列。阵列转过一个小角度后再曝光，让第一次从模块缝隙漏掉的光也能被接收。","18 × 1,280"],
 ["Fit the standard lines","拟合标样峰","Merge both exposures by strip angle. Subtract a constant background and fit a Gaussian to the top of each of 18 selected LaB₆ lines.","把两次曝光按微条角度合并。扣除恒定本底，再用高斯函数拟合选出的 18 个六硼化镧衍射峰的峰顶。","LaB₆"],
 ["Find the zero error","估计角度零点误差","Subtract the expected angle from each fitted centre. Their mean gives the common positive offset to subtract from the sample readings.","各个拟合峰位减去理论角度。取差值的平均数，得到样品读数中需要扣除的共同正偏差。","δ"],
 ["Measure instrumental width","估计仪器展宽","Treat the standard lines as intrinsically sharp for this example. Regress the squared widths against tan²θ to model the instrument response.","本例忽略标样自身的峰宽。以 tan²θ 为横轴对半高全宽的平方做线性拟合，得到仪器的展宽曲线。","βᵢ"],
 ["Switch to silicon","换上硅粉末","The photon shutter closes. The detector arm returns to its first position while the sample changer replaces LaB₆ with silicon powder.","关闭光子快门。探测臂回到第一次曝光的位置，换样臂取下六硼化镧标样，换上硅粉末毛细管。","Si"],
 ["Look for the first line","寻找第一条衍射线","The longest allowed spacing in this silicon pattern belongs to (111). Its cone opens a little wider than the first cone of the standard.","这组硅谱中，允许衍射的最大晶面间距属于 (111)。它形成的锥比标样的第一个锥稍宽。","111"],
 ["A gap hides the maximum","峰顶落入间隙","In the first position the (111) cone passes between two modules. Only the tails reach active strips. Empty angular bins here mean missing coverage.","第一次曝光时，(111) 锥面恰好穿过两个模块之间，微条只记录到峰尾。空白角度表示这里没有采到数据。","A"],
 ["Recover the missing line","找回缺失的峰","Keep the capillary centred and rotate the detector by half a module period. Wait for the arm to stop. The same angle now reaches sensitive silicon near a module centre in frame B.","保持样品位置，转动探测器半个模块周期。等转臂停稳后再采集 B 帧，相同角度的衍射光现在落到模块中央附近的敏感硅片上。","B · +2.5°"],
 ["Interleave two exposures","交错合并两次曝光","Place every strip at its calibrated angle. The second frame supplies the missing centre. Overlapping samples remain separate in the fit.","把每根微条排在标定后的角度上。第二帧补齐峰顶。重叠区的测点在拟合时分别保留。","A + B"],
 ["Index the silicon lines","为硅峰标定指数","Scan the 14 selected powder lines. The Miller indices are supplied for this example. Heights are illustrative, while positions and widths come from the model.","依次看选出的 14 条粉末衍射线。示例已给出各峰的密勒指数。峰高为示意，峰位和峰宽由模型生成。","111 → 642"],
 ["Locate centre and width","确定峰位和半高全宽","Fit the background-subtracted line again. Its centre determines the spacing. Its full width at half height contains both instrument and sample broadening.","对扣除本底的峰再次拟合。中心位置决定晶面间距，半高全宽包含仪器和样品两部分展宽。","FWHM"],
 ["Convert angle to spacing","由角度换算面间距","Remove the fitted zero error and halve the measured scattering angle. Bragg’s law gives the (111) plane spacing in ångströms.","扣除零点误差，再把散射角除以二。用布拉格定律求出以埃为单位的 (111) 晶面间距。","d₁₁₁"],
 ["One cubic lattice","回到同一个立方晶胞","For each of the first twelve lines multiply the spacing by √(h²+k²+l²). The values agree closely and give the mean cubic cell edge.","对前 12 条谱线，用面间距乘以 √(h²+k²+l²)。所得结果彼此接近，取平均即为立方晶胞的边长。","a"],
 ["Finite coherent domains","有限相干畴","With fewer planes scattering coherently, a wider range of angles contributes. The size term in radians is Kλ divided by L cos θ. Here K is 0.9.","相干散射的晶面层数减少时，允许的角度范围变宽。尺寸项用弧度表示，为 Kλ 除以 L cos θ，这里 K 取 0.9。","L"],
 ["Small variations in spacing","面间距的微小起伏","Different local spacings shift the angle slightly. This symmetric model describes the resulting width by 4ε tan θ, which grows at higher angles.","局部面间距不同，会让峰位有细小偏移。这个对称模型把相应展宽写成 4ε tan θ，它随角度升高而增大。","ε"],
 ["Remove the instrument","扣除仪器贡献","Gaussian widths add in quadrature. Subtract the squared instrumental width from the squared observed width. Take the square root and convert to radians.","高斯展宽按平方相加。实测宽度的平方减去仪器宽度的平方，开方后换成弧度。","β"],
 ["Separate two contributions","分离两种展宽","Plot (β cos θ)² against (4 sin θ)² for 12 peaks. In the Gaussian approximation, size sets the intercept and strain sets the slope.","对 12 个峰，以 (4 sin θ)² 为横轴、(β cos θ)² 为纵轴。在高斯近似下，尺寸决定截距，应变决定斜率。","12 / 14"],
 ["Read the intercept","从截距求尺寸","Divide Kλ by the square root of the intercept. The inferred length describes coherent scattering domains. A powder grain may contain several such domains.","用 Kλ 除以截距的平方根。得到的是相干散射区域的尺度，一颗粉末晶粒内可能包含多个相干畴。","L"],
 ["Read the slope","从斜率求微应变","The square root of the slope gives the effective strain parameter in this model. Report it in parts per million to make small differences visible.","斜率开方得到此模型的有效微应变参数。用百万分之一为单位显示，可以看清微小差异。","ppm"],
 ["Predict two unseen widths","检验两个预留峰","Reinsert the instrumental width to predict (711) and (642). Compare these predictions with their measured widths. Neither line set the fit coefficients.","加回仪器展宽，预测 (711) 和 (642) 的峰宽，再和测得值对照。这两条线都没有参与前面的直线拟合。","711 · 642"],
 ["From an arc to a length","从探测器弧到微观尺度","The model links angle to lattice spacing and line shape to coherent size and strain. All counts are synthetic. The detector radius and arm positions illustrate the geometry.","角度给出晶面间距，峰形提供相干畴尺寸和微应变信息。计数全部为合成数据，探测器半径和转臂位置为几何示意。","TPS 19A1"]
];
export const endText=Object.fromEntries(endStages.map((id,i)=>[id,rows[i]]));

export function endReading(id,s,l){
 const {i,data,peak:p,step}=s,k=['hkl',p.key],ang=['2θ',p.b.toFixed(4)+'°'];
 const e=[l('Photon','光子能量'),'16 keV'],w=['λ','0.77490 Å'],f=['FWHM',p.w.toFixed(5)+'°'];
 const a=['a',data.a.toFixed(5)+' Å'],L=['L',data.Lnm.toFixed(1)+' nm'],eps=['ε',Math.round(data.strain*1e6)+' ppm'];
 if(i<5)return [e,['CU15','15 mm'],[l('Harmonic','谐波'),'5']];
 if(i<8)return [e,w,['Δy','25 mm']];
 if(i<11)return [e,[l('Grazing','掠入射'),'2.5 mrad'],['ES1','46 m']];
 if(i<14)return [w,['a','4.156826 Å'],[l('Standard','标样'),'LaB₆']];
 if(i<17)return [k,ang,w];
 if(i===22)return [[l('Shutter','快门'),l('Closed','关闭')],[l('Tube','毛细管'),s.std?'LaB₆':'Si'],['Δ2θ',(step*2.5).toFixed(2)+'°']];
 if(i===18||i===24||i===25)return [[l('Exposure','曝光'),s.moving?l('Hold','暂停'):s.exposure],ang,['Δ2θ',(step*2.5).toFixed(2)+'°']];
 if(i===17)return [k,ang,['Δ2θ',(step*2.5).toFixed(2)+'°']];
 if(i<=21)return [k,i===20?['δ',(p.delta).toFixed(5)+'°']:f,[l('Mean δ','平均 δ'),(data.cal.zero).toFixed(5)+'°']];
 if(i<=23)return [e,[l('Sample','样品'),s.std?'LaB₆':'Si'],w];
 if(i<=28)return [k,ang,f];
 if(i<=30)return [k,['d',p.d.toFixed(5)+' Å'],['a',p.a.toFixed(5)+' Å']];
 if(i<=33)return [f,['βᵢ',p.instrument.toFixed(5)+'°'],['β',(p.net*1e3).toFixed(4)+' mrad']];
 if(i===37)return [k,f,[l('Model','模型'),data.predict(p).toFixed(5)+'°']];
 return [a,L,eps];
}

