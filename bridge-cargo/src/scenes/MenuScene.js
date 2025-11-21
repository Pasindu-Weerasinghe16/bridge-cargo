// src/scenes/MenuScene.js
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    // Title
    this.add.text(width / 2, height / 3, 'BRIDGE CARGO', {
      fontSize: '64px',
      fill: '#ffffff',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 3 + 80, 'Shuttle Route', {
      fontSize: '32px',
      fill: '#ffcc00'
    }).setOrigin(0.5);

    // Start button
    const startBtn = this.add.rectangle(width / 2, height / 2 + 50, 200, 60, 0x00aa00)
      .setInteractive({ useHandCursor: true });
    
    this.add.text(width / 2, height / 2 + 50, 'START GAME', {
      fontSize: '24px',
      fill: '#ffffff'
    }).setOrigin(0.5);

    startBtn.on('pointerover', () => startBtn.setFillStyle(0x00ff00));
    startBtn.on('pointerout', () => startBtn.setFillStyle(0x00aa00));
    startBtn.on('pointerdown', () => {
      this.scene.start('PlayScene');
    });

    // Instructions
    const instructions = [
      'Deliver all cargo across bridges',
      'Watch bridge weight limits!',
      'Use staging zones to shuttle cargo',
      'All 4 vehicles available anytime'
    ];

    instructions.forEach((text, i) => {
      this.add.text(width / 2, height / 2 + 150 + i * 30, text, {
        fontSize: '16px',
        fill: '#ffffff'
      }).setOrigin(0.5);
    });
  }
}