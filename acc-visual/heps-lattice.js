import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const hepsMagnetCounts={BLG:5,BD:2,ABF:4,Q:14,S:6,O:2};
export function buildHepsLattice(view){
 const axis=x=>.0016*x*x;
 view.box(0,0,10,188,1,48,0x203b49);
 const specs=[...[-72,-48,-24,0,24,48,72].map((x,i)=>({x,kind:i===2||i===4?'BD':'BLG'})),...[-60,-12,12,60].map(x=>({x,kind:'ABF'})),...[-85,-79,-66,-39,-32,-18,-6,6,18,32,39,66,79,85].map(x=>({x,kind:'Q'})),...[-56,-42,-36,36,42,56].map(x=>({x,kind:'S'})),...[-52,52].map(x=>({x,kind:'O'}))];
 const colors={BLG:0x779eb6,BD:0xb3a481,ABF:0xb29fc7,Q:0x7cb6a8,S:0xc39070,O:0x8c9db5};
 const copies={BLG:'纵向梯度二极磁铁：沿长度改变弯转场强，配合光学设计降低发射度。',BD:'二四极组合磁铁：同一磁体兼具弯转和聚焦功能。',ABF:'反向偏转组合磁铁：局部反向弯转并聚焦，优化色散分布。',Q:'四极磁铁：在一个横向平面聚焦、另一个平面散焦。',S:'六极磁铁：修正不同能量电子的聚焦差异。',O:'八极磁铁：用于调节非线性束流动力学。'};
 view.extraParts=[];
 for(const kind of Object.keys(hepsMagnetCounts)){
  const family=new THREE.Group();family.userData.lessonStep=0;family.userData.part='heps-'+kind;view.root.add(family);
  for(const s of specs.filter(s=>s.kind===kind)){
   const g=new THREE.Group();g.position.set(s.x,8,axis(s.x));family.add(g);
   if(['BLG','BD'].includes(kind)){for(const sign of [-1,1])view.box(0,sign*3.6,0,10,3,8,colors[kind],g);if(kind==='BLG')for(let i=-2;i<=2;i++)view.box(i*1.8,5.5,0,1.4,.6+(.8-Math.abs(i)*.25),8,0xc7ad7a,g);}
   else{const poles=kind==='S'?6:kind==='O'?8:4;for(let i=0;i<poles;i++){const a=i/poles*Math.PI*2;const m=view.box(0,Math.sin(a)*3.4,Math.cos(a)*3.4,kind==='ABF'?3.5:2,2.2,2.2,i%2?colors[kind]:0xc6b28b,g);m.rotation.x=-a;} }
  }
  view.extraParts.push({id:'heps-'+kind,name:kind+' · '+hepsMagnetCounts[kind]+' 块',description:copies[kind]+' 这里按公开单元数量展示，间距与次序为教学展开，非工程安装图。',group:family,step:0,target:[0,8,8]});
 }
 view.path(t=>{const x=-90+t*180;return V(x,8,axis(x))},0x9de8dd,20,.6,.05);
 view.label('BLG × 5 / BD × 2 · 七个主要弯转',V(0,24,12));
 view.label('ABF × 4 · 反向偏转',V(58,20,17));
 view.defaultTarget=V(0,7,9);view.defaultPosition=V(25,100,235);
}
