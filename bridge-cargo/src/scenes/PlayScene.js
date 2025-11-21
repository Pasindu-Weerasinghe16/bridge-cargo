// src/scenes/PlayScene.js
import VehicleFactory from '../systems/VehicleFactory';
import Loader from '../systems/Loader';
import FuelSystem from '../systems/FuelSystem';
import BridgeSystem from '../systems/BridgeSystem';
import DepotSystem from '../systems/DepotSystem';
import StagingSystem from '../systems/StagingSystem';
import ProgressTracker from '../systems/ProgressTracker';
import { levelData } from '../data/levelData';

export default class PlayScene extends Phaser.Scene {
  constructor() {
    super('PlayScene');
  }

  create() {
    this.setupWorld();
    this.setupSystems();
    this.buildLevel();
    this.setupCamera();
    this.setupControls();
    this.setupUI();
    this.showOnboarding();
  }

  setupWorld() {
    this.matter.world.setBounds(0, 0, 8000, 2000);
    this.cameras.main.setBounds(0, 0, 8000, 2000);
  }

  setupSystems() {
    this.vehicleFactory = new VehicleFactory(this);
    this.loader = new Loader(this);
    this.fuelSystem = new FuelSystem(this);
    this.bridgeSystem = new BridgeSystem(this);
    this.depotSystem = new DepotSystem(this);
    this.stagingSystem = new StagingSystem(this);
    this.progressTracker = new ProgressTracker(this);

    this.currentVehicle = null;
    this.boxes = [];
    this.throttlePressed = false;
  }

  buildLevel() {
    // Ground terrain
    this.createTerrain();
    
    // Build bridges
    levelData.bridges.forEach(bridge => {
      this.bridgeSystem.createBridge(bridge);
    });

    // Create zones
    levelData.zones.forEach(zone => {
      this.createZone(zone);
    });

    // Spawn goods at start
    this.spawnGoods();

    // Create depots
    levelData.depots.forEach(depot => {
      this.depotSystem.createDepot(depot);
    });

    // Create signs
    levelData.signs.forEach(sign => {
      this.createSign(sign);
    });

    // Spawn initial vehicle at start
    this.spawnVehicle('van', levelData.startX, levelData.startY - 100);
  }

  createTerrain() {
    const segments = [
      { x: 0, y: 1800, w: 1200, h: 200 },
      { x: 1200, y: 1850, w: 800, h: 150 }, // slight slope
      { x: 2000, y: 1800, w: 1000, h: 200 },
      { x: 3000, y: 1850, w: 1200, h: 150 },
      { x: 4200, y: 1800, w: 1000, h: 200 },
      { x: 5200, y: 1820, w: 1200, h: 180 },
      { x: 6400, y: 1800, w: 1600, h: 200 }
    ];

    segments.forEach(seg => {
      const ground = this.add.rectangle(seg.x + seg.w / 2, seg.y + seg.h / 2, seg.w, seg.h, 0x8B4513);
      this.matter.add.gameObject(ground, { isStatic: true, friction: 0.8 });
    });
  }

  spawnGoods() {
    const weights = [10, 10, 20, 20, 20, 30, 30, 30, 40, 40, 40, 40];
    const startX = levelData.startX + 100;
    const startY = 1700;

    weights.forEach((weight, i) => {
      const x = startX + (i % 4) * 80;
      const y = startY - Math.floor(i / 4) * 70;
      const box = this.createBox(x, y, weight);
      this.boxes.push(box);
      this.progressTracker.totalWeight += weight;
    });
  }

  createBox(x, y, weight) {
    const size = 40 + weight * 0.5;
    const colors = { 10: 0xaaaaaa, 20: 0x8888ff, 30: 0xff8888, 40: 0xffaa00 };
    
    const box = this.add.rectangle(x, y, size, size, colors[weight] || 0xaaaaaa);
    this.matter.add.gameObject(box, { 
      friction: 0.5, 
      density: 0.001,
      label: 'box'
    });
    
    box.setData('weight', weight);
    box.setData('delivered', false);
    box.setData('inStaging', false);

    // Label
    const label = this.add.text(0, 0, `${weight}kg`, {
      fontSize: '14px',
      fill: '#000000',
      fontStyle: 'bold'
    }).setOrigin(0.5);
    
    box.setData('label', label);

    return box;
  }

