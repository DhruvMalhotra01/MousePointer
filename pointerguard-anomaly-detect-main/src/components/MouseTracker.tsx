
import { useEffect, useRef, useState } from 'react';
import { Card } from "@/components/ui/card";

interface MousePosition {
  x: number;
  y: number;
  timestamp: number;
  speed: number;
}

interface MouseTrackerProps {
  isActive: boolean;
  onThreatLevelChange: (level: 'low' | 'medium' | 'high' | 'critical') => void;
}

const MouseTracker = ({ isActive, onThreatLevelChange }: MouseTrackerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mousePositions, setMousePositions] = useState<MousePosition[]>([]);
  const [currentStats, setCurrentStats] = useState({
    avgSpeed: 0,
    maxSpeed: 0,
    totalDistance: 0,
    suspiciousMovements: 0
  });

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let lastPosition: { x: number; y: number; timestamp: number } | null = null;

    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const timestamp = Date.now();

      let speed = 0;
      if (lastPosition) {
        const distance = Math.sqrt(
          Math.pow(x - lastPosition.x, 2) + Math.pow(y - lastPosition.y, 2)
        );
        const timeDiff = timestamp - lastPosition.timestamp;
        speed = timeDiff > 0 ? distance / timeDiff : 0;
      }

      const newPosition: MousePosition = { x, y, timestamp, speed };
      
      setMousePositions(prev => {
        const updated = [...prev, newPosition].slice(-100); // Keep last 100 positions
        
        // Calculate stats
        const speeds = updated.map(p => p.speed).filter(s => s > 0);
        const avgSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;
        const maxSpeed = Math.max(...speeds, 0);
        
        // Detect suspicious patterns
        let suspiciousCount = 0;
        if (maxSpeed > 10) suspiciousCount++; // Very fast movement
        if (avgSpeed > 5) suspiciousCount++; // Consistently fast
        
        // Detect unnatural straight lines
        if (updated.length >= 3) {
          const recent = updated.slice(-3);
          const isLinear = Math.abs(
            (recent[1].y - recent[0].y) * (recent[2].x - recent[0].x) -
            (recent[2].y - recent[0].y) * (recent[1].x - recent[0].x)
          ) < 5;
          if (isLinear && avgSpeed > 2) suspiciousCount++;
        }

        setCurrentStats({
          avgSpeed: avgSpeed,
          maxSpeed: maxSpeed,
          totalDistance: updated.reduce((total, pos, index) => {
            if (index === 0) return 0;
            const prev = updated[index - 1];
            return total + Math.sqrt(Math.pow(pos.x - prev.x, 2) + Math.pow(pos.y - prev.y, 2));
          }, 0),
          suspiciousMovements: suspiciousCount
        });

        // Update threat level based on suspicious activity
        if (suspiciousCount >= 3) {
          onThreatLevelChange('critical');
        } else if (suspiciousCount >= 2) {
          onThreatLevelChange('high');
        } else if (suspiciousCount >= 1) {
          onThreatLevelChange('medium');
        } else {
          onThreatLevelChange('low');
        }

        return updated;
      });

      lastPosition = { x, y, timestamp };
    };

    const animate = () => {
      if (!ctx) return;

      // Clear canvas with fade effect
      ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 40) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // Draw mouse trail
      if (mousePositions.length > 1) {
        for (let i = 1; i < mousePositions.length; i++) {
          const curr = mousePositions[i];
          const prev = mousePositions[i - 1];
          
          const opacity = (i / mousePositions.length) * 0.8;
          const speed = curr.speed;
          
          // Color based on speed
          let color = `rgba(34, 197, 94, ${opacity})`; // Green for normal
          if (speed > 3) color = `rgba(251, 191, 36, ${opacity})`; // Yellow for fast
          if (speed > 6) color = `rgba(239, 68, 68, ${opacity})`; // Red for very fast
          
          ctx.strokeStyle = color;
          ctx.lineWidth = Math.min(speed / 2 + 1, 5);
          ctx.lineCap = 'round';
          
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();

          // Draw speed indicators
          if (speed > 5) {
            ctx.fillStyle = color;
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
  }, [isActive, onThreatLevelChange]);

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
        <div className="absolute top-4 left-4 bg-slate-800/80 backdrop-blur-sm rounded-lg p-4 space-y-2">
          <div className="text-xs text-slate-300">Real-time Analysis</div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Avg Speed:</span>
              <span className="text-cyan-400">{currentStats.avgSpeed.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Max Speed:</span>
              <span className="text-yellow-400">{currentStats.maxSpeed.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Distance:</span>
              <span className="text-green-400">{currentStats.totalDistance.toFixed(0)}px</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Anomalies:</span>
              <span className={`${currentStats.suspiciousMovements > 2 ? 'text-red-400' : 'text-green-400'}`}>
                {currentStats.suspiciousMovements}
              </span>
            </div>
          </div>
        </div>
      )}

      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 rounded-lg">
          <div className="text-center space-y-2">
            <div className="text-slate-400">Click "Start Tracking" to begin monitoring</div>
            <div className="text-xs text-slate-500">Move your mouse to see real-time analysis</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MouseTracker;
