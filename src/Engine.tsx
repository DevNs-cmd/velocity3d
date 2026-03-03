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

  private isMobile(): boolean {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  constructor(container: HTMLElement) {
    try {
      // 1. Scene setup
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x87CEEB); // Day sky blue

      // 2. Renderer setup
      this.renderer = new THREE.WebGLRenderer({ 
        antialias: !this.isMobile(), // Disable antialiasing on mobile for performance
        powerPreference: "high-performance"
      });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.isMobile() ? 2 : 3)); // Lower pixel ratio on mobile
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.0;
      container.appendChild(this.renderer.domElement);
      
      // 3. Components
      this.cameraManager = new CameraManager();
      this.controls = new Controls();
      this.world = new World(this.scene);
      this.car = new Car();
      this.scene.add(this.car.mesh);

      // 4. Post-processing setup (needs camera) - temporarily disabled
      // this.setupPostProcessing();

      // 5. Lighting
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

  private setupPostProcessing() {
    this.composer = new EffectComposer(this.renderer);
    this.composer.setSize(window.innerWidth, window.innerHeight);

    const renderPass = new RenderPass(this.scene, this.cameraManager.camera);
    this.composer.addPass(renderPass);

    // Subtle bloom
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.1, 0.4, 0.85
    );
    this.composer.addPass(bloomPass);

    // Anti-aliasing
    const smaaPass = new SMAAPass(window.innerWidth, window.innerHeight);
    this.composer.addPass(smaaPass);

    // Film grain for realism
    const filmPass = new FilmPass();
    this.composer.addPass(filmPass);
  }

  private addLights() {
    // Bright ambient light for daytime
    const ambient = new THREE.AmbientLight(0xffffff, this.isMobile() ? 0.8 : 0.6); // Higher ambient on mobile
    this.scene.add(ambient);

    // Strong sunlight
    const sun = new THREE.DirectionalLight(0xffffff, this.isMobile() ? 2.0 : 2.5); // Slightly lower on mobile
    sun.position.set(100, 150, 50); // High sun position for daytime
    sun.castShadow = !this.isMobile(); // Disable shadows on mobile for performance
    if (!this.isMobile()) {
      sun.shadow.camera.left = -100;
      sun.shadow.camera.right = 100;
      sun.shadow.camera.top = 100;
      sun.shadow.camera.bottom = -100;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.0001;
    }
    this.scene.add(sun);

    // Add hemisphere light for realistic sky illumination (only on desktop)
    if (!this.isMobile()) {
      const hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x8B7355, 0.4); // Sky blue to ground brown
      hemiLight.position.set(0, 100, 0);
      this.scene.add(hemiLight);
    }

    // Headlights (less visible during day, simplified on mobile)
    const headlightIntensity = this.isMobile() ? 0.3 : 0.5;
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

      // 6. Stats callback
      if (this.onUpdateCallback) {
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
    } catch (error) {
      console.error('Animation loop error:', error);
      // Continue animation even if there's an error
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
    // this.composer.setSize(window.innerWidth, window.innerHeight);
    this.cameraManager.onResize();
  }
}
