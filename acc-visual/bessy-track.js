import {openLine,periodicRing} from './facility-orbits.js';
import {sub,add,mul} from './bessy-time.js';
const rad=Math.PI/180;
export const BO=periodicRing([-10.94,0,-11.84],-160.5*rad,96,16,[[3,2.6193,22.5*rad]]);
export const SR=periodicRing([0,0,0],-112.5*rad,240,16,[[5.1825,.855,11.25*rad],[9.8175,.855,11.25*rad]]);
const radians=rows=>rows.map(([s,l,t])=>[s,l,t*rad]);
// Registration from Kramer figures 3.1, 3.3 and 3.6. The two 22° bends
// are measured. Close to the septa, short arcs fit the plan projection.
const a=-29.5*rad,ltb=radians([[.902,.143,22.5],[2.198,.143,22.5],[13.401,.10,22.5],[14.801,.10,22.5],[16.99,.5,-18.5]]);
const entrance=sub(BO.at(30),openLine([0,0,0],a,17.24,ltb).at(17.24));
export const LTB=openLine(entrance,a,17.24,ltb);
export const lin=s=>add(entrance,mul(LTB.dir(0),s-7.07));
export const BTS=openLine(BO.at(-.82),-70.5*rad,23.195,radians([
 [.352,.700,-1.8],[1.202,.7,-9.95],[6.345,1.778,22],[17.548,1.778,22],
 [20.513,1.020,10.5],[22.272,.555,2.625],[22.917,.555,2.625]
]),SR.at(.40));
