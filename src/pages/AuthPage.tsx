import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useDatabase } from '../store/DatabaseContext';

type AuthMode = 'login' | 'register';

interface AuthPageProps {
  onNavigate: (path: string) => void;
  initialMode?: AuthMode;
  redirectAfterLogin?: string;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  onNavigate,
  initialMode = 'login',
  redirectAfterLogin,
}) => {
  const { login, registerStudent, user, logout, isAdmin } = useAuth();
  const { db } = useDatabase();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [needsSchema, setNeedsSchema] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    if (next === 'register') setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setNeedsSchema(false);

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError('Lütfen kullanıcı adı ve parola alanlarını doldurun.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        const res = await registerStudent(trimmedUser, password);
        if (!res.ok) {
          if (res.schemaMissing) setNeedsSchema(true);
          setError(res.message || 'Kayıt işlemi tamamlanamadı.');
          return;
        }
        // Kayıt başarılı -> giriş ekranına yönlendir
        setPassword('');
        setMode('login');
        setSuccessMsg(
          res.message || 'Kaydınız tamamlandı! Şimdi kullanıcı adı ve parolanızla giriş yapabilirsiniz.'
        );
        return;
      }

      const res = await login(trimmedUser, password);
      if (!res.ok || !res.data) {
        if (res.schemaMissing) setNeedsSchema(true);
        setError(res.message || 'Kullanıcı adı veya parola hatalı.');
        return;
      }

      if (redirectAfterLogin) {
        onNavigate(redirectAfterLogin);
      } else if (res.data.user.role === 'admin') {
        onNavigate('/yonetim');
      } else {
        onNavigate('/');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (user) {
    return (
      <div className="max-w-md mx-auto my-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E0F2FE] text-[#0F4C81] flex items-center justify-center">
            {isAdmin ? <ShieldCheck className="w-7 h-7" /> : <GraduationCap className="w-7 h-7" />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">Oturumunuz Açık</h1>
            <p className="text-sm text-[#475569] mt-1">
              <strong className="text-[#0F4C81]">{user.username}</strong> olarak{' '}
              {isAdmin ? 'Öğretmen (Yönetici)' : 'Öğrenci'} hesabıyla giriş yaptınız.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(isAdmin ? '/yonetim' : '/odevler')}
              className="h-11 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] text-white text-sm font-semibold transition cursor-pointer"
            >
              {isAdmin ? 'Yönetim Paneli' : 'Ödevlerim'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/mesajlar')}
              className="h-11 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0F4C81] text-sm font-semibold transition cursor-pointer"
            >
              Mesajlar
            </button>
          </div>
          <button
            type="button"
            onClick={() => void logout()}
            className="w-full h-10 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm font-medium transition cursor-pointer"
          >
            Çıkış Yap
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto my-6">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#0B3961] to-[#0284C7] text-white px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              {mode === 'login' ? (
                <GraduationCap className="w-6 h-6 text-[#BAE6FD]" />
              ) : (
                <UserPlus className="w-6 h-6 text-[#BAE6FD]" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                {mode === 'login' ? 'Sisteme Giriş Yap' : 'Öğrenci Kayıt Ol'}
              </h1>
              <p className="text-sky-100 text-xs sm:text-sm">{db.siteSettings.bannerTitle}</p>
            </div>
          </div>
          <p className="text-sky-100/90 text-xs sm:text-sm mt-3 leading-relaxed">
            {mode === 'login'
              ? 'Öğretmen veya kayıtlı öğrenci hesabınızla kullanıcı adı ve parolanızı girerek devam edin.'
              : 'Kayıt için yalnızca bir kullanıcı adı ve parola belirlemeniz yeterlidir. Kayıttan sonra giriş ekranına yönlendirilirsiniz.'}
          </p>
        </div>

        {/* Sekmeler: Giriş / Öğrenci Kayıt */}
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`h-11 text-sm font-semibold transition cursor-pointer ${
              mode === 'login'
                ? 'bg-white text-[#0F4C81] border-b-2 border-[#0F4C81]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Giriş Yap
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`h-11 text-sm font-semibold transition cursor-pointer ${
              mode === 'register'
                ? 'bg-white text-[#0F4C81] border-b-2 border-[#0F4C81]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Öğrenci Kayıt
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {successMsg && (
            <div
              role="status"
              className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="space-y-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
              {needsSchema && (
                <a
                  href="./supabase_schema.sql"
                  download="supabase_schema.sql"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] bg-white border border-rose-200 px-3 py-1.5 rounded-lg hover:bg-sky-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  supabase_schema.sql Dosyasını İndir
                </a>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="auth-username"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Kullanıcı Adı
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="auth-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={mode === 'register' ? 'Örn: ayse5a' : 'Kullanıcı adınız'}
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-[#0284C7] transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Parola
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'En az 4 karakter' : 'Parolanız'}
                className="w-full h-11 pl-10 pr-11 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-[#0284C7] transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Parolayı gizle' : 'Parolayı göster'}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-11 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] disabled:opacity-60 text-white font-semibold shadow-sm transition cursor-pointer"
          >
            {submitting
              ? 'İşlem yapılıyor...'
              : mode === 'login'
              ? 'Giriş Yap'
              : 'Kayıt Ol ve Giriş Ekranına Geç'}
          </button>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#0F4C81] cursor-pointer py-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Ana Sayfaya Dön
            </button>
            <button
              type="button"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              className="font-semibold text-[#0284C7] hover:text-[#0F4C81] cursor-pointer py-1.5"
            >
              {mode === 'login' ? 'Hesabım yok, kayıt ol' : 'Zaten kayıtlıyım, giriş yap'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
