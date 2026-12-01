import { createCanvas } from '@napi-rs/canvas';
import fs from 'node:fs';
import { drawWanderer } from '/home/user/01/s003/src/char.js';
const W=1600,H=900, c=createCanvas(W,H), x=c.getContext('2d');
const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,'#0a1524'); g.addColorStop(0.6,'#16334d'); g.addColorStop(1,'#050a12');
x.fillStyle=g; x.fillRect(0,0,W,H);
x.save(); x.globalCompositeOperation='lighter';
const rg=x.createRadialGradient(W*0.5,H*0.3,0,W*0.5,H*0.3,W*0.5); rg.addColorStop(0,'rgba(120,190,240,0.35)'); rg.addColorStop(1,'rgba(0,0,0,0)');
x.fillStyle=rg; x.fillRect(0,0,W,H); x.restore();
const modes=['idle','walk','run','float','fall','reach','spread','kneel'];
modes.forEach((m,i)=>{
  const px=100+ i*185, py=820;
  x.save(); x.strokeStyle='rgba(255,255,255,0.05)'; x.beginPath(); x.moveTo(px,py-420); x.lineTo(px,py); x.stroke(); x.restore();
  drawWanderer(x,{x:px,y:py,h:400,mode:m,t:1.3+i,rim:[170,230,255],rimA:0.9,coreA:0.9,wind:0.5});
  x.fillStyle='rgba(255,255,255,0.7)'; x.font='18px sans-serif'; x.fillText(m, px-22, py+30);
});
fs.writeFileSync('/home/user/01/s003/build/probe/charshot.png', c.toBuffer('image/png'));
console.log('ok');