  createZone(zone) {
    const color = zone.type === 'start' ? 0x00ff00 : 
                  zone.type === 'staging' ? 0xffaa00 : 0x0000ff;
    
    const zoneRect = this.add.rectangle(zone.x, zone.y, zone.width, zone.height, color, 0.3);
    zoneRect.setData('zoneType', zone.type);
    zoneRect.setData('zoneName', zone.name);
    
    this.add.text(zone.x, zone.y - zone.height / 2 - 20, zone.name, {
      fontSize: '20px',
      fill: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5);

    if (zone.type === 'staging') {
      this.stagingSystem.registerZone(zone.name, zoneRect);
    } else if (zone.type === 'finish') {
      this.finishZone = zoneRect;
    }
  }

  createSign(sign) {
    const signPost = this.add.rectangle(sign.x, sign.y, 20, 100, 0x8B4513);
    const signBoard = this.add.rectangle(sign.x, sign.y - 70, 150, 60, 0xffff00);
    
    this.add.text(sign.x, sign.y - 70, sign.text, {
      fontSize: '14px',
      fill: '#000000',
      fontStyle: 'bold',
      wordWrap: { width: 140 }
    }).setOrigin(0.5);
  }

  spawnVehicle(type, x, y) {
    if (this.currentVehicle) {
      this.currentVehicle.destroy();
    }

    this.currentVehicle = this.vehicleFactory.create(type, x, y);
    this.fuelSystem.resetFuel();
    this.cameras.main.startFollow(this.currentVehicle.body, true, 0.1, 0.1);
  }

  setupCamera() {
    this.cameras.main.setZoom(0.8);
  }

  setupControls() {
    this.keys = {
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      one: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      two: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      three: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      four: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT)
    };

    Phaser.Input.Keyboard.JustDown(this.keys.space);
    Phaser.Input.Keyboard.JustDown(this.keys.r);
  }

  setupUI() {
    this.createHUD();
    this.createMobileControls();
  }

  createHUD() {
    const cam = this.cameras.main;
    
    this.hudGroup = this.add.group();
    
    // Fuel bar background
    this.fuelBarBg = this.add.rectangle(0, 0, 220, 30, 0x000000, 0.7)
      .setScrollFactor(0).setOrigin(0);
    
    this.fuelBar = this.add.rectangle(0, 0, 200, 20, 0x00ff00)
      .setScrollFactor(0).setOrigin(0);
    
    this.fuelText = this.add.text(0, 0, 'Fuel: 100', {
      fontSize: '16px',
      fill: '#ffffff'
    }).setScrollFactor(0);

    // Stats
    this.statsText = this.add.text(0, 0, '', {
      fontSize: '16px',
      fill: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setScrollFactor(0);

    this.warningText = this.add.text(0, 0, '', {
      fontSize: '20px',
      fill: '#ff0000',
      fontStyle: 'bold',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setScrollFactor(0).setVisible(false);

    this.updateHUDPositions();
  }

  updateHUDPositions() {
    const cam = this.cameras.main;
    const w = cam.width;
    const h = cam.height;

    this.fuelBarBg.setPosition(w - 230, 10);
    this.fuelBar.setPosition(w - 220, 20);
    this.fuelText.setPosition(w - 220, 15);
    this.statsText.setPosition(w - 230, 50);
    this.warningText.setPosition(w / 2 - 100, h - 100);
  }

  createMobileControls() {
    // Placeholder for mobile - would add touch buttons here
  }

  showOnboarding() {
    const overlay = this.add.rectangle(640, 360, 1280, 720, 0x000000, 0.8)
      .setScrollFactor(0).setDepth(1000);
    
    const text = this.add.text(640, 360, 
      'BRIDGE CARGO - INSTRUCTIONS\n\n' +
      '• All 4 vehicles available at Start & Depots\n' +
      '• Use A/D or ←/→ to brake/throttle\n' +
      '• SPACE to Load/Unload cargo in zones\n' +
      '• 1-4 keys to switch vehicles (at depots)\n' +
      '• Unload in Staging Zones to shuttle cargo\n' +
      '• Watch bridge weight limits!\n' +
      '• R to restart trip | Shift+R to restart run\n\n' +
      'Click anywhere to start', {
      fontSize: '20px',
      fill: '#ffffff',
      align: 'center'
    }).setOrigin(0.5).setScrollFactor(0).setDepth(1001);

    overlay.setInteractive();
    overlay.on('pointerdown', () => {
      overlay.destroy();
      text.destroy();
    });
  }

  update(time, delta) {
    if (!this.currentVehicle) return;

    this.handleInput(delta);
    this.updatePhysics();
    this.updateUI();
    this.checkZones();
    this.updateBoxLabels();
    this.bridgeSystem.update();
  }

  handleInput(delta) {
    const vehicle = this.currentVehicle;
    
    // Throttle (right)
    if (this.keys.right.isDown) {
      this.throttlePressed = true;
      vehicle.leftWheel.setAngularVelocity(-vehicle.torque);
      vehicle.rightWheel.setAngularVelocity(-vehicle.torque);
      this.fuelSystem.consumeFuel(delta, this.loader.getTotalMass());
    } 
    // Brake (left)
    else if (this.keys.left.isDown) {
      this.throttlePressed = false;
      vehicle.leftWheel.setAngularVelocity(vehicle.torque * 0.5);
      vehicle.rightWheel.setAngularVelocity(vehicle.torque * 0.5);
    } else {
      this.throttlePressed = false;
    }

    // Load/Unload
    if (Phaser.Input.Keyboard.JustDown(this.keys.space)) {
      this.handleLoadUnload();
    }

    // Vehicle selection (1-4)
    if (this.depotSystem.isInDepot(vehicle.body.x)) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.one)) this.switchVehicle('bike');
      if (Phaser.Input.Keyboard.JustDown(this.keys.two)) this.switchVehicle('van');
      if (Phaser.Input.Keyboard.JustDown(this.keys.three)) this.switchVehicle('pickup');
      if (Phaser.Input.Keyboard.JustDown(this.keys.four)) this.switchVehicle('truck');
    }

    // Restart trip
    if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
      if (this.keys.shift.isDown) {
        this.restartRun();
      } else {
        this.restartTrip();
      }
    }
  }

