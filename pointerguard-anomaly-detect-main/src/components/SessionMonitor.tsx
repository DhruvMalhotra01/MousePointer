import { useState, useEffect } from 'react';
import { Clock, MapPin, Monitor, Wifi } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SessionData {
  sessionId: string;
  userId: string;
  startTime: Date;
  location: string;
  device: string;
  ipAddress: string;
  status: 'active' | 'suspicious' | 'blocked';
}

const SessionMonitor = () => {
  const [currentSession, setCurrentSession] = useState<SessionData>({
    sessionId: 'SES-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
    userId: 'user_' + Math.random().toString(36).substr(2, 6),
    startTime: new Date(),
    location: 'Detecting...',
    device: 'Chrome 120.0 on Windows 11',
    ipAddress: '192.168.1.' + Math.floor(Math.random() * 255),
    status: 'active'
  });

  const [sessionDuration, setSessionDuration] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSessionDuration(prev => prev + 1);
    }, 1000);

    // Update location from current user data
    const currentUser = localStorage.getItem('pointerguard_current_user');
    if (currentUser) {
      const user = JSON.parse(currentUser);
      if (user.location) {
        setCurrentSession(prev => ({
          ...prev,
          location: user.location,
          userId: user.id
        }));
      }
    }

    return () => clearInterval(interval);
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'active':
        return { color: 'text-green-400', bgColor: 'bg-green-400/20', label: 'Active' };
      case 'suspicious':
        return { color: 'text-yellow-400', bgColor: 'bg-yellow-400/20', label: 'Suspicious' };
      case 'blocked':
        return { color: 'text-red-400', bgColor: 'bg-red-400/20', label: 'Blocked' };
      default:
        return { color: 'text-slate-400', bgColor: 'bg-slate-400/20', label: 'Unknown' };
    }
  };

  const statusConfig = getStatusConfig(currentSession.status);

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-white">
          <span className="flex items-center space-x-2">
            <Monitor className="h-5 w-5 text-cyan-400" />
            <span>Current Session</span>
          </span>
          <Badge variant="outline" className={`${statusConfig.color} border-current`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${statusConfig.bgColor.replace('/20', '')} animate-pulse`}></div>
            {statusConfig.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">Session ID</span>
            <span className="font-mono text-cyan-400">{currentSession.sessionId}</span>
          </div>
          
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">User ID</span>
            <span className="font-mono text-slate-200">{currentSession.userId}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              Duration
            </span>
            <span className="font-mono text-green-400">{formatDuration(sessionDuration)}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center">
              <MapPin className="h-4 w-4 mr-1" />
              Location
            </span>
            <span className="text-slate-200">{currentSession.location}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center">
              <Monitor className="h-4 w-4 mr-1" />
              Device
            </span>
            <span className="text-slate-200 text-right max-w-[150px] truncate">{currentSession.device}</span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center">
              <Wifi className="h-4 w-4 mr-1" />
              IP Address
            </span>
            <span className="font-mono text-slate-200">{currentSession.ipAddress}</span>
          </div>
        </div>

        <div className="border-t border-slate-700 pt-4">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-3">Security Metrics</div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <div className="text-slate-400">Auth Score</div>
              <div className="text-green-400">8.7/10</div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-400">Risk Level</div>
              <div className="text-yellow-400">Low</div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-400">Failed Attempts</div>
              <div className="text-green-400">0</div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-400">Anomalies</div>
              <div className="text-cyan-400">2</div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700 pt-4">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-3">Recent Activity</div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Login successful</span>
              <span className="text-slate-500">{formatDuration(sessionDuration)} ago</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Location detected</span>
              <span className="text-slate-500">{Math.max(0, sessionDuration - 10)}s ago</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Mouse tracking started</span>
              <span className="text-slate-500">{Math.max(0, sessionDuration - 15)}s ago</span>
            </div>
            {sessionDuration > 30 && (
              <div className="flex justify-between">
                <span className="text-yellow-300">Pattern deviation detected</span>
                <span className="text-slate-500">{sessionDuration - 30}s ago</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SessionMonitor;
