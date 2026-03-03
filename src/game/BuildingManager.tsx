import * as THREE from 'three';
import { CONFIG } from './constants';

export class BuildingManager {
  private buildings: THREE.Group[] = [];
  private parent: THREE.Group;

  constructor(parent: THREE.Group) {
    this.parent = parent;
    this.init();
  }

  private init() {
    const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
    const windowMat = new THREE.MeshStandardMaterial({ 
      color: 0x88ccff, 
      emissive: 0x224466, 
      emissiveIntensity: 0.8,
      roughness: 0.1,
      metalness: 0.9
    });

    const roofMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });

    for (let i = 0; i < 80; i++) {
      const h = 40 + Math.random() * 120;
      const w = 15 + Math.random() * 20;
      const d = 15 + Math.random() * 20;

      const group = new THREE.Group();
      
      // Main structure
      const colors = [0x1a1a1a, 0x222222, 0x2d2d2d, 0x0f0f0f, 0x333333];
      const color = colors[Math.floor(Math.random() * colors.length)];
      const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.5 });
      const body = new THREE.Mesh(buildingGeo, bodyMat);
      body.scale.set(w, h, d);
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      // Roof detail
      const roof = new THREE.Mesh(buildingGeo, roofMat);
      roof.scale.set(w * 0.9, 2, d * 0.9);
      roof.position.y = h + 1;
      group.add(roof);

      // Windows
      const winGeo = new THREE.PlaneGeometry(w * 0.85, h * 0.85);
      const winMesh = new THREE.Mesh(winGeo, windowMat);
      winMesh.position.set(0, h / 2, d / 2 + 0.1);
      group.add(winMesh);

      const winMeshBack = winMesh.clone();
      winMeshBack.position.z = -d / 2 - 0.1;
      winMeshBack.rotation.y = Math.PI;
      group.add(winMeshBack);

      const winGeoSide = new THREE.PlaneGeometry(d * 0.85, h * 0.85);
      const winMeshL = new THREE.Mesh(winGeoSide, windowMat);
      winMeshL.position.set(-w / 2 - 0.1, h / 2, 0);
      winMeshL.rotation.y = -Math.PI / 2;
      group.add(winMeshL);

      const winMeshR = winMeshL.clone();
      winMeshR.position.x = w / 2 + 0.1;
      winMeshR.rotation.y = Math.PI / 2;
      group.add(winMeshR);

      // Random position
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (CONFIG.ROAD_WIDTH / 2 + 20 + Math.random() * 50);
      const z = -Math.random() * CONFIG.VISIBLE_TILES * CONFIG.TILE_SIZE;
      
      group.position.set(x, 0, z);
      this.buildings.push(group);
      this.parent.add(group);
    }
  }

  public update(worldZ: number) {
    const totalLength = CONFIG.VISIBLE_TILES * CONFIG.TILE_SIZE;
    
    this.buildings.forEach((b) => {
      const relativeZ = b.position.z + worldZ;
      if (relativeZ > 100) {
        b.position.z -= totalLength;
      } else if (relativeZ < -totalLength + 100) {
        b.position.z += totalLength;
      }
    });
  }
}
