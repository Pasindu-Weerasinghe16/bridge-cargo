// src/systems/FuelSystem.js
export default class FuelSystem {
  constructor(scene) {
    this.scene = scene;
    this.fuel = 100;
    this.kWeight = 0.006;
  }

  resetFuel() {
    this.fuel = 100;
  }

  consumeFuel(delta, totalMass) {
    if (!this.scene.currentVehicle) return;

    const baseFuel = this.scene.currentVehicle.baseFuel;
    const consumption = (baseFuel + this.kWeight * totalMass) * (delta / 1000);
    
    this.fuel -= consumption;
    
    if (this.fuel <= 0) {
      this.fuel = 0;
      this.scene.currentVehicle.leftWheel.setAngularVelocity(0);
      this.scene.currentVehicle.rightWheel.setAngularVelocity(0);
    }
  }

  getFuel() {
    return this.fuel;
  }

  isEmpty() {
    return this.fuel <= 0;
  }
}