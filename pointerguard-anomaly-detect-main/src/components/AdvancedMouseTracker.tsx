
import { useEffect, useRef, useState } from 'react';
import { Card } from "@/components/ui/card";

interface MousePosition {
  x: number;
  y: number;
  timestamp: number;
  speed: number;
  acceleration: number;
  pressure: number;
}

interface AdvancedMouseTrackerProps {
  isActive: boolean;
  onAnalysisUpdate: (analysis: any) => void;
}

const AdvancedMouseTracker = ({ isActive, onAnalysisUpdate }: AdvancedMouseTrackerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mouseData, setMouseData] = useState<MousePosition[]>([]);
  const [analysisResults, setAnalysisResults] = useState({
    avgSpeed: 0,
    speedVariance: 0,
    directionChanges: 0,
    pauseCount: 0,
    smoothness: 0,
    botLikelihood: 0
  });

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let lastPosition: MousePosition | null = null;
    let animationId: number;

    const calculateAdvancedMetrics = (positions: MousePosition[]) => {
      if (positions.length < 10) return;

      // Speed calculations
      const speeds = positions.map(p => p.speed).filter(s => s > 0);
      const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
      const speedVariance = speeds.reduce((sum, speed) => sum + Math.pow(speed - avgSpeed, 2), 0) / speeds.length;

      // Direction change analysis
      let directionChanges = 0;
      let pauseCount = 0;
      let totalSmoothness = 0;

      for (let i = 2; i < positions.length; i++) {
        const prev = positions[i - 2];
        const curr = positions[i - 1];
        const next = positions[i];

        // Calculate direction vectors
        const dir1 = Math.atan2(curr.y - prev.y, curr.x - prev.x);
        const dir2 = Math.atan2(next.y - curr.y, next.x - curr.x);
        
        // Check for direction changes
        const angleDiff = Math.abs(dir1 - dir2);
        if (angleDiff > Math.PI / 4) { // 45 degree threshold
          directionChanges++;
        }

        // Check for pauses (very low speed)
        if (curr.speed < 0.5) {
          pauseCount++;
        }

        // Calculate smoothness (acceleration consistency)
        const accelDiff = Math.abs(curr.acceleration - prev.acceleration);
        totalSmoothness += accelDiff;
      }

      const smoothness = totalSmoothness / (positions.length - 2);
      
      // Bot likelihood calculation based on multiple factors
      let botScore = 0;
      
      // Very consistent speed indicates bot
      if (speedVariance < 0.5) botScore += 30;
      
      // Too few direction changes indicates bot
      if (directionChanges < positions.length * 0.1) botScore += 25;
      
      // Perfect smoothness indicates bot
      if (smoothness < 1) botScore += 20;
      
      // No pauses indicates bot
      if (pauseCount === 0 && positions.length > 50) botScore += 25;

      const results = {
        avgSpeed: avgSpeed,
        speedVariance: speedVariance,
        directionChanges: directionChanges,
        pauseCount: pauseCount,
        smoothness: smoothness,
        botLikelihood: Math.min(100, botScore)
      };

      setAnalysisResults(results);
      onAnalysisUpdate(results);
    };

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const timestamp = Date.now();

      let speed = 0;
      let acceleration = 0;
      let pressure = 0.5; // Default pressure

      if (lastPosition) {
        const distance = Math.sqrt(Math.pow(x - lastPosition.x, 2) + Math.pow(y - lastPosition.y, 2));
        const timeDiff = timestamp - lastPosition.timestamp;
        speed = timeDiff > 0 ? distance / timeDiff : 0;
        
        // Calculate acceleration
        acceleration = speed - lastPosition.speed;
      }

      const newPosition: MousePosition = { x, y, timestamp, speed, acceleration, pressure };
      
      setMouseData(prev => {
        const updated = [...prev, newPosition].slice(-200); // Keep last 200 positions
        calculateAdvancedMetrics(updated);
        return updated;
      });

      lastPosition = newPosition;
    };

    const animate = () => {
      if (!ctx) return;

      // Clear with fade effect
      ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw enhanced grid
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 30) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // Draw mouse trail with enhanced visualization
      if (mouseData.length > 1) {
        for (let i = 1; i < mouseData.length; i++) {
          const curr = mouseData[i];
          const prev = mouseData[i - 1];
          
          const opacity = (i / mouseData.length) * 0.9;
          const speed = curr.speed;
          const acceleration = curr.acceleration;
          
          // Color based on speed and acceleration
          let color = `rgba(34, 197, 94, ${opacity})`; // Green for normal
          if (speed > 5) color = `rgba(251, 191, 36, ${opacity})`; // Yellow for fast
          if (speed > 10) color = `rgba(239, 68, 68, ${opacity})`; // Red for very fast
          if (Math.abs(acceleration) > 2) color = `rgba(168, 85, 247, ${opacity})`; // Purple for high acceleration
          
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.min(Math.max(speed / 3 + 1, 1), 6);
          ctx.lineCap = 'round';
          
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();

          // Draw acceleration indicators
          if (Math.abs(acceleration) > 3) {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(curr.x, curr.y, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          // Draw bot-like movement indicators
          if (speed > 0 && speed < 0.5) { // Unusual pause
            ctx.fillStyle = `rgba(239, 68, 68, ${opacity})`;
            ctx.beginPath();
            ctx.arc(curr.x, curr.y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      animationId = requestAnimationFrame(animate);
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    animate();

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationId);
    };
  }, [isActive, onAnalysisUpdate]);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  return (
    <div className="h-full relative">
      <canvas
        ref={canvasRef}
        className="w-full h-full bg-slate-900/50 rounded-lg cursor-crosshair"
        style={{ minHeight: '400px' }}
      />
      
      {isActive && (
        <div className="absolute top-4 right-4 bg-slate-800/90 backdrop-blur-sm rounded-lg p-4 space-y-2 min-w-[200px]">
          <div className="text-xs text-slate-300 font-semibold">Advanced Analysis</div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Avg Speed:</span>
              <span className="text-cyan-400">{analysisResults.avgSpeed.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Speed Variance:</span>
              <span className={analysisResults.speedVariance < 1 ? 'text-red-400' : 'text-green-400'}>
                {analysisResults.speedVariance.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Direction Changes:</span>
              <span className="text-yellow-400">{analysisResults.directionChanges}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Pauses:</span>
              <span className="text-purple-400">{analysisResults.pauseCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Smoothness:</span>
              <span className={analysisResults.smoothness < 1 ? 'text-red-400' : 'text-green-400'}>
                {analysisResults.smoothness.toFixed(2)}
              </span>
            </div>
            <div className="border-t border-slate-600 pt-2 mt-2">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Bot Risk:</span>
                <span className={`${analysisResults.botLikelihood > 60 ? 'text-red-400' : analysisResults.botLikelihood > 30 ? 'text-yellow-400' : 'text-green-400'}`}>
                  {analysisResults.botLikelihood.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 rounded-lg">
          <div className="text-center space-y-2">
            <div className="text-slate-400">Advanced tracking ready</div>
            <div className="text-xs text-slate-500">Move mouse for behavioral analysis</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedMouseTracker;
