// src/systems/ProgressTracker.js
export default class ProgressTracker {
  constructor(scene) {
    this.scene = scene;
    this.deliveredWeight = 0;
    this.totalWeight = 0;
    this.tripCount = 1;
    this.brokenBridges = 0;
    this.lostBoxes = 0;
    this.totalFuelSaved = 0;
  }

  getScore() {
    let score = this.deliveredWeight * 10;
    
    // Fuel bonus (simplified - would track across trips)
    const currentFuel = this.scene.fuelSystem.getFuel();
    score += currentFuel * 2;
    
    // Penalties
    score -= this.brokenBridges * 50;
    score -= this.lostBoxes * 20;
    score -= Math.max(0, this.tripCount - 3) * 10;
    
    return Math.max(0, Math.round(score));
  }

  recordLostBox() {
    this.lostBoxes++;
  }

  isComplete() {
    return this.deliveredWeight >= this.totalWeight;
  }

  getStats() {
    return {
      delivered: this.deliveredWeight,
      total: this.totalWeight,
      trips: this.tripCount,
      brokenBridges: this.brokenBridges,
      lostBoxes: this.lostBoxes,
      score: this.getScore()
    };
  }
}