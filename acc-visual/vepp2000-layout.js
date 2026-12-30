import {TAU,DEG,MACHINE} from './vepp2000-physics.js';
import {add,sub,mul,unit,mix,sample,line,arc,connector,join,ring,DR,driver,gun,turnaround,converter,target,secondary,source,entry,injector} from './vepp5-layout.js';
export {add,sub,mul,unit,mix,sample,line,arc,connector,join,ring,DR,driver,gun,turnaround,converter,target,secondary,source,entry,injector};
const dir=h=>[Math.cos(h),0,Math.sin(h)],X=[1,0,0];
const short=(MACHINE.circumference-TAU*1.4-11)/4;
export const COLLIDER=ring([0,0,0],-45*DEG,1.4,[3,short,2.5,short,3,short,2.5,short]);
export const cmdTurn=COLLIDER.turn(0),CMD=COLLIDER.at(cmdTurn),SND=COLLIDER.at(cmdTurn+.5),RF=COLLIDER.straights[6].point(.5);
export const BEP=ring([-10.2,0,3.8],45*DEG,1.28,Array(12).fill((22.35-TAU*1.28)/12),-1);
export const bepIn=BEP.turn(1,.52),bepOut=BEP.turn(3,.66);
const exit=[-16.5,-.87,5.9],tunnelA=[-21.8,-.87,.6],tunnelDir=unit(sub(exit,tunnelA));
export const K500=join([connector(entry,X,tunnelA,tunnelDir,1.15),line(tunnelA,exit),connector(exit,tunnelDir,BEP.at(bepIn),BEP.dir(bepIn),2.6,4.1)]);
// The two routes pass the RF straight through its free side, then separate
// inside the ring and merge tangentially at opposite ends of the injection straight.
const cross=add(COLLIDER.straights[6].point(.73),[0,.34,0]),fork=add(cross,[1,0,-1]),toward=dir(-45*DEG);
export const feed=join([connector(BEP.at(bepOut),BEP.dir(bepOut),cross,toward,1.75,1.75),line(cross,fork)]);
function route(positive){
 const {sign,drSign,drTurn,exitTurn,drIn,drOut}=injector[positive?'positron':'electron'];
 const mergeTurn=COLLIDER.turn(2,positive?.55:.45),end=COLLIDER.at(mergeTurn),last=mul(COLLIDER.dir(mergeTurn),sign);
 const m=positive?[1.38,0,.03]:[-.35,0,-1.54],d=dir((positive?-23:-64)*DEG);
 const branch=join([connector(fork,toward,m,d,.57,.85),connector(m,d,end,last,.8,.4)]);
 return {sign,drSign,source,drTurn,exitTurn,drIn,drOut,branch,mergeTurn};
}
export const ROUTES={electron:route(false),positron:route(true)};
export const frameAt=(center,d)=>({center,z:d,x:[d[2],0,-d[0]],y:[0,1,0]});
export const cmdFrame=frameAt(CMD,COLLIDER.dir(cmdTurn)),sndFrame=frameAt(SND,COLLIDER.dir(cmdTurn+.5));
export const localPoint=(frame,x,y,z)=>add(frame.center,add(mul(frame.x,x),add(mul(frame.y,y),mul(frame.z,z))));
