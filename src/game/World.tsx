import * as THREE from 'three';
import { RoadManager } from '../RoadManager';
import { BuildingManager } from './BuildingManager';
import { TrafficManager } from './TrafficManager';
import { SkidMarkManager } from '../SkidMarkManager';
import { PedestrianManager } from '../PedstrainManager';
import { CONFIG } from './constants';

export class World {
  public group: THREE.Group;
  private roadManager: RoadManager;
  private buildingManager: BuildingManager;
  private trafficManager: TrafficManager;
  private skidMarkManager: SkidMarkManager;
  private pedestrianManager: PedestrianManager;
  
  public speed: number = 0;
  public steering: number = 0;
  public distance: number = 0;
  public health: number = 100;
  public score: number = 0;
  public highScore: number = 0;
  public collisionCooldown: number = 0;
  public driftMultiplier: number = 1;
  public driftTime: number = 0;

  constructor(scene: THREE.Scene, isMobile: boolean = false) {
    this.group = new THREE.Group();
    scene.add(this.group);

    // Reduce traffic count on mobile for performance
    const trafficCount = isMobile ? 10 : 20;
    
    this.roadManager = new RoadManager(this.group);
    this.buildingManager = new BuildingManager(this.group);
    this.trafficManager = new TrafficManager(this.group, trafficCount);
    this.skidMarkManager = new SkidMarkManager(this.group);
    this.pedestrianManager = new PedestrianManager(this.group);

    this.addEnvironment(scene, isMobile);
    
    // Load high score from local storage
    const savedHighScore = localStorage.getItem('velocity-high-score');
    if (savedHighScore) {
      this.highScore = parseInt(savedHighScore);
    }
  }

