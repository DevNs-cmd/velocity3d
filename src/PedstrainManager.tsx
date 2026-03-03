import * as THREE from 'three';
import { CONFIG } from './game/constants';

export class PedestrianManager {
  private peds: THREE.Group[] = [];
  private parent: THREE.Group;
  private speeds: number[] = [];

  constructor(parent: THREE.Group) {
    this.parent = parent;
    this.init();
  }

  private init() {
    for (let i = 0; i < CONFIG.PEDESTRIAN_COUNT; i++) {
      const ped = this.createPedestrian();
      
      // Random position on sidewalks
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (CONFIG.ROAD_WIDTH / 2 + 2 + Math.random() * 3);
      const z = -Math.random() * CONFIG.VISIBLE_TILES * CONFIG.TILE_SIZE;
      
      ped.position.set(x, 0, z);
      this.peds.push(ped);
      this.parent.add(ped);
      this.speeds.push(1 + Math.random() * 3); // Walking speed
    }
  }

  private createPedestrian(): THREE.Group {
    const group = new THREE.Group();
    
    // Simple blocky human
    const bodyMat = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff });
    const bodyGeo = new THREE.BoxGeometry(0.4, 0.8, 0.2);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.9;
    group.add(body);

    const headGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);
    const head = new THREE.Mesh(headGeo, bodyMat);
    head.position.y = 1.5;
    group.add(head);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.15, 0.5, 0.15);
    const legL = new THREE.Mesh(legGeo, bodyMat);
    legL.position.set(-0.1, 0.25, 0);
    group.add(legL);

    const legR = legL.clone();
    legR.position.x = 0.1;
    group.add(legR);

    return group;
  }

  public update(delta: number, worldZ: number, time: number) {
    const totalLength = CONFIG.VISIBLE_TILES * CONFIG.TILE_SIZE;

    this.peds.forEach((ped, i) => {
      // Move forward/backward
      ped.position.z += this.speeds[i] * delta;

      // Leg animation
      const legL = ped.children[2];
      const legR = ped.children[3];
      legL.rotation.x = Math.sin(time * 10) * 0.5;
      legR.rotation.x = Math.cos(time * 10) * 0.5;

      // Infinite tiling
      const relativeZ = ped.position.z + worldZ;
      if (relativeZ > 50) {
        ped.position.z -= totalLength;
      } else if (relativeZ < -totalLength + 50) {
        ped.position.z += totalLength;
      }
    });
  }
}
