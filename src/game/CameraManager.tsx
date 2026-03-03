import * as THREE from 'three';

export class CameraManager {
  public camera: THREE.PerspectiveCamera;
  private targetFOV: number = 60;
  private shakeIntensity: number = 0;
  private collisionShake: number = 0;
  
  // Realistic chase cam physics
  private cameraPosition: THREE.Vector3 = new THREE.Vector3(0, 2.5, 6);
  private targetCameraPosition: THREE.Vector3 = new THREE.Vector3(0, 2.5, 6);
  private cameraVelocity: THREE.Vector3 = new THREE.Vector3();
  private lookAtTarget: THREE.Vector3 = new THREE.Vector3(0, 1, -2);
  private targetLookAt: THREE.Vector3 = new THREE.Vector3(0, 1, -2);
  private springStrength: number = 5.0;
  private damping: number = 0.8;

  constructor() {
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.copy(this.cameraPosition);

    window.addEventListener('game-collision', () => {
      this.collisionShake = 0.8;
    });
  }

  public update(speed: number, delta: number, time: number) {
    // 1. Dynamic FOV based on speed (optimized for 250 km/h)
    const speedRatio = Math.min(speed / 250, 1); // Updated for new max speed
    this.targetFOV = 60 + speedRatio * 25; // Max 85 FOV for better high-speed visibility
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, this.targetFOV, 3 * delta); // Faster FOV transition
    this.camera.updateProjectionMatrix();

    // 2. Reduced camera shake for stability at high speeds
    const speedShake = Math.min((speed / 250) * 0.015, 0.015); // Capped shake intensity
    this.shakeIntensity = speedShake + this.collisionShake;
    
    if (this.shakeIntensity > 0) {
      const shakeX = Math.sin(time * 20) * this.shakeIntensity; // Slightly slower shake frequency
      const shakeY = Math.cos(time * 25) * this.shakeIntensity;
      this.targetCameraPosition.x = shakeX;
      this.targetCameraPosition.y = 2.5 + shakeY;
    } else {
      this.targetCameraPosition.x = 0;
      this.targetCameraPosition.y = 2.5;
    }

    // 3. Enhanced speed-based camera distance for better visibility
    const targetZ = 6 - speedRatio * 3; // Move closer at high speed for better view
    this.targetCameraPosition.z = targetZ;

    // 4. Reduced camera tilt for stability at high speeds
    const driftTilt = Math.sin(time * 2) * 0.08 * speedRatio; // Slightly reduced tilt
    this.targetLookAt.x = driftTilt;

    // 5. Spring-damped camera movement
    const displacement = new THREE.Vector3().subVectors(this.targetCameraPosition, this.cameraPosition);
    const springForce = displacement.multiplyScalar(this.springStrength);
    const dampingForce = this.cameraVelocity.multiplyScalar(-this.damping);
    const totalForce = springForce.add(dampingForce);
    
    this.cameraVelocity.add(totalForce.multiplyScalar(delta));
    this.cameraPosition.add(this.cameraVelocity.multiplyScalar(delta));
    
    // Apply position
    this.camera.position.copy(this.cameraPosition);

    // 6. Smooth look-at with spring physics
    const lookDisplacement = new THREE.Vector3().subVectors(this.targetLookAt, this.lookAtTarget);
    const lookSpringForce = lookDisplacement.multiplyScalar(this.springStrength * 2);
    this.lookAtTarget.add(lookSpringForce.multiplyScalar(delta));
    
    this.camera.lookAt(this.lookAtTarget);

    // 7. Decay collision shake
    this.collisionShake = THREE.MathUtils.lerp(this.collisionShake, 0, 3 * delta);
  }

  public onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }
}