  private addEnvironment(scene: THREE.Scene, isMobile: boolean = false) {
    // Ground plane (asphalt road)
    const groundGeo = new THREE.PlaneGeometry(2000, 2000);
    const groundMat = new THREE.MeshStandardMaterial({ 
      color: 0x333333, // Dark asphalt
      roughness: 0.8,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    // Only enable shadows on desktop
    ground.receiveShadow = !isMobile;
    scene.add(ground);

    // Daytime Sky - using scene background instead

    // Daytime fog (atmospheric haze) - reduced on mobile for performance
    const fogNear = isMobile ? 100 : CONFIG.FOG_NEAR;
    const fogFar = isMobile ? 400 : CONFIG.FOG_FAR;
    scene.fog = new THREE.Fog(0x87CEEB, fogNear, fogFar); // Sky blue fog
  }

  public update(delta: number, targetSpeed: number, targetSteering: number, time: number, isDrifting: boolean) {
    // Realistic physics simulation
    
    // 1. Engine torque curve simulation
    const speedRatio = Math.abs(this.speed) / CONFIG.MAX_SPEED;
    const torqueMultiplier = this.calculateTorqueCurve(speedRatio);
    const effectiveTargetSpeed = targetSpeed * torqueMultiplier;
    
    // 2. Weight transfer and inertia-based acceleration
    const accel = effectiveTargetSpeed > this.speed ? CONFIG.ACCELERATION : CONFIG.DECELERATION;
    const inertiaFactor = 1.0 - (speedRatio * 0.3); // Less acceleration at high speed
    const effectiveAccel = accel * inertiaFactor * torqueMultiplier;
    
    this.speed = THREE.MathUtils.lerp(this.speed, effectiveTargetSpeed, effectiveAccel * 0.01 * delta);
    
    // 3. Progressive steering response (speed-dependent)
    const steeringSensitivity = Math.max(0.3, 1.0 - (speedRatio * 0.7)); // Less sensitive at high speed
    const effectiveSteering = targetSteering * steeringSensitivity;
    
    // 4. Tire slip calculation for realistic drift
    const lateralGrip = isDrifting ? 0.3 : 0.8; // Reduced grip during drift
    const maxSteeringAngle = CONFIG.STEER_SPEED * lateralGrip;
    const clampedSteering = THREE.MathUtils.clamp(effectiveSteering, -maxSteeringAngle, maxSteeringAngle);
    
    this.steering = THREE.MathUtils.lerp(this.steering, clampedSteering, 5 * delta);

    // 5. World movement with realistic physics
    const moveZ = this.speed * delta;
    this.group.position.z += moveZ;
    this.distance += moveZ;

    // 6. Lateral movement with weight transfer
    const weightTransfer = Math.abs(this.speed) / CONFIG.MAX_SPEED;
    let lateralMove = -this.steering * (Math.abs(this.speed) / 10) * delta * (1 - weightTransfer * 0.3);
    
    // 7. Realistic drift physics
    if (isDrifting && Math.abs(this.speed) > 30) {
      const driftAngle = Math.atan2(this.steering, Math.abs(this.speed) * 0.1);
      const driftForce = Math.sin(driftAngle) * 20 * delta;
      lateralMove += driftForce;
      this.driftTime += delta;
      this.driftMultiplier = Math.min(3, 1 + this.driftTime * 0.3); // More realistic multiplier
    } else {
      this.driftTime = 0;
      this.driftMultiplier = 1;
    }

    // 8. Boundary constraints with friction
    const nextX = this.group.position.x + lateralMove;
    const maxOffset = CONFIG.ROAD_BOUNDARY;
    
    this.group.position.x = THREE.MathUtils.clamp(nextX, -maxOffset, maxOffset);

    // 9. Enhanced boundary friction
    if (Math.abs(this.group.position.x) >= maxOffset * 0.9) {
      this.speed *= 0.95; // Progressive friction near boundaries
    }

    // 10. Realistic world rotation (based on steering angle and speed)
    const steeringRatio = Math.abs(this.steering) / CONFIG.STEER_SPEED;
    const rotationAmount = -this.steering * 0.03 * (1 + speedRatio * 0.5);
    this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, rotationAmount, 3 * delta);

    // 11. Update managers
    this.roadManager.update(this.group.position.z);
    this.buildingManager.update(this.group.position.z);
    this.trafficManager.update(delta, this.group.position.z, this.speed);
    this.pedestrianManager.update(delta, this.group.position.z, time);
    this.skidMarkManager.update(this.group.position.z);

    // 12. Enhanced skid mark system
    const isSharpTurn = Math.abs(this.steering) > 0.8 && Math.abs(this.speed) > 60;
    const shouldAddSkidMarks = (isDrifting || isSharpTurn) && Math.abs(this.speed) > 40;
    
    if (shouldAddSkidMarks) {
      this.skidMarkManager.addMark(this.group.position.x - 0.8, this.group.position.z, this.group.rotation.y);
      this.skidMarkManager.addMark(this.group.position.x + 0.8, this.group.position.z, this.group.rotation.y);
    }

    // 13. Collision detection with cooldown
    if (this.collisionCooldown > 0) {
      this.collisionCooldown -= delta;
    } else {
      this.checkCollisions();
    }

    // 14. Realistic scoring system
    if (this.speed > 10) {
      const baseScore = (this.speed / 10) * delta * 8; // Slightly lower base score
      const speedBonus = Math.min(2.0, 1 + speedRatio); // Speed bonus up to 2x
      this.score += baseScore * this.driftMultiplier * speedBonus;
      
      if (this.score > this.highScore) {
        this.highScore = Math.floor(this.score);
        localStorage.setItem('velocity-high-score', this.highScore.toString());
      }
    }

    // 15. Vehicle integrity system
    if (this.health < 100) {
      const regenRate = this.speed > 100 ? 1 : 2; // Slower regen at high speed
      this.health += delta * regenRate;
    }
  }

  private calculateTorqueCurve(speedRatio: number): number {
    // Optimized torque curve for high-speed racing
    if (speedRatio < 0.3) return 0.9; // Strong low-end torque
    if (speedRatio < 0.7) return 1.0; // Extended peak torque range
    if (speedRatio < 0.95) return 0.75; // Gradual high RPM drop
    return 0.5; // Still usable torque at redline
  }

  private checkCollisions() {
    const trafficCars = this.trafficManager.getCarPositions();
    const playerPos = new THREE.Vector3(0, 0, 0); // Car is always at origin
    
    for (const carPos of trafficCars) {
      const dist = playerPos.distanceTo(carPos);
      if (dist < 3.5) { // Collision radius
        this.handleCollision();
        break;
      }
    }
  }

  private handleCollision() {
    this.health -= 20;
    this.speed *= 0.3; // Sudden slowdown
    this.collisionCooldown = 1.0; // 1 second invulnerability
    
    // Reset score on collision
    this.score = 0;
    
    // Dispatch event for camera shake
    window.dispatchEvent(new CustomEvent('game-collision'));
  }
}
