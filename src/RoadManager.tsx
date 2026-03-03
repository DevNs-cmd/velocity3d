import * as THREE from 'three';
import { CONFIG } from './game/constants';

export class RoadManager {
  private tiles: THREE.Group[] = [];
  private parent: THREE.Group;

  constructor(parent: THREE.Group) {
    this.parent = parent;
    this.init();
  }

  private init() {
    const roadGeo = new THREE.PlaneGeometry(CONFIG.ROAD_WIDTH, CONFIG.TILE_SIZE);
    const roadMat = new THREE.MeshStandardMaterial({ 
      color: 0x1a1a1a, 
      roughness: 0.8,
      metalness: 0.2
    });

    const lineGeo = new THREE.PlaneGeometry(0.4, 10);
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    for (let i = 0; i < CONFIG.VISIBLE_TILES; i++) {
      const tile = new THREE.Group();
      
      // Road surface
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.rotation.x = -Math.PI / 2;
      road.receiveShadow = true;
      tile.add(road);

      // Center lines
      for (let j = 0; j < 5; j++) {
        const line = new THREE.Mesh(lineGeo, lineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.y = 0.01;
        line.position.z = -CONFIG.TILE_SIZE / 2 + (j * 20) + 10;
        tile.add(line);
      }

      // Side curbs
      const curbGeo = new THREE.BoxGeometry(1, 0.4, CONFIG.TILE_SIZE);
      const curbMat = new THREE.MeshStandardMaterial({ color: 0x444444 });
      
      const curbL = new THREE.Mesh(curbGeo, curbMat);
      curbL.position.set(-CONFIG.ROAD_WIDTH / 2 - 0.5, 0.2, 0);
      tile.add(curbL);

      const curbR = curbL.clone();
      curbR.position.x = CONFIG.ROAD_WIDTH / 2 + 0.5;
      tile.add(curbR);

      tile.position.z = -i * CONFIG.TILE_SIZE;
      this.tiles.push(tile);
      this.parent.add(tile);
    }
  }

  public update(worldZ: number) {
    this.tiles.forEach((tile) => {
      // Calculate world-relative position
      const relativeZ = tile.position.z + worldZ;
      
      // If tile is too far behind (positive Z), move it to the front
      if (relativeZ > CONFIG.TILE_SIZE) {
        tile.position.z -= CONFIG.VISIBLE_TILES * CONFIG.TILE_SIZE;
      }
      // If tile is too far ahead (negative Z), move it to the back (for reversing)
      else if (relativeZ < -(CONFIG.VISIBLE_TILES - 1) * CONFIG.TILE_SIZE) {
        tile.position.z += CONFIG.VISIBLE_TILES * CONFIG.TILE_SIZE;
      }
    });
  }
}
