import { Camera, lookAt, W, H } from '../src/core.js';
const c = new Camera({x:0,y:0,z:0,fov:50});
console.log('straight ahead', c.project([0,0,5]));
const c2 = new Camera({x:0,y:0,z:0,yaw:Math.PI/6,fov:50});
const d=5; console.log('yaw +30 look at dir', c2.project([Math.sin(Math.PI/6)*d,0,Math.cos(Math.PI/6)*d]));
const c3 = new Camera({x:0,y:0,z:0,fov:50}); lookAt(c3,[0,3,10]);
console.log('lookAt above', c3.yaw.toFixed(3), c3.pitch.toFixed(3), c3.project([0,3,10]));
const c4 = new Camera({x:0,y:2,z:-5,fov:50}); lookAt(c4,[0,1,0]);
console.log('lookAt down', c4.project([0,1,0]));
