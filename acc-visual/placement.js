// Coordinate transforms shared by transport geometry, hardware and cameras.
export function transformVector(p,vector){const c=Math.cos(p.angle),s=Math.sin(p.angle),z=vector[2]*(p.mirrorZ??1);return [(c*vector[0]+s*z)*p.scale,vector[1]*p.scale,(-s*vector[0]+c*z)*p.scale];}
export function transformPoint(p,point){return transformVector(p,point.map((x,i)=>x-p.local[i])).map((x,i)=>x+p.anchor[i]);}
export function applyPlacement(group,p){group.scale.set(p.scale,p.scale,p.scale*(p.mirrorZ??1));group.rotation.y=p.angle;group.position.fromArray(transformPoint(p,[0,0,0]));}
