// src/systems/DepotSystem.js
export default class DepotSystem {
  constructor(scene) {
    this.scene = scene;
    this.depots = [];
    this.lastDepot = { x: 200, y: 1700 };
  }

  createDepot(data) {
    const { x, y, name } = data;
    
    // Depot marker
    const depot = this.scene.add.rectangle(x, y, 200, 100, 0x555555, 0.5);
    
    this.scene.add.text(x, y - 70, name, {
      fontSize: '18px',
      fill: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5);

    this.depots.push({ x, y, name, rect: depot });
  }

  isInDepot(vehicleX) {
    return this.depots.some(depot => {
      return Math.abs(vehicleX - depot.x) < 150;
    });
  }

  updateLastDepot(x, y) {
    this.lastDepot = { x, y };
  }

  getLastDepot() {
    // Find closest depot to current position
    const vx = this.scene.currentVehicle?.body.x || 200;
    
    let closest = this.lastDepot;
    let minDist = Infinity;

    this.depots.forEach(depot => {
      const dist = Math.abs(vx - depot.x);
      if (dist < minDist && depot.x <= vx) {
        minDist = dist;
        closest = depot;
      }
    });

    return closest;
  }
}