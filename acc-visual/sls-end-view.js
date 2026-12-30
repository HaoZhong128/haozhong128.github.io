import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './sls-time.js';
import {XIL as G,endPort as at,endPath,endStages,field,beamAt,wave,intensity,latent,idealWidth,region,pixel,frontOffset,edge,fullWidth,imageResult} from './sls-end.js';
const {navy,slate,steel,silver,brass,teal,blue,orange}=colors;
const pink=0xd34077,ice=0x05b9d7,violet=0x7949ce,gold=0xffb527,green=0x009a86,white=0xf6f8ff;
const {X,Y,Z,D,H,V,P,M,Q,m1,m2,pin,C,mask,mirrors,filter,grating,offset,pitch,nm,gap}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,shell,trace,glass,post,channel,pulse}=tools(kit,root);
 const body=group('XIL-II · lithography branch',endStages[0]),active=group('XIL-II · interference',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('XIL · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function pipe(a,b,i,r=.051){
  const n=Math.ceil((b-a)/5.64);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n),len=hi-lo,g=part('transport channel',i,(lo+hi)/2);
   shell(g,r,len,steel,.118);
   for(const k of sides)flange(g,k*(len/2-.005),r+.009,slate,.005);
   if(len>.8){
    post(g,.45,.21,.192,-r-.028);
    if(j%2===0){
     rod(g,0,-.137,.24,.032,.16,steel);rod(g,0,-.224,.24,.059,.092,teal);
     for(let h=0;h<3;h++)rod(g,0,-.092-.02*h,.24,.041,.009,silver);
    }
   }cut(g,0,15,.24);
  }
 }


 for(const q of [[10,11.18,0],[11.52,13.68,1],[14.49,16.36,2],[17.05,18.23,3],[19.31,21.82,6],[22.18,23.24,9],[23.69,33.699,11]])pipe(...q);
 function tank(name,i,s,len,r){
  const g=part(name,i,s);
  shell(g,r,len,steel,.118);post(g,.437,r*2.35,len*.688,-r-.031);
  for(const j of sides)flange(g,j*len*.5,r+.007,navy,.005);
  lids.push(box(g,0,r+.008,0,r*1.62,.016,len,slate));return g;
 }
 function aperture(name,i,s,w,h,len,r){
  const g=tank(name,i,s,len,r);
  for(const j of sides){
   box(g,j*(.018+w),0,-.011,.036,.068,.009,brass);
   box(g,0,j*(.016+h),.011,.063,.032,.009,steel);
   rod(g,j*.064,0,-.011,.007,.061,silver,'x');rod(g,0,j*.069,.011,.006,.064,silver);
   box(g,j*.101,0,-.011,.024,.032,.042,teal);box(g,0,j*.103,.011,.041,.025,.04,teal);
  }
  cut(g,i-1,i+1,.37);return g;
 }

 const primary=aperture('defining slits',1,11.35,.0034,.0021,.34,.102);
 cut(tank('Ni toroid chamber',2,m1.s,.82,.127),1,4,.19);
 cut(tank('C and Ni station',3,m2.s,.7,.122),2,4,.19);
 const reject=obj('retractable Ru assembly',4,at(18.5),D);
 post(reject,.4,.34,.742,-.121);box(reject,0,-.094,.262,.275,.037,.923,slate);
 for(const j of sides){
  rod(reject,j*.096,-.062,.258,.011,.868,ice,'z');
  box(reject,j*.134,.005,.26,.012,.217,.939,silver,glass(.14));
  flange(reject,j<0?-.273:.795,.089,slate,.006);
 }
 cut(reject,3,6,.25);
 const optics=mirrors.map(({p,id,t,n},j)=>{
  const g=bases(obj(id,Math.min(j+2,5),p),t,n,cross(t,n)),l=[.405,.284,.13,.092,.13][j];
  const b=j===0?.057:.041;
  box(g,0,-.013,0,l,.022,b,j<2?navy:slate);
  box(g,0,-.001,0,l,.002,b,j===0?ice:j===1?teal:violet);
  if(j===1)box(g,0,-.0008,.013,l,.002,b*.268,silver);
  box(g,0,-.034,0,l*1.16,.013,b*1.19,steel);
  for(const k of sides){
   rod(g,k*l*.347,-.023,0,.009,.009,brass);
   rod(g,k*l*.347,-.048,0,.007,.016,teal);
   box(g,k*l*.347,-.057,0,.031,.018,.043,navy);
  }cut(g,Math.max(1,j),6,.56);return g;
 });
 const pinTank=tank('Ph0 · aperture turret',7,pin,.36,.104);cut(pinTank,6,10,.27);
 const holder=part('Ph0 · selected pinhole',7,pin);
 
 for(const j of sides){
  box(holder,0,j*.031,0,.087,.046,.0022,brass);
  box(holder,j*.029,0,0,.043,.016,.0022,brass);
  rod(holder,j*.043,0,.014,.006,.093,slate);
  box(holder,j*.043,.057,.014,.023,.016,.032,teal);
 }
 const hole=part('exchangeable foil',8,pin);
 const ring=new TH.Mesh(new TH.RingGeometry(1,1900,80),new TH.MeshStandardMaterial({color:0xc79255,roughness:.43,side:TH.DoubleSide}));
 hole.add(ring);
 const collar=flange(hole,0,1.06,gold,.069);
 cut(holder,6,10,.44);
 const gate=tank('metrology grating retracted',10,23.465,.45,.109);
 box(gate,0,.047,0,.06,.012,.089,teal);
 for(let j=-7;j<=7;j++)box(gate,0,.0405,j*.0056,.06,.001,.0024,brass);
 rod(gate,0,.104,0,.009,.113,silver);
 rod(gate,0,.165,0,.032,.055,navy);
 cut(gate,9,12,.42);
 const chamber=tank('exposure vessel',12,C-.006,.60,.218);
 for(const j of sides){
  rod(chamber,j*.217,0,-.107,.071,.114,steel,'x');
  rod(chamber,j*.284,0,-.107,.085,.021,navy,'x');
  rod(chamber,j*.3,0,-.107,.057,.017,ice,'x',glass(.27));
  rod(chamber,j*.117,-.12,.011,.0115,.21,silver,'z');
 }
 cut(chamber,11,15,.19);
 const carriage=part('two-axis stage',12,C+.023);
 for(const j of sides){
  box(carriage,j*.065,0,.001,.016,.155,.026,slate);
  rod(carriage,j*.065,0,-.018,.005,.173,silver);
  box(carriage,0,j*.082,.018,.148,.021,.021,teal);
  rod(carriage,0,j*.081,.003,.006,.17,steel,'x');
 }
 box(carriage,0,0,.013,.128,.153,.018,navy);
 const wafer=part('wafer and chuck',12,C);
 rod(wafer,0,0,.0038,.054,.0062,steel,'z');
 rod(wafer,0,0,.0003,.0508,.0005996,0x475b81,'z');
 rod(wafer,0,0,.000000094,.0508,.00000018,0x6f6692,'z',glass(.53));
 flange(wafer,.0001,.051,slate,.0005);
 const frame=part('transmission mask rim',13,mask);
 for(const j of sides){
  box(frame,j*.0084,0,0,.012,.027,.0019,slate);
  box(frame,0,j*.0082,0,.005,.010,.0019,slate);
  box(frame,j*.0195,0,-.002,.009,.046,.0043,teal);
  rod(frame,j*.012,j*.009,-.0017,.0015,.0017,brass,'z');
  rod(frame,j*.021,0,-.013,.0033,.031,silver,'z');
 }
 const stop=part('Ni beam stop and membrane',15,mask);
 box(stop,0,0,0,.0048,.0064,1.3e-7,silver,glass(.164));
 box(stop,0,0,0,.0048,2*offset-.000173,.000002,navy);
 const masks=[];
 for(const k of sides){
  box(stop,0,k*(offset+.00137),0,.0048,.00255,.000003,navy);
  box(stop,.00127,k*offset,0,.00221,.000204,.000003,navy);
  box(stop,-.00127,k*offset,0,.00221,.000204,.000003,navy);
  const g=obj(k<0?'G1 · +1':'G2 · −1',14,beamAt(k,0),D);
  for(let j=-13;j<=13;j++)box(g,0,j*.0000061,-.0000004,.000314,.0000022,.00000066,k<0?ice:pink);
  masks.push(g);
 }
 const ridges=obj('64 nm grating detail',14,beamAt(1,0),D,active);
 ridges.scale.setScalar(nm);
 for(let j=-72;j<=72;j++)box(ridges,0,grating*j,-24,8200,grating/2,48,pink);
 cut(frame,12,19,.36);cut(stop,12,19,.37);masks.forEach(g=>cut(g,12,19,.54));

 const fieldGroup=obj('wafer patch · nm',20,P,D,active);
 fieldGroup.scale.setScalar(nm);
 box(fieldGroup,0,0,4,186,370,8,0x173350);
 const matrix=new TH.Matrix4(),col=new TH.Color();
 function inst(g,n,flat=false){
  const mat=new TH.MeshBasicMaterial({side:TH.DoubleSide});
  const m=new TH.InstancedMesh(flat?new TH.PlaneGeometry(1,1):new TH.BoxGeometry(),mat,n);
  m.frustumCulled=false;g.add(m);return m;
 }
 function matrixAt(o,j,x,y,z,w,h,d,r,g,b){
  o.setMatrixAt(j,matrix.makeScale(w,h,d).setPosition(x,y,z));
  if(r!==undefined)o.setColorAt(j,col.setRGB(r,g,b));
 }
 const fit=imageResult(),pixels=new Uint8Array(region.N*region.rows*4);
 for(let r=0;r<region.rows;r++)for(let k=0;k<region.N;k++){
  const v=255*Math.pow(fit.image[r][k],1.8),j=4*(k*region.rows+r);
  pixels[j]=Math.round(.87*v);pixels[j+1]=Math.round(.96*v);pixels[j+2]=Math.round(v);pixels[j+3]=255;
 }
 const tex=new TH.DataTexture(pixels,region.rows,region.N,TH.RGBAFormat);
 tex.minFilter=tex.magFilter=TH.NearestFilter;tex.needsUpdate=true;
 const image=new TH.Mesh(new TH.PlaneGeometry(160,320),new TH.MeshBasicMaterial({map:tex,side:TH.DoubleSide}));
 image.position.z=-1;fieldGroup.add(image);
 function reveal(q){tex.repeat.x=q;image.scale.x=q;image.position.x=80*(q-1);}
 const bars=inst(fieldGroup,region.N),tracks=inst(fieldGroup,11*64);
 const flatColors=[new TH.Color(0x182e53),new TH.Color(0xffbb44)];
 const copper=new TH.Color(0xd89445);
 function renderFilm(s){
  const {i,t,dose,contrast,w,row}=s;
  const developed=i===28?ease(t):i>=29?1:0;
  const photo=i>=30&&i<=35;
  bars.visible=i<=28;tracks.visible=i>=28&&!photo;image.visible=photo;
  reveal(i===30?(row+1)/region.rows:1);
  if(bars.visible){
   for(let k=0;k<region.N;k++){
    const u=pixel(k),a=intensity(u,contrast,w)*.5;
    const v=i===19?0:i===20?.18:i===21?lerp(.18,a,t):i===27?a*dose:i===28?latent(u):a;
    const h=i<27?1:Math.max(.01,region.film*(1-developed));
    col.copy(flatColors[0]).lerp(flatColors[1],v);
    matrixAt(bars,k,0,u,-h*.5,160,1.008,h,col.r,col.g,col.b);
   }
   bars.instanceMatrix.needsUpdate=true;bars.instanceColor.needsUpdate=true;
  }
  if(tracks.visible){
   for(let r=0;r<64;r++){
    for(let n=-5;n<=5;n++){
     const a=Math.max(-160,edge(n,r,-1,dose)),b=Math.min(160,edge(n,r,1,dose));
     const mid=(a+b)/2,off=b-a;
     const h=Math.max(.02,region.film*developed),light=.83+.14*Math.cos(r*.39+n*1.57);
     matrixAt(tracks,r*11+n+5,2.5*(r-31.5),mid,-h*.5,2.55,off,h,copper.r*light,copper.g*light,copper.b*light);
    }
   }
   tracks.instanceMatrix.needsUpdate=true;tracks.instanceColor.needsUpdate=true;
  }
 }
 const path=dots(1240,violet,.91),halo=dots(1420,ice,.54),rejects=dots(470,orange,.93),guide=dots(850,gold,.95,14);
 const lower=dots(820,ice,.96,15),upper=dots(820,pink,.96,15),zero=dots(660,steel,.65),cursor=dots(1050,gold,.94,18),measure=dots(960,green,.97,16);
 const focusBeam=dots(170,white,.99,19);
 function relay(s){
  const {i,t,s:x,distance:d,rd}=s;
  const lo=Math.max(4,x-d*.86),hi=Math.min(mask,x+d*.95);
  const r=Math.min(.0033,d*.0046),center=u=>at(u);
  const stream=seq(lo,hi,420,center);
  pulse(path,stream,r*.74);
  const cloud=[];
  for(const j of sides)for(const vec of [Y,H]){
   cloud.push(...seq(lo,hi,242,z=>move(center(z),vec,j*Math.min(.24*d,fullWidth(z,rd)*.5))));
  }
  pulse(halo,cloud,r*.62);
  pulse(guide,series(16,u=>center(clamp(x-(1-u)*.085*d,lo,hi))),r*1.4);
  if(i>=2&&i<=5){
   const q=mirrors[i===2?0:i===3?1:i===4?2:4];
   pulse(rejects,seq(-.147,.033*t,135,z=>move(q.p,q.d,z)),r*.79);
  }
  if(i===1)for(const [m,k] of [[upper,1],[lower,-1]])pulse(m,seq(10.42,11.36,153,x=>move(at(x),V,k*.012)),r);
  if(i===7||i===8){
   const a=.5e-6*rd,pts=[];
   for(let k=0;k<16;k++){
    const h=TAU*k/16;
    pts.push(...seq(lo,pin,23,z=>move(move(center(z),H,Math.cos(h)*1.82*a),V,Math.sin(h)*1.82*a)));
   }
   pulse(rejects,pts,r*.77);
  }
 }
 function division(s){
  const {i,t,distance:d,focus}=s;
  const r=Math.min(.000047,d*.0046);
  if(i<=15){
   const lo=Math.max(mask-1.7*d,shieldStart);
   const y=i===14||i===15?focus[1]:0;
   pulse(path,seq(lo,mask,257,z=>move(at(z),Y,y)),r*.67);
   pulse(guide,[move(at(lerp(lo,mask,t)),Y,y)],r*1.72);
   if(i===14&&d<9e-6){
    const set=[];
    for(let k=-4;k<=4;k++)set.push(...seq(-.47*d,.47*d,61,h=>move(move(beamAt(1,0),V,k*grating*nm),H,h)));
    pulse(upper,set,r*.82);
   }else if(i===15)for(const [m,side] of [[upper,1],[lower,-1]])pulse(m,seq(lo,mask,180,x=>move(at(x),Y,side*offset)),r);
   return;
  }
  const pathLen=i===17?t:i>=18?1:0;
  for(const [m,k]of [[upper,1],[lower,-1]]){
   // Re-sample within the field of view as the camera leaves the mask and approaches the wafer.
   if(i===19){
    const reach=Math.min(.86*d,gap),q=u=>beamAt(k,1-u*reach/gap);
    const pts=seq(0,1,278,q);
    for(let j=0;j<7;j++){
     const f=frac(t*2.4+j/7),c=q(1-f);
     pts.push(...seq(-.081*d,.081*d,41,v=>add(c,frontOffset(k,v))));
    }
    pulse(m,pts,r*.943);continue;
   }
   const pts=seq(-.0011,0,117,x=>move(beamAt(k,0),D,x));
   for(const h of [-.000072,0,.000072]){
    if(i===16)pts.push(...seq(0,t,178,u=>move(beamAt(k,u,0),V,h)));
    else pts.push(...seq(0,pathLen,178,u=>move(beamAt(k,u),V,h)));
   }
   pulse(m,pts,r*.55);
  }
  if(i===16||i===17)pulse(zero,sides.flatMap(k=>seq(0,i===16?t:1,176,u=>beamAt(k,u,0))),r*.5);
  pulse(guide,sides.map(k=>beamAt(k,s.eo,i===16?0:-k)),r*1.55);
  if(i===19)pulse(cursor,seq(-.23*d,.23*d,133,y=>move(P,Y,y)),r*.81);
 }
 const shieldStart=mask-.94;
 function crossWaves(s){
  const {i,t,w,u,contrast}=s;
  if(i<25){
   for(const [m,k] of [[lower,-1],[upper,1]]){
    const points=[];
    for(let j=0;j<8;j++){
     const z=TAU*frac(t*2+j*.125);
     points.push(...seq(-91,91,85,x=>{
      const depth=((j+1-frac(t*2)) * w - k*x*Math.sin(s.angle))/Math.cos(s.angle);
      return field(x,.55*Math.sin(z),depth);
     }).filter(p=>dot3(p,P,D)<0));
    }
    pulse(m,points,nm*.85);
   }
   if(i===21||i===22){
    for(const [m,side] of [[measure,-1],[guide,1]]){
     pulse(m,seq(-72,72,233,y=>field(y,16*wave(y,0,2*t,side),16)),nm*.92);
    }
    pulse(focusBeam,seq(-72,72,159,y=>field(y,16*(wave(y,0,2*t,-1)+wave(y,0,2*t,1)),8)),nm);
   }
  }
  if(i>=22&&i<=23)pulse(cursor,seq(-65,65,163,z=>field(u,z,1.66)),nm*.92);
  if(i>=25&&i<=27){
   pulse(guide,seq(-104,104,288,x=>field(x,0,30+14*intensity(x,contrast))),nm*.83);
   pulse(measure,seq(-104,104,214,x=>field(x,0,30+14*intensity(x,1))),nm*.62);
  }
 }
 const dot3=(p,q,u)=>(p[0]-q[0])*u[0]+(p[1]-q[1])*u[1]+(p[2]-q[2])*u[2];
 function inspect(s){
  const {i,f,t,row,u,dose,fit}=s;
  if(i===29)pulse(guide,seq(-1,1,126,v=>field(v*idealWidth(dose)*.5,0,29)),.83*nm);
  if(i===34)pulse(cursor,seq(s.left,u,121,x=>field(x,2.5*(row-31.5),4)),.93*nm);
  if(i===30||i===35)pulse(cursor,seq(-159,159,423,x=>field(x,2.5*(row-31.5),2)),.81*nm);
  if(i===31||i===34){
   pulse(guide,seq(-76,76,176,z=>field(u,z,3)),.93*nm);
   pulse(lower,fit.edges[row].map(e=>field(e.x,2.5*(row-31.5),3)),2.42*nm);
  }
  if(i===32||i===33){
   const starts=i===32?series(Math.min(9,s.best),(_,j)=>(j-(Math.min(9,s.best)-1)/2)*320/s.best):s.lines;
   pulse(measure,starts.flatMap(v=>seq(-80,80,102,z=>field(v,z,2.5))),.96*nm);
   pulse(guide,starts.map(v=>field(v,0,4)),2.32*nm);
  }
  if(i===35||i===36){
   const h=i===36?27:3;
   pulse(lower,fit.edges.map((e,j)=>field(e[9].x,2.5*(j-31.5),h)),1.44*nm);
   pulse(upper,fit.edges.map((e,j)=>field(e[10].x,2.5*(j-31.5),h)),1.44*nm);
   if(i===36)pulse(guide,seq(-80,80,147,z=>field(32,z,27)),1.1*nm);
  }
 }

 const labels=[
  ['XIL-II · EUV','极紫外光',at(6.2)],['Front-end blades','前端光阑',at(11.35)],
  ['M1 · Ni','M1 · 镍面',m1.p],['M2 · Ni / C','M2 · 镍 / 碳',m2.p],
  ['M3 · Ru','M3 · 钌面',filter[0].p],['Third reflection','第三次反射',filter[2].p],
  ['Ph0 · focus','Ph0 · 焦点',Q],['Pinhole','针孔',Q],['50 µm','50 微米',Q],['Secondary source','次级光源',Q],
  ['Grating out','切换光栅移出',at(23.465)],['Expansion','扩束',at(29)],
  ['Wafer stage','晶圆台',P],['Transmission mask','透射掩模',M],['G2 · 64 nm','光栅 G2 · 64 nm',beamAt(1,0)],['Ni stop','镍挡光层',M],
  ['Order 0','零级光',beamAt(1,.5,0)],['Orders ±1','正负一级光',beamAt(1,.5)],['3 mm','3 毫米',at(C-gap*.5)],
  ['Overlap','交叠区',P],['Wavefronts','波前',field(0,0,38)],['Field sum','电场叠加',field(0,0,13)],
  ['Node','相消处',field(16)],['32 nm','32 纳米',field(32)],['4% band','4% 带宽',P],
  ['Larger aperture','较大孔径',P],['Fringe contrast','条纹反差',P],['Latent image','潜像',P],['Relief','立体图案',P],
  ['Line width','线宽',field(8)],['SEM model','模拟电镜图',P],['Edge crossings','边缘交点',field(8)],
  ['Spatial frequency','空间频率',P],['Centre fit','中心线拟合',P],['Width','线宽',P],['Edge variation','边缘起伏',field(8)],
  ['Reconstruction','测量结果',P]
 ];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 function update(id,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.count=0;m.visible=false;}
  for(const [m,a,b,c]of cuts){
   const open=i>=a&&i<=b;m.material.transparent=open;m.material.opacity=open?c:1;m.material.depthWrite=!open;
  }
  for(const m of lids)m.visible=!s;
  hole.scale.setScalar(.5e-6*(s?.rd??50));
  fieldGroup.visible=i>=20||i===19&&s.distance<1.7e-6;
  ridges.visible=(i===14||i===15)&&s.distance<=.000009;
  for(const m of masks)m.visible=!ridges.visible&&i<20;
  frame.visible=stop.visible=i<20&&!ridges.visible;
  wafer.visible=!fieldGroup.visible;
  if(!fieldGroup.visible){bars.visible=tracks.visible=image.visible=false;reveal(1);}
  if(!s)return;
  if(i<=12)relay(s);
  if(i>=13&&i<=19&&!fieldGroup.visible)division(s);
  if(fieldGroup.visible){
   renderFilm(s);
   if(i>=19&&i<=27)crossWaves(s);
   if(i>=29)inspect(s);
  }
 }
 update('',0,null);
 return {body,active,update,streams,image,fieldGroup,frame,stop,masks,hole,gate,wafer,optics,tracks,bars,ridges};
}
