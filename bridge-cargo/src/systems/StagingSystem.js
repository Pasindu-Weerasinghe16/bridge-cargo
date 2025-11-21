// src/systems/StagingSystem.js
export default class StagingSystem {
  constructor(scene) {
    this.scene = scene;
    this.stagingZones = new Map();
  }

  registerZone(name, zoneRect) {
    this.stagingZones.set(name, {
      rect: zoneRect,
      boxes: []
    });
  }

  storeBox(zoneName, box) {
    const zone = this.stagingZones.get(zoneName);
    if (zone) {
      zone.boxes.push(box);
      box.setData('inStaging', true);
      box.setData('stagingZone', zoneName);
    }
  }

  getBoxes(zoneName) {
    const zone = this.stagingZones.get(zoneName);
    return zone ? zone.boxes : [];
  }

  isInStagingZone(x, y) {
    for (let [name, zone] of this.stagingZones) {
      const rect = zone.rect;
      if (x > rect.x - rect.width / 2 && x < rect.x + rect.width / 2 &&
          y > rect.y - rect.height / 2 && y < rect.y + rect.height / 2) {
        return name;
      }
    }
    return null;
  }
}