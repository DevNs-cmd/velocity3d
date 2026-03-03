import * as THREE from 'three';

export class SkidMarkManager {
  private marks: THREE.Mesh[] = [];
  private parent: THREE.Group;
  private markGeo: THREE.PlaneGeometry;
  private markMat: THREE.MeshBasicMaterial;
  private lastMarkPos: THREE.Vector3 | null = null;

  constructor(parent: THREE.Group) {
    this.parent = parent;
    // Longer, thinner marks for a better look
    this.markGeo = new THREE.PlaneGeometry(0.35, 1.5);
    this.markGeo.rotateX(-Math.PI / 2);
    this.markMat = new THREE.MeshBasicMaterial({ 
      color: 0x000000, 
      transparent: true, 
      opacity: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  public addMark(worldX: number, worldZ: number, rotation: number) {
    // Only add mark if we moved enough (smaller threshold for smoother lines)
    const currentPos = new THREE.Vector3(worldX, 0, worldZ);
    if (this.lastMarkPos && currentPos.distanceTo(this.lastMarkPos) < 0.4) return;

    const mark = new THREE.Mesh(this.markGeo, this.markMat.clone());
    
    // Position relative to the world group
    // We add a tiny bit of random jitter for realism
    const jitterX = (Math.random() - 0.5) * 0.05;
    mark.position.set(-worldX + jitterX, 0.02, -worldZ);
    mark.rotation.y = -rotation;
    
    this.parent.add(mark);
    this.marks.push(mark);
    this.lastMarkPos = currentPos.clone();

    // Limit marks for performance
    if (this.marks.length > 400) {
      const oldMark = this.marks.shift();
      if (oldMark) {
        this.parent.remove(oldMark);
        oldMark.geometry.dispose();
        (oldMark.material as THREE.Material).dispose();
      }
    }
  }

  public update(worldZ: number) {
    // Fade out older marks and remove those too far behind
    for (let i = this.marks.length - 1; i >= 0; i--) {
      const m = this.marks[i];
      const mat = m.material as THREE.MeshBasicMaterial;
      
      // Calculate how far behind the mark is
      const relativeZ = m.position.z + worldZ;
      
      // Fade out based on age (index in array)
      const ageFactor = i / this.marks.length;
      mat.opacity = THREE.MathUtils.lerp(0, 0.6, ageFactor);

      // Remove marks that are far behind the camera
      if (relativeZ > 50) {
        this.parent.remove(m);
        m.geometry.dispose();
        mat.dispose();
        this.marks.splice(i, 1);
      }
    }
  }
}
