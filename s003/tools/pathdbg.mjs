import { createCanvas, Path2D } from '@napi-rs/canvas';
const c=createCanvas(400,300), x=c.getContext('2d');
x.fillStyle='#0a1524'; x.fillRect(0,0,400,300);
const p=new Path2D(); p.moveTo(50,50); p.lineTo(200,60); p.lineTo(120,250); p.closePath();
x.fillStyle='#ff0000'; x.fill(p);
const p2=new Path2D(); p2.ellipse(300,150,40,80,0,0,Math.PI*2);
x.fillStyle='#00ff00'; x.fill(p2);
console.log('has ellipse?', typeof p2.ellipse, 'arc?', typeof p2.arc, 'quadraticCurveTo?', typeof p2.quadraticCurveTo);
console.log('png', c.toBuffer('image/png').length);
