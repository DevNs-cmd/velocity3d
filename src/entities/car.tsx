import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { Physics } from '../core/Physics';

export class Car {
  public mesh: THREE.Group;
  public vehicle: CANNON.RaycastVehicle;
  public chassisBody: CANNON.Body;
  public wheelMeshes: THREE.Mesh[] = [];
  
  private brakeLightL!: THREE.Mesh;
  private brakeLightR!: THREE.Mesh;
  private headlightL!: THREE.SpotLight;
  private headlightR!: THREE.SpotLight;
  private steeringWheelMesh!: THREE.Mesh;
  private headlightsOn = false;

  // Game Stats
  public health = 100;
  public nitro = 100;
  public isNitroActive = false;

  private maxSteerVal = 0.5;
  private baseMaxForce = 3000;
  private nitroMultiplier = 2.5;
  private brakeForce = 150;
  private currentSteer = 0;
  private currentEngineForce = 0;

  constructor(scene: THREE.Scene, physics: Physics) {
    // 1. CHASSIS BODY
    const chassisShape = new CANNON.Box(new CANNON.Vec3(1, 0.5, 2));
    this.chassisBody = new CANNON.Body({ 
      mass: 1500, 
      allowSleep: false 
    });
    
    this.chassisBody.addShape(chassisShape);
    this.chassisBody.position.set(0, 1, 0);
    this.chassisBody.angularDamping = 0.5;
    this.chassisBody.linearDamping = 0.1;

    // 2. INITIALIZE VEHICLE
    this.vehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    // 3. WHEEL CONFIGURATION
    const wheelOptions = {
      radius: 0.4,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: 30,
      suspensionRestLength: 0.3,
      frictionSlip: 5,
      dampingRelaxation: 2.3,
      dampingCompression: 4.4,
      maxSuspensionForce: 100000,
      rollInfluence: 0.01,
      axleLocal: new CANNON.Vec3(1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(1, 0, 0),
      maxSuspensionTravel: 0.3,
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    };

    const wheelPositions = [
      new CANNON.Vec3(-1.1, 0, 1.5), // Front Left
      new CANNON.Vec3(1.1, 0, 1.5),  // Front Right
      new CANNON.Vec3(-1.1, 0, -1.5), // Rear Left
      new CANNON.Vec3(1.1, 0, -1.5),  // Rear Right
    ];

    wheelPositions.forEach((pos) => {
      wheelOptions.chassisConnectionPointLocal.copy(pos);
      this.vehicle.addWheel(wheelOptions);
    });

    this.vehicle.addToWorld(physics.world);

    // 6. THREE.JS VISUALS (Sports Car Style)
    this.mesh = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ 
      color: 0xcc0000, 
      roughness: 0.1, 
      metalness: 0.9,
      envMapIntensity: 1.0
    });

    // Main Body
    const bodyGeo = new THREE.BoxGeometry(2, 0.8, 4.2);
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.castShadow = true;
    this.mesh.add(bodyMesh);

    // Cabin
    const cabinGeo = new THREE.BoxGeometry(1.6, 0.6, 2);
    const cabinMesh = new THREE.Mesh(cabinGeo, bodyMat);
    cabinMesh.position.set(0, 0.7, -0.2);
    cabinMesh.castShadow = true;
    this.mesh.add(cabinMesh);

    // Spoiler
    const spoilerGeo = new THREE.BoxGeometry(1.8, 0.1, 0.5);
    const spoilerMesh = new THREE.Mesh(spoilerGeo, bodyMat);
    spoilerMesh.position.set(0, 0.8, 1.8);
    this.mesh.add(spoilerMesh);

