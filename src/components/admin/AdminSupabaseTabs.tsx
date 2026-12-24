import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Cloud,
  Database,
  Download,
  MessageSquare,
  MousePointerClick,
  RefreshCw,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../../store/AuthContext';
import { useDatabase } from '../../store/DatabaseContext';
import { SUPABASE_PROJECT_ID } from '../../lib/supabase';
import {
  apiAdminDeleteStudent,
  apiAdminGetStudentActivity,
  apiAdminGetStudents,
  type ActivityLogRecord,
  type StudentSummary,
} from '../../lib/supabaseApi';
import { formatActiveDuration, formatDateTimeTr } from '../../lib/fileUtils';

interface StudentTrackingTabProps {
  onNavigate: (path: string) => void;
  showToast: (text: string, tone?: 'success' | 'error') => void;
}

const EVENT_LABELS: Record<ActivityLogRecord['eventType'], string> = {
  login: 'Giriş',
  logout: 'Çıkış',
  page_view: 'Sayfa Görüntüleme',
  click: 'Tıklama',
  message_sent: 'Mesaj',
  assignment_submit: 'Ödev Teslimi',
};

export const StudentTrackingTab: React.FC<StudentTrackingTabProps> = ({
  onNavigate,
  showToast,
}) => {
  const { sessionToken } = useAuth();
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [logs, setLogs] = useState<ActivityLogRecord[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(
    async (studentId: string | null) => {
      if (!sessionToken) return;
      setLoading(true);
      setError(null);
      try {
        const [stRes, logRes] = await Promise.all([
          apiAdminGetStudents(sessionToken),
          apiAdminGetStudentActivity(sessionToken, studentId, 120),
        ]);
        if (!stRes.ok) {
          setError(stRes.message || 'Öğrenci listesi alınamadı.');
          return;
        }
        setStudents(stRes.data || []);
        if (logRes.ok) setLogs(logRes.data || []);
      } finally {
        setLoading(false);
      }
    },
    [sessionToken]
  );

  useEffect(() => {
    void loadData(selectedStudentId);
  }, [loadData, selectedStudentId]);

  const handleDelete = async (s: StudentSummary) => {
    if (!sessionToken) return;
    const res = await apiAdminDeleteStudent(sessionToken, s.id);
    if (!res.ok) {
      showToast(res.message || 'Öğrenci silinemedi.', 'error');
      return;
    }
    showToast(`${s.username} adlı öğrenci hesabı silindi.`);
    if (selectedStudentId === s.id) setSelectedStudentId(null);
    await loadData(selectedStudentId === s.id ? null : selectedStudentId);
  };

  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0284C7]" />
            Kayıtlı Öğrenciler ve Etkinlik Takibi
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Tüm öğrencilerin sitede aktif kaldıkları süreyi, tıkladıkları sayfaları, mesaj ve ödev durumlarını izleyin.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/mesajlar')}
            className="h-9 px-3 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0F4C81] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Tüm Mesajlar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/odevler')}
            className="h-9 px-3 rounded-lg bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#047857] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ClipboardList className="w-3.5 h-3.5" />
            Ödev Yönetimi
          </button>
          <button
            type="button"
            onClick={() => void loadData(selectedStudentId)}
            disabled={loading}
            className="h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Öğrenci Tablosu */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Kayıtlı Öğrenci Listesi ({students.length})
          </h3>
          {selectedStudentId && (
            <button
              type="button"
              onClick={() => setSelectedStudentId(null)}
              className="text-xs font-semibold text-[#0284C7] hover:underline cursor-pointer"
            >
              Tüm öğrencilerin geçmişini göster
            </button>
          )}
        </div>

        {students.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">
            Henüz kayıt olmuş öğrenci bulunmuyor.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Kullanıcı Adı</th>
                  <th className="py-3 px-4">Aktif Süre</th>
                  <th className="py-3 px-4">Tıklama</th>
                  <th className="py-3 px-4">Mesaj</th>
                  <th className="py-3 px-4">Ödev</th>
                  <th className="py-3 px-4">Son Görülme</th>
                  <th className="py-3 px-4 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => {
                  const selected = selectedStudentId === s.id;
                  return (
                    <tr
                      key={s.id}
                      className={selected ? 'bg-[#F0F9FF]' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3 px-4 font-bold text-[#0F4C81]">
                        <button
                          type="button"
                          onClick={() => setSelectedStudentId(selected ? null : s.id)}
                          className="hover:underline cursor-pointer"
                        >
                          {s.username}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-slate-700 tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          {formatActiveDuration(s.totalActiveSeconds)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <MousePointerClick className="w-3.5 h-3.5 text-[#0284C7]" />
                          {s.clickCount}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 tabular-nums">{s.messageCount}</td>
                      <td className="py-3 px-4 text-slate-700 tabular-nums">
                        {s.submissionCount} ({s.gradedCount} notlu)
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-xs tabular-nums whitespace-nowrap">
                        {formatDateTimeTr(s.lastSeenAt || s.lastLoginAt)}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedStudentId(selected ? null : s.id)}
                          className="h-8 px-2.5 mr-1.5 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-[#0F4C81] text-xs font-semibold cursor-pointer"
                        >
                          {selected ? 'Seçili' : 'İncele'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(s)}
                          title="Öğrenciyi Sil"
                          className="h-8 w-8 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 inline-flex items-center justify-center align-middle cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Tıklama / Gezinme Geçmişi */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#0284C7]" />
          <h3 className="text-sm font-bold text-slate-900">
            {selectedStudent
              ? `${selectedStudent.username} — Son Hareket ve Tıklama Geçmişi`
              : 'Tüm Öğrencilerin Son Hareketleri'}
          </h3>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">Kayıtlı hareket bulunamadı.</p>
        ) : (
          <div className="max-h-[420px] overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-xl">
            {logs.map((l) => (
              <div
                key={l.id}
                className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-bold text-[#0F4C81]">{l.username}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                    {EVENT_LABELS[l.eventType] || l.eventType}
                  </span>
                  <span className="text-slate-700 truncate">{l.targetLabel || l.targetPath}</span>
                  {l.targetPath && (
                    <span className="text-slate-400 font-mono text-[11px]">{l.targetPath}</span>
                  )}
                </div>
                <span className="text-slate-400 tabular-nums shrink-0">
                  {formatDateTimeTr(l.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface SupabaseSyncTabProps {
  showToast: (text: string, tone?: 'success' | 'error') => void;
}

export const SupabaseSyncTab: React.FC<SupabaseSyncTabProps> = ({ showToast }) => {
  const { syncStatus, lastSyncedAt, saveToCloudNow, refreshFromCloud } = useDatabase();
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    setBusy(true);
    try {
      const res = await saveToCloudNow();
      showToast(res.message, res.ok ? 'success' : 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleRefresh = async () => {
    setBusy(true);
    try {
      const res = await refreshFromCloud();
      showToast(res.message, res.ok ? 'success' : 'error');
    } finally {
      setBusy(false);
    }
  };

  const statusMeta = {
    idle: { label: 'Hazır', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
    loading: { label: 'Yükleniyor...', cls: 'bg-sky-50 text-[#0F4C81] border-sky-200' },
    saving: { label: 'Kaydediliyor...', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    saved: { label: 'Supabase ile Eşitlendi', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    error: { label: 'Bağlantı Hatası', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
    'schema-missing': {
      label: 'SQL Şeması Henüz Çalıştırılmadı',
      cls: 'bg-amber-50 text-amber-800 border-amber-300',
    },
  }[syncStatus];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-[#0284C7]" />
            Supabase Veritabanı Bağlantısı
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Proje Kimliği: <strong className="font-mono text-[#0F4C81]">{SUPABASE_PROJECT_ID}</strong>
          </p>
        </div>
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border ${statusMeta.cls}`}>
          {syncStatus === 'saved' ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <Cloud className="w-3.5 h-3.5" />
          )}
          {statusMeta.label}
        </span>
      </div>

      {lastSyncedAt && (
        <p className="text-xs text-slate-500">
          Son eşitleme zamanı: <strong className="tabular-nums">{formatDateTimeTr(lastSyncedAt)}</strong>
        </p>
      )}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleSave()}
          className="h-10 px-4 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Cloud className="w-4 h-4" />
          Tüm İçeriği Supabase&apos;e Kaydet
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleRefresh()}
          className="h-10 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
          Veritabanından Yenile
        </button>
        <a
          href="./supabase_schema.sql"
          download="supabase_schema.sql"
          className="h-10 px-4 rounded-xl bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0F4C81] text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          supabase_schema.sql İndir
        </a>
      </div>

      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2 leading-relaxed">
        <p className="font-bold text-slate-900">İlk Kurulum Adımları:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Yukarıdaki <strong>supabase_schema.sql</strong> dosyasını indirin (veya sohbet penceresinden kopyalayın).</li>
          <li>Supabase panelinizde <strong>SQL Editor</strong> bölümünü açıp <strong>New query</strong> tıklayın.</li>
          <li>Tüm SQL kodunu yapıştırıp <strong>Run</strong> butonuna basın.</li>
          <li>Şema kurulduktan sonra yönetici hesabınız (<strong>burak</strong>) ve tüm öğrenci/ödev/mesaj tabloları aktif olur.</li>
        </ol>
      </div>
    </div>
  );
};
