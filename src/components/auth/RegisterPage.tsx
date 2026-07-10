'use client';

import { useState } from 'react';
import { useRouter } from '@/store/router';
import { useAuth } from '@/store/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, UserPlus, Eye, EyeOff, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const particles = [
  { top: '10%', left: '18%', size: 3, color: 'bg-pink-500', opacity: 0.2, duration: 13, delay: 0.3, driftX: -20, driftY: -40 },
  { top: '20%', left: '78%', size: 5, color: 'bg-cyan-400', opacity: 0.15, duration: 11, delay: 1.2, driftX: 25, driftY: -20 },
  { top: '68%', left: '12%', size: 4, color: 'bg-primary', opacity: 0.22, duration: 14, delay: 2.5, driftX: 30, driftY: -35 },
  { top: '75%', left: '85%', size: 3, color: 'bg-pink-400', opacity: 0.18, duration: 10, delay: 0.8, driftX: -18, driftY: 25 },
  { top: '30%', left: '50%', size: 2, color: 'bg-cyan-400', opacity: 0.2, duration: 12, delay: 3.2, driftX: 12, driftY: -45 },
  { top: '55%', left: '75%', size: 3, color: 'bg-primary', opacity: 0.16, duration: 9, delay: 1.8, driftX: -28, driftY: -30 },
  { top: '45%', left: '25%', size: 4, color: 'bg-pink-500', opacity: 0.2, duration: 15, delay: 4.2, driftX: 22, driftY: -18 },
  { top: '88%', left: '50%', size: 2, color: 'bg-cyan-400', opacity: 0.22, duration: 10, delay: 2, driftX: -12, driftY: -40 },
  { top: '8%', left: '65%', size: 3, color: 'bg-primary', opacity: 0.14, duration: 12, delay: 1.5, driftX: 18, driftY: -28 },
  { top: '48%', left: '92%', size: 4, color: 'bg-pink-400', opacity: 0.18, duration: 11, delay: 3.8, driftX: -25, driftY: 12 },
  { top: '38%', left: '8%', size: 2, color: 'bg-cyan-400', opacity: 0.2, duration: 13, delay: 0.6, driftX: 20, driftY: -32 },
  { top: '82%', left: '35%', size: 3, color: 'bg-pink-500', opacity: 0.16, duration: 10, delay: 2.8, driftX: -22, driftY: -22 },
];

export default function RegisterPage() {
  const { navigate } = useRouter();
  const { setUser } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) { toast.error('Please fill all fields'); return; }
    if (password !== confirmPw) { toast.error('Passwords do not match'); return; }
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || 'Registration failed'); setLoading(false); return; }
      setUser(data.user);
      toast.success('Welcome to AniVerse! 🎉');
      navigate({ page: 'home' });
    } catch {
      toast.error('Registration failed');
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
            <Sparkles className="w-10 h-10 text-pink-500 mx-auto mb-3" style={{ filter: 'drop-shadow(0 0 8px rgba(236, 72, 153, 0.5))' }} />
            <Zap className="w-3 h-3 text-cyan-400 absolute -top-1 -right-2 animate-pulse" />
            <Zap className="w-2 h-2 text-primary absolute -bottom-1 -left-3 animate-pulse" style={{ animationDelay: '0.7s' }} />
          </div>
          <h1 className="text-3xl font-bold gradient-text">Join AniVerse</h1>
          <p className="text-sm mt-2 font-medium" style={{ background: 'linear-gradient(135deg, #ec4899, #06b6d4, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Begin your anime adventure ✦
          </p>
          <p className="text-xs text-muted-foreground mt-1">Create your free account</p>
        </div>

        <Card className="glass-card gradient-border glow-pulse">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center gap-2"><UserPlus className="w-5 h-5 text-pink-500" /> Create Account</CardTitle>
            <CardDescription>Start your anime journey today</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" placeholder="OtakuMaster99" value={username} onChange={e => setUsername(e.target.value)} className="search-glow" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">Email</Label>
                <Input id="reg-email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} className="search-glow" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">Password</Label>
                <div className="relative">
                  <Input id="reg-password" type={showPw ? 'text' : 'password'} placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} className="search-glow pr-10" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-pw">Confirm Password</Label>
                <Input id="confirm-pw" type="password" placeholder="••••••••" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} className="search-glow" />
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-pink-500 to-primary hover:from-pink-500/90 hover:to-primary/90 text-white" disabled={loading}>
                {loading ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <button onClick={() => navigate({ page: 'login' })} className="text-primary hover:underline font-medium">Sign In</button>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}