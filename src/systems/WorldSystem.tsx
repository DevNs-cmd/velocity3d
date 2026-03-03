import * as THREE from 'three';

export class WorldSystem {
  public group: THREE.Group;
  private roadTiles: THREE.Group[] = [];
  private buildings: THREE.Group[] = [];
  private tileSize = 100;
  private numTiles = 10;
  private worldZ = 0;

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    scene.add(this.group);

    this.initRoads();
    this.initBuildings();
    
    // Ambient Light (stays in scene, not worldGroup)
    const ambient = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambient);

    // Fog for parallax/depth
    scene.fog = new THREE.FogExp2(0x0a0a1a, 0.015);
    scene.background = new THREE.Color(0x0a0a1a);
  }

  private initRoads() {
    const roadMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });

    for (let i = 0; i < this.numTiles; i++) {
      const tile = new THREE.Group();
      
      // Road Surface
      const roadGeo = new THREE.PlaneGeometry(20, this.tileSize);
      const road = new THREE.Mesh(roadGeo, roadMat);
      road.rotation.x = -Math.PI / 2;
      road.receiveShadow = true;
      tile.add(road);

      // Lane Markings
      for (let j = -this.tileSize / 2; j < this.tileSize / 2; j += 10) {
        const line = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 4), lineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(0, 0.02, j);
        tile.add(line);
      }

      // Side Curbs
      const curbGeo = new THREE.BoxGeometry(1, 0.5, this.tileSize);
      const curbMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
      const curbL = new THREE.Mesh(curbGeo, curbMat);
      curbL.position.set(-10.5, 0.25, 0);
      tile.add(curbL);
      const curbR = new THREE.Mesh(curbGeo, curbMat);
      curbR.position.set(10.5, 0.25, 0);
      tile.add(curbR);

      tile.position.z = -i * this.tileSize;
      this.group.add(tile);
      this.roadTiles.push(tile);
    }
  }

  private initBuildings() {
    const buildingMat = new THREE.MeshStandardMaterial({ 
      color: 0x222222, 
      roughness: 0.4, 
      metalness: 0.6 
    });

    for (let i = 0; i < 40; i++) {
      const bGroup = new THREE.Group();
      const h = 20 + Math.random() * 60;
      const w = 10 + Math.random() * 10;
      const d = 10 + Math.random() * 10;

      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, buildingMat);
      mesh.position.y = h / 2;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      bGroup.add(mesh);

      // Windows
      const winGeo = new THREE.PlaneGeometry(w * 0.8, h * 0.8);
      const winMat = new THREE.MeshStandardMaterial({ 
        emissive: 0xffffaa, 
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.4
      });
      const windows = new THREE.Mesh(winGeo, winMat);
      windows.position.set(0, h / 2, d / 2 + 0.1);
      bGroup.add(windows);

      // Random placement along the road
      const side = Math.random() > 0.5 ? 1 : -1;
      const x = side * (20 + Math.random() * 40);
      const z = -Math.random() * (this.numTiles * this.tileSize);
      
      bGroup.position.set(x, 0, z);
      this.group.add(bGroup);
      this.buildings.push(bGroup);
    }

    // Street Lights
    for (let i = 0; i < this.numTiles; i++) {
      const lightL = this.createStreetLight(-11);
      lightL.position.z = -i * this.tileSize;
      this.group.add(lightL);
      this.buildings.push(lightL); // Reuse buildings array for tiling logic

      const lightR = this.createStreetLight(11);
      lightR.position.z = -i * this.tileSize;
      this.group.add(lightR);
      this.buildings.push(lightR);
    }
  }

  private createStreetLight(x: number) {
    const group = new THREE.Group();
    const poleGeo = new THREE.CylinderGeometry(0.1, 0.1, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 4;
    group.add(pole);

    const lampGeo = new THREE.BoxGeometry(1, 0.2, 0.5);
    const lamp = new THREE.Mesh(lampGeo, poleMat);
    lamp.position.set(x > 0 ? -0.5 : 0.5, 8, 0);
    group.add(lamp);

    const light = new THREE.PointLight(0xffaa44, 10, 20);
    light.position.set(x > 0 ? -0.5 : 0.5, 7.8, 0);
    group.add(light);

    group.position.x = x;
    return group;
  }

  update(speed: number, steering: number, delta: number) {
    // Move world relative to car
    this.worldZ += speed * delta;
    
    // Road Tiling
    this.roadTiles.forEach(tile => {
      tile.position.z += speed * delta;
      
      // If tile passes behind car, move it to front
      if (tile.position.z > this.tileSize) {
        tile.position.z -= this.numTiles * this.tileSize;
      }
    });

    // Building Tiling (Parallax effect)
    this.buildings.forEach(b => {
      b.position.z += speed * delta;
      
      // Reposition buildings when they go too far back
      if (b.position.z > 50) {
        b.position.z -= this.numTiles * this.tileSize;
        // Randomize X slightly for variety on reuse
        const side = b.position.x > 0 ? 1 : -1;
        b.position.x = side * (20 + Math.random() * 40);
      }
    });

    // World Rotation (Steering illusion)
    // We rotate the world group around the car pivot (origin)
    this.group.rotation.y += steering * delta;
  }
}
