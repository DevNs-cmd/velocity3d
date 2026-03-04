import * as THREE from 'three';

export class TrafficManager {
  public group: THREE.Group;
  private roadTiles: THREE.Group[] = [];
  private buildings: THREE.Group[] = [];
  private trafficCars: THREE.Group[] = [];
  private tileSize = 100;
  private numTiles = 10;
  private worldZ = 0;

  constructor(parent: THREE.Group, trafficCount: number = 20) {
    this.group = new THREE.Group();
    parent.add(this.group);

    // Use passed traffic count parameter
    this.numTiles = 10;
    
    this.initRoads();
    this.initBuildings();
    this.initTrafficCars(trafficCount);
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

  private initTrafficCars(trafficCount: number) {
    const carColors = [0xFF0000, 0x0000FF, 0x00FF00, 0xFFFF00, 0xFF00FF, 0x00FFFF, 0xFFA500, 0x800080];
    
    for (let i = 0; i < trafficCount; i++) {
      const car = this.createTrafficCar(carColors[i % carColors.length]);
      
      // Random position on road
      const lane = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1 (3 lanes)
      const x = lane * 3; // 3 meters between lanes
      const z = -Math.random() * (this.numTiles * this.tileSize * 2); // Spread across tiles
      
      car.position.set(x, 0.5, z);
      car.userData = { 
        speed: 30 + Math.random() * 40, // 30-70 km/h
        lane: lane,
        originalZ: z
      };
      
      this.trafficCars.push(car);
      this.group.add(car);
    }
  }

  private isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  private createTrafficCar(color: number): THREE.Group {
    const carGroup = new THREE.Group();
    
    // Car body material
    const carMat = new THREE.MeshStandardMaterial({ 
      color: color, 
      roughness: 0.3, 
      metalness: 0.7 
    });
    
    // Main body
    const bodyGeo = new THREE.BoxGeometry(1.8, 0.6, 3.5);
    const body = new THREE.Mesh(bodyGeo, carMat);
    body.position.y = 0.6;
    body.castShadow = true;
    carGroup.add(body);
    
    // Cabin
    const cabinGeo = new THREE.BoxGeometry(1.4, 0.4, 1.5);
    const cabin = new THREE.Mesh(cabinGeo, carMat);
    cabin.position.set(0, 1.0, 0.2);
    cabin.castShadow = true;
    carGroup.add(cabin);
    
    // Wheels
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.8 });
    const wheelPositions = [
      [-0.8, 0.2, -1.2], [0.8, 0.2, -1.2], // Front
      [-0.8, 0.2, 1.2], [0.8, 0.2, 1.2]    // Rear
    ];
    
    wheelPositions.forEach(pos => {
      const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
      wheelGeo.rotateZ(Math.PI / 2);
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(pos[0], pos[1], pos[2]);
      wheel.castShadow = true;
      carGroup.add(wheel);
    });
    
    // Headlights
    const headlightMat = new THREE.MeshStandardMaterial({ 
      color: 0xffffff, 
      emissive: 0xffffff, 
      emissiveIntensity: 0.5 
    });
    
    const headlightGeo = new THREE.BoxGeometry(0.3, 0.1, 0.1);
    const headlightL = new THREE.Mesh(headlightGeo, headlightMat);
    headlightL.position.set(-0.6, 0.8, -1.7);
    carGroup.add(headlightL);
    
    const headlightR = headlightL.clone();
    headlightR.position.x = 0.6;
    carGroup.add(headlightR);
    
    // Taillights
    const taillightMat = new THREE.MeshStandardMaterial({ 
      color: 0xFF0000, 
      emissive: 0xFF0000, 
      emissiveIntensity: 0.3 
    });
    
    const taillightGeo = new THREE.BoxGeometry(0.4, 0.1, 0.05);
    const taillightL = new THREE.Mesh(taillightGeo, taillightMat);
    taillightL.position.set(-0.7, 0.8, 1.7);
    carGroup.add(taillightL);
    
    const taillightR = taillightL.clone();
    taillightR.position.x = 0.7;
    carGroup.add(taillightR);
    
    return carGroup;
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

    // Traffic Car Movement
    this.trafficCars.forEach(car => {
      const userData = car.userData as any;
      
      // Move traffic cars relative to world movement
      car.position.z += speed * delta;
      
      // Add individual traffic car movement
      car.position.z -= userData.speed * delta;
      
      // Simple lane changing (occasionally)
      if (Math.random() < 0.001) { // Very rare lane changes
        const newLane = Math.floor(Math.random() * 3) - 1;
        userData.lane = newLane;
        userData.targetX = newLane * 3;
      }
      
      // Smooth lane changing
      if (userData.targetX !== undefined) {
        car.position.x = THREE.MathUtils.lerp(car.position.x, userData.targetX, 2 * delta);
        if (Math.abs(car.position.x - userData.targetX) < 0.1) {
          userData.targetX = undefined;
        }
      }
      
      // Reposition traffic cars when they go too far back
      if (car.position.z > 200) {
        car.position.z -= this.numTiles * this.tileSize * 3; // Move far back
        userData.originalZ = car.position.z;
        
        // Randomize lane
        const newLane = Math.floor(Math.random() * 3) - 1;
        userData.lane = newLane;
        car.position.x = newLane * 3;
      }
      
      // Rotate wheels for visual effect
      car.children.forEach(child => {
        if (child instanceof THREE.Mesh && child.geometry instanceof THREE.CylinderGeometry) {
          child.rotation.x -= userData.speed * 0.01 * delta;
        }
      });
    });

    // World Rotation (Steering illusion)
    // We rotate the world group around the car pivot (origin)
    this.group.rotation.y += steering * delta;
  }

  public getCarPositions(): THREE.Vector3[] {
    return this.trafficCars.map(car => car.position.clone());
  }
}
