import * as THREE from 'three';
import { EffectComposer, RenderPass, UnrealBloomPass } from 'three-stdlib';
import { Physics } from './Physics';
import { Car } from '../entities/car';
import { CityGenerator } from '../systems/CityGenerator';
import { TrafficSystem } from '../systems/TrafficSystems';
import { Controls } from '../systems/Controls';
import { MobileControls } from '../systems/MobileControls';
import { CameraSystem } from '../systems/camera';
import { AudioSystem } from '../systems/Auido';

export class Engine {
  public scene: THREE.Scene;
  public renderer: THREE.WebGLRenderer;
  public composer: EffectComposer;
  public physics: Physics;
  public car: Car;
  public cityGenerator: CityGenerator;
  public trafficSystem: TrafficSystem;
  public controls: Controls;
  public mobileControls: MobileControls;
  public cameraSystem: CameraSystem;
  public audioSystem: AudioSystem;
  
  private clock: THREE.Clock;
  private isPaused: boolean = false;
  private onUpdateCallback?: (stats: any) => void;

  // Game State
  private score = 0;
  private multiplier = 1;
  private distance = 0;
  private lastPos = new THREE.Vector3();

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Performance
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ReinhardToneMapping;
    this.renderer.toneMappingExposure = 1.5;
    container.appendChild(this.renderer.domElement);

    this.physics = new Physics();
    this.controls = new Controls();
    this.mobileControls = new MobileControls();
    this.cameraSystem = new CameraSystem();
    this.audioSystem = new AudioSystem();
    
    this.car = new Car(this.scene, this.physics);
    this.cityGenerator = new CityGenerator(this.scene, this.physics);
    this.trafficSystem = new TrafficSystem(this.scene, this.physics);
    
    // Post Processing
    const renderScene = new RenderPass(this.scene, this.cameraSystem.camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.4, 0.4, 0.85
    );

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(renderScene);
    this.composer.addPass(bloomPass);

    this.clock = new THREE.Clock();
    this.lastPos.copy(this.car.chassisBody.position as any);

    // Collision Detection
    this.car.chassisBody.addEventListener('collide', (e: any) => {
      const relativeVelocity = e.contact.getImpactVelocityAlongNormal();
      if (Math.abs(relativeVelocity) > 5) {
        this.onCollision(Math.abs(relativeVelocity));
      }
    });

    window.addEventListener('resize', () => this.onResize());
    window.addEventListener('keydown', (e) => {
      this.audioSystem.init();
      this.audioSystem.resume();
      if (e.code === 'KeyC') this.cameraSystem.toggleMode();
      if (e.code === 'KeyR') this.reset();
      if (e.code === 'KeyP') this.isPaused = !this.isPaused;
      if (e.code === 'KeyH') this.car.toggleHeadlights();
    });

    this.animate();
  }

  private onCollision(impact: number) {
    const damage = Math.floor(impact * 2);
    this.car.health = Math.max(0, this.car.health - damage);
    this.multiplier = 1; // Reset multiplier on crash
    
    // Camera shake on impact
    // (Handled via speed-based shake, but could add extra here)
    
    if (this.car.health <= 0) {
      setTimeout(() => this.reset(), 1000);
    }
  }

  private reset() {
    this.car.reset();
    this.score = 0;
    this.multiplier = 1;
    this.distance = 0;
  }

  private onResize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.composer.setSize(window.innerWidth, window.innerHeight);
    this.cameraSystem.onResize();
  }

  public setOnUpdate(callback: (stats: any) => void) {
    this.onUpdateCallback = callback;
  }

  private animate() {
    requestAnimationFrame(() => this.animate());

    if (this.isPaused) return;

    const deltaTime = Math.min(this.clock.getDelta(), 0.1);
    const time = this.clock.getElapsedTime();

    // 1. Physics & Controls
    const combinedKeys = { ...this.controls.keys, ...this.mobileControls.keys };
    this.physics.update(deltaTime);
    this.car.applyControls(combinedKeys);
    
    const speed = this.car.chassisBody.velocity.length();
    const speedKmH = Math.floor(speed * 3.6);
    
    this.car.update(speedKmH, (this.car.vehicle.wheelInfos[0].steering), time);

    // 2. City & Traffic
    const carPos = this.car.chassisBody.position;
    this.cityGenerator.update(carPos.x, carPos.z);
    this.trafficSystem.update(carPos.x, carPos.z, deltaTime);

    // 3. Camera
    this.cameraSystem.update(this.car, deltaTime, speedKmH);

    // 4. Game Logic (Score)
    if (speedKmH > 10) {
      const dist = carPos.distanceTo(this.lastPos as any);
      this.distance += dist;
      this.score += Math.floor(dist * this.multiplier);
      
      // Multiplier based on speed
      if (speedKmH > 100) this.multiplier = 4;
      else if (speedKmH > 70) this.multiplier = 2;
      else this.multiplier = 1;
    }
    this.lastPos.copy(carPos as any);

    // Respawn if flipped
    const upVector = new THREE.Vector3(0, 1, 0);
    upVector.applyQuaternion(this.car.mesh.quaternion);
    if (upVector.y < 0.2) { // If car's "up" is pointing mostly sideways or down
      this.reset();
    }

    this.composer.render();

    if (this.onUpdateCallback) {
      const rpm = Math.floor((speedKmH % 40) * 150 + 800);
      const isSkidding = Math.abs(this.car.vehicle.wheelInfos[0].steering) > 0.3 && speedKmH > 30;

      this.audioSystem.update(rpm, isSkidding);
      
      this.onUpdateCallback({
        speed: speedKmH,
        rpm: rpm,
        gear: Math.floor(speedKmH / 40) + 1,
        fps: Math.floor(1 / deltaTime),
        health: this.car.health,
        nitro: this.car.nitro,
        score: this.score,
        multiplier: this.multiplier,
        carPos: { x: carPos.x, z: carPos.z },
        carRot: this.car.mesh.rotation.y
      });
    }
  }
}
