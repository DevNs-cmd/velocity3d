import * as THREE from 'three';

export class Car {
  public mesh: THREE.Group;
  private wheels: THREE.Group[] = [];
  private body: THREE.Group;
  private steeringWheel: THREE.Mesh | null = null;
  private brakeLights: THREE.Mesh[] = [];
  private suspensionOffset: number = 0;
  private bodyRoll: number = 0;

  constructor() {
    this.mesh = new THREE.Group();
    this.body = new THREE.Group();
    this.mesh.add(this.body);

    this.createVisuals();
  }

  private createVisuals() {
    // Main Chassis (Red Supercar Base)
    const chassisMat = new THREE.MeshStandardMaterial({ 
      color: 0xFF0000, // Pure bright red 
      roughness: 0.4, 
      metalness: 0.5,
      emissive: 0x220000, // Subtle red glow
      emissiveIntensity: 0.3 
    });
    
    // Lower base
    const baseGeo = new THREE.BoxGeometry(2.1, 0.3, 4.8);
    const base = new THREE.Mesh(baseGeo, chassisMat);
    base.position.y = 0.3;
    base.castShadow = true;
    this.body.add(base);

    // Main Body (Aerodynamic)
    const bodyMat = new THREE.MeshStandardMaterial({ 
      color: 0xFFAA00, // Yellowish-orange
      roughness: 0.3, 
      metalness: 0.4,
      emissive: 0x332200, // Yellowish glow
      emissiveIntensity: 0.2 
    });
    
    const bodyGeo = new THREE.BoxGeometry(1.9, 0.5, 4.2);
    const bodyMain = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMain.position.y = 0.6;
    bodyMain.castShadow = true;
    this.body.add(bodyMain);

    // Cabin (Low profile)
    const cabinGeo = new THREE.BoxGeometry(1.5, 0.4, 1.8);
    const cabin = new THREE.Mesh(cabinGeo, bodyMat);
    cabin.position.set(0, 0.95, 0.2);
    cabin.castShadow = true;
    this.body.add(cabin);

    // Windshield & Windows (Dark tint)
    const windowMat = new THREE.MeshStandardMaterial({ 
      color: 0x000000, 
      roughness: 0, 
      metalness: 1, 
      transparent: true, 
      opacity: 0.8 
    });
    
    const windshieldGeo = new THREE.PlaneGeometry(1.4, 0.7);
    const windshield = new THREE.Mesh(windshieldGeo, windowMat);
    windshield.position.set(0, 1.0, -0.7);
    windshield.rotation.x = -Math.PI / 3;
    this.body.add(windshield);

    // Rear Window
    const rearWindow = windshield.clone();
    rearWindow.position.set(0, 1.0, 1.1);
    rearWindow.rotation.x = Math.PI / 3;
    this.body.add(rearWindow);

    // Spoiler
    const spoilerMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2, metalness: 0.8 });
    const spoilerWingGeo = new THREE.BoxGeometry(2.2, 0.1, 0.6);
    const spoilerWing = new THREE.Mesh(spoilerWingGeo, spoilerMat);
    spoilerWing.position.set(0, 1.2, 2.1);
    this.body.add(spoilerWing);

    const spoilerStandGeo = new THREE.BoxGeometry(0.1, 0.4, 0.1);
    const standL = new THREE.Mesh(spoilerStandGeo, spoilerMat);
    standL.position.set(-0.8, 1.0, 2.0);
    this.body.add(standL);

    const standR = standL.clone();
    standR.position.x = 0.8;
    this.body.add(standR);

    // Hood Scoop
    const scoopGeo = new THREE.BoxGeometry(0.6, 0.1, 0.4);
    const scoop = new THREE.Mesh(scoopGeo, spoilerMat);
    scoop.position.set(0, 0.85, -1.2);
    this.body.add(scoop);

    // Wheels (Sport Rims)
    const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.4, 32);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.5 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 1, roughness: 0.2 });

    const wheelPositions = [
      [-1.1, 0.45, -1.6], [1.1, 0.45, -1.6], // Front
      [-1.1, 0.45, 1.6], [1.1, 0.45, 1.6]    // Rear
    ];

    wheelPositions.forEach((pos) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(pos[0], pos[1], pos[2]);
      
      const tire = new THREE.Mesh(wheelGeo, wheelMat);
      tire.castShadow = true;
      wGroup.add(tire);
      
      const rimGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.41, 16);
      rimGeo.rotateZ(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wGroup.add(rim);

      this.wheels.push(wGroup);
      this.mesh.add(wGroup);
    });

    // Headlights (LED Strips)
    const lightGeo = new THREE.BoxGeometry(0.6, 0.1, 0.1);
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 5 });
    const lightL = new THREE.Mesh(lightGeo, lightMat);
    lightL.position.set(-0.6, 0.6, -2.1);
    this.body.add(lightL);

    const lightR = lightL.clone();
    lightR.position.x = 0.6;
    this.body.add(lightR);

    // Tail lights (Modern Bar)
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 3 });
    const tailBarGeo = new THREE.BoxGeometry(1.8, 0.1, 0.1);
    const tailBar = new THREE.Mesh(tailBarGeo, tailMat);
    tailBar.position.set(0, 0.6, 2.1);
    this.body.add(tailBar);

    // Underglow (Neon)
    const neonMat = new THREE.MeshStandardMaterial({ 
      color: 0x00ffff, 
      emissive: 0x00ffff, 
      emissiveIntensity: 2,
      transparent: true,
      opacity: 0.5
    });
    const neonGeo = new THREE.PlaneGeometry(1.8, 3.5);
    const neon = new THREE.Mesh(neonGeo, neonMat);
    neon.rotation.x = -Math.PI / 2;
    neon.position.y = 0.05;
    this.body.add(neon);
  }

  public update(speed: number, steering: number, time: number) {
    // Wheel rotation based on speed
    const wheelRotationSpeed = (speed / 10);
    this.wheels.forEach((w, i) => {
      // Rotate around X axis
      w.children[0].rotation.x -= wheelRotationSpeed;
      
      // Front wheels steer
      if (i < 2) {
        w.rotation.y = THREE.MathUtils.lerp(w.rotation.y, steering * 0.4, 0.1);
      }
    });

    // Body tilt based on steering
    this.body.rotation.z = THREE.MathUtils.lerp(this.body.rotation.z, steering * 0.05, 0.1);
    this.body.rotation.x = THREE.MathUtils.lerp(this.body.rotation.x, (speed / 100) * 0.02, 0.1);

    // Suspension bounce
    const bounce = Math.sin(time * 15) * (speed / 100) * 0.02;
    this.body.position.y = bounce;
  }
}
    