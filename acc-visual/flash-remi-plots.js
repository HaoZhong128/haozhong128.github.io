import {REMI,event,axes,wires,recovered,track,coincidences} from './flash-remi.js';
import {add,mul,mix,lerp,fraction,smooth} from './flash-time.js';
const blue='#136dcc',teal='#06867c',gold='#bd6a12',red='#c74635',violet='#7940bc',navy='#23425d',grey='#698393',grid='#d6e2eb';
const rgb=[blue,teal,red],n=x=>+x.toFixed(2),seq=(m,f)=>Array.from({length:m},(_,j)=>f(j));
const dot=(x,y,c,r=5)=>'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1.2"/>';
const line=(pts,c=grid,w=1.3,d='none')=>'<polyline points="'+pts.map(p=>p.map(n).join(',')).join(' ')+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+d+'"/>';
const txt=(x,y,t,c=navy,a='middle')=>'<text x="'+n(x)+'" y="'+n(y)+'" text-anchor="'+a+'" style="font-size:14px;fill:'+c+';font-weight:550">'+t+'</text>';
const rect=(x,y,w,h,c,r=2)=>'<rect x="'+n(x)+'" y="'+n(y)+'" width="'+n(w)+'" height="'+n(h)+'" rx="'+r+'" fill="'+c+'"/>';
function graph(xs,ys,ax,ay,head=[]){
 const X=x=>64+581*(x-xs[0])/(xs.at(-1)-xs[0]),Y=y=>186-149*(y-ys[0])/(ys.at(-1)-ys[0]);
 let base=txt(26,22,ay,navy,'start')+txt(352,234,ax);
 for(const x of xs)base+=line([[X(x),37],[X(x),186]])+txt(X(x),209,x,grey);
 for(const y of ys)base+=line([[64,Y(y)],[645,Y(y)]])+txt(55,Y(y)+5,y,grey,'end');
 for(const row of head)base+=txt(row[0],22,row[1],row[2]);
 const curve=(fn,c,x0=xs[0],x1=xs.at(-1),w=2.6)=>line(seq(121,j=>{const x=lerp(x0,x1,j/120);return [X(x),Y(fn(x))];}),c,w);
 const point=(x,y,c)=>line([[X(x),37],[X(x),186]],c,1.4,'4 4')+dot(X(x),Y(y),c);
 return {X,Y,base,curve,point};
}
const [a,b,ion]=event;
export function remiPlot(id,s,lang){
 const l=(en,zh)=>lang==='zh'?zh:en;
 const {f,i}=s;
 let title,description,note,svg='';
 const distance=l('Path / m','光程 / m'),ns=l('Flight time / ns','飞行时间 / ns'),vertical=l('Height / mm','高度 / mm');
 if(i===0){
  title=l('Stop the stray rays','拦住杂散光');
  description=l('A 26 mm tube ends in two 18 mm openings. The inner edge of each copper insert intercepts rays far from the axis.','内径 26 毫米的管子两端各有一个 18 毫米的开孔。远离光轴的杂光会撞在铜光阑的内沿。');
  note=l('One differential tube · transverse scale enlarged','单根差分管 · 横向放大');
  for(const k of [-1,1]){
   svg+=rect(140,116+k*78-5,387,10,grey);
   for(const x of [140,517])svg+=rect(x,k<0?38:170,10,24,gold);
   svg+=line([[35,116+k*28],[675,116+k*28]],violet,2.7);
   svg+=line([[35,116+k*16],[521,116+k*60]],red,2.3,'5 4');
   svg+=dot(lerp(36,675,(s.d/.873)%1),116+k*28,violet);
  }
  svg+=txt(330,24,'Ø 26 mm',navy)+txt(581,60,'18 mm',gold)+txt(337,227,l('Sharp copper edges','铜制锐边'),gold);
 }else if(i===1){
  title=l('A normal shift gives a delay','镜片位移怎样变成延迟');
  description=l('The factor of two comes from the incident and reflected paths. A 1 mm shift at 8° gives about 928 fs. The hardware can move up to 3 mm either way.','入射段和反射段都改变了光程，因此公式中有系数 2。掠入射角为 8° 时，镜面移动 1 毫米对应约 928 飞秒。机构可向两侧各移动 3 毫米。');
  note='Δt ≈ 2h sin(8°) / c';
  const g=graph([0,.2,.4,.6,.8,1],[0,250,500,750,1000],l('Mirror travel / mm','镜片行程 / mm'),l('Delay / fs','延迟 / fs'));
  svg=g.base+g.curve(x=>928.463*x,violet)+g.point(s.travel,s.delay,teal);
 }else if(i===2){
  title=l('Two reflections return the heading','两次反射恢复原方向');
  description=l('Each 8° grazing reflection turns the central ray by 16°. The second turn cancels the first. The last metre leads to the interaction point.','每次 8° 掠入射让中心光线转过 16°。第二次偏转抵消第一次偏转，最后一米通向气靶。');
  note=l('Plan projection · schematic mirror spacing','水平投影 · 镜间距为示意');
  const g=graph([4.3,4.8,5.3,5.8,6.3],[-200,-150,-100,-50,0],distance,l('Lateral position / mm','横向位置 / mm'));
  const X=t=>axes.at(t)[0]*1000;
  svg=g.base+g.curve(X,violet)+g.point(s.d,X(s.d),gold);
 }else if(i===3){
  title=l('Select a narrow gas jet','锥孔选出窄射流');
  description=l('A nozzle feeds two skimmers in succession. The six pumping stages remove gas outside the useful narrow jet. The unused beam enters a separate dump.','气体从喷嘴依次通过两只铜锥孔。六级抽气移走射流以外的气体。没有参与反应的氖原子进入独立收集区。');
  note=l('Aperture sizes and beam divergence enlarged','孔径和发散角示意放大');
  svg=txt(618,33,l('Nozzle','喷嘴'))+txt(497,33,'180 µm',gold)+txt(340,33,'400 µm',gold)+txt(129,33,'XUV',violet);
  for(const k of [-1,1]){
   svg+=line([[678,122+28*k],[640,122+28*k],[608,122+5*k]],navy,6);
   for(const [x,r]of [[510,11],[355,15]])svg+=line([[x,122+r*k],[x-39,122+55*k]],gold,7);
  }
  svg+=line([[128,49],[128,211]],violet,3);
  for(let j=0;j<80;j++){
   const u=(j/80+2*f)%1,x=lerp(610,37,u),w=x>515?32*u*6:7+7*u;
   svg+=dot(x,122+w*Math.sin(j*2.38),teal,3.4);
  }
  svg+=txt(127,228,l('Target','气靶'));
 }else if(i<=5){
  const k=i-4,c=rgb[k],u=REMI.thresholds[k],e=recovered[k].energy;
  title=l('Where the photon energy goes','光子能量的去向');
  description=k?l('A second 44 eV photon can ionize Ne⁺. More energy is required this time because the remaining electrons are more tightly bound.','第二个 44 eV 光子可以继续电离 Ne⁺。剩余电子受到更强的束缚，所以这次要花更多能量。'):l('One photon clears the first threshold. Only the energy above that threshold is available as kinetic energy of the fragments.','一个光子的能量足以跨过第一次电离阈值。超过阈值的部分才会成为电离产物的动能。');
  note=l('Ground-state channel · recoil below 1 meV for this event','基态通道 · 本事例反冲能低于 1 meV');
  const g=graph([0,10,20,30,40,44],[0,1],l('Energy / eV','能量 / eV'),l('Energy balance','能量分配'));
  const w=13.2;
  svg=g.base+rect(64,53,w*44*s.arrival,32,violet)+txt(95,46,'hν',violet)+rect(64,134,w*u,34,grey)+txt(70,128,l('Threshold','阈值')+' · '+u.toFixed(2)+' eV',navy,'start');
  if(s.charge>k)svg+=rect(64+w*u,134,w*e,34,c)+txt(643,126,'e'+(k?'₂':'₁')+' · '+e.toFixed(2)+' eV',c,'end');
 }else if(i===6||i===7||i===10||i===12){
  const recoil=i===10,back=i===12;
  title=recoil?l('A slower clock for ions','离子的时间尺度'):back?l('Run the measured flights backward','反向追溯飞行过程'):l('The first electron takes longer','先发射的电子飞得更久');
  description=recoil?l('The positive ion accelerates to the upper plate. Its travel time is measured in microseconds. Both electrons are already below the gas jet.','正离子向上方极板加速，用微秒计时。两个电子早已落在气靶下方的探测器上。'):back?l('For a known plate height d and time t, subtract the field contribution to find the launch velocity. The plot shows the short electron flights.','已知探测面高度 d 和飞行时间 t，扣除电场贡献即可得到发射时的竖直速度。图中展示较短的两条电子飞行路径。'):l('Blue starts upward and turns after about 19 ns. Teal flies down immediately. The same field acts on both.','蓝色电子起初向上飞，约 19 纳秒后折返。青色电子立刻向下飞。二者受到相同的电场力。');
  note=recoil?'q = +2e · ²⁰Ne²⁺':back?'vᵧ₀ = d/t − qEt/(2m)':'y = vᵧ₀ t + qEt² / (2m)';
  const g=recoil?graph([0,1,2,3,4,5,6,7],[0,25,50,75,100],l('Flight time / μs','飞行时间 / μs'),vertical):
    graph([0,15,30,45,60,75,90],[-200,-150,-100,-50,0,25],ns,vertical,[[445,'e₁ · 86.04 ns',blue],[583,'e₂ · 57.72 ns',teal]]);
  svg=g.base;
  for(const j of recoil?[2]:[0,1]){
   const h=event[j],scale=recoil?1000:1,t=Math.min(h.t,s.ns)/scale,y=x=>track(h,x*scale)[1]*1000;
   svg+=g.curve(y,grid,0,h.t/scale,3.1)+g.curve(y,rgb[j],0,t)+dot(g.X(t),g.Y(y(t)),rgb[j]);
  }
 }else if(i===8){
  title=l('One arrival, many electrons','一次命中，多级倍增');
  description=l('The three angled channels are shown in section. Each collision releases secondary electrons. One timing pulse marks the original impact.','图中剖开三层倾斜的微通道。每次撞壁都可产生次级电子。读出电路用一个时间脉冲标记起初的撞击。');
  note=l('Magnified pores · illustrative multiplication','通道放大 · 倍增数为示意');
  for(let j=0;j<3;j++){
   const y=44+56*j,A=[186+j%2*94,y],B=[186+(1-j%2)*94,y+45];
   for(const k of [-1,1])svg+=line([[A[0]+k*49,A[1]],[B[0]+k*49,B[1]]],navy,6);
   const u=fraction(s.mcp*3,j,j+1);
   if(u)for(let k=0;k<4**(j+1);k++)svg+=dot(lerp(A[0],B[0],u)+32*Math.sin(k*2.41)*u,lerp(A[1],B[1],u)-3*Math.sin(k*.37),gold,3.4);
   svg+=txt(73,y+27,'MCP '+(j+1),grey);
  }
  svg+=line([[383,171],[664,171]],grid)+line(seq(161,k=>[383+k*1.75,171-91*s.mcp*Math.exp(-(((k-84)/8)**2))]),blue,2.6)+txt(524,56,'t₁ = 86.04 ns',blue);
 }else if(i===9||i===11){
  const ionCase=i===11,h=ionCase?ion:event[s.selected],rows=wires(h);
  title=ionCase?l('Two projections fix the ion hit','两组投影确定离子落点'):l('Time differences give position','时间差给出落点');
  description=ionCase?l('Two perpendicular axes give the two coordinates. The orange dots mark signals travelling to opposite ends. A small time offset resolves even a near-centre impact.','两组互相垂直的导线给出两个坐标。橙点表示向两端传播的信号。即使落点接近中心，也能从微小的时间差读出偏移。'):l('Each row is one projection. Follow teal then blue. Printed delays refer to the latest hit and their sum is fixed.','每行显示一组投影。先跟随青色，再跟随蓝色信号。读数取最近一次命中，两端延迟之和固定。');
  note=l('u = v (t₂ − t₁) / 2 · example v = 0.8 mm/ns','u = v (t₂ − t₁) / 2 · 示意速度 0.8 mm/ns');
  svg=txt(118,24,'t₂',grey)+txt(588,24,'t₁',grey)+txt(352,24,l('Projected impact','落点投影'));
  for(const [j,w]of rows.entries()){
   const y=(ionCase?86:61)+j*62,u=354+w.b/w.half*201,t=s.wireTime-h.t;
   svg+=line([[153,y],[555,y]],navy,2.6)+line([[354,y-9],[354,y+9]],grey)+dot(u,y,rgb[s.selected],5.9)+txt(38,y+5,w.deg+'°',grey);
   svg+=txt(u,y+22,(w.b*1000).toFixed(2)+' mm',rgb[j]);
   for(const k of [-1,1]){
    const dt=k===-1?w.t2:w.t1,x=lerp(u,354+k*201,Math.min(1,t/dt));
    svg+=dot(x,y,ionCase?gold:rgb[s.selected],6)+txt(354+k*250,y+5,dt.toFixed(2)+' ns',t>=dt?navy:grey);
    if(i===9&&h===a){
     const prev=wires(b)[j],pos=354+prev.b/prev.half*201;
     const v=Math.min(1,(s.wireTime-b.t)/(k===-1?prev.t2:prev.t1));
     svg+=dot(lerp(pos,354+k*201,v),y-7,teal,4.2);
    }
   }
  }
 }else if(i===13){
  title=l('Flight time does not rank energy','飞行时间与能量排序');
  description=l('The difference in launch directions reverses the ordering. Reconstructing the full velocity reveals the faster electron.','两个电子发射方向不同，到达先后发生颠倒。还原完整速度矢量后，便能认出发射时更快的电子。');
  note=l('Initial kinetic energy in the atom frame','原子静止系中的初始动能');
  const g=graph([0,5,10,15,20,25],[50,60,70,80,90],l('Launch energy / eV','发射动能 / eV'),ns);
  svg=g.base;
  for(const j of [0,1]){
   const x=g.X(recovered[j].energy),y=g.Y(event[j].t),u=smooth(fraction(f,j*.23,.38+j*.23)),xx=lerp(64,x,u);
   svg+=line([[64,y],[xx,y]],rgb[j],3)+dot(xx,y,rgb[j],6)+txt(x+(j?78:-84),y-8,recovered[j].energy.toFixed(2)+' eV',rgb[j]);
  }
 }else if(i===14){
  title=l('Check all three components','分别核对三个方向');
  description=l('For each direction, add both electron momenta and the ion recoil. Their vertical sum is zero. The forward component keeps a small contribution from the XUV photons.','在每个方向上，分别将两电子动量和离子反冲动量相加。竖直分量之和为零，沿光束方向还有来自两个光子的微小贡献。');
  note=l('Atom frame · atomic units of momentum','原子静止系 · 动量原子单位');
  const g=graph([-1.2,-.8,-.4,0,.4,.8,1.2],[0,1,2],l('Momentum / a.u.','动量 / a.u.'),l('Axis number','轴编号'),[[388,'e₁',blue],[464,'e₂',teal],[558,'Ne²⁺',red]]);
  svg=g.base;
  for(let j=0;j<3;j++){
   const y=g.Y(2-j);let sum=0;
   for(let k=0;k<3;k++){
    const dx=recovered[k].p[j]/REMI.pau;
    const x=sum*s.progress;
    svg+=line([[g.X(x),y+(k-1)*8],[g.X(x+dx),y+(k-1)*8]],rgb[k],5);
    sum+=dx;
   }
   svg+=txt(672,y+4,'xyz'[j]);
  }
 }else{
  const cut=i===16;
  title=cut?l('A momentum gate removes outliers','动量筛选去除离群点'):l('Short ion time, short electron sum','离子早到，电子时间和也短');
  description=cut?l('A mixed trigger can fall inside the diagonal. The three-dimensional check still rejects it when the momentum residual exceeds 0.12 atomic units.','偶然配对的事例也可能落在斜带内。只要三维动量残差超过 0.12 个原子单位，它仍会被筛掉。'):l('An ion launched upward arrives earlier. The electrons then carry more downward momentum in total and tend to arrive earlier as well.','若反冲离子初速向上，它会提前到达。两电子合计的向下动量也就更大，飞行时间之和通常更短。');
  note=l('Simulated · 384 true + 128 mixed · 20 ps time bins','模拟数据 · 384 个同源与 128 个混合 · 20 ps 分箱');
  const g=graph([6230,6240,6250,6260,6270,6280,6290],[85,107,129,151,173,195],l('Ion flight time / ns','离子飞行时间 / ns'),'t₁ + t₂ / ns');
  svg=g.base;
  const cloud=['',''];
  for(let j=0;j<s.count;j++){
   const row=coincidences[j];
   if(j<s.cut&&!row.accept)continue;
   cloud[+(cut&&!row.accept)]+='M'+n(g.X(row.ion))+' '+n(g.Y(row.sum))+'h.01';
  }
  for(let k=0;k<2;k++)if(cloud[k])svg+='<path d="'+cloud[k]+'" stroke="'+(k?red:teal)+'" stroke-linecap="round" stroke-width="4" opacity=".78" fill="none"/>';
  if(s.count>0)svg+=dot(g.X(ion.t),g.Y(a.t+b.t),gold,5.5)+txt(542,22,l('Featured event','当前示例'),gold);
 }
 return {title,description,note,svg};
}
