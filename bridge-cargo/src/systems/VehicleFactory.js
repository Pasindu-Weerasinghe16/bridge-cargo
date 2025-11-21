// src/systems/VehicleFactory.js
export default class VehicleFactory {
  constructor(scene) {
    this.scene = scene;
    
    this.specs = {
      bike: { mass: 30, wheelR: 12, torque: 0.0008, baseFuel: 0.40, color: 0xff0000 },
      van: { mass: 70, wheelR: 16, torque: 0.0014, baseFuel: 0.60, color: 0x0000ff },
      pickup: { mass: 90, wheelR: 18, torque: 0.0018, baseFuel: 0.80, color: 0x00aa00 },
      truck: { mass: 140, wheelR: 22, torque: 0.0026, baseFuel: 1.10, color: 0xffaa00 }
    };
  }

  getSpecs(type) {
    return this.specs[type];
  }

  create(type, x, y) {
    const spec = this.specs[type];
    if (!spec) type = 'van';
    
    const s = this.specs[type];
    
    // Body
    const bodyWidth = s.wheelR * 4;
    const bodyHeight = s.wheelR * 2;
    const body = this.scene.add.rectangle(x, y, bodyWidth, bodyHeight, s.color);
    this.scene.matter.add.gameObject(body, {
      density: s.mass / (bodyWidth * bodyHeight),
      friction: 0.5,
      label: 'vehicle'
    });

    // Wheels
    const wheelY = y + bodyHeight / 2 + s.wheelR;
    const leftWheel = this.scene.add.circle(x - bodyWidth / 3, wheelY, s.wheelR, 0x333333);
    const rightWheel = this.scene.add.circle(x + bodyWidth / 3, wheelY, s.wheelR, 0x333333);

    this.scene.matter.add.gameObject(leftWheel, {
      density: 0.01,
      friction: 1.5,
      label: 'wheel'
    });
    
    this.scene.matter.add.gameObject(rightWheel, {
      density: 0.01,
      friction: 1.5,
      label: 'wheel'
    });

    // Constraints (suspension)
    const leftConstraint = this.scene.matter.add.constraint(
      body.body,
      leftWheel.body,
      s.wheelR * 1.5,
      0.5,
      { pointA: { x: -bodyWidth / 3, y: bodyHeight / 2 } }
    );

    const rightConstraint = this.scene.matter.add.constraint(
      body.body,
      rightWheel.body,
      s.wheelR * 1.5,
      0.5,
      { pointA: { x: bodyWidth / 3, y: bodyHeight / 2 } }
    );

    // Vehicle object
    const vehicle = {
      type,
      body,
      leftWheel,
      rightWheel,
      leftConstraint,
      rightConstraint,
      torque: s.torque,
      baseFuel: s.baseFuel,
      mass: s.mass,
      destroy: function() {
        leftConstraint.constraint.bodyA = null;
        leftConstraint.constraint.bodyB = null;
        this.scene.matter.world.removeConstraint(leftConstraint);
        this.scene.matter.world.removeConstraint(rightConstraint);
        body.destroy();
        leftWheel.destroy();
        rightWheel.destroy();
      }.bind({ scene: this.scene })
    };

    return vehicle;
  }
}