import {tools,colors,series,sides,frac} from './facility-hardware.js';
import {TAU,sub,unit,add,mix,mul,lerp,ease,clamp} from './pls-time.js';
import {PL as G,endStages,endPath,endPort as at,scatter,hit,panelPoint,orders,measure,count,masked,beamSize} from './pls-end.js';
const {slate,silver,steel,navy,teal,brass}=colors;
const violet=0x9248dc,ice=0x00bdda,mint=0x05bc8c,gold=0xffaa1b,red=0xe1504e,blue=0x146dbb;
const {X,Y,Z,D,H,V,C,P,S,F,N,a,b,v,h,L,end,mirrors,alpha,row:band,column,spec}=G;
const move=(p,d,l)=>add(p,mul(d,l)),seq=(a,b,n,fn)=>series(n,(t,j)=>fn(lerp(a,b,t),j));
export function buildEnd(kit,root,mark=()=>{}){
 const {T:TH,group,box,rod,flange,post,shell,channel,pulse,trace,glass}=tools(kit,root);
 const body=group('9A · U-SAXS',endStages[0]),active=group('9A · GISAXS optical paths',endStages[0]);
 const obj=(name,i,p,d,g=body)=>group('9A · '+name,endStages[i],p,d,g);
 const part=(name,i,s)=>obj(name,i,at(s),endPath.dir(s));
 const vector=p=>new TH.Vector3(...p),bases=(m,a,b,c)=>{
  m.quaternion.setFromRotationMatrix(new TH.Matrix4().makeBasis(vector(a),vector(b),vector(c)));return m;
 };
 const streams=[],lids=[],cuts=[];
 function dots(n,c,a=.97,z=12){const m=channel(active,c,n,a,z);streams.push(m);return m;}
 function cut(obj,a,b,h=.25){obj.traverse(m=>{if(m.isMesh&&!m.material.transparent)cuts.push([m,a,b,h]);});}
 function transportTube(a,b,i,r=.03){
  const n=Math.ceil((b-a)/1.845);
  for(let j=0;j<n;j++){
   const lo=lerp(a,b,j/n),hi=lerp(a,b,(j+1)/n);
   const L=hi-lo,g=part('beam tube',i,(lo+hi)/2);
   shell(g,r,L,steel,.12);
   for(const k of sides)flange(g,k*(L/2-.004),r+.006,slate,.004);
   if(L>.73){
    post(g,.318,.171,.15,-r-.031);
    if(j%2===0){
     rod(g,0,-.107,.215,.022,.16,steel);rod(g,0,-.187,.215,.041,.072,teal);
     for(let h=0;h<4;h++)rod(g,0,-.083-.014*h,.03,.038,.008,silver);
    }
   }cut(g,0,10,.31);
  }
 }
 for(const q of [[10,14.35,1],[14.77,15.02,2],[15.36,18.13,2],[18.87,20.57,5],
   [21.73,21.83,6],[22.99,23.63,7],[24.03,25.65,8],[26.01,C-.423,9],[C-.17,C-.09,9,.012]])transportTube(...q);
 function chamber(name,i,c,L,r){
  const g=part(name,i,c);
  shell(g,r,L,steel,.095);post(g,.37,r*2.1,L*.73,-r-.026);
  for(const k of sides)flange(g,k*L/2,r+.002,navy,.005);
  lids.push(box(g,0,r+.007,0,1.73*r,.018,L,slate));return g;
 }
 for(const [i,s,len,w]of [[1,14.56,.42,.0042],[9,C-.2965,.253,.0007]]){
  const g=chamber(i===1?'white beam slit':'guard aperture',i,s,len,.098);
  for(const k of sides){
   box(g,k*(w+.021),0,-.012,.042,.073,.021,brass);
   box(g,0,k*(w+.018),.012,.071,.036,.02,steel);
   rod(g,k*.080,0,-.012,.008,.069,silver,'x');rod(g,0,k*.075,.012,.008,.067,silver);
   box(g,k*.121,0,-.012,.02,.029,.028,teal);box(g,0,k*.121,.012,.029,.02,.028,teal);
  }
  cut(g,i-1,i+1,.38);
 }
 const valve=chamber('gate valve and Be window',2,15.19,.34,.088);
 rod(valve,0,.06,-.068,.035,.02,slate,'z');rod(valve,0,.12,-.068,.009,.078,brass);
 box(valve,0,.178,-.068,.083,.061,.046,teal);
 rod(valve,0,0,.089,.031,.003,ice,'z',glass(.26));flange(valve,.089,.036,brass,.005);cut(valve,1,3);
 const mono=obj('liquid nitrogen crystal exchanger',3,mix(a.p,b.p,.5),X);
 box(mono,0,-.132,0,.344,.015,.735,navy);post(mono,.28,.28,.675,-.164);
 for(const k of sides){
  box(mono,k*.16,.018,0,.012,.285,.735,silver,glass(.21));
  rod(mono,k*.112,-.072,0,.013,.736,ice,'z');
  rod(mono,k*.085,.124,0,.007,.724,slate,'z');
 }lids.push(box(mono,0,.143,0,.342,.025,.735,teal));cut(mono,2,5);
 const optics=mirrors.map(({label,p,t,n,b},j)=>{
  const g=bases(obj(label,j+3,p),t,n,b);
  if(j<2){
   box(g,0,-.004,0,.067,.008,.044,teal);
   box(g,0,-.004,.073,.067,.008,.044,steel);
   for(let n=0;n<4;n++)box(g,0,-.011-.005*n,.034,.064,.004,.137,n%2?slate:brass);
   rod(g,0,-.054,.033,.016,.046,silver);
   for(const k of sides)rod(g,0,-.018,.035+k*.069,.006,.103,ice,'x');
  }else{
   box(g,0,-.0008,0,.84,.0016,.068,silver);
   box(g,0,-.026,0,.84,.0488,.068,slate);
   for(const k of sides){
    box(g,k*.312,-.056,0,.073,.010,.086,teal);
    rod(g,.312*k,-.088,0,.012,.053,steel);
    for(let n=0;n<4;n++)rod(g,k*.312,-.073-.009*n,0,.017,.0046,brass);
   }
   cut(chamber(label+' cross-axis drive',j+3,mirrors[j].s,1.16,.131),4,7);
  }
  cut(g,j+2,j+4,.43);
  return g;
 });
 const shutter=chamber('photon stopper',7,23.83,.4,.113);
 for(const k of sides){
  box(shutter,k*.082,0,0,.093,.127,.145,brass);
  rod(shutter,k*.172,0,0,.013,.085,silver,'x');
  box(shutter,k*.214,0,0,.042,.072,.074,teal);
 }
 cut(shutter,6,8,.31);
 const filters=chamber('attenuator blades',8,25.83,.36,.097);
 for(let j=0;j<4;j++){
  const z=.054*(j-1.5),y=j%2?.052:0;
  box(filters,0,y,z,.054,.048,.0013*(j+1),brass,glass(.38));
  rod(filters,0,.061+y,z,.006,.077,silver);box(filters,0,.123+y,z,.041,.043,.033,slate);
 }
 cut(filters,7,9,.4);
 const table=bases(obj('goniometer',10,P),D,V,H);
 post(table,.328,.246,.24,-.166);
 box(table,0,-.139,0,.214,.021,.195,navy);box(table,0,-.113,0,.205,.029,.157,steel);
 for(const k of sides){
  rod(table,0,-.095,.056*k,.008,.171,silver,'x');
  rod(table,.048*k,-.071,0,.007,.128,brass,'z');
 }
 rod(table,0,-.052,0,.064,.017,slate);rod(table,0,-.039,0,.058,.007,teal);
 rod(table,.116,-.113,0,.02,.057,teal,'x');rod(table,0,-.084,.093,.013,.065,slate,'z');
 const stage=bases(obj('fine tilt and height',11,P),D,V,H);
 const hinge=group('θ',endStages[12],[0,0,0],null,stage);
 for(const k of sides){
  rod(hinge,.026*k,-.022,0,.008,.061,steel,'z');box(hinge,.016*k,-.018,0,.011,.014,.031,brass);
 }
 box(hinge,0,-.009,0,.047,.005,.043,teal);
 box(hinge,0,-.004,0,.043,.005,.038,slate);
 const wafer=box(hinge,0,-.00075,0,.039,.0015,.032,silver);
 const film=box(hinge,0,.000004,0,.038,.000008,.031,blue,glass(.42));
 cut(table,9,22,.38);cut(stage,9,22,.417);
 const flight=[];
 for(let j=0;j<3;j++){
  const g=part('flight chamber',22,C+.764+j*1.412);
  flight.push(g);shell(g,.107,1.41,steel,.096);
  for(const k of sides){
   flange(g,k*.699,.111,slate,.009);flange(g,k*.662,.107,teal,.004);
   if(j!==1)rod(g,.073*k,-.237,0,.019,.29,steel);
  }
  if(j!==1){box(g,0,-.38,0,.213,.028,.185,slate);rod(g,0,-.156,.417,.045,.147,navy);}
  cut(g,10,32,.17);
 }
 const masks=part('direct and specular beam stop',23,end-.032);
 box(masks,0,(spec-.072)*.5,0,G.stop*2,spec+.078,.002,navy);
 rod(masks,0,0,0,G.stop,.006,brass,'z');
 rod(masks,0,spec,0,G.stop,.006,brass,'z');cut(masks,22,32,.22);
 const ccd=bases(obj('Rayonix SX165',24,S),H,V,mul(D,-1));
 rod(ccd,0,0,-.048,.091,.094,navy,'z');
 flange(ccd,-.004,.087,steel,.005);flange(ccd,-.068,.092,teal,.004);
 for(let j=0;j<14;j++){
  const q=j*TAU/14;rod(ccd,.087*Math.cos(q),.087*Math.sin(q),.001,.002,.006,silver,'z');
 }
 for(const k of sides){
  box(ccd,k*.103,0,-.047,.014,.081,.087,steel);
  rod(ccd,.065*k,-.194,-.063,.016,.26,teal);rod(ccd,.065*k,-.32,-.063,.034,.584,slate,'z');
 }
 const board=bases(obj('photon counts',24,S,null,active),H,V,mul(D,-1));
 // Subsample in display space only. Peak finding always uses the detector pitch.
 const dim=512,Npx=dim*dim;
 const raw=new Float32Array(Npx),clean=new Float32Array(Npx),dark=new Uint8Array(Npx);
 const rgba=new Uint8Array(Npx*4),tex=new TH.DataTexture(rgba,dim,dim,TH.RGBAFormat);
 tex.magFilter=TH.LinearFilter;tex.minFilter=TH.LinearFilter;tex.needsUpdate=true;
 const image=new TH.Mesh(new TH.PlaneGeometry(2*G.radius,2*G.radius),
  new TH.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:TH.DoubleSide}));
 board.add(image);
 let ready=false,last=-1;
 function prepare(){
  const e=measure().exposure;
  for(let row=0,n=0;row<dim;row++)for(let col=0;col<dim;col++,n++){
   const x=((col+.5)/dim*2-1)*G.radius,y=((row+.5)/dim*2-1)*G.radius;
   if(x*x+y*y>G.radius**2)continue;
   rgba[n*4+3]=255;
   if(masked(x,y))continue;
   const q=count(x,y,e);raw[n]=q.raw;clean[n]=q.corrected;dark[n]=Math.round(q.dark);
  }
  ready=true;
 }
 function paint(i,t){
  if(!ready)prepare();
  const level=i<26?0:i===26?Math.round(t*13):i===27?13+Math.round(t*6):19;
  if(last===level)return;last=level;
  const m=measure(),rate=lerp(m.preview/m.exposure,1,clamp(level/13)),cleanRate=clamp((level-13)/6);
  for(let j=0;j<Npx;j++){
   if(!rgba[j*4+3])continue;
   const q=lerp(dark[j]+(raw[j]-dark[j])*rate,clean[j],cleanRate);
   const z=clamp(Math.log1p(q/23)/6.9);
   rgba[j*4]=10+243*ease(z,.48,1);rgba[j*4+1]=35+210*ease(z,.1,.83);
   rgba[j*4+2]=58+132*ease(z,0,.57)-135*ease(z,.58,.98);
  }
  tex.needsUpdate=true;
 }
 const detail=group('native CCD cells',endStages[25],[column,band,.000003],null,board);
 const bins=new TH.InstancedMesh(new TH.BoxGeometry(.946*G.pixel,.946*G.pixel,.000003),new TH.MeshBasicMaterial(),425);
 detail.add(bins);const matrix=new TH.Matrix4();let slot=0;
 for(let j=-12;j<=12;j++)for(let k=-8;k<=8;k++){
  const x=j*G.pixel,y=k*G.pixel;
  const q=count(column+x,band+y,measure().preview).raw;
  const color=new TH.Color(0x15374b).lerp(new TH.Color(0xffd041),Math.sqrt(q/4000));
  bins.setMatrixAt(slot,matrix.makeTranslation(x,y,0));bins.setColorAt(slot++,color);
 }
 const grain=bases(obj('equal-width lamellae',16,P,null,active),F,N,H);
 grain.scale.setScalar(1e-9);
 const ribbons=[];
 for(let j=0;j<G.periods;j++)for(const k of sides){
  const z=G.pitch*((j-(G.periods-1)*.5)+.25*k);
  ribbons.push(box(grain,0,-17,z,823,34,G.pitch*.496,k<0?blue:0x82d9ce,glass(.76)));
 }
 box(grain,0,-45,0,873,21,G.pitch*19.3,slate,glass(.41));
 const labels=[
 ['IVU20B','IVU20B',at(7)],['White slit','白光狭缝',at(14.56)],['Be','Be',at(15.19)],['Si (111)','Si (111)',a.p],
 ['DCM','双晶单色器',b.p],['VFM','垂直聚焦镜',v.p],['HFM','水平聚焦镜',h.p],['Stopper','光挡',at(23.83)],
 ['Attenuator','衰减器',at(25.83)],['Guard slit','防散射狭缝',at(C-.2965)],['6 axes','六轴台',P],
 ['Height 1','粗调高度',P],['θ','θ',P],['Height 2','精调高度',P],['αᵢ','αᵢ',P],['Footprint','照射足迹',P],
 ['A · B','A · B',P],['Δφ','Δφ',P],['n = 1','n = 1',P],['n = 2','n = 2',P],['n = 3','n = 3',P],['αf','αf',P],
 ['4.5 m','4.5 m',at(C+2.4)],['Stop','挡光片',at(end-.032)],['SX165','SX165',S],['Pixel','像元',panelPoint(column,band)],
 ...['Δt','I','αc','qᵧ','±n','d','d ≈ 42 nm'].map(t=>[t,t,panelPoint(0,band)])];
 labels.forEach(([e,z,p],j)=>mark(e,z,p,endStages[j],endStages[j]));
 const photons=dots(512,gold,.92),fan=dots(408,ice,.83),low=dots(170,red,.81),rays=dots(534,violet,.96),
  headDots=dots(54,gold,1,20),blueDots=dots(161,blue,.94,20),flash=dots(442,mint,.98,18),
  path=dots(221,ice,.97,17),crossings=dots(120,red,.94,23);
 function incoming({i,s,t,distance}){
  const R=distance*.00238,lo=Math.max(4,s-distance*.47),hi=Math.min(C,s+distance*.46);

  pulse(photons,seq(lo,hi,218,at),R);
  const d=i===5?Y:i===6?H:Z;
  const cloud=sides.flatMap(j=>seq(lo,hi,154,x=>move(at(x),d,j*beamSize(x,i===5?"v":"h")/2)));
  if(i!==3&&i!==4)pulse(fan,cloud,R*.58);
  pulse(headDots,series(5,u=>at(Math.max(lo,s-(1-u)*distance*.032))),R*2.91);
  if(i===1||i===9){
   const slit=i===1?14.548:C-.3085;
   if(lo<slit)pulse(low,sides.flatMap(j=>seq(lo,slit,78,x=>move(at(x),Z,j*(i===1?.009:.0021)))),R);
  }
  if(i===3||i===4){
   pulse(low,seq(0,.162,127,x=>move(a.p,X,x)),.00039);pulse(flash,seq(a.s,b.s,95,at),.00052);
  }
  if(i===8)pulse(low,seq(lo,25.803,78,x=>move(at(x),Y,.0035)),R);
 }
 function align({i,distance,tilt,height,t,fraction}){
  const R=distance*.0022;
  const lo=Math.min(.22,.47*distance);
  const tangent=add(mul(D,Math.cos(tilt)),mul(V,Math.sin(tilt)));
  const normal=add(mul(V,Math.cos(tilt)),mul(D,-Math.sin(tilt)));
  const root=move(P,V,height),width=tilt>1e-7?Math.min(.039,G.vertical/Math.sin(tilt)):.039;
  pulse(photons,seq(-lo,0,163,x=>move(P,D,x)),R);
  const spots=[];
  for(const k of sides){
   spots.push(...seq(-width/2,width/2,104,x=>move(move(root,tangent,x),H,k*.000225)));
  }
  if(i>=14)pulse(flash,spots,R*.85);
  if(i<=13){
   const u=fraction;
   if(u>.01)pulse(fan,seq(.001,lo,Math.max(3,Math.round(156*u)),x=>move(P,D,x)),R*.86);
   pulse(low,seq(-.017,.017,144,x=>move(root,tangent,x)),R*.65);
   pulse(headDots,[move(P,D,lerp(-lo,0,frac(3*t)))],R*3.12);
  }else{
   for(let j=-2;j<=2;j++){
    const q=move(root,tangent,width*j*.22);spots.push(...seq(-.018,0,39,x=>move(q,D,x)));
   }
   pulse(fan,spots.slice(208),R*.49);
   pulse(rays,seq(0,.037,161,x=>move(P,add(D,mul(normal,2*Math.sin(tilt))),x)),R*.77);
  }
 }
 function nano({i,t,phase,distance,array,strength}){
  const xyz=(x,y,z)=>move(move(move(P,F,x*1e-9),N,y*1e-9),H,z*1e-9);
  const A=[],B=[],tips=[],origin=[],plus=[],minus=[],r=Math.min(distance,1.15e-6)*.00258;
  // One period per arrow. The shaft from its base to the dot encodes complex phase.
  // The two short arrows on A and B carry opposite contrast and a half-period phase.
  for(let j=0;j<G.periods;j++){
   const z=(j-(G.periods-1)/2)*G.pitch;
   A.push(...seq(-267,0,25,x=>xyz(x,1-.039*x,z)));
   const phi=j*phase;
   const vector=(arr,x,y,z0,q,n,m)=>{
    const at=u=>xyz(x+u*m*Math.cos(q),y+u*m*Math.sin(q),z0);
    arr.push(...series(n,at));return at(1);
   };
   origin.push(xyz(115,87,z));
   tips.push(vector(plus,115,87,z,phi,10,27));
   if(i>=18){
    vector(plus,22,27,z-G.pitch/4,phi,10,17);
    vector(minus,22,27,z+G.pitch/4,phi+phase/2+Math.PI,9,17);
   }
   const order=phase/TAU;
   B.push(...seq(0,239,28,x=>xyz(x,3+x*.373,z+x*.117*order)));
  }
  pulse(photons,A,r*.72);pulse(blueDots,origin,r*1.22);
  pulse(headDots,tips,r*1.62);pulse(flash,plus,r*.79);pulse(low,minus,r*.82);
  const intensity=i<=17?array:strength*Math.PI**2/4;
  if(intensity>1e-7)pulse(rays,B,r*Math.pow(intensity,.25));
 }
 function flightPaths({i,t,s,distance}){
  const R=Math.min(.00053,distance*.00195),lo=Math.max(0,s-C-.491*distance),hi=Math.min(L,s-C+.498*distance);
  const pts=[],beam=[],tips=[];
  for(const j of orders){
   const ray=hit(scatter(j));
   const point=x=>mix(P,ray.p,x/L);
   pts.push(...seq(lo,clamp(s-C,lo,hi),83,point));tips.push(point(clamp(s-C,0,L)));
  }
  const specular=panelPoint(0,spec);
  for(const q of [S,specular]){
   const stop=Math.min(L-.032,s-C);if(stop>lo)beam.push(...seq(lo,stop,144,x=>mix(P,q,x/L)));
  }
  pulse(photons,beam,R);pulse(rays,pts,R*.84);pulse(headDots,tips,2.76*R);
  if(i===23&&s>=end-.032)pulse(crossings,[at(end-.032),mix(P,specular,(L-.032)/L)],.0016);
 }
 function display(s){
  const {i,t,scanX,distance,order}=s,m=measure();
  board.visible=true;image.visible=i>23||s.s>=end-1e-8;
   if(image.visible)paint(i,t);detail.visible=distance<.033;
  if(i>=24&&i<=26){
   const j=hit(scatter(i===24?order:1));
   pulse(headDots,[j.p],Math.min(.00121,distance*.0034));
   if(i===25)pulse(flash,seq(j.x-.0004,j.x+.0004,31,x=>panelPoint(x,band)),.000014);
  }
  if(i===27){
   pulse(path,seq(-.039,.054,166,y=>panelPoint(scanX,y)),.000333);
  }
  if(i>=28){
   pulse(flash,sides.flatMap(k=>seq(-.072,.072,211,x=>panelPoint(x,band+k*.00053))),.000269);
   if(i===28||i===29)pulse(headDots,[panelPoint(scanX,band)],.00119);
   if(i>=30){
    pulse(blueDots,s.peaks.map(q=>panelPoint(q.x,band)),.00139);
    const peak=m.peaks.find(p=>p.n===order);
    const y=band+.0105;
    pulse(headDots,[panelPoint(peak.x,band)],.00172);
    pulse(path,seq(0,peak.x,173,x=>panelPoint(x,y)),.0004);
    pulse(crossings,[panelPoint(0,y),panelPoint(peak.x,y)],.00093);
   }
  }
 }
 function update(stageId,f,s){
  const i=s?.i??-1;
  active.visible=!!s;
  for(const m of streams){m.visible=false;m.count=0;}
  for(const m of lids)m.visible=!s;
  for(const [m,a,b,c] of cuts){
    const open=i>=a&&i<=b;m.material.opacity=open?c:1;m.material.transparent=open;m.material.depthWrite=!open;
  }
  stage.position.fromArray(move(P,V,s?.height||0));
  hinge.rotation.z=s?.tilt??alpha;
  grain.visible=!!s&&s.distance<.000016&&i>=16&&i<=21;
  body.visible=film.visible=wafer.visible=!grain.visible;board.visible=image.visible=detail.visible=false;
  if(!s)return;
  if(i<=9)incoming(s);
  if(i>=10&&i<=15||i===16&&!grain.visible)align(s);
  if(grain.visible)nano(s);
  if(i===21&&!grain.visible||i===22||i===23)flightPaths(s);
  if(i>=23)display(s);
 }
 update('',0,null);
 return {body,active,update,optics,flight,film,wafer,grain,stage,hinge,streams,board,image,masks,detail,tex,ribbons};
}
