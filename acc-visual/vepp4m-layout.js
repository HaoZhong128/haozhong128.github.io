import * as I from './vepp5-layout.js';
import {mainRing} from './vepp4m-orbit.js';
const {add,sub,mul,unit,mix,line,connector,join,ring,sample}=I;
export {mainRing,add,sub,mul,unit,mix,line,connector,join,sample};
export const wrap=x=>((x%1)+1)%1,up=[0,0,-1];
const V3radius=(74.39-24)/(2*Math.PI);
export const V3=ring([0,-4,7.6],-Math.PI/2,V3radius,[12,12],-1);
export const v3In=V3.turn(0,.216),v3Out=V3.turn(0,.878);
const d=([x,y,z])=>[-z,y,x];
export const DRorigin=[-5,-5.818,111.8],project=p=>add(DRorigin,d(sub(p,I.DR.center)));
function pose(l){
 return {...l,point:t=>project(l.point(t)),tangent:t=>d(l.tangent(t))};
}
export const DR={...pose(I.DR),center:DRorigin,at:t=>project(I.DR.at(t)),dir:t=>d(I.DR.dir(t)),
 straights:I.DR.straights.map(pose),bends:I.DR.bends.map(pose)};
export const driver=pose(I.driver),turnaround=pose(I.turnaround),converter=pose(I.converter),secondary=pose(I.secondary),gun=project(I.gun),target=project(I.target);
// The two levels and wall crossing follow the published K-500 elevation drawing.
// Unsurveyed matching sections interpolate between the known machines.
const entry=project(I.entry),corner=[1,-8.32,entry[2]+5.2],across=[1,0,0];
const tunnel=[V3radius,DRorigin[1]-5.5,entry[2]-5.5],rise=[V3radius,tunnel[1],35];
// The common descent to the switch precedes the ~120 m VEPP-3 arm.
export const exitLink=connector(entry,[0,0,1],corner,across,3.8,3.8);
export const injector=Object.fromEntries(Object.entries(I.injector).map(([k,v])=>[k,{...v,drIn:pose(v.drIn),drOut:join([pose(v.drOut),exitLink])}]));
export const k500=join([connector(corner,across,tunnel,up,4.7,6.1),line(tunnel,rise),connector(rise,up,V3.at(v3In),up,8,7.5)]);
const angle=14*Math.PI/180,incline=[0,Math.sin(angle),-Math.cos(angle)];
const tip=[0,-1.05,mainRing.technical[2]+5.55],knee=[0,-4,-25.5];
export const pulse=join([line(V3.at(v3Out),[V3radius,-4,-12]),connector([V3radius,-4,-12],up,knee,up,6.4,6.6),
 connector(knee,up,tip,incline,4.2,5.1)]);
export const injectionS=14.2;
function fork(sign){
 const side=[sign,0,0],exit=[sign*5.35,0,mainRing.technical[2]+.32];
 return join([connector(tip,incline,exit,side,3.32,2.95),connector(exit,side,mainRing.at(sign*injectionS),side,3.8,2.8)]);
}
export const branches={electron:fork(1),positron:fork(-1)};
export const atIP=(x=0,y=0,z=0)=>add(mainRing.ip,[-z,y,x]);
export const laserIP=atIP(0,0,5.65),detector=atIP(0,0,35.65);
export const axis=p=>[-p[2],p[1],p[0]];
export const vertical=(x,dz=0)=>[x,0,dz];
