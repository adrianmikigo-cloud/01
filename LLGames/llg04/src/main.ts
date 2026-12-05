import Phaser from 'phaser';
import {gameConfig} from './game/GameConfig';
import {EventBus} from './game/EventBus';
import {GameUI} from './ui/GameUI';
import {gameState,persist} from './game/systems/Session';

let game:Phaser.Game|undefined;
const ui=new GameUI();
function start():void{
  gameState.started=true;persist();
  document.getElementById('start-screen')?.classList.add('hidden');
  document.getElementById('game-screen')?.classList.remove('hidden');
  if(!game){
    EventBus.once('room:loaded',()=>ui.enterGame());
    game=new Phaser.Game(gameConfig);
  }else{
    game.scene.start('ExploreScene');
    ui.enterGame();
  }
}
(window as Window&{lwadStart?:()=>void}).lwadStart=start;
ui.init();
