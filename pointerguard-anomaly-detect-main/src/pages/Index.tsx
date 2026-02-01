import { useState, useEffect } from 'react';
import { Shield, Activity, Users, AlertTriangle, Eye, Zap, Bot } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import AdvancedMouseTracker from '@/components/AdvancedMouseTracker';
import BotDetector from '@/components/BotDetector';
import ThreatIndicator from '@/components/ThreatIndicator';
import SessionMonitor from '@/components/SessionMonitor';
import AnalyticsDashboard from '@/components/AnalyticsDashboard';
import { AuthSystem } from '@/components/AuthSystem';
import { LocationTracker } from '@/components/LocationTracker';
import { DataExport } from '@/components/DataExport';

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  lastLogin: string;
  location?: string;
  riskScore: number;
}

const Index = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [threatLevel, setThreatLevel] = useState<'low' | 'medium' | 'high' | 'critical'>('low');
  const [isBotDetected, setIsBotDetected] = useState(false);
  const [botConfidence, setBotConfidence] = useState(0);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userLocation, setUserLocation] = useState<any>(null);
  const [sessionData, setSessionData] = useState({
    activeUsers: 1247,
    suspiciousActivity: 23,
    blockedAttempts: 7,
    accuracy: 97.8,
    botsDetected: 12
  });

  // Load user from localStorage on component mount
  useEffect(() => {
    const savedUser = localStorage.getItem('pointerguard_current_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const handleStartTracking = () => {
    if (!currentUser) {
      alert('Please login first to start tracking');
      return;
    }
    setIsTracking(!isTracking);
  };

  const handleBotDetection = (isBot: boolean, confidence: number) => {
    setIsBotDetected(isBot);
    setBotConfidence(confidence);
    
    // Update threat level based on bot detection
    if (isBot && confidence > 80) {
      setThreatLevel('critical');
    } else if (isBot && confidence > 50) {
      setThreatLevel('high');
    } else if (confidence > 30) {
      setThreatLevel('medium');
    } else {
      setThreatLevel('low');
    }
  };

  const handleAdvancedAnalysis = (analysis: any) => {
    // Update threat level based on advanced analysis
    if (analysis.botLikelihood > 70) {
      setThreatLevel('critical');
    } else if (analysis.botLikelihood > 50) {
      setThreatLevel('high');
    } else if (analysis.botLikelihood > 25) {
      setThreatLevel('medium');
    } else {
      setThreatLevel('low');
    }
  };

  const handleLocationUpdate = (location: any) => {
    setUserLocation(location);
    
    // Update user location in localStorage
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        location: `${location.city}, ${location.country}`
      };
      setCurrentUser(updatedUser);
      localStorage.setItem('pointerguard_current_user', JSON.stringify(updatedUser));
      
      // Update users array
      const users = JSON.parse(localStorage.getItem('pointerguard_users') || '[]');
      const userIndex = users.findIndex((u: User) => u.id === currentUser.id);
      if (userIndex !== -1) {
        users[userIndex] = updatedUser;
        localStorage.setItem('pointerguard_users', JSON.stringify(users));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 text-white overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(14,165,233,0.1),transparent_50%)]"></div>
        {[...Array(25)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400/20 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-blue-800/30 backdrop-blur-sm bg-slate-900/50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Shield className="h-8 w-8 text-cyan-400" />
                  <div className="absolute inset-0 bg-cyan-400/20 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                    PointerGuard Pro
                  </h1>
                  <p className="text-sm text-slate-400">Advanced Bot Detection & Fraud Prevention</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Badge variant="outline" className="border-green-500/50 text-green-400">
                  <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                  AI System Active
                </Badge>
                {currentUser && (
                  <Badge variant="outline" className="border-cyan-500/50 text-cyan-400">
                    Welcome, {currentUser.name}
                  </Badge>
                )}
                {isBotDetected && (
                  <Badge variant="outline" className="border-red-500/50 text-red-400 animate-pulse">
                    <Bot className="h-3 w-3 mr-1" />
                    Bot Alert
                  </Badge>
                )}
                <Button
                  onClick={handleStartTracking}
                  className={`${isTracking ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700'} transition-all duration-300`}
                  disabled={!currentUser}
                >
                  {isTracking ? (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Stop Analysis
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      Start Analysis
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Dashboard */}
        <main className="container mx-auto px-6 py-8">
          {/* Status Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Active Users</CardTitle>
                <Users className="h-4 w-4 text-cyan-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{sessionData.activeUsers.toLocaleString()}</div>
                <p className="text-xs text-green-400">+12% from last hour</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Bots Detected</CardTitle>
                <Bot className="h-4 w-4 text-red-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-400">{sessionData.botsDetected}</div>
                <p className="text-xs text-red-400">+3 in last 10 min</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Suspicious Activity</CardTitle>
                <AlertTriangle className="h-4 w-4 text-yellow-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-400">{sessionData.suspiciousActivity}</div>
                <p className="text-xs text-yellow-400">+5 in last 10 min</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Blocked Attempts</CardTitle>
                <Shield className="h-4 w-4 text-red-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-400">{sessionData.blockedAttempts}</div>
                <p className="text-xs text-red-400">Last: 2 min ago</p>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-slate-300">Detection Accuracy</CardTitle>
                <Activity className="h-4 w-4 text-green-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-400">{sessionData.accuracy}%</div>
                <p className="text-xs text-green-400">AI confidence</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Advanced Mouse Tracking Area */}
            <div className="lg:col-span-2">
              <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm h-[500px]">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-white">
                    <Activity className="h-5 w-5 text-cyan-400" />
                    <span>Advanced Behavioral Analysis</span>
                    {isTracking && (
                      <Badge variant="outline" className="border-green-500/50 text-green-400 ml-auto">
                        <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                        Analyzing
                      </Badge>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-full p-0">
                  <AdvancedMouseTracker 
                    isActive={isTracking} 
                    onAnalysisUpdate={handleAdvancedAnalysis}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Authentication & Bot Detection Panel */}
            <div className="space-y-6">
              <AuthSystem onAuthChange={setCurrentUser} currentUser={currentUser} />
              <BotDetector isActive={isTracking} onDetectionResult={handleBotDetection} />
            </div>
          </div>

          {/* Secondary Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Threat Indicator */}
            <div>
              <ThreatIndicator level={threatLevel} />
            </div>

            {/* Location Tracker */}
            <div>
              <LocationTracker onLocationUpdate={handleLocationUpdate} />
            </div>

            {/* Session Monitor */}
            <div>
              <SessionMonitor />
            </div>

            {/* Data Export */}
            <div>
              <DataExport userData={[]} sessionData={[]} behaviorData={[]} />
            </div>
          </div>

          {/* Analytics Dashboard */}
          <div className="mt-8">
            <AnalyticsDashboard />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Index;