  handleLoadUnload() {
    const zone = this.getCurrentZone();
    if (!zone) return;

    if (this.loader.hasAttachedBoxes()) {
      this.loader.unloadBoxes(zone);
      if (zone === 'finish') {
        this.checkWinCondition();
      }
    } else {
      this.loader.loadNearbyBoxes(this.boxes);
    }
  }

  switchVehicle(type) {
    const currentX = this.currentVehicle.body.x;
    const currentY = this.currentVehicle.body.y;
    
    // Check if new vehicle can carry current load
    const vehicleSpecs = this.vehicleFactory.getSpecs(type);
    const currentLoad = this.loader.getTotalMass();
    
    this.spawnVehicle(type, currentX, currentY);
  }

  restartTrip() {
    const depotPos = this.depotSystem.getLastDepot();
    this.spawnVehicle(this.currentVehicle.type, depotPos.x, depotPos.y - 100);
    this.progressTracker.tripCount++;
  }

  restartRun() {
    this.scene.restart();
  }

  getCurrentZone() {
    const vx = this.currentVehicle.body.x;
    const vy = this.currentVehicle.body.y;

    for (let zone of levelData.zones) {
      if (vx > zone.x - zone.width / 2 && vx < zone.x + zone.width / 2 &&
          vy > zone.y - zone.height / 2 && vy < zone.y + zone.height / 2) {
        return zone.type;
      }
    }
    return null;
  }

  updatePhysics() {
    // Keep vehicle upright-ish
    const angle = this.currentVehicle.body.angle;
    if (Math.abs(angle) > 0.5) {
      this.currentVehicle.body.setAngularVelocity(-angle * 0.1);
    }
  }

  updateUI() {
    // Fuel bar
    const fuelPct = this.fuelSystem.fuel / 100;
    this.fuelBar.width = 200 * fuelPct;
    this.fuelBar.fillColor = fuelPct > 0.5 ? 0x00ff00 : fuelPct > 0.2 ? 0xffaa00 : 0xff0000;
    this.fuelText.setText(`Fuel: ${Math.round(this.fuelSystem.fuel)}`);

    // Stats
    const load = Math.round(this.loader.getTotalMass());
    const delivered = this.progressTracker.deliveredWeight;
    const total = this.progressTracker.totalWeight;
    const trips = this.progressTracker.tripCount;
    
    this.statsText.setText(
      `Load: ${load}kg\n` +
      `Delivered: ${delivered}/${total}kg\n` +
      `Trips: ${trips}\n` +
      `Score: ${this.progressTracker.getScore()}`
    );

    this.updateHUDPositions();
  }

  updateBoxLabels() {
    this.boxes.forEach(box => {
      const label = box.getData('label');
      if (label && !box.getData('delivered')) {
        label.setPosition(box.x, box.y);
      }
    });
  }

  checkZones() {
    // Check if in finish zone
    const vx = this.currentVehicle.body.x;
    const vy = this.currentVehicle.body.y;

    if (this.finishZone) {
      const fx = this.finishZone.x;
      const fy = this.finishZone.y;
      const fw = this.finishZone.width;
      const fh = this.finishZone.height;

      if (vx > fx - fw / 2 && vx < fx + fw / 2 &&
          vy > fy - fh / 2 && vy < fy + fh / 2) {
        // In finish zone - auto unload
        if (this.loader.hasAttachedBoxes()) {
          this.loader.unloadBoxes('finish');
          this.checkWinCondition();
        }
      }
    }
  }

  checkWinCondition() {
    if (this.progressTracker.deliveredWeight >= this.progressTracker.totalWeight) {
      this.time.delayedCall(1000, () => {
        this.scene.start('WinScene', {
          score: this.progressTracker.getScore(),
          trips: this.progressTracker.tripCount
        });
      });
    }
  }
}