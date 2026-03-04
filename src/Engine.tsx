import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { FilmPass } from 'three/examples/jsm/postprocessing/FilmPass.js';
import { World } from './game/World';
import { Car } from './game/car';
import { Controls } from './game/Controls';
import { CameraManager } from './game/CameraManager';
import { CONFIG, GameStats } from './game/constants';

export class Engine {
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private cameraManager: CameraManager;
  private world: World;
  private car: Car;
  private controls: Controls;
  private composer: EffectComposer;
  
  private clock: THREE.Clock;
  private onUpdateCallback: ((stats: GameStats) => void) | null = null;
  private isMobileDevice: boolean;

  private isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  constructor(container: HTMLElement) {
    try {
      // Detect mobile once
      this.isMobileDevice = this.isMobile();
      console.log('Device type:', this.isMobileDevice ? 'Mobile' : 'Desktop');

      // 1. Scene setup
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x87CEEB); // Day sky blue

      // 2. Renderer setup with mobile optimizations
      this.renderer = new THREE.WebGLRenderer({ 
        antialias: !this.isMobileDevice,
        powerPreference: "high-performance",
        stencil: false,
        depth: true
      });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      // Aggressive mobile optimizations - lower pixel ratio
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobileDevice ? 1.5 : 3));
      // Disable shadows completely on mobile
      this.renderer.shadowMap.enabled = !this.isMobileDevice;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.0;
      container.appendChild(this.renderer.domElement);
      
      // 3. Components
      this.cameraManager = new CameraManager();
      this.controls = new Controls();
      this.world = new World(this.scene, this.isMobileDevice);
      this.car = new Car();
      this.scene.add(this.car.mesh);

      // 4. Post-processing (disabled - can cause flickering)
      // this.setupPostProcessing();

      // 5. Lighting - simplified for mobile
      this.addLights();

      // 6. Loop
      this.clock = new THREE.Clock();
      this.animate();

      // 7. Events
      window.addEventListener('resize', () => this.onResize());
      
      console.log('Engine initialized successfully');
    } catch (error) {
      console.error('Failed to initialize engine:', error);
      throw error;
    }
  }

  private addLights() {
    // Bright ambient light for daytime
    const ambientIntensity = this.isMobileDevice ? 1.0 : 0.6;
    const ambient = new THREE.AmbientLight(0xffffff, ambientIntensity);
    this.scene.add(ambient);

    // Strong sunlight - reduced intensity on mobile
    const sunIntensity = this.isMobileDevice ? 1.5 : 2.5;
    const sun = new THREE.DirectionalLight(0xffffff, sunIntensity);
    sun.position.set(100, 150, 50);
    // Shadows only on desktop
    sun.castShadow = !this.isMobileDevice;
    if (!this.isMobileDevice) {
      sun.shadow.camera.left = -100;
      sun.shadow.camera.right = 100;
      sun.shadow.camera.top = 100;
      sun.shadow.camera.bottom = -100;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.0001;
    }
    this.scene.add(sun);

    // Hemisphere light only on desktop
    if (!this.isMobileDevice) {
      const hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x8B7355, 0.4);
      hemiLight.position.set(0, 100, 0);
      this.scene.add(hemiLight);
    }

    // Headlights (simplified on mobile)
    const headlightIntensity = this.isMobileDevice ? 0.2 : 0.5;
    const headlightL = new THREE.SpotLight(0xffffff, headlightIntensity, 15, Math.PI / 8, 0.3);
    headlightL.position.set(-0.7, 0.5, -2);
    headlightL.target.position.set(-0.7, 0.5, -10);
    this.car.mesh.add(headlightL);
    this.car.mesh.add(headlightL.target);

    const headlightR = headlightL.clone();
    headlightR.position.x = 0.7;
    headlightR.target.position.x = 0.7;
    this.car.mesh.add(headlightR);
    this.car.mesh.add(headlightR.target);
  }

  private animate = () => {
    requestAnimationFrame(this.animate);
    
    try {
      const delta = Math.min(this.clock.getDelta(), 0.1);
      const time = this.clock.getElapsedTime();

      // 1. Get Control Inputs
      let targetSpeed = 0;
      if (this.controls.up) targetSpeed = CONFIG.MAX_SPEED;
      if (this.controls.down) targetSpeed = -CONFIG.MAX_SPEED / 2;

      let targetSteering = 0;
      if (this.controls.left) targetSteering = CONFIG.STEER_SPEED;
      if (this.controls.right) targetSteering = -CONFIG.STEER_SPEED;
      if (this.controls.drift) targetSteering *= CONFIG.DRIFT_MULTIPLIER;

      // 2. Update World (Movement Illusion)
      this.world.update(delta, targetSpeed, targetSteering, time, !!this.controls.drift);

      // 3. Update Car Visuals (Animations)
      this.car.update(this.world.speed, this.world.steering, time);

      // 4. Update Camera (Shake, FOV)
      this.cameraManager.update(this.world.speed, delta, time);

      // 5. Render
      this.renderer.render(this.scene, this.cameraManager.camera);

      // 6. Stats callback (throttled on mobile to reduce updates)
      if (this.onUpdateCallback) {
        // Only update stats every other frame on mobile to reduce re-renders
        if (!this.isMobileDevice || Math.floor(time * 30) % 2 === 0) {
          this.onUpdateCallback({
            speed: Math.abs(this.world.speed),
            distance: this.world.distance,
            worldPos: {
              x: this.world.group.position.x,
              y: this.world.group.position.y,
              z: this.world.group.position.z
            },
            health: this.world.health,
            score: this.world.score,
            highScore: this.world.highScore,
            driftMultiplier: this.world.driftMultiplier
          });
        }
      }
    } catch (error) {
      console.error('Animation loop error:', error);
    }
  };

  public setMobileControl(key: 'up' | 'down' | 'left' | 'right' | 'drift', state: boolean) {
    this.controls.setMobileKey(key, state);
  }

  public setOnUpdate(callback: (stats: GameStats) => void) {
    this.onUpdateCallback = callback;
  }

  private onResize() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.cameraManager.onResize();
  }
}

