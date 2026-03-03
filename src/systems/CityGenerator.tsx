import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { Physics } from '../core/Physics';

export enum TileType {
  STRAIGHT,
  INTERSECTION,
  CORNER,
  T_JUNCTION
}

export class CityGenerator {
  public group: THREE.Group;
  private roadTiles: THREE.Group[] = [];
  private buildings: THREE.InstancedMesh[] = [];
  private tileSize = 100;
  private gridRadius = 3; // Number of tiles in each direction from center
  private activeTiles: Map<string, { group: THREE.Group; bodies: CANNON.Body[] }> = new Map();
  private physics: Physics;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene, physics: Physics) {
    this.group = new THREE.Group();
    this.scene = scene;
    this.physics = physics;
    scene.add(this.group);

    this.initInstancedBuildings();
    this.update(0, 0); // Initial generation
    
    // Ambient Light
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    // Fog for depth
    scene.fog = new THREE.FogExp2(0x0a0a1a, 0.01);
    scene.background = new THREE.Color(0x0a0a1a);
  }

  private initInstancedBuildings() {
    const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
    const buildingMat = new THREE.MeshStandardMaterial({ 
      color: 0x222222, 
      roughness: 0.4, 
      metalness: 0.6 
    });

    // Create 3 variations of instanced buildings
    for (let i = 0; i < 3; i++) {
      const instancedMesh = new THREE.InstancedMesh(buildingGeo, buildingMat, 1000);
      instancedMesh.castShadow = true;
      instancedMesh.receiveShadow = true;
      this.group.add(instancedMesh);
      this.buildings.push(instancedMesh);
    }
  }

  public update(playerX: number, playerZ: number) {
    const gridX = Math.floor(playerX / this.tileSize);
    const gridZ = Math.floor(playerZ / this.tileSize);

    // Generate tiles in radius
    for (let x = gridX - this.gridRadius; x <= gridX + this.gridRadius; x++) {
      for (let z = gridZ - this.gridRadius; z <= gridZ + this.gridRadius; z++) {
        const key = `${x},${z}`;
        if (!this.activeTiles.has(key)) {
          this.createTile(x, z);
        }
      }
    }

    // Cleanup far tiles
    for (const [key, tileData] of this.activeTiles.entries()) {
      const [x, z] = key.split(',').map(Number);
      if (Math.abs(x - gridX) > this.gridRadius + 1 || Math.abs(z - gridZ) > this.gridRadius + 1) {
        this.group.remove(tileData.group);
        tileData.bodies.forEach(body => this.physics.world.removeBody(body));
        this.activeTiles.delete(key);
      }
    }
  }

  private createTile(x: number, z: number) {
    const tile = new THREE.Group();
    tile.position.set(x * this.tileSize, 0, z * this.tileSize);

    // Road Surface
    const roadGeo = new THREE.PlaneGeometry(this.tileSize, this.tileSize);
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    tile.add(road);

    // Physics for ground
    const groundBody = new CANNON.Body({
      mass: 0,
      shape: new CANNON.Box(new CANNON.Vec3(this.tileSize / 2, 0.1, this.tileSize / 2)),
      material: this.physics.groundMaterial
    });
    groundBody.position.set(x * this.tileSize, -0.1, z * this.tileSize);
    this.physics.world.addBody(groundBody);

    // Road Markings
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
    const hLine = new THREE.Mesh(new THREE.PlaneGeometry(this.tileSize, 0.5), lineMat);
    hLine.rotation.x = -Math.PI / 2;
    hLine.position.y = 0.01;
    tile.add(hLine);

    const vLine = new THREE.Mesh(new THREE.PlaneGeometry(0.5, this.tileSize), lineMat);
    vLine.rotation.x = -Math.PI / 2;
    vLine.position.y = 0.01;
    tile.add(vLine);

    // Sidewalks
    const sidewalkGeo = new THREE.PlaneGeometry(this.tileSize, this.tileSize);
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const sidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.y = -0.1;
    tile.add(sidewalk);

    // Buildings using InstancedMesh for this tile
    const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
    const buildingMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6, metalness: 0.4 });
    const instancedBuildings = new THREE.InstancedMesh(buildingGeo, buildingMat, 4);
    instancedBuildings.castShadow = true;
    instancedBuildings.receiveShadow = true;
    tile.add(instancedBuildings);

    const bodies: CANNON.Body[] = [groundBody];
    
    const positions = [
      { x: -30, z: -30 }, { x: 30, z: -30 },
      { x: -30, z: 30 }, { x: 30, z: 30 }
    ];

    positions.forEach((pos, idx) => {
      const h = 20 + Math.random() * 60;
      const w = 20 + Math.random() * 10;
      const d = 20 + Math.random() * 10;

      const matrix = new THREE.Matrix4();
      matrix.makeScale(w, h, d);
      matrix.setPosition(pos.x, h / 2, pos.z);
      instancedBuildings.setMatrixAt(idx, matrix);

      // Physics for buildings
      const body = new CANNON.Body({
        mass: 0,
        shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2))
      });
      body.position.set(x * this.tileSize + pos.x, h / 2, z * this.tileSize + pos.z);
      this.physics.world.addBody(body);
      bodies.push(body);
    });

    this.group.add(tile);
    this.activeTiles.set(`${x},${z}`, { group: tile, bodies });
  }
}
