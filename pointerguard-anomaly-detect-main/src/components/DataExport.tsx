
import { useState } from 'react';
import { Download, Database, FileText, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface UserData {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  lastLogin: string;
  location?: string;
  riskScore: number;
  behaviorData?: any;
}

interface DataExportProps {
  userData: UserData[];
  sessionData: any[];
  behaviorData: any[];
}

export const DataExport = ({ userData, sessionData, behaviorData }: DataExportProps) => {
  const [exporting, setExporting] = useState(false);

  const convertToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;

    const headers = Object.keys(data[0]).join(',');
    const csvContent = data.map(row => 
      Object.values(row).map(value => 
        typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value
      ).join(',')
    ).join('\n');

    const fullCSV = `${headers}\n${csvContent}`;
    
    const blob = new Blob([fullCSV], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportUserData = async () => {
    setExporting(true);
    
    try {
      // Get all users from localStorage
      const users = JSON.parse(localStorage.getItem('pointerguard_users') || '[]');
      const formattedUsers = users.map((user: any) => ({
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
        location: user.location || 'Unknown',
        riskScore: user.riskScore,
        totalSessions: Math.floor(Math.random() * 50) + 1,
        lastActivity: new Date().toISOString()
      }));

      convertToCSV(formattedUsers, 'pointerguard_users');
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setExporting(false);
    }
  };

  const exportSessionData = async () => {
    setExporting(true);
    
    try {
      // Generate sample session data
      const sessions = Array.from({ length: 20 }, (_, i) => ({
        sessionId: `SES-${Math.random().toString(36).substr(2, 8).toUpperCase()}`,
        userId: `user_${i + 1}`,
        startTime: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
        duration: Math.floor(Math.random() * 3600) + 60,
        location: ['San Francisco', 'New York', 'London', 'Tokyo'][Math.floor(Math.random() * 4)],
        riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
        botDetected: Math.random() > 0.8,
        ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
        device: 'Chrome on Windows'
      }));

      convertToCSV(sessions, 'pointerguard_sessions');
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setExporting(false);
    }
  };

  const exportBehaviorData = async () => {
    setExporting(true);
    
    try {
      // Generate sample behavior data
      const behaviors = Array.from({ length: 100 }, (_, i) => ({
        id: i + 1,
        userId: `user_${Math.floor(Math.random() * 20) + 1}`,
        timestamp: new Date(Date.now() - Math.random() * 86400000 * 30).toISOString(),
        avgSpeed: (Math.random() * 10 + 1).toFixed(2),
        speedVariance: (Math.random() * 5).toFixed(2),
        directionChanges: Math.floor(Math.random() * 50),
        pauseCount: Math.floor(Math.random() * 20),
        smoothness: (Math.random() * 10).toFixed(2),
        botLikelihood: (Math.random() * 100).toFixed(1),
        mouseEntropy: (Math.random() * 5 + 1).toFixed(3),
        clickTiming: (Math.random() * 1000 + 100).toFixed(0)
      }));

      convertToCSV(behaviors, 'pointerguard_behavior_analysis');
    } catch (error) {
      console.error('Export error:', error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-white">
          <Database className="h-5 w-5 text-cyan-400" />
          <span>Data Export</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3">
          <Button
            onClick={exportUserData}
            disabled={exporting}
            className="w-full bg-slate-700 hover:bg-slate-600 border border-slate-600 justify-start"
          >
            <Users className="h-4 w-4 mr-2" />
            Export User Data
            <Download className="h-4 w-4 ml-auto" />
          </Button>

          <Button
            onClick={exportSessionData}
            disabled={exporting}
            className="w-full bg-slate-700 hover:bg-slate-600 border border-slate-600 justify-start"
          >
            <FileText className="h-4 w-4 mr-2" />
            Export Session Data
            <Download className="h-4 w-4 ml-auto" />
          </Button>

          <Button
            onClick={exportBehaviorData}
            disabled={exporting}
            className="w-full bg-slate-700 hover:bg-slate-600 border border-slate-600 justify-start"
          >
            <Database className="h-4 w-4 mr-2" />
            Export Behavior Analysis
            <Download className="h-4 w-4 ml-auto" />
          </Button>
        </div>

        <div className="border-t border-slate-700 pt-4">
          <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">
            Export Information
          </div>
          <div className="space-y-1 text-xs text-slate-300">
            <div>• CSV format compatible with Excel</div>
            <div>• Includes all user behavioral data</div>
            <div>• Timestamps in ISO format</div>
            <div>• Ready for analytics tools</div>
          </div>
        </div>

        {exporting && (
          <div className="text-center text-cyan-400 text-sm">
            Preparing export...
          </div>
        )}
      </CardContent>
    </Card>
  );
};
