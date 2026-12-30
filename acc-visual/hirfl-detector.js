// CSRe secondary-electron timing. Local +x follows the beam.
// Structural principle after the Lanzhou 180° magnetic guide.
// All offsets, hole sizes and the time map are schematic.
export const radius=.98,gap=.33,anode=.42,output=1.57;
export function secondaryPath(u){
 // Accelerate from the foil, half-turn in B and drift to the plate.
 // The speed at each segment join is continuous in display units.
 const d=u*(3*gap+Math.PI*radius);
 if(d<2*gap)return [gap*(d/(2*gap))**2,0,0];
 const p=d-2*gap;
 if(p<Math.PI*radius)return [gap+radius*Math.sin(p/radius),radius*(1-Math.cos(p/radius)),0];
 return [gap+Math.PI*radius-p,2*radius,0];
}
export function multiply(u){
 const hits=Math.min(4,Math.floor(5*u)),n=5*2**hits;
 return Array.from({length:n},(_,k)=>{
  // Two tilted channels in a chevron. The same walls reverse the
  // transverse direction of the avalanche after the first plate.
  const z=Math.min(1,u/.83),r=.027+.19*u;
  return [-anode*u,2*radius+.056*(1-Math.abs(2*z-1))+r*Math.sin(k*2.4),r*Math.cos(k*2.4)];
 });
}
export function buildTimingHead(kit,g,torus,colors){
 const {THREE}=kit,plates=[];
 const grid=new THREE.Group();grid.position.x=gap;grid.userData.part='transmissive-electrode-grid';g.add(grid);
 torus(kit,grid,0,.57,.043,colors.coil);
 for(const z of [-.44,-.29,-.14,.14,.29,.44]){
  kit.box(0,0,z,.012,2*Math.sqrt(.57**2-z*z),.011,colors.coil,grid);
 }
 plates.push(grid);
 const poles=[];
 for(const side of [-1,1]){
  const pole=kit.box(.87,radius,side*.67,1.14,2.49,.145,colors.steel,g);
  poles.push(pole);plates.push(pole);
  const coil=kit.box(.87,radius,side*.782,.96,2.24,.086,colors.coil,g);
  plates.push(coil);
 }
 const guide=kit.line(Array.from({length:101},(_,j)=>secondaryPath(j/100)),0x2478bf,g,.78);
 const mcp=new THREE.Group();mcp.position.y=2*radius;g.add(mcp);
 for(const [i,x]of [-.074,-.255].entries()){
  kit.cylinder(x,0,0,.53,.135,0x7f8e9d,mcp,'x');
  for(let q=0;q<35;q++){
   const a=q*2.4,r=.46*Math.sqrt(q/35);
   const tube=kit.cylinder(x,r*Math.cos(a),r*Math.sin(a),.024,.15,0xc8dcf1,mcp,'x');
   tube.rotation.z+=i?.29:-.29;
  }
 }
 const collector=kit.cylinder(-anode,0,0,.55,.05,colors.signal,mcp,'x');
 const coax=kit.cylinder(-.92,0,0,.056,.99,0x9db8c6,mcp,'x');
 kit.box(.88,-.87,0,1.63,.19,1.93,colors.steel,g);
 for(const side of [-1,1])kit.box(.87,-.5,.67*side,.14,.7,.14,colors.steel,g);
 const reader=kit.box(-output-.25,2*radius,0,.72,.67,.74,0x87a2b9,g);
 for(const z of [-.19,0,.19])kit.box(-output-.25,2*radius+.34,z,.51,.025,.061,colors.signal,g);
 return {plates,mcp,output:reader,guide,poles,collector,coax};
}
