import {Howl} from 'howler';
import {gameState} from './Session';
const sounds:Record<string,Howl>={};
export function playSound(id:'tap'|'pop'|'door'|'take'|'drop'|'happy'|'step'){if(!gameState.sound)return;const h=sounds[id]??(sounds[id]=new Howl({src:[`${import.meta.env.BASE_URL}public/assets/audio/${id}.wav`],volume:id==='step'?.15:.34,html5:false}));try{h.play();}catch{}}
export function setMuted(muted:boolean){Object.values(sounds).forEach(h=>h.mute(muted));}
