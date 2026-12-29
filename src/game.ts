import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { DungeonScene } from './scenes/DungeonScene';

export function createGame(): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    width: 640,
    height: 480,
    pixelArt: true,      // crisp retro pixels, no smoothing
    backgroundColor: '#1a1a2e',
    scene: [BootScene, DungeonScene],
  });
}