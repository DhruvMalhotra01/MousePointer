
import { useState } from 'react';
import { TrendingUp, TrendingDown, BarChart3, PieChart, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const AnalyticsDashboard = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  // Mock data for demonstration
  const analyticsData = {
    '24h': {
      totalSessions: 1247,
      fraudDetected: 23,
      accuracy: 97.8,
      avgResponseTime: 1.2,
      topThreats: [
        { type: 'Bot Activity', count: 12, percentage: 52 },
        { type: 'Unusual Speed', count: 8, percentage: 35 },
        { type: 'Pattern Anomaly', count: 3, percentage: 13 }
      ],
      hourlyData: Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        sessions: Math.floor(Math.random() * 100) + 20,
        threats: Math.floor(Math.random() * 10),
        accuracy: 95 + Math.random() * 5
      }))
    }
  };

  const data = analyticsData[selectedTimeframe as keyof typeof analyticsData];

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-white">
          <BarChart3 className="h-5 w-5 text-cyan-400" />
          <span>Analytics Dashboard</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-slate-700/50">
            <TabsTrigger value="overview" className="data-[state=active]:bg-cyan-600">Overview</TabsTrigger>
            <TabsTrigger value="threats" className="data-[state=active]:bg-cyan-600">Threats</TabsTrigger>
            <TabsTrigger value="patterns" className="data-[state=active]:bg-cyan-600">Patterns</TabsTrigger>
            <TabsTrigger value="performance" className="data-[state=active]:bg-cyan-600">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-700/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-slate-400">Total Sessions</div>
                  <TrendingUp className="h-4 w-4 text-green-400" />
                </div>
                <div className="text-2xl font-bold text-white">{data.totalSessions.toLocaleString()}</div>
                <div className="text-xs text-green-400">+12% vs yesterday</div>
              </div>

              <div className="bg-slate-700/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-slate-400">Fraud Detected</div>
                  <TrendingDown className="h-4 w-4 text-red-400" />
                </div>
                <div className="text-2xl font-bold text-red-400">{data.fraudDetected}</div>
                <div className="text-xs text-red-400">-5% vs yesterday</div>
              </div>

              <div className="bg-slate-700/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-slate-400">Accuracy</div>
                  <Activity className="h-4 w-4 text-green-400" />
                </div>
                <div className="text-2xl font-bold text-green-400">{data.accuracy}%</div>
                <div className="text-xs text-green-400">+0.3% vs yesterday</div>
              </div>

              <div className="bg-slate-700/30 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-slate-400">Avg Response</div>
                  <TrendingUp className="h-4 w-4 text-cyan-400" />
                </div>
                <div className="text-2xl font-bold text-cyan-400">{data.avgResponseTime}ms</div>
                <div className="text-xs text-cyan-400">-0.2ms vs yesterday</div>
              </div>
            </div>

            {/* Hourly Chart Simulation */}
            <div className="bg-slate-700/30 rounded-lg p-6">
              <div className="text-lg font-semibold text-white mb-4">24-Hour Activity</div>
              <div className="grid grid-cols-12 gap-1 h-32">
                {data.hourlyData.map((hour, index) => (
                  <div key={index} className="flex flex-col justify-end space-y-1">
                    <div 
                      className="bg-cyan-400/60 rounded-sm transition-all duration-300 hover:bg-cyan-400"
                      style={{ height: `${(hour.sessions / 120) * 100}%` }}
                      title={`${hour.hour}:00 - ${hour.sessions} sessions`}
                    ></div>
                    <div className="text-xs text-slate-400 text-center">{hour.hour}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-4 text-xs text-slate-400">
                <span>Sessions per hour</span>
                <span>Peak: 14:00 (118 sessions)</span>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="threats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Threat Types */}
              <div className="bg-slate-700/30 rounded-lg p-6">
                <div className="text-lg font-semibold text-white mb-4">Threat Distribution</div>
                <div className="space-y-4">
                  {data.topThreats.map((threat, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-300">{threat.type}</span>
                        <span className="text-slate-400">{threat.count} incidents</span>
                      </div>
                      <div className="w-full bg-slate-600 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-red-500 to-orange-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${threat.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent Threats */}
              <div className="bg-slate-700/30 rounded-lg p-6">
                <div className="text-lg font-semibold text-white mb-4">Recent Detections</div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center p-2 bg-red-500/10 rounded">
                    <span className="text-red-400">Critical: Bot detected</span>
                    <span className="text-slate-400">2min ago</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-yellow-500/10 rounded">
                    <span className="text-yellow-400">Medium: Fast movement</span>
                    <span className="text-slate-400">5min ago</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-orange-500/10 rounded">
                    <span className="text-orange-400">High: Pattern anomaly</span>
                    <span className="text-slate-400">8min ago</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-yellow-500/10 rounded">
                    <span className="text-yellow-400">Medium: Unusual clicks</span>
                    <span className="text-slate-400">12min ago</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="patterns" className="space-y-6">
            <div className="bg-slate-700/30 rounded-lg p-6">
              <div className="text-lg font-semibold text-white mb-4">Behavioral Patterns</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-slate-600/30 rounded-lg">
                  <div className="text-2xl font-bold text-cyan-400">847ms</div>
                  <div className="text-sm text-slate-400">Avg Click Interval</div>
                </div>
                <div className="text-center p-4 bg-slate-600/30 rounded-lg">
                  <div className="text-2xl font-bold text-green-400">2.3px/ms</div>
                  <div className="text-sm text-slate-400">Avg Movement Speed</div>
                </div>
                <div className="text-center p-4 bg-slate-600/30 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-400">12°</div>
                  <div className="text-sm text-slate-400">Avg Direction Change</div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-700/30 rounded-lg p-6">
                <div className="text-lg font-semibold text-white mb-4">System Performance</div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">CPU Usage</span>
                    <span className="text-green-400">23%</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-2">
                    <div className="bg-green-400 h-2 rounded-full" style={{ width: '23%' }}></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">Memory Usage</span>
                    <span className="text-yellow-400">67%</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-2">
                    <div className="bg-yellow-400 h-2 rounded-full" style={{ width: '67%' }}></div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-300">AI Model Load</span>
                    <span className="text-cyan-400">45%</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-2">
                    <div className="bg-cyan-400 h-2 rounded-full" style={{ width: '45%' }}></div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-700/30 rounded-lg p-6">
                <div className="text-lg font-semibold text-white mb-4">Model Metrics</div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Training Accuracy</span>
                    <span className="text-green-400">98.7%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Validation Score</span>
                    <span className="text-green-400">96.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">False Positives</span>
                    <span className="text-yellow-400">2.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">False Negatives</span>
                    <span className="text-red-400">1.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Model Version</span>
                    <span className="text-cyan-400">v2.1.4</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-300">Last Updated</span>
                    <span className="text-slate-400">2 hours ago</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default AnalyticsDashboard;
