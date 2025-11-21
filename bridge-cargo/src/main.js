// main.js - Replace the existing main.js
import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import MenuScene from './scenes/MenuScene';
import PlayScene from './scenes/PlayScene';
import WinScene from './scenes/WinScene';
import CreditsScene from './scenes/CreditsScene';

const config = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  parent: 'game-container',
  backgroundColor: '#87CEEB',
  physics: {
    default: 'matter',
    matter: {
      gravity: { y: 1 },
      debug: false,
      enableSleeping: false
    }
  },
  scene: [BootScene, MenuScene, PlayScene, WinScene, CreditsScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

new Phaser.Game(config);