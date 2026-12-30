export function cleanTomographySettings(value={}){
 const raw=value?.sliceY,y=(typeof raw==='number'||typeof raw==='string'&&raw.trim()!=='')&&Number.isFinite(Number(raw))?Number(raw):0;
 return {sliceY:Math.round(Math.max(-5,Math.min(5,y))*2)/2,angles:Number(value?.angles)===15?15:90};
}
