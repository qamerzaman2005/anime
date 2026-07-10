'use client';

import { useState } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Sparkles, LogIn, Eye, EyeOff, Star } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const particles = [
  { top: '8%', left: '12%', size: 4, color: 'bg-primary', opacity: 0.25, duration: 12, delay: 0, driftX: 25, driftY: -35 },
  { top: '15%', left: '85%', size: 3, color: 'bg-pink-500', opacity: 0.2, duration: 10, delay: 1, driftX: -20, driftY: -25 },
  { top: '72%', left: '8%', size: 5, color: 'bg-cyan-400', opacity: 0.18, duration: 14, delay: 2, driftX: 30, driftY: -40 },
  { top: '80%', left: '90%', size: 3, color: 'bg-primary', opacity: 0.22, duration: 11, delay: 0.5, driftX: -15, driftY: 20 },
  { top: '25%', left: '45%', size: 2, color: 'bg-pink-400', opacity: 0.15, duration: 13, delay: 3, driftX: 10, driftY: -50 },
  { top: '60%', left: '70%', size: 4, color: 'bg-cyan-400', opacity: 0.2, duration: 9, delay: 1.5, driftX: -25, driftY: -30 },
  { top: '40%', left: '20%', size: 3, color: 'bg-primary', opacity: 0.18, duration: 15, delay: 4, driftX: 35, driftY: -20 },
  { top: '90%', left: '55%', size: 2, color: 'bg-pink-500', opacity: 0.25, duration: 10, delay: 2.5, driftX: -10, driftY: -45 },
  { top: '5%', left: '60%', size: 3, color: 'bg-cyan-400', opacity: 0.12, duration: 12, delay: 0.8, driftX: 20, driftY: -30 },
  { top: '50%', left: '92%', size: 4, color: 'bg-primary', opacity: 0.2, duration: 11, delay: 3.5, driftX: -30, driftY: 15 },
  { top: '35%', left: '5%', size: 2, color: 'bg-pink-400', opacity: 0.15, duration: 13, delay: 1.2, driftX: 15, driftY: -35 },
  { top: '85%', left: '30%', size: 3, color: 'bg-cyan-400', opacity: 0.18, duration: 10, delay: 2.2, driftX: -20, driftY: -25 },
];

export default function LoginPage() {
  const { navigate } = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('user@aniverse.com');
  const [password, setPassword] = useState('user123');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || 'Login failed'); setLoading(false); return; }
      setUser(data.user);
      // Fetch notifications
      const sessRes = await fetch('/api/auth/session', { headers: { Authorization: `Bearer ${data.user.id}` } });
      const sessData = await sessRes.json();
      if (sessData.notifications) useAuth.getState().setNotifications(sessData.notifications);
      toast.success('Welcome back! 🎉');
      navigate({ page: 'home' });
    } catch {
      toast.error('Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-16 relative overflow-hidden">
      {/* Cyberpunk grid overlay */}
      <div className="absolute inset-0 cyber-grid pointer-events-none" />

      {/* Floating particles */}
      {particles.map((p, i) => (
        <div
          key={i}
          className={`particle ${p.color}`}
          style={{
            top: p.top,
            left: p.left,
            '--p-size': `${p.size}px`,
            '--p-opacity': p.opacity,
            '--p-duration': `${p.duration}s`,
            '--p-delay': `${p.delay}s`,
            '--p-drift-x': `${p.driftX}px`,
            '--p-drift-y': `${p.driftY}px`,
          } as React.CSSProperties}
        />
      ))}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="relative inline-flex items-center justify-center">
            <Sparkles className="w-10 h-10 text-primary mx-auto mb-3" style={{ filter: 'drop-shadow(0 0 8px rgba(139, 92, 246, 0.5))' }} />
            <Star className="w-3 h-3 text-pink-400 absolute -top-1 -right-2 animate-pulse" />
            <Star className="w-2 h-2 text-cyan-400 absolute -bottom-1 -left-3 animate-pulse" style={{ animationDelay: '0.5s' }} />
          </div>
          <h1 className="text-3xl font-bold gradient-text">Welcome Back</h1>
          <p className="text-sm gradient-text mt-2 font-medium" style={{ background: 'linear-gradient(135deg, #8b5cf6, #ec4899, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Welcome back, Otaku ✦
          </p>
          <p className="text-xs text-muted-foreground mt-1">Sign in to your AniVerse account</p>
        </div>

        <Card className="glass-card gradient-border glow-pulse">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center gap-2"><LogIn className="w-5 h-5 text-primary" /> Sign In</CardTitle>
            <CardDescription>Enter your credentials to continue</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} className="search-glow" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input id="password" type={showPw ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} className="search-glow pr-10" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-primary to-pink-500 hover:from-primary/90 hover:to-pink-500/90 text-white" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Don&apos;t have an account?{' '}
                <button onClick={() => navigate({ page: 'register' })} className="text-primary hover:underline font-medium">
                  Sign Up
                </button>
              </p>
            </div>

            <Separator className="my-4" />

            <div className="text-center">
              <p className="text-xs text-muted-foreground mb-2">Demo Accounts:</p>
              <div className="flex gap-2 justify-center text-xs">
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => { setEmail('user@aniverse.com'); setPassword('user123'); }}>
                  User Demo
                </Button>
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => { setEmail('admin@aniverse.com'); setPassword('admin123'); }}>
                  Admin Demo
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}