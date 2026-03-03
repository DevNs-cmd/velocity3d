/**
 * Velocity 3D: Pro Driving Simulator
 * Modular Game Engine Structure
 */

import * as CANNON from 'cannon-es';

export class Physics {
  public world: CANNON.World;
  public groundMaterial: CANNON.Material;
  public wheelMaterial: CANNON.Material;

  constructor() {
    this.world = new CANNON.World();
    this.world.gravity.set(0, -9.82, 0);
    
    // Broadphase for performance
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    
    // Allow sleep for performance
    this.world.allowSleep = true;

    // Solver iterations
    (this.world.solver as CANNON.GSSolver).iterations = 10;

    this.groundMaterial = new CANNON.Material('ground');
    this.wheelMaterial = new CANNON.Material('wheel');

    const contactMaterial = new CANNON.ContactMaterial(
      this.groundMaterial,
      this.wheelMaterial,
      {
        friction: 0.8,
        restitution: 0.1,
        contactEquationStiffness: 1e6,
      }
    );
    this.world.addContactMaterial(contactMaterial);

    console.log('Physics World Initialized: SAPBroadphase, Gravity -9.82, allowSleep=true');
  }

  update(deltaTime: number) {
    // Fixed timestep is critical for RaycastVehicle stability
    const timeStep = 1 / 60;
    this.world.step(timeStep, deltaTime, 3);
    
    // Diagnostic: Check if world is stepping
    if (isNaN(this.world.gravity.y)) {
      console.error('CRITICAL: Physics world has NaN values!');
    }
  }
}
