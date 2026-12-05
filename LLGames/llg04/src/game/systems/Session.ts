import {GameSave,loadSave,saveGame} from './SaveStore';
export let gameState:GameSave=loadSave();
export function replaceState(next:GameSave){gameState=next;saveGame(gameState);}
export function persist(){saveGame(gameState);}
