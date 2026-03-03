export const CONFIG = {
  TILE_SIZE: 100,
  VISIBLE_TILES: 8,
  ROAD_WIDTH: 20,
  ROAD_BOUNDARY: 7.5, // Even stricter boundary to keep car on road
  BUILDING_DISTANCE: 28,
  MAX_SPEED: 250, // Increased to 250 km/h for high-speed racing
  ACCELERATION: 80, // Faster acceleration for high speeds
  DECELERATION: 100, // Stronger braking for high speeds
  STEER_SPEED: 2.5, // Slightly more responsive at high speeds
  DRIFT_MULTIPLIER: 2.5, // Enhanced drift for high-speed control
  FOG_NEAR: 80, // Increased fog distance for better visibility at high speed
  FOG_FAR: 800, // Extended fog range
  TRAFFIC_COUNT: 15,
  TRAFFIC_SPEED_MIN: 50,
  TRAFFIC_SPEED_MAX: 100,
  PEDESTRIAN_COUNT: 20,
};

export interface GameStats {
  speed: number;
  distance: number;
  worldPos: { x: number; y: number; z: number };
  health: number;
  score: number;
  highScore: number;
  driftMultiplier: number;
}
