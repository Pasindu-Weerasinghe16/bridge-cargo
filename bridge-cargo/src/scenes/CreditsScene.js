// src/scenes/CreditsScene.js
export default class CreditsScene extends Phaser.Scene {
  constructor() {
    super('CreditsScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    this.add.text(width / 2, height / 2 - 100, 'BRIDGE CARGO', {
      fontSize: '48px',
      fill: '#ffffff',
      fontStyle: 'bold'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2, 'Game Design & Development\nBridge Cargo Team', {
      fontSize: '24px',
      fill: '#ffffff',
      align: 'center'
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2 + 100, 'Built with Phaser 3', {
      fontSize: '18px',
      fill: '#ffaa00'
    }).setOrigin(0.5);

    // Back button
    const backBtn = this.add.rectangle(width / 2, height / 2 + 200, 200, 60, 0x0000aa)
      .setInteractive({ useHandCursor: true });
    
    this.add.text(width / 2, height / 2 + 200, 'BACK TO MENU', {
      fontSize: '20px',
      fill: '#ffffff'
    }).setOrigin(0.5);

    backBtn.on('pointerover', () => backBtn.setFillStyle(0x0000ff));
    backBtn.on('pointerout', () => backBtn.setFillStyle(0x0000aa));
    backBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });
  }
}