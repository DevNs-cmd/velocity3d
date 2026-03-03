export class MobileControls {
  public keys: { [key: string]: boolean } = {};
  public isMobile: boolean = false;

  constructor() {
    this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    if (this.isMobile) {
      // Prevent default touch behaviors like scrolling
      document.addEventListener('touchstart', (e) => {
        if ((e.target as HTMLElement).closest('.game-button')) {
          e.preventDefault();
        }
      }, { passive: false });
    }
  }

  public setKeyState(key: string, state: boolean) {
    this.keys[key] = state;
  }
}
