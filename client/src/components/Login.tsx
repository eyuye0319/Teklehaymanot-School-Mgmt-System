// src/components/Login.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  LogIn, Mail, Lock, Eye, EyeOff, ShieldAlert, ArrowRight, 
  Sparkles, Check, HelpCircle, School, GraduationCap, Users, UserSquare2, Landmark
} from 'lucide-react';
import { User, UserRole } from '../../../shared/types';

interface LoginProps {
  onLoginSuccess: (user: User, token: string) => void;
  onNavigateToSignup: () => void;
}

export default function Login({ onLoginSuccess, onNavigateToSignup }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [demoEnabled, setDemoEnabled] = useState(false);

  // The server says whether the public demo accounts are switched on
  useEffect(() => {
    fetch('/api/auth/config')
      .then(res => (res.ok ? res.json() : null))
      .then(cfg => setDemoEnabled(Boolean(cfg?.demoAccounts)))
      .catch(() => setDemoEnabled(false));
  }, []);

  // Pre-configured demo accounts for high-fidelity evaluation
  const demoAccounts = [
    { role: 'SUPER_ADMIN', email: 'admin@example.com', password: 'admin123', name: 'Abebe Kebede (Super Admin)', icon: School, color: 'bg-red-50 text-red-700 border-red-200' },
    { role: 'SCHOOL_ADMIN', email: 'schooladmin1@example.com', password: 'admin123', name: 'Almaz Belay (Registrar)', icon: Landmark, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { role: 'TEACHER', email: 'teacher1@example.com', password: 'teacher123', name: 'Dr. Kassa Gebre (Faculty)', icon: Users, color: 'bg-green-50 text-green-700 border-green-200' },
    { role: 'STUDENT', email: 'student1@example.com', password: 'student123', name: 'Bereket Tadesse (Student)', icon: GraduationCap, color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { role: 'PARENT', email: 'parent1@example.com', password: 'parent123', name: 'Tadesse Wolde (Parent)', icon: UserSquare2, color: 'bg-purple-50 text-purple-700 border-purple-200' },
  ];

  const handleDemoFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both your school email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed. Please check your credentials.');
      }

      setSuccess('Welcome back! Initializing secure TSSMS terminal session...');
      setTimeout(() => {
        onLoginSuccess(data.user, data.token);
      }, 1000);

    } catch (err: any) {
      setError(err.message || 'Connecting to server failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 font-sans" id="tssms-login-root">
      <div className="max-w-6xl w-full bg-white rounded-3xl shadow-xl border border-slate-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[680px]">
        
        {/* Left Side: Editorial Branding panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-brand-green-900 via-brand-green-800 to-emerald-950 text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle background abstract shapes */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(234,179,8,0.15),transparent_45%)]"></div>
          <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-emerald-600/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 flex items-center gap-3">
            <div className="bg-amber-500 text-brand-green-950 w-12 h-12 rounded-2xl flex items-center justify-center font-display font-extrabold text-xl shadow-lg border border-amber-400/20">
              TSS
            </div>
            <div>
              <h2 className="text-base font-display font-bold uppercase tracking-wider">Teklehaymanot</h2>
              <p className="text-[10px] text-green-300 uppercase tracking-widest font-mono">Secondary School Management System</p>
            </div>
          </div>

          <div className="relative z-10 my-12">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-4"
            >
              <span className="bg-amber-500/20 text-amber-400 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-amber-500/30">
                Authorized Portal Access
              </span>
              <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight leading-none text-slate-100">
                Empowering the future of <span className="text-amber-400">academic excellence</span>.
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed font-sans max-w-sm">
                Unlock daily attendance logs, grading transcripts, financial ledgers, and interactive homework modules through TSSMS role-based security.
              </p>
            </motion.div>

            <div className="mt-8 space-y-3.5 border-t border-white/10 pt-8 text-xs text-slate-300">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-amber-400">
                  <Check className="w-3 h-3" />
                </div>
                <span>Secured REST API & JWT Integration</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-amber-400">
                  <Check className="w-3 h-3" />
                </div>
                <span>Role-Based Access Control (RBAC)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 bg-white/10 rounded-full flex items-center justify-center text-amber-400">
                  <Check className="w-3 h-3" />
                </div>
                <span>Offline local persistent state engine</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 text-[11px] text-green-200/60 font-mono flex items-center gap-2">
            <span>Addis Ababa, Ethiopia</span>
            <span>•</span>
            <span>Est. 2026</span>
          </div>
        </div>

        {/* Right Side: Login Form with Quick-clicks */}
        <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-between">
          <div className="max-w-md w-full mx-auto space-y-8">
            
            {/* Greeting */}
            <div>
              <h3 className="text-2xl font-display font-bold text-slate-950 tracking-tight">Account Sign In</h3>
              <p className="text-slate-500 text-xs mt-1.5 font-sans">
                Enter your credentials below to access your custom student, teacher, or administrative dashboard.
              </p>
            </div>

            {/* Error & Success Alerts */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs flex gap-3 items-start"
              >
                <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Authentication Alert</p>
                  <p className="text-rose-700/90 mt-0.5 leading-relaxed">{error}</p>
                </div>
              </motion.div>
            )}

            {success && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs flex gap-3 items-start"
              >
                <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5 animate-pulse" />
                <div>
                  <p className="font-semibold">Access Granted</p>
                  <p className="text-emerald-700/90 mt-0.5 leading-relaxed">{success}</p>
                </div>
              </motion.div>
            )}

            {/* Forms section */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">School Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl py-3.5 pl-11 pr-4 text-xs font-medium transition-all outline-none text-slate-900 shadow-xs"
                    id="login-email-input"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest">School Password</label>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      window.alert('Please contact the school office. An administrator can reset your password and give you a new temporary one.');
                    }}
                    className="text-[10px] font-bold text-brand-green-800 hover:underline"
                  >
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-1 focus:ring-brand-green-600 rounded-xl py-3.5 pl-11 pr-11 text-xs font-medium transition-all outline-none text-slate-900 shadow-xs"
                    id="login-password-input"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-green-900 hover:bg-brand-green-800 disabled:bg-slate-300 text-white font-semibold py-3.5 rounded-xl text-xs tracking-wider uppercase transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 mt-6 cursor-pointer"
                id="login-submit-button"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <span>Enter TSSMS Terminal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Navigation toggle to registration */}
            <div className="text-center text-xs text-slate-500 border-t border-slate-100 pt-5">
              <span>New member of Teklehaymanot faculty or student body? </span>
              <button 
                onClick={onNavigateToSignup}
                className="font-bold text-brand-green-800 hover:underline inline-flex items-center gap-0.5"
                id="login-goto-signup"
              >
                Create Account <Sparkles className="w-3 h-3 text-amber-500" />
              </button>
            </div>

            {/* High-Fidelity Quick Switch Demo Logins Drawer */}
            {demoEnabled && (
            <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-4 mt-4">
              <div className="flex items-center gap-2 mb-2.5">
                <HelpCircle className="w-4 h-4 text-brand-green-800" />
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">Instant Evaluation Accounts (Quick Fill)</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {demoAccounts.map(demo => {
                  const Icon = demo.icon;
                  return (
                    <button
                      key={demo.role}
                      onClick={() => handleDemoFill(demo.email, demo.password)}
                      className={`flex flex-col items-start p-2 rounded-xl border text-left transition-all hover:scale-[1.02] cursor-pointer bg-white ${demo.color}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-extrabold uppercase tracking-wide truncate">{demo.role.replace('_', ' ')}</span>
                      </div>
                      <p className="text-[8px] text-slate-500 mt-1 truncate max-w-full">{demo.name.split(' ')[0]}</p>
                    </button>
                  );
                })}
              </div>
            </div>
            )}

          </div>

          {/* Institutional Compliance Disclaimer */}
          <p className="text-center text-[9px] text-slate-400 mt-8 font-mono">
            SECURED SCHOOL TERMINAL ACCESS. UNAUTHORIZED ATTEMPTS WILL BE REPORTED TO TSS SCHOOL BOARD.
          </p>
        </div>

      </div>
    </div>
  );
}
