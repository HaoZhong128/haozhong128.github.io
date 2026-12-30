import {periodicRing} from './facility-orbits.js';
// s=0 is the centre of the injection straight. Local y is height. The
// placement of short pieces is fitted to the USTC 2025 optical layout.
export const C=66.13,cell=C/4,half=cell/2;
const sites={B:[[4.30,1.70]],Q:[[2.35,.20],[3.06,.20],[5.99,.30],[6.76,.20]],
 S:[[2.07,.13],[2.77,.13],[6.36,.13],[7.03,.13]],BPM:[[2.57,.055],[3.315,.055],[5.765,.055],[6.55,.055]]};
export const lattice=Object.fromEntries(Object.entries(sites).map(([type,list])=>{
 const items=[];
 for(let j=0;j<4;j++)for(const [a,L]of [...list,...list.slice().reverse().map(([a,l])=>[cell-a,l])]){
  items.push({s:cell*j+a,L,i:items.length});
 }
 return [type,items];
}));
export const ring=periodicRing([0,0,0],-Math.PI/4,C,4,lattice.B.slice(0,2).map(({s,L})=>[s,L,Math.PI/4]));
export const outside=s=>{const [x,,z]=ring.dir(s);return [z,0,-x];};
export const kickPositions=[-5.46,-1.52,1.52,5.46];
