// src/components/Login.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  LogIn, Mail, Lock, Eye, EyeOff, ShieldAlert, ShieldCheck, ArrowRight, Sparkles, HelpCircle,
  School, GraduationCap, Users, UserSquare2, Landmark, UserPlus, CalendarCheck, BarChart3,
  Globe, ChevronDown, Church,
} from 'lucide-react';
import { User } from '../../../shared/types';
import { useLang, Lang } from '../i18n';

interface LoginProps {
  onLoginSuccess: (user: User, token: string) => void;
  onNavigateToSignup: () => void;
}

// Demo accounts, shown only when the server has DEMO_ACCOUNTS switched on
const demoAccounts = [
  { role: 'SUPER_ADMIN', email: 'admin@example.com', password: 'admin123', name: 'Abebe Kebede', icon: School, color: 'bg-red-50 text-red-700 border-red-200' },
  { role: 'SCHOOL_ADMIN', email: 'schooladmin1@example.com', password: 'admin123', name: 'Almaz Belay', icon: Landmark, color: 'bg-amber-50 text-amber-700 border-amber-200' },
  { role: 'TEACHER', email: 'teacher1@example.com', password: 'teacher123', name: 'Kassa Gebre', icon: Users, color: 'bg-green-50 text-green-700 border-green-200' },
  { role: 'STUDENT', email: 'student1@example.com', password: 'student123', name: 'Bereket Tadesse', icon: GraduationCap, color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { role: 'PARENT', email: 'parent1@example.com', password: 'parent123', name: 'Tadesse Wolde', icon: UserSquare2, color: 'bg-purple-50 text-purple-700 border-purple-200' },
];

export function LanguagePicker({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useLang();
  return (
    <label className={`relative inline-flex items-center gap-2 bg-white border border-slate-200 rounded-full pl-3.5 pr-9 py-2 text-sm font-semibold text-slate-800 shadow-xs hover:border-brand-green-600 transition-colors cursor-pointer ${className}`}>
      <Globe className="w-4 h-4 text-slate-700" />
      <span className="sr-only">{t('app.language')}</span>
      <select
        value={lang}
        onChange={e => setLang(e.target.value as Lang)}
        className="appearance-none bg-transparent outline-none cursor-pointer pr-1"
        id="language-select"
      >
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
      </select>
      <ChevronDown className="w-4 h-4 text-slate-600 absolute right-3 pointer-events-none" />
    </label>
  );
}

// A drawn school building with trees, so the page needs no large photo
function SchoolScene() {
  const windows = [];
  for (let floor = 0; floor < 3; floor++) {
    for (let col = 0; col < 14; col++) {
      windows.push(<rect key={`${floor}-${col}`} x={118 + col * 26} y={78 + floor * 34} width="15" height="20" rx="1.5" fill="#64748b" opacity="0.85" />);
    }
  }
  return (
    <svg viewBox="0 0 600 300" className="w-full h-auto block" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fdf6e3" />
          <stop offset="1" stopColor="#e9dcc0" />
        </linearGradient>
        <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d9a3a" />
          <stop offset="1" stopColor="#2f6f2a" />
        </linearGradient>
      </defs>
      {/* building */}
      <rect x="100" y="60" width="380" height="136" fill="url(#wall)" />
      <rect x="96" y="54" width="388" height="10" fill="#d6c7a4" />
      <rect x="100" y="104" width="380" height="4" fill="#d6c7a4" />
      <rect x="100" y="138" width="380" height="4" fill="#d6c7a4" />
      {windows}
      <rect x="268" y="160" width="44" height="36" fill="#475569" />
      <rect x="260" y="154" width="60" height="6" fill="#d6c7a4" />
      {/* trees */}
      {[
        [40, 150, 46], [86, 172, 30], [520, 140, 52], [568, 168, 34], [190, 190, 22], [400, 192, 20],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <rect x={cx - 3} y={cy} width="6" height={230 - cy} fill="#5b3a1e" />
          <circle cx={cx} cy={cy} r={r} fill="#2f7a34" />
          <circle cx={cx - r * 0.35} cy={cy - r * 0.3} r={r * 0.6} fill="#3f9442" />
        </g>
      ))}
      {/* lawn and the gold swoosh */}
      <path d="M0 200 Q300 180 600 196 L600 300 L0 300 Z" fill="url(#lawn)" />
      <path d="M0 214 Q260 236 600 178 L600 196 Q280 250 0 232 Z" fill="#f5c518" />
      <path d="M0 232 Q280 250 600 196 L600 300 L0 300 Z" fill="#0f4d2c" />
    </svg>
  );
}

export default function Login({ onLoginSuccess, onNavigateToSignup }: LoginProps) {
  const { t } = useLang();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(t('login.missing'));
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
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || t('login.failed'));
        return;
      }

      setSuccess(t('login.welcome'));
      setTimeout(() => onLoginSuccess(data.user, data.token), 600);
    } catch {
      setError(t('login.network'));
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: CalendarCheck, label: t('login.featureAttendance') },
    { icon: BarChart3, label: t('login.featureReports') },
    { icon: ShieldCheck, label: t('login.featureSecure') },
  ];

  const inputClass = 'w-full bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-brand-green-600 focus:ring-2 focus:ring-brand-green-600/20 rounded-xl py-3.5 px-4 text-sm font-medium transition-all outline-none text-slate-900';

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,#e8f5ec,transparent_55%),radial-gradient(ellipse_at_bottom_right,#e3f1e7,transparent_50%)] bg-slate-50 flex items-center justify-center p-4 md:p-8 font-sans" id="tssms-login-root">
      <div className="max-w-6xl w-full bg-white rounded-[2rem] shadow-2xl shadow-brand-green-900/10 overflow-hidden grid grid-cols-1 lg:grid-cols-[1.1fr_1fr]">

        {/* Left: branding */}
        <div className="bg-gradient-to-br from-brand-green-900 via-brand-green-800 to-emerald-700 text-white relative overflow-hidden flex flex-col lg:min-h-[560px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(255,255,255,0.12),transparent_40%)]" />
          <GraduationCap className="absolute top-8 right-8 w-28 h-28 text-white/10" strokeWidth={1.2} />

          <div className="relative z-10 p-8 md:p-12 pb-0 flex-1">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-amber-300 to-amber-500 text-white w-16 h-16 rounded-2xl flex items-center justify-center font-display font-extrabold text-2xl shadow-lg">
                TSS
              </div>
              <div className="border-l border-white/40 pl-4">
                <h2 className="text-xl md:text-2xl font-display font-bold uppercase tracking-wide">{t('brand.name')}</h2>
                <p className="text-sm text-white/85">{t('brand.system')}</p>
              </div>
            </div>

            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mt-8 lg:mt-10 space-y-5">
              <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight leading-[1.1]">
                {t('login.heroPre')}<span className="text-amber-400">{t('login.heroHighlight')}</span>{t('login.heroPost')}
              </h1>
              <p className="hidden sm:block text-base text-white/90 leading-relaxed max-w-lg">{t('login.heroText')}</p>
            </motion.div>

            <div className="mt-7 grid grid-cols-3 gap-3 max-w-sm pb-8 lg:pb-0">
              {features.map(({ icon: Icon, label }) => (
                <div key={label} className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-3 py-4 flex flex-col items-center gap-2 text-center">
                  <Icon className="w-7 h-7" />
                  <span className="text-xs font-semibold leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-6 hidden lg:block">
            <SchoolScene />
            <p className="absolute bottom-4 left-8 md:left-12 right-8 flex items-center gap-4 text-sm italic text-white/95 drop-shadow">
              {t('login.motto')}
              <span className="flex-1 h-px bg-white/50 max-w-[10rem]" />
            </p>
          </div>
        </div>

        {/* Right: sign-in form */}
        <div className="relative p-8 md:p-12 flex flex-col">
          <Church className="absolute right-6 top-24 w-48 h-48 text-brand-green-900/[0.04] pointer-events-none" strokeWidth={1} />

          <div className="flex items-start justify-between">
            <div className="w-16 h-16 rounded-full bg-brand-green-50 text-brand-green-800 flex items-center justify-center">
              <Users className="w-8 h-8" />
            </div>
            <LanguagePicker />
          </div>

          <div className="mt-4 relative">
            <h3 className="text-3xl md:text-4xl font-display font-bold text-slate-950 tracking-tight">
              {t('login.titleA')}<span className="text-brand-green-700">{t('login.titleB')}</span>
            </h3>
            <p className="text-slate-600 text-sm mt-2 leading-relaxed">{t('login.subtitle')}</p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-xl text-xs flex gap-3 items-start" role="alert">
              <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{t('login.alert')}</p>
                <p className="text-rose-700/90 mt-0.5 leading-relaxed">{error}</p>
              </div>
            </motion.div>
          )}

          {success && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs flex gap-3 items-start">
              <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5 animate-pulse" />
              <div>
                <p className="font-semibold">{t('login.granted')}</p>
                <p className="text-emerald-700/90 mt-0.5 leading-relaxed">{success}</p>
              </div>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5 relative">
            <div className="flex items-end gap-4">
              <div className="w-12 h-12 mb-1 rounded-xl bg-brand-green-50 text-brand-green-800 flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <label htmlFor="login-email-input" className="block text-sm font-semibold text-slate-900 mb-1.5">
                  {t('login.email')} <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@school.edu.et"
                  className={inputClass}
                  id="login-email-input"
                />
              </div>
            </div>

            <div className="flex items-end gap-4">
              <div className="w-12 h-12 mb-1 rounded-xl bg-brand-green-50 text-brand-green-800 flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-x-3 mb-1.5">
                  <label htmlFor="login-password-input" className="block text-sm font-semibold text-slate-900">
                    {t('login.password')} <span className="text-rose-500">*</span>
                  </label>
                  <a
                    href="#"
                    onClick={e => { e.preventDefault(); window.alert(t('login.forgotHelp')); }}
                    className="text-xs font-semibold text-brand-green-700 hover:underline inline-flex items-center gap-1"
                  >
                    {t('login.forgot')} <ArrowRight className="w-3 h-3" />
                  </a>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••••"
                    className={`${inputClass} pr-12`}
                    id="login-password-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-brand-green-800 via-brand-green-700 to-lime-600 hover:brightness-110 disabled:opacity-60 text-white font-semibold py-4 rounded-xl text-base transition-all shadow-lg shadow-brand-green-900/20 flex items-center justify-center gap-3 cursor-pointer"
              id="login-submit-button"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>{t('login.submit')}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-4 my-5 text-sm text-slate-500">
            <span className="flex-1 h-px bg-slate-200" />
            {t('login.or')}
            <span className="flex-1 h-px bg-slate-200" />
          </div>

          <button
            onClick={onNavigateToSignup}
            className="w-full border border-brand-green-700 bg-brand-green-50/40 hover:bg-brand-green-50 text-brand-green-800 font-semibold py-3.5 rounded-xl text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
            id="login-goto-signup"
          >
            <UserPlus className="w-5 h-5" />
            {t('login.createAccount')}
            <Sparkles className="w-4 h-4 text-amber-500" />
          </button>

          <div className="mt-5 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-3.5 flex flex-wrap sm:flex-nowrap items-center gap-3 text-xs text-slate-700">
            <ShieldCheck className="w-6 h-6 text-brand-green-700 flex-shrink-0" />
            <span className="flex-1 min-w-[10rem]">{t('login.newMember')}</span>
            <button onClick={onNavigateToSignup} className="font-semibold text-brand-green-700 hover:underline inline-flex items-center gap-1 whitespace-nowrap">
              {t('login.createAccount')} <Sparkles className="w-3 h-3 text-amber-500" /> <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {demoEnabled && (
            <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-4 mt-4">
              <div className="flex items-center gap-2 mb-2.5">
                <HelpCircle className="w-4 h-4 text-brand-green-800" />
                <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">{t('login.demo')}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {demoAccounts.map(demo => {
                  const Icon = demo.icon;
                  return (
                    <button
                      key={demo.role}
                      onClick={() => { setEmail(demo.email); setPassword(demo.password); setError(null); }}
                      className={`flex flex-col items-start p-2 rounded-xl border text-left transition-all hover:scale-[1.02] cursor-pointer bg-white ${demo.color}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5" />
                        <span className="text-[9px] font-extrabold uppercase tracking-wide truncate">{demo.role.replace('_', ' ')}</span>
                      </div>
                      <p className="text-[8px] text-slate-500 mt-1 truncate max-w-full">{demo.name}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
