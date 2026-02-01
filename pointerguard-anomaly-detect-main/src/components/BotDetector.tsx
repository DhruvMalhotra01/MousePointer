import { useState, useEffect, useRef } from 'react';
import { Shield, AlertTriangle, Bot, User } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface BotDetectionMetrics {
  mouseLinearity: number;
  clickTiming: number;
  movementEntropy: number;
  humanScore: number;
  confidence: number;
}

interface BotDetectorProps {
  isActive: boolean;
  onDetectionResult: (isBot: boolean, confidence: number) => void;
}

const BotDetector = ({ isActive, onDetectionResult }: BotDetectorProps) => {
  const [metrics, setMetrics] = useState<BotDetectionMetrics>({
    mouseLinearity: 0,
    clickTiming: 0,
    movementEntropy: 0,
    humanScore: 100,
    confidence: 0
  });

  const mouseDataRef = useRef<Array<{x: number, y: number, timestamp: number}>>([]);
  const clickTimesRef = useRef<number[]>([]);
  const keystrokeTimesRef = useRef<number[]>([]);
  const intervalRef = useRef<NodeJS.Timeout>();

  // Advanced bot detection algorithms
  const calculateMouseLinearity = (positions: Array<{x: number, y: number}>) => {
    if (positions.length < 3) return 0;
    
    let linearCount = 0;
    for (let i = 2; i < positions.length; i++) {
      const p1 = positions[i-2];
      const p2 = positions[i-1];
      const p3 = positions[i];
      
      // Calculate if three points are collinear (bot-like behavior)
      const slope1 = (p2.y - p1.y) / (p2.x - p1.x);
      const slope2 = (p3.y - p2.y) / (p3.x - p2.x);
      
      if (Math.abs(slope1 - slope2) < 0.1) {
        linearCount++;
      }
    }
    
    return (linearCount / (positions.length - 2)) * 100;
  };

  const calculateClickTiming = (clickTimes: number[]) => {
    if (clickTimes.length < 3) return 0;
    
    const intervals = [];
    for (let i = 1; i < clickTimes.length; i++) {
      intervals.push(clickTimes[i] - clickTimes[i-1]);
    }
    
    // Calculate variance in click timing (bots have low variance)
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - mean, 2), 0) / intervals.length;
    
    // Low variance indicates bot behavior
    return variance < 50 ? 100 : Math.max(0, 100 - variance / 10);
  };

  const calculateMovementEntropy = (positions: Array<{x: number, y: number}>) => {
    if (positions.length < 10) return 0;
    
    // Calculate direction changes (humans have more entropy)
    let directionChanges = 0;
    for (let i = 2; i < positions.length; i++) {
      const angle1 = Math.atan2(positions[i-1].y - positions[i-2].y, positions[i-1].x - positions[i-2].x);
      const angle2 = Math.atan2(positions[i].y - positions[i-1].y, positions[i].x - positions[i-1].x);
      
      const angleDiff = Math.abs(angle1 - angle2);
      if (angleDiff > 0.5) {
        directionChanges++;
      }
    }
    
    const entropy = directionChanges / (positions.length - 2);
    return entropy < 0.1 ? 100 : Math.max(0, 100 - entropy * 200);
  };

  useEffect(() => {
    if (!isActive) return;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      mouseDataRef.current.push({
        x: e.clientX,
        y: e.clientY,
        timestamp: now
      });

      // Keep only last 100 positions
      if (mouseDataRef.current.length > 100) {
        mouseDataRef.current = mouseDataRef.current.slice(-100);
      }
    };

    const handleClick = () => {
      clickTimesRef.current.push(Date.now());
      if (clickTimesRef.current.length > 20) {
        clickTimesRef.current = clickTimesRef.current.slice(-20);
      }
    };

    const handleKeypress = () => {
      keystrokeTimesRef.current.push(Date.now());
      if (keystrokeTimesRef.current.length > 50) {
        keystrokeTimesRef.current = keystrokeTimesRef.current.slice(-50);
      }
    };

    // Analysis interval
    intervalRef.current = setInterval(() => {
      if (mouseDataRef.current.length < 10) return;

      const linearity = calculateMouseLinearity(mouseDataRef.current);
      const clickTiming = calculateClickTiming(clickTimesRef.current);
      const entropy = calculateMovementEntropy(mouseDataRef.current);

      // Calculate human score (lower = more bot-like)
      const humanScore = Math.max(0, 100 - (linearity * 0.4 + clickTiming * 0.4 + entropy * 0.2));
      const confidence = Math.min(100, mouseDataRef.current.length * 2);

      const newMetrics = {
        mouseLinearity: linearity,
        clickTiming: clickTiming,
        movementEntropy: entropy,
        humanScore: humanScore,
        confidence: confidence
      };

      setMetrics(newMetrics);
      onDetectionResult(humanScore < 30, confidence);
    }, 2000);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('click', handleClick);
    document.addEventListener('keypress', handleKeypress);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keypress', handleKeypress);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, onDetectionResult]);

  const getBotProbability = () => {
    return Math.max(0, 100 - metrics.humanScore);
  };

  const getDetectionStatus = () => {
    const botProb = getBotProbability();
    if (botProb > 70) return { status: 'Bot Detected', color: 'text-red-400', icon: Bot };
    if (botProb > 40) return { status: 'Suspicious', color: 'text-yellow-400', icon: AlertTriangle };
    return { status: 'Human Verified', color: 'text-green-400', icon: User };
  };

  const detection = getDetectionStatus();
  const Icon = detection.icon;

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-white">
          <span className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-cyan-400" />
            <span>Bot Detection Engine</span>
          </span>
          <Badge variant="outline" className={`${detection.color} border-current`}>
            <Icon className="h-3 w-3 mr-1" />
            {detection.status}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Human Score Display */}
        <div className="text-center">
          <div className="text-3xl font-bold mb-2">
            <span className={metrics.humanScore > 70 ? 'text-green-400' : metrics.humanScore > 40 ? 'text-yellow-400' : 'text-red-400'}>
              {metrics.humanScore.toFixed(1)}%
            </span>
          </div>
          <div className="text-sm text-slate-400">Human Likelihood Score</div>
          <div className="w-full bg-slate-700 rounded-full h-3 mt-2">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                metrics.humanScore > 70 ? 'bg-green-400' : 
                metrics.humanScore > 40 ? 'bg-yellow-400' : 'bg-red-400'
              }`}
              style={{ width: `${metrics.humanScore}%` }}
            ></div>
          </div>
        </div>

        {/* Detection Metrics */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Mouse Linearity</span>
              <span className={metrics.mouseLinearity > 50 ? 'text-red-400' : 'text-green-400'}>
                {metrics.mouseLinearity.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1">
              <div 
                className={`h-1 rounded-full ${metrics.mouseLinearity > 50 ? 'bg-red-400' : 'bg-green-400'}`}
                style={{ width: `${metrics.mouseLinearity}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Click Pattern</span>
              <span className={metrics.clickTiming > 50 ? 'text-red-400' : 'text-green-400'}>
                {metrics.clickTiming.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1">
              <div 
                className={`h-1 rounded-full ${metrics.clickTiming > 50 ? 'bg-red-400' : 'bg-green-400'}`}
                style={{ width: `${metrics.clickTiming}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Movement Entropy</span>
              <span className={metrics.movementEntropy > 50 ? 'text-red-400' : 'text-green-400'}>
                {metrics.movementEntropy.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1">
              <div 
                className={`h-1 rounded-full ${metrics.movementEntropy > 50 ? 'bg-red-400' : 'bg-green-400'}`}
                style={{ width: `${metrics.movementEntropy}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Confidence</span>
              <span className="text-cyan-400">{metrics.confidence.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-1">
              <div 
                className="h-1 rounded-full bg-cyan-400"
                style={{ width: `${metrics.confidence}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Bot Detection Indicators */}
        <div className="border-t border-slate-700 pt-4">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-3">Detection Indicators</div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Perfect Lines</span>
              <span className={metrics.mouseLinearity > 30 ? 'text-red-400' : 'text-green-400'}>
                {metrics.mouseLinearity > 30 ? 'Detected' : 'Normal'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Uniform Timing</span>
              <span className={metrics.clickTiming > 40 ? 'text-red-400' : 'text-green-400'}>
                {metrics.clickTiming > 40 ? 'Detected' : 'Normal'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Low Variability</span>
              <span className={metrics.movementEntropy > 30 ? 'text-red-400' : 'text-green-400'}>
                {metrics.movementEntropy > 30 ? 'Detected' : 'Normal'}
              </span>
            </div>
          </div>
        </div>

        {/* Real-time Analysis */}
        {isActive && (
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-400">REAL-TIME ANALYSIS</span>
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
            <div className="text-xs text-slate-300">
              Bot Probability: <span className="text-red-400 font-semibold">{getBotProbability().toFixed(1)}%</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BotDetector;
