import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { Physics } from '../core/Physics';

export class TrafficSystem {
  private npcs: { mesh: THREE.Group; body: CANNON.Body; speed: number; lane: number; direction: THREE.Vector3 }[] = [];
  private scene: THREE.Scene;
  private physics: Physics;
  private maxNpcs = 20;
  private spawnRadius = 200;

  constructor(scene: THREE.Scene, physics: Physics) {
    this.scene = scene;
    this.physics = physics;
  }

  public update(playerX: number, playerZ: number, delta: number) {
    // Spawn NPCs if needed
    if (this.npcs.length < this.maxNpcs) {
      this.spawnNpc(playerX, playerZ);
    }

    // Update NPCs
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const npc = this.npcs[i];
      
      // Move NPC using velocity
      npc.body.velocity.x = npc.direction.x * npc.speed;
      npc.body.velocity.z = npc.direction.z * npc.speed;

      // Sync mesh
      npc.mesh.position.copy(npc.body.position as any);
      npc.mesh.quaternion.copy(npc.body.quaternion as any);

      // Despawn if too far
      const dist = Math.sqrt(Math.pow(npc.body.position.x - playerX, 2) + Math.pow(npc.body.position.z - playerZ, 2));
      if (dist > this.spawnRadius + 50) {
        this.scene.remove(npc.mesh);
        this.physics.world.removeBody(npc.body);
        this.npcs.splice(i, 1);
      }
    }
  }

  private spawnNpc(playerX: number, playerZ: number) {
    // Random position around player on a road
    const angle = Math.random() * Math.PI * 2;
    const dist = this.spawnRadius;
    const x = playerX + Math.cos(angle) * dist;
    const z = playerZ + Math.sin(angle) * dist;

    // Snap to grid road
    const snappedX = Math.round(x / 100) * 100;
    const snappedZ = Math.round(z / 100) * 100;

    // Decide if on horizontal or vertical road
    const isHorizontal = Math.random() > 0.5;
    const lane = Math.random() > 0.5 ? 5 : -5;
    
    const spawnPos = isHorizontal 
      ? new THREE.Vector3(x, 0.5, snappedZ + lane)
      : new THREE.Vector3(snappedX + lane, 0.5, z);

    const direction = isHorizontal
      ? new THREE.Vector3(Math.random() > 0.5 ? 1 : -1, 0, 0)
      : new THREE.Vector3(0, 0, Math.random() > 0.5 ? 1 : -1);

    // Create NPC Mesh
    const npcGroup = new THREE.Group();
    const bodyGeo = new THREE.BoxGeometry(2, 1, 4);
    const bodyMat = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    npcGroup.add(bodyMesh);
    
    // Rotate mesh to face direction
    if (direction.x !== 0) {
      npcGroup.rotation.y = direction.x > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      npcGroup.rotation.y = direction.z > 0 ? 0 : Math.PI;
    }

    this.scene.add(npcGroup);

    // Create Physics Body
    const body = new CANNON.Body({
      mass: 1000,
      shape: new CANNON.Box(new CANNON.Vec3(1, 0.5, 2))
    });
    body.position.set(spawnPos.x, spawnPos.y, spawnPos.z);
    this.physics.world.addBody(body);

    this.npcs.push({
      mesh: npcGroup,
      body: body,
      speed: 20 + Math.random() * 20,
      lane: lane,
      direction: direction
    });
  }
}
