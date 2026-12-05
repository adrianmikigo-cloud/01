import Phaser from 'phaser';
import {ExploreScene} from './scenes/ExploreScene';
export const GAME_WIDTH=1280;export const GAME_HEIGHT=720;
export const gameConfig:Phaser.Types.Core.GameConfig={type:Phaser.AUTO,width:GAME_WIDTH,height:GAME_HEIGHT,parent:'phaser-root',backgroundColor:'#403022',scene:[ExploreScene],scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true,pixelArt:false,roundPixels:false},input:{activePointers:3},fps:{target:60,forceSetTimeOut:false}};
