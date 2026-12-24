import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import { useDatabase } from '../store/DatabaseContext';

interface AdminLoginPageProps {
  onNavigate: (path: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onNavigate }) => {
  const { login, user } = useAuth();
  const { db } = useDatabase();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsSchema, setNeedsSchema] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNeedsSchema(false);

    if (!username.trim() || !password) {
      setError('Lütfen kullanıcı adı ve parola alanlarını doldurun.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login(username.trim(), password);
      if (!res.ok || !res.data) {
        if (res.schemaMissing) setNeedsSchema(true);
        setError(res.message || 'Kullanıcı adı veya parola hatalı.');
        return;
      }
      if (res.data.user.role !== 'admin') {
        setError('Bu panel yalnızca öğretmen (yönetici) hesabına açıktır. Öğrenci hesabınızla ders içeriklerini görüntüleyebilir, ödev ve mesaj bölümlerini kullanabilirsiniz.');
        return;
      }
      onNavigate('/yonetim');
    } finally {
      setSubmitting(false);
    }
  };

  if (user && user.role === 'student') {
    return (
      <div className="max-w-md mx-auto my-6">
        <div className="bg-white border border-amber-200 rounded-2xl shadow-sm p-6 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Yönetim Paneli Öğretmene Özeldir</h1>
          <p className="text-sm text-slate-600">
            Şu anda öğrenci hesabıyla (<strong>{user.username}</strong>) oturum açtınız. Site içeriğini görüntüleyebilir, ödevlerinize ve mesajlarınıza erişebilirsiniz.
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={() => onNavigate('/odevler')}
              className="px-4 h-10 rounded-xl bg-[#0F4C81] text-white text-sm font-semibold cursor-pointer"
            >
              Ödevlerime Git
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/mesajlar')}
              className="px-4 h-10 rounded-xl bg-[#E0F2FE] text-[#0F4C81] text-sm font-semibold cursor-pointer"
            >
              Mesajlara Git
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto my-6">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="bg-[#0F4C81] text-white px-6 py-7">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-sky-200" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Yönetim Paneli Girişi</h1>
              <p className="text-sky-100 text-sm">{db.siteSettings.bannerTitle}</p>
            </div>
          </div>
          <p className="text-sky-100/90 text-sm mt-3 leading-relaxed">
            Site içeriklerini düzenlemek, öğrencileri takip etmek, mesajları ve ödevleri yönetmek için öğretmen hesabınızla giriş yapın.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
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
              htmlFor="admin-username"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Kullanıcı Adı
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Öğretmen kullanıcı adınız"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-[#0284C7] transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Parola
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Parolanızı yazın"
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
            className="w-full h-11 rounded-xl bg-[#0F4C81] hover:bg-[#0c3c66] disabled:opacity-60 text-white font-semibold shadow-sm transition cursor-pointer"
          >
            {submitting ? 'Doğrulanıyor...' : 'Yönetim Paneline Giriş Yap'}
          </button>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-[#0F4C81] transition cursor-pointer py-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Ana Sayfaya Dön
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/giris')}
              className="font-semibold text-[#0284C7] hover:text-[#0F4C81] cursor-pointer py-2"
            >
              Öğrenci Girişi / Kayıt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
