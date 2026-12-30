// Pure orbit geometry shared by the storage animation and injection layout.
const radius=80,straight=32,axisY=8,arc=Math.PI*radius,length=2*straight+2*arc;
const finite=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
const mod=(v,n)=>((v%n)+n)%n;
export const STORAGE_GEOMETRY=Object.freeze({
 radius,straight,axisY,length,
 boundaries:[0,straight,straight+arc,2*straight+arc,length],
 undulator:{length:18,s:16,center:[0,axisY,radius],axis:[1,0,0],gap:3.3,amplitude:.9,periods:4},
 rf:{length:9,s:straight+arc+16,center:[0,axisY,-radius],axis:[-1,0,0],radius:2.6,gapOffsets:[-3,0,3]},
});

/** Arc-length sampling of a C1 racetrack, including its two exact tangent straights. */
export function storageOrbit(distance){
 const s=mod(finite(distance),length);let position,tangent,section;
 if(s<straight){position=[-straight/2+s,axisY,radius];tangent=[1,0,0];section='undulator-straight';}
 else if(s<straight+arc){const a=Math.PI/2-(s-straight)/radius;position=[straight/2+radius*Math.cos(a),axisY,radius*Math.sin(a)];tangent=[Math.sin(a),0,-Math.cos(a)];section='right-arc';}
 else if(s<2*straight+arc){position=[straight/2-(s-straight-arc),axisY,-radius];tangent=[-1,0,0];section='rf-straight';}
 else{const a=-Math.PI/2-(s-2*straight-arc)/radius;position=[-straight/2+radius*Math.cos(a),axisY,radius*Math.sin(a)];tangent=[Math.sin(a),0,-Math.cos(a)];section='left-arc';}
 return {s,position,tangent,section};
}

