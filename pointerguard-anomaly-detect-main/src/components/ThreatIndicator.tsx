
import { Shield, AlertTriangle, AlertCircle, Skull } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ThreatIndicatorProps {
  level: 'low' | 'medium' | 'high' | 'critical';
}

const ThreatIndicator = ({ level }: ThreatIndicatorProps) => {
  const threatConfig = {
    low: {
      icon: Shield,
      color: 'text-green-400',
      bgColor: 'bg-green-400/20',
      borderColor: 'border-green-400/50',
      label: 'Secure',
      description: 'Normal behavior detected',
      percentage: 15
    },
    medium: {
      icon: AlertTriangle,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/20',
      borderColor: 'border-yellow-400/50',
      label: 'Caution',
      description: 'Unusual patterns detected',
      percentage: 45
    },
    high: {
      icon: AlertCircle,
      color: 'text-orange-400',
      bgColor: 'bg-orange-400/20',
      borderColor: 'border-orange-400/50',
      label: 'Warning',
      description: 'Suspicious activity detected',
      percentage: 75
    },
    critical: {
      icon: Skull,
      color: 'text-red-400',
      bgColor: 'bg-red-400/20',
      borderColor: 'border-red-400/50',
      label: 'Critical',
      description: 'Potential fraud detected',
      percentage: 95
    }
  };

  const config = threatConfig[level];
  const Icon = config.icon;

  return (
    <Card className={`bg-slate-800/50 backdrop-blur-sm ${config.borderColor} border-2 transition-all duration-500`}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-white">
          <span>Threat Level</span>
          <Badge variant="outline" className={`${config.borderColor} ${config.color}`}>
            {config.label}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Threat Icon with Animation */}
        <div className="flex items-center justify-center">
          <div className={`relative p-6 rounded-full ${config.bgColor} ${level === 'critical' ? 'animate-pulse' : ''}`}>
            <Icon className={`h-12 w-12 ${config.color}`} />
            {level === 'critical' && (
              <div className="absolute inset-0 rounded-full bg-red-400/30 animate-ping"></div>
            )}
          </div>
        </div>

        {/* Threat Percentage */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-400">Risk Assessment</span>
            <span className={config.color}>{config.percentage}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full ${config.bgColor.replace('/20', '')} transition-all duration-1000 ease-out`}
              style={{ width: `${config.percentage}%` }}
            ></div>
          </div>
        </div>

        {/* Description */}
        <div className="text-center">
          <p className="text-sm text-slate-300">{config.description}</p>
        </div>

        {/* AI Confidence */}
        <div className="space-y-3">
          <div className="text-xs text-slate-400 uppercase tracking-wider">AI Analysis</div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <div className="text-slate-400">Pattern Match</div>
              <div className={config.color}>
                {level === 'low' ? '98.2%' : level === 'medium' ? '76.5%' : level === 'high' ? '45.3%' : '12.1%'}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-400">Confidence</div>
              <div className={config.color}>
                {level === 'low' ? 'High' : level === 'medium' ? 'Medium' : level === 'high' ? 'Low' : 'Critical'}
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Actions */}
        {(level === 'high' || level === 'critical') && (
          <div className="mt-4 p-3 bg-slate-700/50 rounded-lg">
            <div className="text-xs text-slate-400 uppercase tracking-wider mb-2">Recommended Actions</div>
            <ul className="text-xs space-y-1">
              {level === 'high' && (
                <>
                  <li className="text-orange-400">• Increase monitoring frequency</li>
                  <li className="text-orange-400">• Request additional verification</li>
                </>
              )}
              {level === 'critical' && (
                <>
                  <li className="text-red-400">• Immediately suspend session</li>
                  <li className="text-red-400">• Notify security team</li>
                  <li className="text-red-400">• Require re-authentication</li>
                </>
              )}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ThreatIndicator;
