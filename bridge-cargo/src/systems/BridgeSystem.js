// src/systems/BridgeSystem.js
export default class BridgeSystem {
  constructor(scene) {
    this.scene = scene;
    this.bridges = [];
  }

  createBridge(data) {
    const { id, x, y, width, maxLoad, plankCount } = data;
    
    const plankWidth = width / plankCount;
    const plankHeight = 20;
    const planks = [];
    const constraints = [];

    // Left support
    const leftSupport = this.scene.add.rectangle(x - width / 2, y, 30, 150, 0x654321);
    this.scene.matter.add.gameObject(leftSupport, { isStatic: true });

    // Right support
    const rightSupport = this.scene.add.rectangle(x + width / 2, y, 30, 150, 0x654321);
    this.scene.matter.add.gameObject(rightSupport, { isStatic: true });

    // Create planks
    for (let i = 0; i < plankCount; i++) {
      const px = x - width / 2 + plankWidth * i + plankWidth / 2;
      const plank = this.scene.add.rectangle(px, y, plankWidth - 2, plankHeight, 0x8B7355);
      
      this.scene.matter.add.gameObject(plank, {
        density: 0.001,
        friction: 0.9,
        label: 'bridge-plank'
      });

      planks.push(plank);

      // Connect planks
      if (i === 0) {
        // Connect to left support
        const c = this.scene.matter.add.constraint(
          leftSupport.body,
          plank.body,
          plankWidth / 2,
          0.9
        );
        constraints.push(c);
      } else {
        // Connect to previous plank
        const c = this.scene.matter.add.constraint(
          planks[i - 1].body,
          plank.body,
          plankWidth,
          0.8
        );
        constraints.push(c);
      }

      if (i === plankCount - 1) {
        // Connect to right support
        const c = this.scene.matter.add.constraint(
          plank.body,
          rightSupport.body,
          plankWidth / 2,
          0.9
        );
        constraints.push(c);
      }
    }

    const bridge = {
      id,
      x,
      y,
      maxLoad,
      planks,
      constraints,
      broken: false,
      overloadTime: 0,
      leftSupport,
      rightSupport
    };

    this.bridges.push(bridge);
  }

  update() {
    this.bridges.forEach(bridge => {
      if (bridge.broken) return;

      const load = this.calculateBridgeLoad(bridge);
      
      if (load > bridge.maxLoad) {
        bridge.overloadTime += 16.67; // ~1 frame at 60fps
        
        if (bridge.overloadTime > 500) {
          this.breakBridge(bridge);
        } else {
          this.showWarning(`BRIDGE OVERLOAD! ${Math.round(load)}/${bridge.maxLoad}kg`);
        }
      } else {
        bridge.overloadTime = 0;
        this.hideWarning();
      }
    });
  }

  calculateBridgeLoad(bridge) {
    let totalLoad = 0;
    const checkRadius = 100;

    bridge.planks.forEach(plank => {
      // Check for bodies on this plank
      const bodies = this.scene.matter.world.localWorld.bodies;
      
      bodies.forEach(body => {
        if (!body.gameObject) return;
        if (body.label === 'bridge-plank') return;
        
        const dist = Phaser.Math.Distance.Between(
          plank.x, plank.y,
          body.position.x, body.position.y
        );

        if (dist < checkRadius) {
          if (body.label === 'vehicle') {
            totalLoad += this.scene.currentVehicle.mass;
          } else if (body.label === 'wheel') {
            // wheels counted in vehicle
          } else if (body.label === 'box') {
            totalLoad += body.gameObject.getData('weight');
          }
        }
      });
    });

    return totalLoad;
  }

  breakBridge(bridge) {
    bridge.broken = true;
    this.scene.progressTracker.brokenBridges++;
    
    // Remove constraints
    bridge.constraints.forEach(c => {
      this.scene.matter.world.removeConstraint(c);
    });

    // Make planks fall
    bridge.planks.forEach(plank => {
      plank.setTint(0x666666);
    });

    this.showWarning('BRIDGE COLLAPSED!');
    
    this.scene.time.delayedCall(2000, () => {
      this.hideWarning();
    });
  }

  showWarning(text) {
    if (this.scene.warningText) {
      this.scene.warningText.setText(text).setVisible(true);
    }
  }

  hideWarning() {
    if (this.scene.warningText) {
      this.scene.warningText.setVisible(false);
    }
  }

  repairBridge(bridgeId) {
    const bridge = this.bridges.find(b => b.id === bridgeId);
    if (!bridge || !bridge.broken) return;

    // Reset bridge (simplified - could rebuild)
    bridge.broken = false;
    bridge.overloadTime = 0;
    
    // Would need to recreate constraints here
  }
}