// src/components/Login.tsx
import React, { useEffect, useState } from 'react';
import {
  ArrowRight, CalendarCheck, ChartNoAxesCombined, Check, ChevronDown, Eye, EyeOff, Globe,
  GraduationCap, LockKeyhole, LogIn, Mail, ShieldCheck, ShieldAlert, Sparkles, UserRoundPlus,
  UsersRound, HelpCircle, School, Landmark, Users, UserSquare2,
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
    <label className={`relative inline-flex h-[49px] items-center gap-3 rounded-full border border-slate-200 bg-white pl-5 pr-10 text-[14px] font-semibold text-slate-800 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/40 cursor-pointer ${className}`}>
      <Globe className="h-5 w-5 flex-shrink-0" />
      <span className="sr-only">{t('app.language')}</span>
      <select
        value={lang}
        onChange={e => setLang(e.target.value as Lang)}
        className="appearance-none bg-transparent outline-none cursor-pointer w-full"
        id="language-select"
      >
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
      </select>
      <ChevronDown className="h-4 w-4 absolute right-4 pointer-events-none" />
    </label>
  );
}

export default function Login({ onLoginSuccess, onNavigateToSignup }: LoginProps) {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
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
    setError(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setError(t('login.missing'));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(data.error || t('login.failed'));
        return;
      }

      setNotice(t('login.welcome'));
      setTimeout(() => onLoginSuccess(data.user, data.token), 600);
    } catch {
      setError(t('login.network'));
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: CalendarCheck, label: t('login.featureAttendance') },
    { icon: ChartNoAxesCombined, label: t('login.featureReports') },
    { icon: ShieldCheck, label: t('login.featureSecure') },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f6fafb] px-3 py-3 sm:px-7 sm:py-8 font-sans" id="tssms-login-root">
      <div className="login-ambient login-ambient-one" />
      <div className="login-ambient login-ambient-two" />
      <div className="login-ambient login-ambient-three" />

      <section className="relative mx-auto grid w-full max-w-[1400px] overflow-hidden rounded-[20px] sm:rounded-[28px] bg-white shadow-[0_28px_80px_rgba(5,75,51,0.14)] lg:min-h-[min(790px,calc(100vh-64px))] lg:grid-cols-2">

        {/* Left: school brand and highlights */}
        <aside className="login-hero relative isolate flex flex-col overflow-hidden px-6 pb-7 pt-8 text-white sm:px-10 sm:pb-9 sm:pt-10 lg:min-h-[760px] lg:px-14">
          <div className="login-orb login-orb-one" />
          <div className="login-orb login-orb-two" />
          <GraduationCap className="absolute right-8 top-12 h-24 w-24 text-white/[0.09] sm:right-12 sm:top-14 sm:h-28 sm:w-28" strokeWidth={1.4} />

          <div className="relative z-10 flex items-center gap-4">
            <div className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-[19px] bg-[#ffc400] text-[25px] font-extrabold tracking-tight text-white shadow-lg shadow-black/10">
              TSS
            </div>
            <div className="h-[58px] w-px bg-white/50" />
            <div>
              <p className="text-[17px] font-extrabold uppercase tracking-[0.035em] sm:text-[20px]">{t('brand.name')}</p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-200 sm:text-[12px] sm:tracking-[0.11em]">
                {t('brand.system')}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-10 max-w-[670px] sm:mt-16 lg:mt-[62px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f8d64b]/25 bg-[#f8d64b]/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffd32a] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffd32a]" />
              {t('login.portal')}
            </div>
            <h1 className="max-w-[650px] text-[clamp(2.1rem,4vw,3.45rem)] font-extrabold leading-[1.08] tracking-[-0.045em]">
              {t('login.heroPre')}<span className="text-[#ffc400]">{t('login.heroHighlight')}</span>{t('login.heroPost')}
            </h1>
            <p className="mt-5 hidden max-w-[555px] text-[16px] font-medium leading-[1.65] text-emerald-50/90 sm:block sm:text-[18px]">
              {t('login.heroText')}
            </p>
          </div>

          <div className="relative z-10 mt-7 grid max-w-[500px] grid-cols-3 gap-3 sm:mt-8 sm:gap-4">
            {features.map(({ icon: Icon, label }) => (
              <div key={label} className="login-tile flex min-h-[104px] flex-col items-center justify-center rounded-[22px] border border-white/10 px-2 py-4 text-center">
                <Icon className="mb-3 h-7 w-7 text-white" strokeWidth={2.3} />
                <span className="text-[13px] font-bold leading-tight sm:text-[15px]">{label}</span>
              </div>
            ))}
          </div>

          {/* School photo along the bottom */}
          <div className="login-campus absolute inset-x-0 bottom-0 hidden h-[300px] lg:block">
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#003f2d]/95 to-transparent" />
            <div className="absolute bottom-0 left-0 h-[7px] w-full bg-[#ffca05] [clip-path:polygon(0_0,16%_0,30%_55%,55%_100%,100%_25%,100%_100%,0_100%)]" />
          </div>

          <div className="relative z-10 mt-auto hidden items-end justify-between pt-32 lg:flex">
            <p className="text-[16px] font-semibold italic tracking-wide text-white/90">{t('login.motto')}</p>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-100/75">
              <span className="h-px w-8 bg-white/40" />
              {t('login.tssmsPortal')}
            </div>
          </div>
        </aside>

        {/* Right: sign-in form */}
        <section className="relative flex flex-col bg-white px-6 py-8 sm:px-12 sm:py-10 lg:px-[11%]">
          <div className="pointer-events-none absolute right-0 top-[22%] h-56 w-40 opacity-[0.055]">
            <div className="h-full w-full rounded-l-full border-[18px] border-emerald-600" />
          </div>

          <div className="relative z-10 flex justify-end">
            <LanguagePicker />
          </div>

          <div className="relative z-10 mt-6 sm:mt-8">
            <div className="mb-3 flex h-[70px] w-[70px] items-center justify-center rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-700">
              <UsersRound className="h-9 w-9 fill-emerald-700/10" strokeWidth={2.2} />
            </div>
            <h2 className="text-[34px] font-extrabold leading-tight tracking-[-0.045em] text-slate-950 sm:text-[42px]">
              {t('login.titleA')}<span className="text-[#087b49]">{t('login.titleB')}</span>
            </h2>
            <p className="mt-2 max-w-[520px] text-[15px] leading-[1.55] text-slate-500 sm:text-[16px]">{t('login.subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="relative z-10 mt-8 space-y-6" noValidate>
            <div>
              <label htmlFor="login-email-input" className="mb-2 block text-[13px] font-extrabold uppercase tracking-[0.09em] text-slate-600">
                {t('login.email')} <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="login-field-icon"><Mail className="h-6 w-6" strokeWidth={2.3} /></div>
                <input
                  id="login-email-input"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder={t('login.emailPlaceholder')}
                  className="login-input"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
                <label htmlFor="login-password-input" className="block text-[13px] font-extrabold uppercase tracking-[0.09em] text-slate-600">
                  {t('login.password')} <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => { setError(null); setNotice(t('login.forgotHelp')); }}
                  className="text-[13px] font-bold text-[#087344] transition hover:text-emerald-900 hover:underline"
                >
                  {t('login.forgot')} <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="login-field-icon"><LockKeyhole className="h-6 w-6" strokeWidth={2.3} /></div>
                <div className="relative min-w-0 flex-1">
                  <input
                    id="login-password-input"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={t('login.passwordPlaceholder')}
                    className="login-input pr-14"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? t('login.hidePassword') : t('login.showPassword')}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-emerald-700"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              id="login-submit-button"
              className="group flex h-[64px] w-full items-center justify-center gap-3 rounded-[17px] bg-gradient-to-r from-[#00743e] via-[#078746] to-[#4caf25] px-5 text-[15px] font-extrabold uppercase tracking-[0.025em] text-white shadow-[0_12px_24px_rgba(0,125,65,0.22)] transition duration-200 hover:-translate-y-0.5 hover:brightness-105 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:cursor-wait disabled:opacity-70 sm:text-[16px] cursor-pointer"
            >
              <LogIn className="h-5 w-5" />
              {loading ? t('login.signingIn') : t('login.submit')}
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
            </button>

            {error && (
              <div role="alert" className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-600" />
                <div>
                  <p className="font-semibold">{t('login.alert')}</p>
                  <p className="mt-0.5 text-rose-700/90">{error}</p>
                </div>
              </div>
            )}
            {notice && (
              <p role="status" className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                {notice}
              </p>
            )}
          </form>

          <div className="relative z-10 my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-[13px] font-bold text-slate-400">{t('login.or')}</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            onClick={onNavigateToSignup}
            id="login-goto-signup"
            className="relative z-10 flex h-[54px] w-full items-center justify-center gap-3 rounded-[16px] border border-emerald-500 bg-gradient-to-r from-emerald-50/70 to-white px-4 text-[15px] font-extrabold text-[#075b37] transition hover:bg-emerald-50 hover:shadow-md cursor-pointer"
          >
            <UserRoundPlus className="h-5 w-5 fill-emerald-700/10" />
            {t('login.createAccount')}
            <Sparkles className="h-4 w-4 text-amber-500" />
          </button>

          <div className="relative z-10 mt-7 flex flex-wrap items-center gap-3 rounded-[17px] border border-emerald-100 bg-gradient-to-r from-emerald-50 to-[#f2fbf5] px-4 py-4 sm:flex-nowrap">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <p className="min-w-[10rem] flex-1 text-[12px] leading-relaxed text-slate-700 sm:text-[13px]">{t('login.newMember')}</p>
            <button
              type="button"
              onClick={onNavigateToSignup}
              className="shrink-0 text-[12px] font-extrabold text-[#075b37] hover:underline sm:text-[13px]"
            >
              {t('login.createAccount')} <Sparkles className="ml-1 inline h-3.5 w-3.5 text-amber-500" /> →
            </button>
          </div>

          {demoEnabled && (
            <div className="relative z-10 mt-5 rounded-2xl border border-slate-200/60 bg-slate-50/80 p-4">
              <div className="mb-2.5 flex items-center gap-2">
                <HelpCircle className="h-4 w-4 text-emerald-800" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700">{t('login.demo')}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                {demoAccounts.map(demo => {
                  const Icon = demo.icon;
                  return (
                    <button
                      key={demo.role}
                      type="button"
                      onClick={() => { setEmail(demo.email); setPassword(demo.password); setError(null); }}
                      className={`flex flex-col items-start rounded-xl border bg-white p-2 text-left transition-all hover:scale-[1.02] cursor-pointer ${demo.color}`}
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5" />
                        <span className="truncate text-[9px] font-extrabold uppercase tracking-wide">{demo.role.replace('_', ' ')}</span>
                      </div>
                      <p className="mt-1 max-w-full truncate text-[8px] text-slate-500">{demo.name}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="relative z-10 mt-auto flex items-center justify-center gap-2 pt-8 text-[11px] font-medium text-slate-400">
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            {t('login.footer')}
          </div>
        </section>
      </section>
    </main>
  );
}
