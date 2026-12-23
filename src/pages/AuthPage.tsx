import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { usePrefsStore } from '../store/usePrefsStore';
import { MkLogo } from '../components/common/MkLogo';

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export const AuthPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setSession } = useAuthStore();
  const { lang, hydrateFromUser } = usePrefsStore();
  const googleBtnRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login' ? { email: email.trim(), password } : { name, email: email.trim(), password };
      const { data } = await api.post(endpoint, payload);
      setSession(data.user, data.accessToken, data.refreshToken);
      if (data.user?.preferences) hydrateFromUser(data.user.preferences);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || (lang === 'ar' ? 'بيانات الدخول غير صحيحة' : 'Authentication failed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    const initGsi = () => {
      const g = (window as any).google?.accounts?.id;
      if (!g || !googleBtnRef.current) return;
      g.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential?: string }) => {
          if (!response?.credential) return;
          setError('');
          setLoading(true);
          try {
            const { data } = await api.post('/auth/google', { credential: response.credential });
            setSession(data.user, data.accessToken, data.refreshToken);
            if (data.user?.preferences) hydrateFromUser(data.user.preferences);
            navigate('/');
          } catch (err: any) {
            setError(err.response?.data?.error || (lang === 'ar' ? 'فشل تسجيل الدخول عبر Google' : 'Google sign-in failed'));
          } finally {
            setLoading(false);
          }
        },
      });
      googleBtnRef.current.innerHTML = '';
      g.renderButton(googleBtnRef.current, {
        theme: 'filled_black',
        size: 'large',
        width: 340,
        shape: 'pill',
        text: 'signin_with',
      });
    };

    if ((window as any).google?.accounts?.id) {
      initGsi();
      return;
    }
    const existing = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    if (existing) {
      existing.addEventListener('load', initGsi);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGsi;
    document.head.appendChild(script);
  }, [lang, navigate, setSession, hydrateFromUser]);

  const handleGoogleUnconfiguredClick = () => {
    setError(
      lang === 'ar'
        ? 'لتفعيل تسجيل الدخول الحقيقي بحساب Gmail، أضف Google OAuth Client ID في متغيرات البيئة على Vercel (VITE_GOOGLE_CLIENT_ID في الفرونت و GOOGLE_CLIENT_ID في الباك). يمكنك حالياً إنشاء حسابك الخاص بأي بريد إلكتروني وكلمة مرور من الأعلى.'
        : 'To enable real Google Sign-In, add your Google OAuth Client ID (VITE_GOOGLE_CLIENT_ID & GOOGLE_CLIENT_ID) in Vercel Environment Variables. You can register or sign in with your own email & password above.'
    );
  };

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col items-center text-center gap-3">
          <MkLogo size={52} />
          <h1 className="text-xl font-black text-ink">
            {mode === 'login' ? t('auth.loginTitle') : t('auth.registerTitle')}
          </h1>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-xs font-bold flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1">
              <label className="text-xs font-bold text-muted">{t('auth.name')}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm text-ink focus:outline-none focus:border-primary"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-muted">
              {mode === 'login'
                ? lang === 'ar'
                  ? 'اسم المستخدم أو البريد الإلكتروني'
                  : 'Username or Email'
                : t('auth.email')}
            </label>
            <div className="relative">
              <i className="fa-solid fa-user text-muted text-xs absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={mode === 'login' ? 'text' : 'email'}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={mode === 'login' ? (lang === 'ar' ? 'اسم المستخدم أو الإيميل' : 'Username or email') : ''}
                className="w-full ps-9 pe-3.5 py-2.5 rounded-xl bg-bg border border-border text-sm text-ink focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-muted">{t('auth.password')}</label>
            <div className="relative">
              <i className="fa-solid fa-lock text-muted text-xs absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={mode === 'login' ? 1 : 3}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full ps-9 pe-11 py-2.5 rounded-xl bg-bg border border-border text-sm text-ink focus:outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors p-1"
              >
                <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`} />
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary/90 text-white text-sm font-extrabold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <i className={`fa-solid ${mode === 'login' ? 'fa-right-to-bracket' : 'fa-user-plus'}`} />
            <span>{mode === 'login' ? t('auth.loginBtn') : t('auth.registerBtn')}</span>
          </button>
        </form>

        {GOOGLE_CLIENT_ID ? (
          <div className="flex justify-center">
            <div ref={googleBtnRef} />
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogleUnconfiguredClick}
            disabled={loading}
            className="w-full py-2.5 rounded-xl border border-border bg-bg hover:bg-cardHover text-xs font-extrabold text-ink transition-colors flex items-center justify-center gap-2"
          >
            <i className="fa-brands fa-google text-sm text-primary" />
            <span>{t('auth.googleLogin')}</span>
          </button>
        )}

        <div className="text-center pt-2 border-t border-border">
          <button
            type="button"
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-xs font-bold text-primary hover:underline"
          >
            {mode === 'login' ? t('auth.noAccount') : t('auth.hasAccount')}
          </button>
        </div>
      </div>
    </div>
  );
};
