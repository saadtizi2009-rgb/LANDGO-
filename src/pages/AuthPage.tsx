import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Info, Lock, Mail, User } from 'lucide-react';
import type { AppLanguage, AppRoute } from '../types';
import { getCopy } from '../i18n/translations';
import { getSupabaseClient } from '../lib/supabaseClient';

interface AuthPageProps {
  lang: AppLanguage;
  supabaseConfigured: boolean;
  recoveryMode: boolean;
  onSuccess: () => Promise<void>;
  onNavigate: (next: AppRoute) => void;
}

export function AuthPage({
  lang,
  supabaseConfigured,
  recoveryMode,
  onSuccess,
  onNavigate,
}: AuthPageProps) {
  const t = getCopy(lang);
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(
    recoveryMode ? 'reset' : 'login',
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNotice('');

    const supabase = await getSupabaseClient();
    if (!supabase) {
      setErrorMsg(t.auth.supabaseMissingDesc);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await onSuccess();
        onNavigate('dashboard');
      } else if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        if (data.session) {
          await onSuccess();
          onNavigate('dashboard');
        } else {
          setNotice(t.auth.verifyEmailNote);
        }
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/?recovery=true`,
        });
        if (error) throw error;
        setNotice(t.auth.resetSentNote);
      } else if (mode === 'reset') {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        setNotice(t.auth.resetDoneNote);
        await onSuccess();
        onNavigate('dashboard');
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      {!supabaseConfigured && (
        <div className="mb-6 rounded-2xl border border-violet-200 bg-violet-50/70 p-5 text-sm text-violet-950 space-y-3">
          <div className="flex items-center gap-2 font-bold text-violet-900">
            <Info className="h-4 w-4 shrink-0" />
            <span>{t.auth.supabaseMissingTitle}</span>
          </div>
          <p className="text-xs leading-relaxed text-violet-800">{t.auth.supabaseMissingDesc}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700 cursor-pointer"
            >
              {t.nav.generator}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="rounded-lg border border-violet-200 bg-white px-3.5 py-2 text-xs font-semibold text-violet-800 hover:bg-violet-50 cursor-pointer"
            >
              {t.nav.dashboard}
            </button>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          {mode === 'login'
            ? t.auth.loginTitle
            : mode === 'register'
              ? t.auth.registerTitle
              : mode === 'forgot'
                ? t.auth.forgotTitle
                : t.auth.resetTitle}
        </h1>

        {errorMsg && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {notice && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.auth.fullName}
              </label>
              <div className="relative">
                <User className="absolute top-3 start-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 ps-10 pe-3.5 text-sm focus:border-violet-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.auth.email}
              </label>
              <div className="relative">
                <Mail className="absolute top-3 start-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 ps-10 pe-3.5 text-sm focus:border-violet-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {(mode === 'login' || mode === 'register') && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.auth.password}
              </label>
              <div className="relative">
                <Lock className="absolute top-3 start-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 ps-10 pe-3.5 text-sm focus:border-violet-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.auth.newPassword}
              </label>
              <div className="relative">
                <Lock className="absolute top-3 start-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 ps-10 pe-3.5 text-sm focus:border-violet-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !supabaseConfigured}
            className="w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white hover:bg-violet-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            {loading
              ? '...'
              : mode === 'login'
                ? t.auth.loginBtn
                : mode === 'register'
                  ? t.auth.registerBtn
                  : mode === 'forgot'
                    ? t.auth.forgotBtn
                    : t.auth.resetBtn}
          </button>
        </form>

        <div className="mt-5 flex flex-col gap-2 text-center text-xs text-slate-600">
          {mode === 'login' && (
            <>
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-violet-700 hover:underline cursor-pointer"
              >
                {t.auth.forgotLink}
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className="font-semibold text-slate-800 hover:text-violet-700 cursor-pointer"
              >
                {t.auth.switchRegister}
              </button>
            </>
          )}
          {(mode === 'register' || mode === 'forgot') && (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="font-semibold text-slate-800 hover:text-violet-700 cursor-pointer"
            >
              {t.auth.switchLogin}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