    // Brake Lights
    const brakeLightGeo = new THREE.BoxGeometry(0.4, 0.2, 0.1);
    const brakeLightMat = new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0x000000 });
    
    this.brakeLightL = new THREE.Mesh(brakeLightGeo, brakeLightMat);
    this.brakeLightL.position.set(-0.7, 0.2, 2.1);
    this.mesh.add(this.brakeLightL);

    this.brakeLightR = new THREE.Mesh(brakeLightGeo, brakeLightMat.clone());
    this.brakeLightR.position.set(0.7, 0.2, 2.1);
    this.mesh.add(this.brakeLightR);

    // Headlights
    this.headlightL = new THREE.SpotLight(0xffffff, 0, 50, Math.PI / 4, 0.5);
    this.headlightL.position.set(-0.7, 0.2, -2);
    this.headlightL.target.position.set(-0.7, 0.2, -10);
    this.mesh.add(this.headlightL);
    this.mesh.add(this.headlightL.target);

    this.headlightR = new THREE.SpotLight(0xffffff, 0, 50, Math.PI / 4, 0.5);
    this.headlightR.position.set(0.7, 0.2, -2);
    this.headlightR.target.position.set(0.7, 0.2, -10);
    this.mesh.add(this.headlightR);
    this.mesh.add(this.headlightR.target);

    // Steering Wheel
    const swGroup = new THREE.Group();
    swGroup.position.set(-0.4, 0.8, -0.8);
    swGroup.rotation.x = -Math.PI / 4;
    const swGeo = new THREE.TorusGeometry(0.2, 0.03, 16, 32);
    const swMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    this.steeringWheelMesh = new THREE.Mesh(swGeo, swMat);
    swGroup.add(this.steeringWheelMesh);
    this.mesh.add(swGroup);

    // Wheel Visuals
    const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 24);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8 });

    for (let i = 0; i < 4; i++) {
      const wMesh = new THREE.Mesh(wheelGeo, wheelMat);
      wMesh.castShadow = true;
      this.wheelMeshes.push(wMesh);
      scene.add(wMesh);
    }

    scene.add(this.mesh);
  }

  update(speed: number, steering: number, time: number) {
    // 7. SYNC MESH WITH PHYSICS
    this.mesh.position.copy(this.chassisBody.position as any);
    this.mesh.quaternion.copy(this.chassisBody.quaternion as any);

    // Body Roll based on steering
    const roll = steering * 0.1;
    this.mesh.rotation.z = roll;

    // Suspension bounce
    const bounce = Math.sin(time * 15) * (speed / 100) * 0.02;
    this.mesh.position.y += bounce;

    // Animate steering wheel
    this.steeringWheelMesh.rotation.z = -steering * 2;

    // Update wheel transforms
    for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
      this.vehicle.updateWheelTransform(i);
      const t = this.vehicle.wheelInfos[i].worldTransform;
      this.wheelMeshes[i].position.copy(t.position as any);
      this.wheelMeshes[i].quaternion.copy(t.quaternion as any);
      
      // Rotate wheels based on speed
      this.wheelMeshes[i].rotation.x += (speed / 10) * 0.1;
    }

    // Nitro depletion
    if (this.isNitroActive && this.nitro > 0) {
      this.nitro -= 0.5;
    } else if (this.nitro < 100) {
      this.nitro += 0.1;
    }

    // Slow health regeneration
    if (this.health < 100) {
      this.health += 0.01;
    }
  }

  applyControls(keys: { [key: string]: boolean }) {
    const up = keys['KeyW'] || keys['ArrowUp'] || keys['MobileUp'];
    const down = keys['KeyS'] || keys['ArrowDown'] || keys['MobileDown'];
    const left = keys['KeyA'] || keys['ArrowLeft'] || keys['MobileLeft'];
    const right = keys['KeyD'] || keys['ArrowRight'] || keys['MobileRight'];
    const brake = keys['Space'];
    const nitro = keys['ShiftLeft'] || keys['MobileNitro'];

    this.isNitroActive = nitro && this.nitro > 0 && up;

    // 8. ENGINE FORCE
    let targetEngineForce = 0;
    const currentMaxForce = this.isNitroActive ? this.baseMaxForce * this.nitroMultiplier : this.baseMaxForce;

    if (up) targetEngineForce = -currentMaxForce;
    else if (down) targetEngineForce = currentMaxForce;
    else {
      for (let i = 0; i < 4; i++) this.vehicle.applyEngineForce(0, i);
    }
    
    this.currentEngineForce = THREE.MathUtils.lerp(this.currentEngineForce, targetEngineForce, 0.1);
    this.vehicle.applyEngineForce(this.currentEngineForce, 2);
    this.vehicle.applyEngineForce(this.currentEngineForce, 3);
    
    // 9. STEERING
    const speed = this.chassisBody.velocity.length();
    const steerDamping = Math.max(0.4, 1.0 - (speed / 50)); 
    const targetSteer = (left ? 1 : (right ? -1 : 0)) * this.maxSteerVal * steerDamping;
    this.currentSteer = THREE.MathUtils.lerp(this.currentSteer, targetSteer, 0.1);
    this.vehicle.setSteeringValue(this.currentSteer, 0);
    this.vehicle.setSteeringValue(this.currentSteer, 1);

    // 10. BRAKE
    if (brake) {
      this.vehicle.setBrake(this.brakeForce * 10, 0);
      this.vehicle.setBrake(this.brakeForce * 10, 1);
      this.vehicle.setBrake(this.brakeForce * 10, 2);
      this.vehicle.setBrake(this.brakeForce * 10, 3);
    } else {
      this.vehicle.setBrake(0, 0);
      this.vehicle.setBrake(0, 1);
      this.vehicle.setBrake(0, 2);
      this.vehicle.setBrake(0, 3);
    }

    // Visuals
    this.headlightL.intensity = this.headlightsOn ? 100 : 0;
    this.headlightR.intensity = this.headlightsOn ? 100 : 0;
    
    const isBraking = brake || (down && this.chassisBody.velocity.z < 0);
    (this.brakeLightL.material as THREE.MeshStandardMaterial).emissive.setHex(isBraking ? 0xff0000 : 0x000000);
    (this.brakeLightR.material as THREE.MeshStandardMaterial).emissive.setHex(isBraking ? 0xff0000 : 0x000000);
  }

  toggleHeadlights() {
    this.headlightsOn = !this.headlightsOn;
  }

  reset() {
    this.chassisBody.position.set(0, 5, 0);
    this.chassisBody.quaternion.set(0, 0, 0, 1);
    this.chassisBody.velocity.set(0, 0, 0);
    this.chassisBody.angularVelocity.set(0, 0, 0);
    this.currentSteer = 0;
    this.currentEngineForce = 0;
    this.health = 100;
    this.nitro = 100;
    console.warn('Car Reset Triggered');
  }
}
