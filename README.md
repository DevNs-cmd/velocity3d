# Velocity 3D

A high-performance 3D racing game built with React, Three.js, and TypeScript. Features a unique "static car, moving world" mechanic for smooth gameplay and impressive visual effects. **Fully optimized for mobile devices with responsive controls and performance optimizations.**

## 🎮 Game Features

### Core Gameplay
- **Static Car, Moving World**: The car stays at the origin while the world moves around it, creating a seamless racing experience
- **High-Speed Racing**: Reach speeds up to **250 KM/H** with responsive acceleration and deceleration
- **Drift Mechanics**: Advanced drift system with multiplier scoring
- **Traffic Avoidance**: Navigate through dynamic traffic with collision detection
- **Score System**: Distance-based scoring with drift multipliers and high score tracking

### Visual Features
- **3D Graphics**: Powered by Three.js with advanced lighting and shadows
- **Dynamic Environment**: Procedurally generated roads, buildings, and scenery
- **Daytime Theme**: Bright, realistic daylight environment with enhanced visibility
- **Smooth Animations**: 60 FPS gameplay with optimized rendering
- **Mobile Responsive**: **Touch-optimized controls** for mobile devices

### 📱 Mobile Optimization
- **Performance Optimized**: Reduced traffic count, disabled shadows, lower pixel ratio on mobile
- **Touch Controls**: Large, responsive buttons with visual feedback
- **Responsive UI**: Scaled dashboard and controls for mobile screens
- **Battery Efficient**: Optimized rendering to preserve battery life
- **Cross-Platform**: Works seamlessly on iOS, Android, and desktop

### UI/UX
- **Real-time HUD**: Speedometer, distance tracker, health bar, and score display
- **Drift Indicators**: Visual feedback when performing drifts
- **Collision Effects**: Screen flash effects on impact
- **Mobile Controls**: Intuitive touch interface for mobile play
- **Desktop Controls**: Keyboard support with on-screen hints

## 🛠️ Technical Architecture

### Technology Stack
- **Frontend**: React 18 + TypeScript
- **3D Engine**: Three.js + Three-stdlib
- **Physics**: Cannon-ES (planned integration)
- **Build Tool**: Vite
- **Styling**: TailwindCSS v4
- **Icons**: Lucide React

### Project Structure
```
src/
├── App.tsx                 # Main React component
├── Engine.tsx              # Core game engine
├── main.tsx               # Application entry point
├── game/                  # Game-specific modules
│   ├── World.tsx          # World manager and game logic
│   ├── car.tsx            # Car model and animations
│   ├── Controls.tsx       # Input handling system
│   ├── CameraManager.tsx  # Camera controls and positioning
│   ├── constants.tsx      # Game configuration
│   ├── BuildingManager.tsx # Building generation
│   ├── TrafficManager.tsx  # Traffic system
│   └── SkidMarkManager.tsx # Visual effects
├── RoadManager.tsx        # Road generation system
├── PedstrainManager.tsx   # Pedestrian system
└── components/            # React UI components
```

### Core Systems

#### Engine (`Engine.tsx`)
- Main game loop and rendering pipeline
- Scene management and lighting setup
- Component initialization and coordination
- Animation frame handling

#### World (`World.tsx`)
- Game state management
- Collision detection system
- Score and health tracking
- World movement and rotation logic

#### Car (`car.tsx`)
- 3D car model with detailed geometry
- Wheel animations and steering
- Visual effects and materials

#### Controls (`Controls.tsx`)
- Unified input system for keyboard and touch
- Mobile detection and control mapping
- State management for all input types

#### Managers
- **RoadManager**: Procedural road generation
- **BuildingManager**: Dynamic building placement
- **TrafficManager**: Traffic vehicle system
- **SkidMarkManager**: Visual tire track effects
- **CameraManager**: Third-person camera controls

## 🎯 Game Configuration

### Game Constants (`constants.tsx`)
```typescript
CONFIG = {
  TILE_SIZE: 100,           // World tile size
  VISIBLE_TILES: 8,         // Number of visible tiles
  ROAD_WIDTH: 20,           // Road width
  ROAD_BOUNDARY: 7.5,       // Road boundary limits
  BUILDING_DISTANCE: 28,    // Building placement distance
  MAX_SPEED: 180,           // Maximum speed (KM/H)
  ACCELERATION: 80,         // Acceleration rate
  DECELERATION: 100,        // Deceleration rate
  STEER_SPEED: 2.2,         // Steering sensitivity
  DRIFT_MULTIPLIER: 2.0,    // Drift speed multiplier
  FOG_NEAR: 60,             // Fog near distance
  FOG_FAR: 600,             // Fog far distance
  TRAFFIC_COUNT: 15,         // Number of traffic vehicles
  TRAFFIC_SPEED_MIN: 50,    // Minimum traffic speed
  TRAFFIC_SPEED_MAX: 100,   // Maximum traffic speed
  PEDESTRIAN_COUNT: 20      // Number of pedestrians
}
```

## 🕹️ Controls

### Desktop Controls
- **W/↑**: Accelerate
- **S/↓**: Brake/Reverse
- **A/←**: Steer Left
- **D/→**: Steer Right
- **Space**: Drift

### Mobile Controls
- **RACE Button**: Accelerate
- **BRAKE Button**: Brake/Reverse
- **Arrow Buttons**: Steer Left/Right
- **DRIFT Button**: Activate drift mode

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd velocity-3d
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or with legacy peer deps if needed
   npm install --legacy-peer-deps
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## 🎮 Gameplay Mechanics

### Movement System
The game uses a unique "static car, moving world" approach:
- The car remains at the origin (0,0,0)
- The world moves and rotates around the car
- This creates smooth, responsive controls without complex physics

### Scoring System
- **Distance Score**: Points based on distance traveled
- **Drift Multiplier**: Score multiplier during drifts
- **High Score**: Persistent high score tracking
- **Health System**: Collision damage with regeneration

### Collision Detection
- Real-time collision checking with traffic vehicles
- Health system with damage and regeneration
- Visual and audio feedback for collisions

## 🔧 Development

### Code Style
- TypeScript for type safety
- Functional components with hooks
- Modular architecture with clear separation of concerns
- Comprehensive error handling and logging

### Performance Optimizations
- Object pooling for frequently created objects
- Efficient rendering with Three.js
- Optimized collision detection
- Frame rate limiting and delta time calculations

### Debug Features
- Console logging for engine initialization
- Debug information overlay (desktop only)
- Performance metrics display
- Error boundary handling

## 🐛 Troubleshooting

### Common Issues

1. **Blank Screen**
   - Check browser console for errors
   - Ensure all dependencies are installed
   - Verify WebGL support in browser

2. **Import Errors**
   - Check file paths and naming conventions
   - Ensure proper TypeScript configuration
   - Verify all exports are correctly named

3. **Performance Issues**
   - Check browser hardware acceleration
   - Reduce visible tiles in configuration
   - Monitor memory usage

### Development Tips
- Use browser dev tools for performance profiling
- Check console for initialization errors
- Test on both desktop and mobile devices
- Monitor frame rate during development

## 📱 Browser Support

- **Chrome**: Full support
- **Firefox**: Full support  
- **Safari**: Full support
- **Edge**: Full support
- **Mobile Browsers**: Touch-enabled support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🎯 Future Features

- [ ] Multiplayer support
- [ ] Vehicle customization
- [ ] Different game modes
- [ ] Weather system
- [ ] Sound effects and music
- [ ] Leaderboards
- [ ] Achievement system
- [ ] Enhanced physics integration

---

**Built with ❤️ using React, Three.js, and TypeScript**
