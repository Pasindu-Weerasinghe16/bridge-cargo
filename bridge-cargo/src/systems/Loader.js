// src/systems/Loader.js
export default class Loader {
  constructor(scene) {
    this.scene = scene;
    this.attachedBoxes = [];
    this.constraints = [];
  }

  loadNearbyBoxes(boxes) {
    const vehicle = this.scene.currentVehicle;
    if (!vehicle) return;

    const vx = vehicle.body.x;
    const vy = vehicle.body.y;
    const loadRadius = 150;

    boxes.forEach(box => {
      if (box.getData('delivered')) return;
      
      const dist = Phaser.Math.Distance.Between(vx, vy, box.x, box.y);
      
      if (dist < loadRadius && !this.isAttached(box)) {
        this.attachBox(box);
      }
    });
  }

  attachBox(box) {
    const vehicle = this.scene.currentVehicle;
    
    // Create constraint (strap)
    const constraint = this.scene.matter.add.constraint(
      vehicle.body.body,
      box.body,
      80,
      0.3,
      {
        pointA: { x: 0, y: -20 },
        render: { visible: true, lineColor: 0xffff00, lineWidth: 2 }
      }
    );

    this.attachedBoxes.push(box);
    this.constraints.push(constraint);
    
    box.setData('inStaging', false);
  }

  unloadBoxes(zone) {
    if (zone === 'finish') {
      // Deliver boxes
      this.attachedBoxes.forEach(box => {
        const weight = box.getData('weight');
        this.scene.progressTracker.deliveredWeight += weight;
        box.setData('delivered', true);
        box.getData('label').destroy();
        box.destroy();
      });
    } else if (zone === 'staging') {
      // Place in staging
      this.attachedBoxes.forEach(box => {
        box.setStatic(true);
        box.setData('inStaging', true);
      });
    }

    // Remove constraints
    this.constraints.forEach(c => {
      this.scene.matter.world.removeConstraint(c);
    });

    this.attachedBoxes = [];
    this.constraints = [];
  }

  isAttached(box) {
    return this.attachedBoxes.includes(box);
  }

  hasAttachedBoxes() {
    return this.attachedBoxes.length > 0;
  }

  getTotalMass() {
    let total = this.scene.currentVehicle ? this.scene.currentVehicle.mass : 0;
    
    this.attachedBoxes.forEach(box => {
      total += box.getData('weight');
    });

    return total;
  }

  getAttachedBoxes() {
    return this.attachedBoxes;
  }
}