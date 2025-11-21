// src/scenes/WinScene.js
export default class WinScene extends Phaser.Scene {
  constructor() {
    super('WinScene');
  }

  init(data) {
    this.finalScore = data.score || 0;
    this.trips = data.trips || 1;
  }

  create() {
    const { width, height } = this.cameras.main;

    // Background
    this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8);

    // Victory text
    this.add.text(width / 2, height / 3, 'DELIVERY COMPLETE!', {
      fontSize: '64px',
      fill: '#00ff00',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    // Score
    this.add.text(width / 2, height / 2, `Final Score: ${this.finalScore}`, {
      fontSize: '32px',
      fill: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 50, `Trips Used: ${this.trips}`, {
      fontSize: '24px',
      fill: '#ffaa00'
    }).setOrigin(0.5);

    // Buttons
    const playAgainBtn = this.add.rectangle(width / 2 - 120, height / 2 + 150, 200, 60, 0x00aa00)
      .setInteractive({ useHandCursor: true });
    
    this.add.text(width / 2 - 120, height / 2 + 150, 'PLAY AGAIN', {
      fontSize: '20px',
      fill: '#ffffff'
    }).setOrigin(0.5);

    const menuBtn = this.add.rectangle(width / 2 + 120, height / 2 + 150, 200, 60, 0x0000aa)
      .setInteractive({ useHandCursor: true });
    
    this.add.text(width / 2 + 120, height / 2 + 150, 'MAIN MENU', {
      fontSize: '20px',
      fill: '#ffffff'
    }).setOrigin(0.5);

    playAgainBtn.on('pointerover', () => playAgainBtn.setFillStyle(0x00ff00));
    playAgainBtn.on('pointerout', () => playAgainBtn.setFillStyle(0x00aa00));
    playAgainBtn.on('pointerdown', () => {
      this.scene.start('PlayScene');
    });

    menuBtn.on('pointerover', () => menuBtn.setFillStyle(0x0000ff));
    menuBtn.on('pointerout', () => menuBtn.setFillStyle(0x0000aa));
    menuBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
  }
}