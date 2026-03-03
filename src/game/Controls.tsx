export class Controls {
  public keys: { [key: string]: boolean } = {};
  public isMobile: boolean = false;
  public mobileState: { [key: string]: boolean } = {
    up: false,
    down: false,
    left: false,
    right: false,
    drift: false
  };

  constructor() {
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    window.addEventListener('keydown', (e) => this.keys[e.code] = true);
    window.addEventListener('keyup', (e) => this.keys[e.code] = false);
  }

  get up() { return this.keys['KeyW'] || this.keys['ArrowUp'] || this.mobileState.up; }
  get down() { return this.keys['KeyS'] || this.keys['ArrowDown'] || this.mobileState.down; }
  get left() { return this.keys['KeyA'] || this.keys['ArrowLeft'] || this.mobileState.left; }
  get right() { return this.keys['KeyD'] || this.keys['ArrowRight'] || this.mobileState.right; }
  get drift() { return this.keys['Space'] || this.mobileState.drift; }

  public setMobileKey(key: 'up' | 'down' | 'left' | 'right' | 'drift', state: boolean) {
    this.mobileState[key] = state;
  }
}
