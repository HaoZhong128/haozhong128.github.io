// Independent segment pairs for THREE.LineSegments. No artificial connection
// is introduced when successive pieces leave and re-enter the view rectangle.
export function clipRectangleSegments(points,halfX,halfY){
 const out=[],limits=[halfX,halfY];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i];if(!a.concat(b).every(Number.isFinite))continue;
  let lo=0,hi=1,visible=true;
  for(let axis=0;axis<2;axis++){
   const d=b[axis]-a[axis],bound=limits[axis];
   if(Math.abs(d)<1e-15){if(Math.abs(a[axis])>bound){visible=false;break;}}
   else{const u=(-bound-a[axis])/d,v=(bound-a[axis])/d;lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));if(lo>hi){visible=false;break;}}
  }
  if(visible)for(const t of [lo,hi])out.push(a.map((v,j)=>(v+t*(b[j]-v))||0));
 }
 return out;
}
