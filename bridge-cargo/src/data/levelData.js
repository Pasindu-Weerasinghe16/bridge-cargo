// src/data/levelData.js
export const levelData = {
  startX: 200,
  startY: 1700,
  
  bridges: [
    { id: 'bridge1', x: 1500, y: 1700, width: 400, maxLoad: 180, plankCount: 8 },
    { id: 'bridge2', x: 3200, y: 1700, width: 500, maxLoad: 240, plankCount: 10 },
    { id: 'bridge3', x: 5000, y: 1700, width: 600, maxLoad: 320, plankCount: 12 },
    { id: 'bridge4', x: 6800, y: 1700, width: 600, maxLoad: 380, plankCount: 12 }
  ],
  
  zones: [
    { type: 'start', name: 'START ZONE', x: 300, y: 1700, width: 400, height: 200 },
    { type: 'staging', name: 'STAGING A', x: 2200, y: 1750, width: 300, height: 200 },
    { type: 'staging', name: 'STAGING B', x: 5800, y: 1750, width: 300, height: 200 },
    { type: 'finish', name: 'FINISH ZONE', x: 7500, y: 1700, width: 400, height: 200 }
  ],
  
  depots: [
    { name: 'START DEPOT', x: 200, y: 1700 },
    { name: 'DEPOT A', x: 3800, y: 1750 },
    { name: 'DEPOT B', x: 6200, y: 1750 }
  ],
  
  signs: [
    { x: 1200, y: 1600, text: 'Bridge 1\nMax: 180kg' },
    { x: 2900, y: 1600, text: 'Bridge 2\nMax: 240kg' },
    { x: 4700, y: 1600, text: 'Bridge 3\nMax: 320kg' },
    { x: 6500, y: 1600, text: 'Bridge 4\nMax: 380kg' }
  ]
};