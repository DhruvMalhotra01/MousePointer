
import { useState } from 'react';
import { User, Mail, Lock, UserPlus, LogIn } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  lastLogin: string;
  location?: string;
  riskScore: number;
}

interface AuthSystemProps {
  onAuthChange: (user: User | null) => void;
  currentUser: User | null;
}

export const AuthSystem = ({ onAuthChange, currentUser }: AuthSystemProps) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));

      const userData: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: formData.email,
        name: formData.name || formData.email.split('@')[0],
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        riskScore: Math.random() * 20 // Low risk for demo
      };

      // Store in localStorage (in production, this would be handled by backend)
      const users = JSON.parse(localStorage.getItem('pointerguard_users') || '[]');
      
      if (isLogin) {
        const existingUser = users.find((u: User) => u.email === formData.email);
        if (existingUser) {
          existingUser.lastLogin = new Date().toISOString();
          localStorage.setItem('pointerguard_users', JSON.stringify(users));
          localStorage.setItem('pointerguard_current_user', JSON.stringify(existingUser));
          onAuthChange(existingUser);
        } else {
          throw new Error('User not found');
        }
      } else {
        users.push(userData);
        localStorage.setItem('pointerguard_users', JSON.stringify(users));
        localStorage.setItem('pointerguard_current_user', JSON.stringify(userData));
        onAuthChange(userData);
      }

      setFormData({ email: '', password: '', name: '' });
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('pointerguard_current_user');
    onAuthChange(null);
  };

  if (currentUser) {
    return (
      <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-white">
            <span className="flex items-center space-x-2">
              <User className="h-5 w-5 text-cyan-400" />
              <span>User Profile</span>
            </span>
            <Badge variant="outline" className="border-green-500/50 text-green-400">
              Authenticated
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Name:</span>
              <span className="text-white">{currentUser.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Email:</span>
              <span className="text-cyan-400">{currentUser.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Risk Score:</span>
              <span className={currentUser.riskScore < 30 ? 'text-green-400' : 'text-yellow-400'}>
                {currentUser.riskScore.toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Last Login:</span>
              <span className="text-slate-300">
                {new Date(currentUser.lastLogin).toLocaleTimeString()}
              </span>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700"
          >
            Logout
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-800/50 border-slate-700/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-white">
          <span className="flex items-center space-x-2">
            <Lock className="h-5 w-5 text-cyan-400" />
            <span>{isLogin ? 'Login' : 'Sign Up'}</span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsLogin(!isLogin)}
            className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-2">
              <label className="text-sm text-slate-300">Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none"
                  placeholder="Enter your name"
                  required={!isLogin}
                />
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm text-slate-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-slate-300">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full bg-slate-700/50 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:border-cyan-500 focus:outline-none"
                placeholder="Enter your password"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
          >
            {loading ? (
              'Processing...'
            ) : (
              <>
                {isLogin ? <LogIn className="h-4 w-4 mr-2" /> : <UserPlus className="h-4 w-4 mr-2" />}
                {isLogin ? 'Login' : 'Sign Up'}
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
