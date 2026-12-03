/**
 * Mutable 60 FPS input state read directly inside R3F useFrame()
 * so WASD / Arrow keys and mobile virtual thumbsticks never cause React re-renders.
 */
export const playerInput = {
  forward: 0, // -1..1
  strafe: 0,  // -1..1
  sprint: false,
  yawDelta: 0,
  pitchDelta: 0,
  jumpRequested: false,
};

/**
 * Live planet world-space positions updated every frame by GargantuaHub
 * so the StarsAndPlanets-style camera controller can smoothly track any focused Earth!
 */
export const livePlanetPositions = new Map<string, [number, number, number]>();
