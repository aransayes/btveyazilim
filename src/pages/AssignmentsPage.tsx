import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Lock,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import {
  apiAdminCreateAssignment,
  apiAdminDeleteAssignment,
  apiAdminGetSubmissions,
  apiAdminGradeSubmission,
  apiAdminUpdateAssignment,
  apiDownloadAttachment,
  apiGetAssignments,
  apiSubmitAssignment,
  type AssignmentRecord,
  type AttachmentMeta,
  type SubmissionRecord,
} from '../lib/supabaseApi';
import {
  formatDateTimeTr,
  formatFileSize,
  prepareFileForUpload,
  triggerBase64Download,
  type PreparedFileUpload,
} from '../lib/fileUtils';

interface AssignmentsPageProps {
  onNavigate: (path: string) => void;
}

export const AssignmentsPage: React.FC<AssignmentsPageProps> = ({ onNavigate }) => {
  const { user, sessionToken, isAdmin } = useAuth();

  const [assignments, setAssignments] = useState<AssignmentRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Öğretmen: Yeni ödev oluşturma state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueLocal, setDueLocal] = useState('');
  const [newFile, setNewFile] = useState<PreparedFileUpload | null>(null);
  const newFileRef = useRef<HTMLInputElement | null>(null);
  const [creating, setCreating] = useState(false);

  // Öğretmen: Teslimleri görüntüleme & notlandırma
  const [openSubmissionsId, setOpenSubmissionsId] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, { grade: string; feedback: string }>>({});
  const [savingGradeId, setSavingGradeId] = useState<string | null>(null);

  // Öğrenci: Ödev gönderme state
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [fileDrafts, setFileDrafts] = useState<Record<string, PreparedFileUpload | null>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const loadAssignments = useCallback(async () => {
    if (!sessionToken || !user) return;
    setLoading(true);
    try {
      const res = await apiGetAssignments(sessionToken);
      if (res.ok && res.data) {
        setAssignments(res.data.assignments);
        if (user.role === 'student') {
          setAnswerDrafts((prev) => {
            const next = { ...prev };
            res.data!.assignments.forEach((a) => {
              if (next[a.id] === undefined && a.mySubmission?.answerText) {
                next[a.id] = a.mySubmission.answerText;
              }
            });
            return next;
          });
        }
      } else if (res.message) {
        setFeedback({ tone: 'error', text: res.message });
      }
    } finally {
      setLoading(false);
    }
  }, [sessionToken, user]);

  useEffect(() => {
    void loadAssignments();
  }, [loadAssignments]);

  const handleDownload = async (att: AttachmentMeta) => {
    if (!sessionToken) return;
    setDownloadingId(att.id);
    setFeedback(null);
    try {
      const res = await apiDownloadAttachment(sessionToken, att.id);
      if (!res.ok || !res.data) {
        setFeedback({ tone: 'error', text: res.message || 'Dosya indirilemedi.' });
        return;
      }
      triggerBase64Download(res.data.fileName, res.data.contentBase64);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken || !title.trim()) return;
    setFeedback(null);
    setCreating(true);
    try {
      const dueAtIso = dueLocal ? new Date(dueLocal).toISOString() : null;
      const res = await apiAdminCreateAssignment(sessionToken, {
        title: title.trim(),
        description: description.trim(),
        dueAt: dueAtIso,
        file: newFile,
      });
      if (!res.ok) {
        setFeedback({ tone: 'error', text: res.message || 'Ödev oluşturulamadı.' });
        return;
      }
      setTitle('');
      setDescription('');
      setDueLocal('');
      setNewFile(null);
      setFeedback({ tone: 'success', text: 'Ödev öğrencilere gönderildi.' });
      await loadAssignments();
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (a: AssignmentRecord) => {
    if (!sessionToken) return;
    const res = await apiAdminUpdateAssignment(sessionToken, {
      assignmentId: a.id,
      title: a.title,
      description: a.description,
      dueAt: a.dueAt,
      isActive: !a.isActive,
    });
    if (res.ok) {
      await loadAssignments();
    } else if (res.message) {
      setFeedback({ tone: 'error', text: res.message });
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!sessionToken) return;
    const res = await apiAdminDeleteAssignment(sessionToken, id);
    if (res.ok) {
      if (openSubmissionsId === id) {
        setOpenSubmissionsId(null);
        setSubmissions([]);
      }
      setFeedback({ tone: 'success', text: 'Ödev silindi.' });
      await loadAssignments();
    } else if (res.message) {
      setFeedback({ tone: 'error', text: res.message });
    }
  };

  const handleOpenSubmissions = async (assignmentId: string) => {
    if (!sessionToken) return;
    if (openSubmissionsId === assignmentId) {
      setOpenSubmissionsId(null);
      return;
    }
    setOpenSubmissionsId(assignmentId);
    setLoadingSubs(true);
    try {
      const res = await apiAdminGetSubmissions(sessionToken, assignmentId);
      if (res.ok && res.data) {
        setSubmissions(res.data);
        const drafts: Record<string, { grade: string; feedback: string }> = {};
        res.data.forEach((s) => {
          drafts[s.id] = {
            grade: s.grade !== null && s.grade !== undefined ? String(s.grade) : '',
            feedback: s.teacherFeedback || '',
          };
        });
        setGradeDrafts(drafts);
      } else if (res.message) {
        setFeedback({ tone: 'error', text: res.message });
      }
    } finally {
      setLoadingSubs(false);
    }
  };

  const handleSaveGrade = async (submissionId: string) => {
    if (!sessionToken) return;
    const draft = gradeDrafts[submissionId];
    if (!draft) return;
    const numericGrade = draft.grade.trim() === '' ? null : Number(draft.grade);
    if (numericGrade !== null && (Number.isNaN(numericGrade) || numericGrade < 0 || numericGrade > 100)) {
      setFeedback({ tone: 'error', text: 'Not 0 ile 100 arasında bir sayı olmalıdır.' });
      return;
    }
    setSavingGradeId(submissionId);
    try {
      const res = await apiAdminGradeSubmission(
        sessionToken,
        submissionId,
        numericGrade,
        draft.feedback
      );
      if (!res.ok) {
        setFeedback({ tone: 'error', text: res.message || 'Not kaydedilemedi.' });
        return;
      }
      setFeedback({ tone: 'success', text: 'Değerlendirme ve not kaydedildi.' });
      if (openSubmissionsId) {
        const refetched = await apiAdminGetSubmissions(sessionToken, openSubmissionsId);
        if (refetched.ok && refetched.data) setSubmissions(refetched.data);
      }
      await loadAssignments();
    } finally {
      setSavingGradeId(null);
    }
  };

  const handleStudentSubmit = async (assignment: AssignmentRecord) => {
    if (!sessionToken) return;
    setFeedback(null);
    setSubmittingId(assignment.id);
    try {
      const text = answerDrafts[assignment.id] || '';
      const file = fileDrafts[assignment.id] || null;
      const res = await apiSubmitAssignment(sessionToken, assignment.id, text, file);
      if (!res.ok) {
        setFeedback({ tone: 'error', text: res.message || 'Ödev gönderilemedi.' });
        return;
      }
      setFileDrafts((prev) => ({ ...prev, [assignment.id]: null }));
      setFeedback({ tone: 'success', text: res.message || 'Ödeviniz başarıyla gönderildi.' });
      await loadAssignments();
    } finally {
      setSubmittingId(null);
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E0F2FE] text-[#0F4C81] flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-[#0F172A]">Ödevler Bölümü İçin Giriş Yapın</h1>
        <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
          Öğretmeninizin gönderdiği ödevleri görüntülemek, dosya veya metin ile teslim etmek ve notlarınızı görmek için giriş yapmalısınız.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/giris')}
          className="h-11 px-6 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] text-white text-sm font-semibold cursor-pointer"
        >
          Giriş Yap / Öğrenci Kayıt Ol
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Başlık */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] text-[#059669] flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">Ödevler</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {isAdmin
                ? 'Yeni ödev (metin ve/veya dosya) oluşturun, son teslim tarihi belirleyin ve öğrenci teslimlerini notlandırın.'
                : 'Aktif ödevlerinizi metin veya dosya yükleyerek teslim edin; son tarihi geçen ödevler otomatik pasif olur.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadAssignments()}
          disabled={loading}
          className="h-10 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Yenile
        </button>
      </div>

      {feedback && (
        <div
          role={feedback.tone === 'error' ? 'alert' : 'status'}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm ${
            feedback.tone === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          {feedback.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Öğretmen: Yeni Ödev Oluşturma Formu */}
      {isAdmin && (
        <form
          onSubmit={handleCreateAssignment}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
        >
          <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#0284C7]" />
            Yeni Ödev Gönder
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ödev Başlığı
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: 5. Hafta Algoritma Akış Şeması Ödevi"
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Son Teslim Tarihi ve Saati (İsteğe Bağlı)
              </label>
              <input
                type="datetime-local"
                value={dueLocal}
                onChange={(e) => setDueLocal(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Açıklama / Yönerge
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Öğrencilerin yapması gereken çalışmayı kısaca açıklayın..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <input
                ref={newFileRef}
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const prep = await prepareFileForUpload(file);
                    setNewFile(prep);
                  } catch (err) {
                    setFeedback({
                      tone: 'error',
                      text: err instanceof Error ? err.message : 'Dosya okunamadı.',
                    });
                  } finally {
                    e.target.value = '';
                  }
                }}
              />
              <button
                type="button"
                onClick={() => newFileRef.current?.click()}
                className="h-10 px-3.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Paperclip className="w-3.5 h-3.5" />
                Dosya Ekle (maks. 5 MB)
              </button>
              {newFile && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C81] bg-sky-50 border border-sky-200 px-2.5 py-1.5 rounded-lg">
                  {newFile.fileName} ({formatFileSize(newFile.sizeBytes)})
                  <button
                    type="button"
                    onClick={() => setNewFile(null)}
                    className="hover:text-rose-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={creating}
              className="h-10 px-5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {creating ? 'Gönderiliyor...' : 'Ödevi Yayınla'}
            </button>
          </div>
        </form>
      )}

      {/* Ödev Listesi */}
      {assignments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Henüz yayınlanmış bir ödev bulunmuyor.
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => {
            const sub = a.mySubmission;
            const pickedFile = fileDrafts[a.id];
            const statusLabel = !a.isActive
              ? 'Pasif (Öğretmen kapattı)'
              : a.isExpired
              ? 'Süresi Doldu (Pasif)'
              : 'Aktif';

            return (
              <article
                key={a.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[#0F172A]">{a.title}</h3>
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${
                          a.effectiveActive
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    {a.description && (
                      <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {a.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Son teslim: {a.dueAt ? formatDateTimeTr(a.dueAt) : 'Süre sınırı yok'}
                      </span>
                      {isAdmin && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#0F4C81]">
                          <Users className="w-3.5 h-3.5" />
                          {a.submissionCount ?? 0} teslim · {a.gradedCount ?? 0} notlandırıldı
                        </span>
                      )}
                    </div>
                  </div>

                  {isAdmin && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleOpenSubmissions(a.id)}
                        className="h-9 px-3 rounded-lg bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0F4C81] text-xs font-semibold cursor-pointer"
                      >
                        {openSubmissionsId === a.id ? 'Teslimleri Gizle' : `Teslimleri Gör (${a.submissionCount ?? 0})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(a)}
                        className="h-9 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        {a.isActive ? 'Pasif Yap' : 'Aktif Yap'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteAssignment(a.id)}
                        aria-label="Ödevi sil"
                        className="h-9 w-9 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Öğretmenin eklediği ödev dosyası */}
                {a.attachment && (
                  <button
                    type="button"
                    disabled={downloadingId === a.attachment.id}
                    onClick={() => void handleDownload(a.attachment!)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#BAE6FD] px-3 py-2 rounded-xl cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Ödev Dosyası: {a.attachment.fileName} ({formatFileSize(a.attachment.sizeBytes)})
                  </button>
                )}

                {/* Öğrenci: Teslim & Not Alanı */}
                {!isAdmin && (
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    {sub && (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Ödeviniz teslim edildi ({formatDateTimeTr(sub.submittedAt)})
                          </span>
                          {sub.grade !== null && sub.grade !== undefined && (
                            <span className="inline-flex items-center gap-1 font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                              <Star className="w-3.5 h-3.5" />
                              Not: {sub.grade} / 100
                            </span>
                          )}
                        </div>
                        {sub.answerText && (
                          <p className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap">
                            {sub.answerText}
                          </p>
                        )}
                        {sub.attachment && (
                          <button
                            type="button"
                            disabled={downloadingId === sub.attachment.id}
                            onClick={() => void handleDownload(sub.attachment!)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            Gönderdiğim Dosya: {sub.attachment.fileName}
                          </button>
                        )}
                        {sub.teacherFeedback && (
                          <div className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                            <strong>Öğretmen Değerlendirmesi:</strong> {sub.teacherFeedback}
                          </div>
                        )}
                      </div>
                    )}

                    {a.effectiveActive && sub?.grade === undefined ? (
                      <div className="space-y-2.5">
                        <textarea
                          rows={2}
                          value={answerDrafts[a.id] ?? ''}
                          onChange={(e) =>
                            setAnswerDrafts((prev) => ({ ...prev, [a.id]: e.target.value }))
                          }
                          placeholder="Cevabınızı buraya yazın veya dosya yükleyin..."
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <label className="h-9 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer">
                              <Paperclip className="w-3.5 h-3.5" />
                              Dosya Seç
                              <input
                                type="file"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  try {
                                    const prep = await prepareFileForUpload(f);
                                    setFileDrafts((prev) => ({ ...prev, [a.id]: prep }));
                                  } catch (err) {
                                    setFeedback({
                                      tone: 'error',
                                      text: err instanceof Error ? err.message : 'Dosya okunamadı.',
                                    });
                                  } finally {
                                    e.target.value = '';
                                  }
                                }}
                              />
                            </label>
                            {pickedFile && (
                              <span className="text-xs text-[#0F4C81] font-medium inline-flex items-center gap-1">
                                {pickedFile.fileName} ({formatFileSize(pickedFile.sizeBytes)})
                                <button
                                  type="button"
                                  onClick={() => setFileDrafts((prev) => ({ ...prev, [a.id]: null }))}
                                  className="cursor-pointer hover:text-rose-600"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={submittingId === a.id}
                            onClick={() => void handleStudentSubmit(a)}
                            className="h-9 px-4 rounded-lg bg-[#059669] hover:bg-[#047857] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {submittingId === a.id ? 'Gönderiliyor...' : 'Ödevi Gönder'}
                          </button>
                        </div>
                      </div>
                    ) : a.effectiveActive && sub && sub.grade === null ? (
                      <div className="space-y-2.5">
                        <textarea
                          rows={2}
                          value={answerDrafts[a.id] ?? ''}
                          onChange={(e) =>
                            setAnswerDrafts((prev) => ({ ...prev, [a.id]: e.target.value }))
                          }
                          placeholder="Cevabınızı güncelleyebilirsiniz..."
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <label className="h-9 px-3 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer">
                              <Paperclip className="w-3.5 h-3.5" />
                              Yeni Dosya Yükle
                              <input
                                type="file"
                                className="hidden"
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  try {
                                    const prep = await prepareFileForUpload(f);
                                    setFileDrafts((prev) => ({ ...prev, [a.id]: prep }));
                                  } catch (err) {
                                    setFeedback({
                                      tone: 'error',
                                      text: err instanceof Error ? err.message : 'Dosya okunamadı.',
                                    });
                                  } finally {
                                    e.target.value = '';
                                  }
                                }}
                              />
                            </label>
                            {pickedFile && (
                              <span className="text-xs text-[#0F4C81] font-medium">
                                {pickedFile.fileName}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            disabled={submittingId === a.id}
                            onClick={() => void handleStudentSubmit(a)}
                            className="h-9 px-4 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer"
                          >
                            {submittingId === a.id ? 'Güncelleniyor...' : 'Teslimi Güncelle'}
                          </button>
                        </div>
                      </div>
                    ) : !a.effectiveActive ? (
                      <p className="text-xs text-slate-500 italic">
                        Bu ödev pasif durumdadır; yeni teslim veya güncelleme kabul edilmemektedir.
                      </p>
                    ) : null}
                  </div>
                )}

                {/* Öğretmen: Teslimler & Notlandırma Çekmecesi */}
                {isAdmin && openSubmissionsId === a.id && (
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <h4 className="text-sm font-bold text-[#0F172A]">Öğrenci Teslimleri</h4>
                    {loadingSubs ? (
                      <p className="text-xs text-slate-500">Teslimler yükleniyor...</p>
                    ) : submissions.length === 0 ? (
                      <p className="text-xs text-slate-500 py-2">Bu ödeve henüz teslim yapılmadı.</p>
                    ) : (
                      <div className="space-y-3">
                        {submissions.map((s) => {
                          const draft = gradeDrafts[s.id] ?? { grade: '', feedback: '' };
                          return (
                            <div
                              key={s.id}
                              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-bold text-[#0F4C81]">
                                  Öğrenci: {s.studentUsername}
                                </span>
                                <span className="text-slate-500 tabular-nums">
                                  Teslim: {formatDateTimeTr(s.submittedAt)}
                                </span>
                              </div>
                              {s.answerText && (
                                <p className="text-sm text-slate-700 whitespace-pre-wrap bg-white p-3 rounded-lg border border-slate-100">
                                  {s.answerText}
                                </p>
                              )}
                              {s.attachment && (
                                <button
                                  type="button"
                                  disabled={downloadingId === s.attachment.id}
                                  onClick={() => void handleDownload(s.attachment!)}
                                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] bg-white border border-slate-200 px-3 py-1.5 rounded-lg cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  {s.attachment.fileName} ({formatFileSize(s.attachment.sizeBytes)})
                                </button>
                              )}
                              <div className="grid grid-cols-1 sm:grid-cols-[120px_minmax(0,1fr)_auto] gap-2 items-end pt-1">
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                    Not (0–100)
                                  </label>
                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={draft.grade}
                                    onChange={(e) =>
                                      setGradeDrafts((prev) => ({
                                        ...prev,
                                        [s.id]: { ...draft, grade: e.target.value },
                                      }))
                                    }
                                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-sm bg-white"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                                    Değerlendirme Yorumu
                                  </label>
                                  <input
                                    type="text"
                                    value={draft.feedback}
                                    onChange={(e) =>
                                      setGradeDrafts((prev) => ({
                                        ...prev,
                                        [s.id]: { ...draft, feedback: e.target.value },
                                      }))
                                    }
                                    placeholder="Tebrikler / geliştirilmesi gereken noktalar..."
                                    className="w-full h-9 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                                  />
                                </div>
                                <button
                                  type="button"
                                  disabled={savingGradeId === s.id}
                                  onClick={() => void handleSaveGrade(s.id)}
                                  className="h-9 px-4 rounded-lg bg-[#0F4C81] hover:bg-[#0B3961] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                                >
                                  {savingGradeId === s.id ? 'Kaydediliyor...' : 'Notu Kaydet'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
