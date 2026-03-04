import React, { useEffect, useState } from 'react';

interface GameStats {
  speed: number;
  distance: number;
  worldPos: { x: number; y: number; z: number };
  health: number;
  score: number;
  highScore: number;
  driftMultiplier: number;
}

interface DashboardProps {
  stats: GameStats;
  onMobileControl?: (key: 'up' | 'down' | 'left' | 'right' | 'drift', state: boolean) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ stats, onMobileControl }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [rpm, setRpm] = useState(0);
  const [gear, setGear] = useState(1);

  useEffect(() => {
    setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
  }, []);

  // Simulate RPM based on speed
  useEffect(() => {
    const speedRatio = Math.min(stats.speed / 250, 1); // Updated for 250 km/h max
    const targetRpm = 1000 + speedRatio * 7000; // 1000-8000 RPM range
    setRpm(Math.round(targetRpm));
    
    // Simulate gear changes (6-speed gearbox for high speeds)
    if (stats.speed < 40) setGear(1);
    else if (stats.speed < 70) setGear(2);
    else if (stats.speed < 100) setGear(3);
    else if (stats.speed < 140) setGear(4);
    else if (stats.speed < 190) setGear(5);
    else setGear(6);
  }, [stats.speed]);

  const handleMobileControl = (key: 'up' | 'down' | 'left' | 'right' | 'drift', state: boolean) => {
    if (onMobileControl) {
      onMobileControl(key, state);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Main Dashboard */}
      <div className="absolute top-2 left-2 right-2 flex justify-between items-start">
        {/* Speedometer - Smaller on mobile */}
        <div className="relative">
          <div className="w-32 h-32 relative md:w-48 md:h-48">
            {/* Analog Speedometer */}
            <svg className="w-full h-full" viewBox="0 0 200 200">
              {/* Outer ring */}
              <circle
                cx="100" cy="100" r="90"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="2"
              />
              
              {/* Speed markings */}
              {Array.from({ length: 13 }, (_, i) => {
                const angle = -120 + (i * 240 / 12);
                const radian = (angle * Math.PI) / 180;
                const x1 = 100 + Math.cos(radian) * 75;
                const y1 = 100 + Math.sin(radian) * 75;
                const x2 = 100 + Math.cos(radian) * 85;
                const y2 = 100 + Math.sin(radian) * 85;
                
                return (
                  <line
                    key={i}
                    x1={x1} y1={y1}
                    x2={x2} y2={y2}
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth={i % 3 === 0 ? 2 : 1}
                  />
                );
              })}
              
              {/* Speed needle */}
              <line
                x1="100" y1="100"
                x2={100 + Math.cos((-120 + (stats.speed / 250) * 240) * Math.PI / 180) * 70}
                y2={100 + Math.sin((-120 + (stats.speed / 250) * 240) * Math.PI / 180) * 70}
                stroke="#ef4444"
                strokeWidth="3"
                className="transition-all duration-300"
              />
              
              {/* Center dot */}
              <circle cx="100" cy="100" r="5" fill="#ef4444" />
            </svg>
            
            {/* Digital speed display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-2xl md:text-4xl font-bold text-white">
                {Math.round(stats.speed)}
              </div>
              <div className="text-[8px] md:text-xs text-gray-400 uppercase tracking-wider">
                KM/H
              </div>
            </div>
          </div>
        </div>

        {/* Center Info - Adjusted for mobile */}
        <div className="absolute left-1/2 -translate-x-1/2 top-2 flex flex-col items-center">
          <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-lg px-2 py-1 md:px-4 md:py-2">
            <div className="text-[8px] md:text-xs text-gray-400 uppercase tracking-wider text-center">Distance</div>
            <div className="text-sm md:text-lg font-mono text-white">
              {(stats.distance / 1000).toFixed(2)} KM
            </div>
          </div>
        </div>

        {/* RPM Meter - Smaller on mobile */}
        <div className="relative">
          <div className="w-24 h-24 relative md:w-32 md:h-32">
            <svg className="w-full h-full" viewBox="0 0 130 130">
              {/* RPM arc */}
              <path
                d="M 20 110 A 50 50 0 0 1 110 110"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="8"
              />
              
              {/* RPM needle */}
              <line
                x1="65" y1="65"
                x2={65 + Math.cos((180 - (rpm / 8000) * 120) * Math.PI / 180) * 40}
                y2={65 + Math.sin((180 - (rpm / 8000) * 120) * Math.PI / 180) * 40}
                stroke="#f59e0b"
                strokeWidth="2"
                className="transition-all duration-200"
              />
            </svg>
            
            <div className="absolute inset-0 flex flex-col items-center justify-center mt-6 md:mt-8">
              <div className="text-lg md:text-2xl font-mono text-amber-500">
                {rpm}
              </div>
              <div className="text-[8px] md:text-xs text-gray-400">RPM</div>
              <div className="text-sm md:text-lg font-bold text-white mt-1">
                {gear}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="absolute bottom-20 left-2 right-2 md:bottom-4 md:left-4 md:right-4">
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-lg px-2 py-2 md:px-4 md:py-3">
          <div className="flex justify-between items-center">
            {/* Vehicle Integrity */}
            <div className="flex items-center gap-2 md:gap-3">
              <div className="text-[8px] md:text-xs text-gray-400 uppercase tracking-wider">Integrity</div>
              <div className="w-20 md:w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    stats.health < 30 ? 'bg-red-500' : 
                    stats.health < 60 ? 'bg-amber-500' : 
                    'bg-green-500'
                  }`}
                  style={{ width: `${stats.health}%` }}
                />
              </div>
              <div className="text-[10px] md:text-sm font-mono text-white">
                {Math.round(stats.health)}%
              </div>
            </div>

            {/* Score */}
            <div className="text-right">
              <div className="text-[8px] md:text-xs text-gray-400 uppercase tracking-wider">Score</div>
              <div className="text-sm md:text-xl font-mono text-white">
                {Math.floor(stats.score).toLocaleString()}
              </div>
            </div>
          </div>
          
          {/* Drift Indicator */}
          {stats.driftMultiplier > 1 && (
            <div className="mt-1 md:mt-2 text-center">
              <div className="inline-flex items-center gap-1 md:gap-2 px-2 py-1 md:px-3 md:py-1 bg-blue-500/20 border border-blue-500/40 rounded-full">
                <div className="w-1 h-1 md:w-2 md:h-2 bg-blue-400 rounded-full animate-pulse" />
                <span className="text-blue-400 text-[10px] md:text-sm font-semibold uppercase tracking-wider">
                  DRIFT x{stats.driftMultiplier.toFixed(1)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Controls - Fixed for visibility and responsiveness */}
      {isMobile && onMobileControl && (
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-auto z-50">
          {/* Steering */}
          <div className="flex gap-3">
            <button
              onTouchStart={(e) => { e.preventDefault(); handleMobileControl('left', true); }}
              onTouchEnd={(e) => { e.preventDefault(); handleMobileControl('left', false); }}
              onTouchCancel={(e) => { e.preventDefault(); handleMobileControl('left', false); }}
              className="w-20 h-20 bg-white/30 backdrop-blur-lg rounded-2xl border-2 border-white/50 flex items-center justify-center active:bg-white/60 active:scale-95 transition-all touch-manipulation"
            >
              <div className="w-0 h-0 border-t-[14px] border-t-transparent border-b-[14px] border-b-transparent border-r-[18px] border-r-white" />
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); handleMobileControl('right', true); }}
              onTouchEnd={(e) => { e.preventDefault(); handleMobileControl('right', false); }}
              onTouchCancel={(e) => { e.preventDefault(); handleMobileControl('right', false); }}
              className="w-20 h-20 bg-white/30 backdrop-blur-lg rounded-2xl border-2 border-white/50 flex items-center justify-center active:bg-white/60 active:scale-95 transition-all touch-manipulation"
            >
              <div className="w-0 h-0 border-t-[14px] border-t-transparent border-b-[14px] border-b-transparent border-l-[18px] border-l-white" />
            </button>
          </div>

          {/* Pedals */}
          <div className="flex gap-3">
            <button
              onTouchStart={(e) => { e.preventDefault(); handleMobileControl('drift', true); }}
              onTouchEnd={(e) => { e.preventDefault(); handleMobileControl('drift', false); }}
              onTouchCancel={(e) => { e.preventDefault(); handleMobileControl('drift', false); }}
              className="w-20 h-20 bg-blue-600/50 backdrop-blur-lg rounded-2xl border-2 border-blue-400/60 flex items-center justify-center active:bg-blue-500/70 active:scale-95 transition-all touch-manipulation"
            >
              <span className="text-blue-200 text-xs font-bold uppercase tracking-wider">Drift</span>
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); handleMobileControl('down', true); }}
              onTouchEnd={(e) => { e.preventDefault(); handleMobileControl('down', false); }}
              onTouchCancel={(e) => { e.preventDefault(); handleMobileControl('down', false); }}
              className="w-20 h-20 bg-red-600/50 backdrop-blur-lg rounded-2xl border-2 border-red-400/60 flex items-center justify-center active:bg-red-500/70 active:scale-95 transition-all touch-manipulation"
            >
              <span className="text-red-200 text-xs font-bold uppercase tracking-wider">Brake</span>
            </button>
            <button
              onTouchStart={(e) => { e.preventDefault(); handleMobileControl('up', true); }}
              onTouchEnd={(e) => { e.preventDefault(); handleMobileControl('up', false); }}
              onTouchCancel={(e) => { e.preventDefault(); handleMobileControl('up', false); }}
              className="w-24 h-24 bg-green-600/50 backdrop-blur-lg rounded-2xl border-2 border-green-400/60 flex items-center justify-center active:bg-green-500/70 active:scale-95 transition-all touch-manipulation"
            >
              <span className="text-green-200 text-sm font-bold uppercase tracking-wider">Gas</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
