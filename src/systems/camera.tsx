import * as THREE from 'three';
import { Car } from '../entities/Car';

export enum CameraMode {
  FOLLOW,
  COCKPIT,
  TOP_DOWN,
  FREE
}

export class CameraSystem {
  public camera: THREE.PerspectiveCamera;
  public mode: CameraMode = CameraMode.FOLLOW;
  
  private targetOffset = new THREE.Vector3(0, 5, 10);
  private currentPosition = new THREE.Vector3();
  private currentLookAt = new THREE.Vector3();

  constructor() {
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  }

  update(car: Car, deltaTime: number, speed: number = 0) {
    const carPos = car.mesh.position;
    const carQuat = car.mesh.quaternion;

    // 7. CAMERA FOLLOW SYSTEM
    const idealOffset = new THREE.Vector3(0, 5, 10);
    idealOffset.applyQuaternion(carQuat);
    idealOffset.add(carPos);

    const idealLookAt = new THREE.Vector3(0, 2, -5);
    idealLookAt.applyQuaternion(carQuat);
    idealLookAt.add(carPos);

    // FOV Shift based on speed
    const targetFOV = 75 + (speed / 120) * 20;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, 0.1);
    this.camera.updateProjectionMatrix();

    // Camera Shake based on speed
    const shakeAmount = (speed / 120) * 0.05;
    const shake = new THREE.Vector3(
      (Math.random() - 0.5) * shakeAmount,
      (Math.random() - 0.5) * shakeAmount,
      (Math.random() - 0.5) * shakeAmount
    );

    switch (this.mode) {
      case CameraMode.FOLLOW:
        // Smooth lerp follow camera
        this.currentPosition.lerp(idealOffset, 0.1);
        this.currentLookAt.lerp(idealLookAt, 0.1);
        this.camera.position.copy(this.currentPosition).add(shake);
        this.camera.lookAt(this.currentLookAt);
        break;
      
      case CameraMode.COCKPIT:
        const cockpitPos = new THREE.Vector3(0, 1.2, -0.5);
        cockpitPos.applyQuaternion(carQuat);
        cockpitPos.add(carPos);
        
        const cockpitLookAt = new THREE.Vector3(0, 1.2, -10);
        cockpitLookAt.applyQuaternion(carQuat);
        cockpitLookAt.add(carPos);
        
        this.camera.position.copy(cockpitPos).add(shake);
        this.camera.lookAt(cockpitLookAt);
        break;

      case CameraMode.TOP_DOWN:
        this.camera.position.set(carPos.x, carPos.y + 50, carPos.z);
        this.camera.lookAt(carPos);
        break;
    }
  }

  toggleMode() {
    this.mode = (this.mode + 1) % 3; // Excluding FREE for now
  }

  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }
}
