import React, { useEffect, useRef, useState } from 'react';
import { Engine } from './Engine';
import { GameStats } from './game/constants';
import { Dashboard } from './components/Dashboard';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const [stats, setStats] = useState<GameStats>({ 
    speed: 0, 
    distance: 0,
    worldPos: { x: 0, y: 0, z: 0 },
    health: 100,
    score: 0,
    highScore: 0,
    driftMultiplier: 1.0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [showCollision, setShowCollision] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      const engine = new Engine(containerRef.current);
      engineRef.current = engine;
      engine.setOnUpdate((newStats) => {
        setStats(newStats);
      });

      const handleCollision = () => {
        setShowCollision(true);
        setTimeout(() => setShowCollision(false), 500);
      };

      window.addEventListener('game-collision', handleCollision);

      setTimeout(() => setIsLoading(false), 1000);

      return () => {
        window.removeEventListener('game-collision', handleCollision);
      };
    } catch (error) {
      console.error('Failed to initialize game engine:', error);
      setIsLoading(false);
    }
  }, []);

  const handleMobileControl = (key: 'up' | 'down' | 'left' | 'right' | 'drift', state: boolean) => {
    if (engineRef.current) {
      engineRef.current.setMobileControl(key, state);
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white font-sans select-none touch-none">
      {/* Game Canvas */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Collision Flash */}
      {showCollision && (
        <div className="absolute inset-0 bg-red-500/20 pointer-events-none z-10 animate-pulse flex items-center justify-center">
          <div className="text-red-500 font-black italic text-4xl md:text-6xl uppercase tracking-tighter drop-shadow-2xl">
            COLLISION!
          </div>
        </div>
      )}

      {/* HUD */}
      {!isLoading && (
        <Dashboard stats={stats} onMobileControl={handleMobileControl} />
      )}

      {/* Desktop Controls Hint */}
      {!isLoading && (
        <div className="hidden md:flex absolute top-1/2 right-8 -translate-y-1/2 flex-col space-y-4 opacity-50">
          <div className="flex flex-col items-end">
            <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Accelerate</div>
            <div className="w-10 h-10 border border-white/20 rounded flex items-center justify-center font-bold">W</div>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Steer</div>
            <div className="flex gap-2">
              <div className="w-10 h-10 border border-white/20 rounded flex items-center justify-center font-bold">A</div>
              <div className="w-10 h-10 border border-white/20 rounded flex items-center justify-center font-bold">D</div>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <div className="text-[10px] uppercase font-bold text-zinc-500 mb-1">Drift</div>
            <div className="w-24 h-10 border border-white/20 rounded flex items-center justify-center font-bold text-xs">SPACE</div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-50">
          <div className="w-12 h-12 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
          <div className="text-xs font-mono uppercase tracking-[0.5em] animate-pulse">Initializing Engine</div>
        </div>
      )}
    </div>
  );
}
