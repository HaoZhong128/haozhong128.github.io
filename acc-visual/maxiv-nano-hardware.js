import {nanoPort,NANO,components,ellipseHit} from './maxiv-nano-optics.js';
import {sub,mix} from './maxiv-time.js';
import {colors,sides,series} from './facility-hardware.js';
const {navy,steel,slate,silver,brass,orange,violet,teal,blue,cyan}=colors;
const bronze=0xd28956,graphite=0x394b60,pale=0xdaf2fd;
export function instrument(H,base){
 const {T,group,box,rod,flange,shell,glass}=H;
 const station=(name,x)=>group(name,'nano',nanoPort(x),null,base);
 const axis=(name,a,b,r,opacity=.096)=>{
  const g=group(name,'nano',mix(a,b,.5),sub(b,a),base),L=Math.hypot(...sub(b,a));
  const cover=shell(g,r,L,steel,opacity);
  for(const t of sides)flange(g,t*L*.489,r,slate,.058*r);
  return cover;
 };
 const chamber=(name,x,L,r)=>axis(name,nanoPort(x-L/2),nanoPort(x+L/2),r);
 const stands=[],slits=[],diodes=[],cassettes=[],crystals=[],mask=[],kb=[],blades=[];
 // Only a narrow branch pipe shares the ring aperture at the front end.
 // The vacuum wall, flange and mask leave the stored-electron side free.
 const sections=[[4,5.26,.007],[5.54,6.99,.011],[7.12,9.68,.019],[9.68,12.08,.027],
 [12.42,13.78,.027],[14.19,15.01,.027],[15.39,16.16,.027],[16.66,17.69,.029],
 [18.11,19.47,.031],[19.92,20.17,.031],[20.63,20.95,.026],
 [21.34,21.52,.026],[21.79,22.35,.026],[22.7,22.96,.029],[23.26,23.59,.028],
 [24.21,24.37,.029],[24.7,24.93,.030],[26.08,26.54,.03],[26.86,27.86,.028],[28.16,29.84,.03],[30.16,31.54,.03],
 [31.87,34.6,.024],[34.6,38.1,.024],[38.1,41.6,.024],[41.6,45.1,.024],[45.1,48.6,.024],[48.6,50.14,.024],
 [50.46,50.86,.024],[51.14,51.3,.024],[51.54,51.9,.027],[52.25,52.42,.027],[52.78,56.3,.026],
 ...series(7,(_,i)=>[56.3+3.5*i,59.8+3.5*i,.026]),[80.8,83.18,.028],
 [83.5,83.57,.019],[84.14,84.23,.021],[84.47,84.6,.02],[84.82,85.01,.020]];
 for(const [a,b,r]of sections){
  axis('Vacuum transport',nanoPort(a),nanoPort(b),r);
  if(b-a>1.45&&a>9){
   const g=station('Transport saddle',(a+b)/2);stands.push(g);
   box(g,0,-.058,0,.117,.023,.142,steel);
   box(g,0,-.317,0,.068,.5,.067,slate);
   box(g,0,-.585,0,.132,.036,.16,navy);
   for(const j of sides)box(g,0,-.032,j*.038,.079,.042,.015,teal);
  }
 }
 function frame(g,x,w,h,dy,dz,t,c,y=0,z=0){
  for(const a of sides){
   box(g,x,y+a*(h+dy)*.25,z,t,(h-dy)*.5,w,c);
   box(g,x,y,z+a*(w+dz)*.25,t,dy,(w-dz)*.5,c);
  }
 }
 function plinth(g,w=.2){
  box(g,0,-.128,0,w,.025,.2,slate);box(g,0,-.353,0,w*.62,.432,.118,navy);
  box(g,0,-.575,0,w*1.15,.032,.23,teal);
  for(const j of sides)rod(g,.04*j,-.101,.03,.009,.04,silver);
 }
 function mover(g,x,y,z,axis='y'){
  rod(g,x,y,z,.008,.060,steel,axis);
  const sign=(axis==='y'?y:z)>0?1:-1;
  rod(g,x,y+(axis==='y'?sign*.035:0),z+(axis==='z'?sign*.035:0),.015,.033,teal,axis);
 }
 function aperture(g,name,gapH,gapV,half,L){
  const n=half*2;
  frame(g,0,n,n,gapV,gapH,L,bronze);mask.push(g);
  for(const a of sides){
   rod(g,0,a*half*.85,0,half*.093,L*1.2,teal,'x');
   box(g,0,a*half*.80,0,L*.29,half*.49,n*1.05,slate);
   frame(g,a*L*.502,n*.75,n*.75,gapV*1.13,gapH*1.13,L*.005,brass);
  }
 }
 function slit(g,pitch,kind){
  const thick=kind==='SSA'?.0025:.009;
  for(const j of sides){
   const elbow=kind==='S1',v=box(g,elbow?j*thick*.68:-thick*.68,j*(.011+pitch[0]/2),0,thick,.022,.046,bronze);
   const h=box(g,elbow?j*thick*.68:thick*.68,elbow?-j*.011:0,j*(.011+pitch[1]/2),thick,elbow?.0238:.046,.022,elbow?bronze:teal);
   if(kind==='SSA')slits.push({v,h,j});
   mover(g,elbow?j*thick*.68:-thick*.68,j*.051,0);mover(g,elbow?j*thick*.68:thick*.68,0,j*.051,'z');
  }
  frame(g,.031,.083,.083,.046,.046,.016,slate);
  frame(g,-.031,.083,.083,.046,.046,.016,navy);
 }
 for(const {kind,x}of components){
  const g=station(kind,x);
  switch(kind){
   case 'MA':case 'MASK':{
    const first=x<6,L=first?.10:.17,r=first?.015:.045;
    aperture(g,kind,kind==='MASK'?.001188:.0037,kind==='MASK'?.0009504:.0037,r,L);
    chamber(kind+' channel',x,first?.278:.34,first?.0188:.071);
    if(first)box(g,0,-.069,-.0175,.071,.11,.02,slate);else plinth(g);break;
   }
   case 'XBPM':{
    chamber('Blade housing',x,x<8?.117:.33,x<8?.028:.055);
    blades.push(g);
    for(const j of sides)for(const k of sides){
     const a=box(g,j*.002,k*.0053,j*.0053,.0022,.010,.0047,bronze);
     a.rotation.x=j*k*Math.PI/4;
     rod(g,j*.002,k*.017,j*.008,.002,.014,silver);
     box(g,j*.002,k*.024,j*.008,.015,.005,.01,teal);
    }
    box(g,0,-.052,-.009,.023,.049,.027,slate);if(x>10)plinth(g);
    break;
   }
   case 'HA':case 'SS1':case 'SS2':case 'FS':{
    const heat=kind==='HA',fast=kind==='FS',L=fast?.057:heat?.18:.137;
    chamber(kind+' actuator',x,L*2.4,.089);
    const block=box(g,0,.047,0,L,.065,.091,heat?bronze:navy);
    cassettes.push(block);
    for(const j of sides){
     rod(g,.17*j*L,.106,0,.013,.054,silver);
     box(g,.32*j*L,.042,0,L*.11,.0652,.093,heat?teal:brass);
    }
    box(g,0,.143,0,L,.032,.081,slate);
    box(g,0,-.046,0,L,.033,.1,steel);plinth(g);
    break;
   }
   case 'S1':case 'SSA':case 'S2':case 'KB slit':{
    const gap=kind==='S1'?[.00179,.00179]:kind==='KB slit'?[.000525,.00021]:[.0028,.0028];
    slit(g,gap,kind);plinth(g,.129);chamber(kind+' housing',x,kind==='KB slit'?.14:.209,.061);break;
   }
   case 'FV':{
    frame(g,0,.19,.19,.063,.063,.089,navy);
    frame(g,-.05,.15,.15,.073,.073,.016,teal);mover(g,0,.125,0);
    box(g,0,.192,0,.09,.077,.11,slate);
    frame(g,.19,1.04,.72,.19,.19,.16,0xadbfc7);
    plinth(g);break;
   }
   case 'ED':{
    for(const j of sides){
     box(g,0,j*.045,0,.28,.029,.11,navy);
     rod(g,0,j*.045,.045,.018,.239,brass,'x');
    }
    box(g,0,0,-.074,.29,.12,.029,steel);plinth(g);
    chamber('Charged particle deflector',x,.384,.025);break;
   }
   case 'BC':{
    frame(g,0,.104,.104,.008,.008,.193,graphite);
    frame(g,-.098,.096,.096,.006,.006,.003,bronze);
    chamber('Collimator vacuum housing',x,.251,.077);plinth(g);break;
   }
   case 'FL':{
    for(const j of [-1,0,1]){
     const h=j*.065;
     frame(g,0,.067,.065,.031,.04,.015,bronze,h);
     box(g,0,h,0,.00075,.031,.04,pale,glass(.57));
     for(const k of sides)rod(g,0,h,k*.028,.003,.065,teal);
    }
    mover(g,0,.126,0);chamber('Diamond filters',x,.249,.082);plinth(g);break;
   }
   case 'AT':{
    for(let j=0;j<5;j++){
     const h=(j-2)*.032,y=j===2?0:.044;
     frame(g,h,.05,.048,.024,.027,.005,steel,y);
     box(g,h,y,0,.001,.024,.027,violet,glass(.3));
     rod(g,h,y+.052,0,.005,.065,navy);
    }
    chamber('Stepped filters',x,.206,.071);plinth(g);break;
   }
   case 'DBPM':case 'D1':case 'D2':case 'NBPM':case 'VS1':case 'VS2':case 'VS3':{
    const live=kind.endsWith('BPM'),screen=kind.startsWith('VS'),h=live?0:.042;
    frame(g,0,.047,.043,.024,.028,.006,teal,h);
    const elem=box(g,0,h,0,.00094,.024,.028,live?cyan:screen?pale:graphite,live?glass(.31):{});
    if(screen)elem.rotation.y=-Math.PI/4;
    diodes.push(elem);mover(g,0,h+.05,0);
    if(live)for(const j of sides)for(const k of sides)box(g,-.004,k*.016,j*.009,.005,.004,.015,brass);
    chamber(kind+' port',x,.212,.05);plinth(g);break;
   }
  }
 }
 // Primary pair on a common granite base. Both chief rays bend horizontally.
 const granite=station('M1 M2 granite block',25.50);
 box(granite,0,-.225,0,1.14,.128,.38,slate);
 for(const j of sides)box(granite,j*.36,-.437,0,.191,.298,.31,navy);
 chamber('Common primary vacuum',25.5,1.146,.135);
 for(const j of sides){
  const x=j===-1?NANO.m1:NANO.m2,g=station(j===-1?'Sagittal Pt':'Meridional Si Rh Pt',x);
  g.rotation.y=-.0027;
  box(g,0,0,j*.0152,.415,.052,.030,slate);
  for(const k of [-1,0,1])box(g,0,k*.016,j*.0001,.4,.01595,.00020,j===-1?pale:[silver,0xc6b3dc,0xf9dea5][k+1]);
  box(g,0,.006,j*.031,.391,.009,.004,bronze);
  rod(g,0,.006,j*.037,.004,.397,teal,'x');
  for(const k of sides){
   rod(g,k*.164,-.104,j*.023,.011,.117,silver);
   box(g,k*.164,-.052,j*.017,.051,.043,.051,navy);
   if(j===1)box(g,k*.165,-.011,j*.047,.036,.032,.028,brass);
  }
 }
 chamber('Cryogenic Si(111)',28.01,.27,.087);
 const mono=station('Bragg support',28.01);
 rod(mono,0,-.026,0,.063,.012,navy);rod(mono,0,-.04,0,.071,.014,steel);plinth(mono);
 for(const j of sides){
  const g=station(j===-1?'LN₂ cooled Si(111)':'Braid cooled Si(111)',j===-1?28:NANO.c2),L=j===-1?.05:.09;
  crystals.push(g);g.rotation.y=-NANO.theta;
  box(g,0,0,j*.0027,L,.010,.0054,j===-1?0x387d9e:teal);
  for(const k of sides)box(g,0,k*.0063,j*.0034,L,.0026,.0068,bronze);
  box(g,0,-.013,j*.004,L*.65,.010,.006,slate);
  if(j<0)for(const k of sides)rod(g,k*.018,-.002,-.009,.0019,.027,cyan);
  else for(let k=0;k<4;k++)rod(g,-.025+k*.003,-.002,.010,.0011,.027,brass);
 }
 // Crossed elliptical cylinders. Build exact points on each active surface.
 for(const [j,m]of NANO.kb.entries()){
  const v=!j,g=station(m.key,m.x),w=v?.020:.012,t=v?.014:.009,segments=32;
  const shellSide=m.sign*-1;
  const pts=[],faces=[];
  for(let k=0;k<=segments;k++){
   const h=ellipseHit(m,k*2/segments-1),x=h.x-m.x;
   for(const [s,d]of [[-1,0],[1,0],[1,1],[-1,1]]){
    const y=h.y+d*shellSide*t,q=s*w/2;
    pts.push(x,v?y:q,v?q:y);
   }
   if(k)for(let i=0;i<4;i++){
    const a=(k-1)*4+i,b=(k-1)*4+(i+1)%4;
    faces.push(a,b,a+4,b,b+4,a+4);
   }
  }
  const n=segments*4;faces.push(0,1,2,2,3,0,n,n+1,n+2,n+2,n+3,n);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(faces);geo.computeVertexNormals();
  const mtl=new T.MeshStandardMaterial({side:T.DoubleSide,color:v?0x327f98:0x308e81,metalness:.48,roughness:.23});
  const surface=new T.Mesh(geo,mtl);g.add(surface);kb.push(surface);
  for(const k of sides){
   const h=ellipseHit(m,k);
   const off=h.y+shellSide*(t/2+.0005);
   box(g,k*(m.L+.005)/2,v?off:0,v?0:off,.005,v?t-.001:w,v?w:t-.001,steel);
   box(g,k*m.L*.32,v?.023:0,v?0:-.019,.011,v?.012:.022,v?.023:.011,bronze);
   rod(g,k*m.L*.32,v?.044:0,v?0:-.038,.004,.028,steel,v?'y':'z');
  }
  box(g,0,v?.066:0,v?0:-.06,m.L,.018,.018,navy);
 }
 chamber('Crossed mirrors in vacuum',85.333,.286,.086);
 return {slits,mask,kb,blades,crystals,diodes,stands,cassettes,axis,station,frame};
}
