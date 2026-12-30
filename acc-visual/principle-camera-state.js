// Numeric view data only: safe to store in a URL without retaining a renderer.
export function cleanCameraPose(value){
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const vector=raw=>Array.isArray(raw)&&raw.length===3&&raw.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=10000)?raw.map(n=>Number(n.toFixed(4))||0):null;
 const position=vector(value.position),target=vector(value.target);
 if(!position||!target||Math.hypot(...position.map((n,i)=>n-target[i]))<.001)return null;
 return {position,target};
}
