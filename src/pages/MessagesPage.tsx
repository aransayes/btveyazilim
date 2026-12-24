import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  GraduationCap,
  Lock,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../store/AuthContext';
import {
  apiAdminGetAllMessages,
  apiDownloadAttachment,
  apiGetMyMessages,
  apiMarkThreadRead,
  apiSendMessage,
  type AttachmentMeta,
  type MessageRecord,
} from '../lib/supabaseApi';
import {
  formatDateTimeTr,
  formatFileSize,
  prepareFileForUpload,
  triggerBase64Download,
  type PreparedFileUpload,
} from '../lib/fileUtils';

interface MessagesPageProps {
  onNavigate: (path: string) => void;
}

interface ThreadSummary {
  partnerUsername: string;
  partnerRole: 'admin' | 'student';
  lastMessage: MessageRecord | null;
  unreadCount: number;
}

export const MessagesPage: React.FC<MessagesPageProps> = ({ onNavigate }) => {
  const { user, sessionToken, isAdmin } = useAuth();

  const [teacherUsername, setTeacherUsername] = useState<string>('burak');
  const [myMessages, setMyMessages] = useState<MessageRecord[]>([]);
  const [allMessages, setAllMessages] = useState<MessageRecord[]>([]);
  const [viewTab, setViewTab] = useState<'inbox' | 'audit'>('inbox');

  const [selectedPartner, setSelectedPartner] = useState<string>('');
  const [newPartnerInput, setNewPartnerInput] = useState<string>('');
  const [auditFilter, setAuditFilter] = useState<string>('');

  const [draftText, setDraftText] = useState('');
  const [draftFile, setDraftFile] = useState<PreparedFileUpload | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);

  const loadMessages = useCallback(async () => {
    if (!sessionToken || !user) return;
    setLoading(true);
    try {
      const res = await apiGetMyMessages(sessionToken);
      if (res.ok && res.data) {
        setTeacherUsername(res.data.teacherUsername || 'burak');
        setMyMessages(res.data.messages);
        if (user.role === 'student' && !selectedPartner) {
          setSelectedPartner(res.data.teacherUsername || 'burak');
        }
      } else if (res.message) {
        setFeedback({ tone: 'error', text: res.message });
      }

      if (user.role === 'admin') {
        const auditRes = await apiAdminGetAllMessages(sessionToken);
        if (auditRes.ok && auditRes.data) {
          setAllMessages(auditRes.data);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [sessionToken, user, selectedPartner]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  // 15 saniyede bir görünür sekmede mesajları otomatik güncelle
  useEffect(() => {
    if (!sessionToken || !user) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void loadMessages();
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [sessionToken, user, loadMessages]);

  // Aktif sohbet açıldığında okunmamışları işaretle
  useEffect(() => {
    if (!sessionToken || !user || !selectedPartner || viewTab !== 'inbox') return;
    const hasUnread = myMessages.some(
      (m) =>
        m.senderUsername.toLowerCase() === selectedPartner.toLowerCase() &&
        m.recipientId === user.id &&
        !m.isRead
    );
    if (hasUnread) {
      void apiMarkThreadRead(sessionToken, selectedPartner);
    }
  }, [sessionToken, user, selectedPartner, myMessages, viewTab]);

  const threads = useMemo<ThreadSummary[]>(() => {
    if (!user) return [];
    const map = new Map<string, ThreadSummary>();

    if (user.role === 'student') {
      map.set(teacherUsername.toLowerCase(), {
        partnerUsername: teacherUsername,
        partnerRole: 'admin',
        lastMessage: null,
        unreadCount: 0,
      });
    }

    myMessages.forEach((m) => {
      const iSent = m.senderId === user.id;
      const partnerName = iSent ? m.recipientUsername : m.senderUsername;
      const partnerRole = iSent ? m.recipientRole : m.senderRole;
      const key = partnerName.toLowerCase();
      const existing = map.get(key) ?? {
        partnerUsername: partnerName,
        partnerRole,
        lastMessage: null,
        unreadCount: 0,
      };
      if (
        !existing.lastMessage ||
        new Date(m.createdAt).getTime() > new Date(existing.lastMessage.createdAt).getTime()
      ) {
        existing.lastMessage = m;
      }
      if (!iSent && !m.isRead) {
        existing.unreadCount += 1;
      }
      map.set(key, existing);
    });

    if (selectedPartner && !map.has(selectedPartner.toLowerCase())) {
      map.set(selectedPartner.toLowerCase(), {
        partnerUsername: selectedPartner,
        partnerRole:
          selectedPartner.toLowerCase() === teacherUsername.toLowerCase() ? 'admin' : 'student',
        lastMessage: null,
        unreadCount: 0,
      });
    }

    return Array.from(map.values()).sort((a, b) => {
      if (user.role === 'student') {
        if (a.partnerRole === 'admin' && b.partnerRole !== 'admin') return -1;
        if (b.partnerRole === 'admin' && a.partnerRole !== 'admin') return 1;
      }
      const at = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const bt = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return bt - at;
    });
  }, [myMessages, user, teacherUsername, selectedPartner]);

  const activeThreadMessages = useMemo(() => {
    if (!selectedPartner) return [];
    const targetKey = selectedPartner.toLowerCase();
    return myMessages.filter(
      (m) =>
        m.senderUsername.toLowerCase() === targetKey ||
        m.recipientUsername.toLowerCase() === targetKey
    );
  }, [myMessages, selectedPartner]);

  const filteredAuditMessages = useMemo(() => {
    const q = auditFilter.trim().toLowerCase();
    if (!q) return allMessages;
    return allMessages.filter(
      (m) =>
        m.senderUsername.toLowerCase().includes(q) ||
        m.recipientUsername.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q)
    );
  }, [allMessages, auditFilter]);

  const handleStartConversation = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const clean = newPartnerInput.trim();
    if (!clean) return;
    if (user && clean.toLowerCase() === user.username.toLowerCase()) {
      setFeedback({ tone: 'error', text: 'Kendinize mesaj başlatamazsınız.' });
      return;
    }
    setSelectedPartner(clean);
    setNewPartnerInput('');
    setViewTab('inbox');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    try {
      const prepared = await prepareFileForUpload(file);
      setDraftFile(prepared);
    } catch (err) {
      setFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Dosya hazırlanamadı.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken || !selectedPartner) return;
    setFeedback(null);

    if (!draftText.trim() && !draftFile) {
      setFeedback({ tone: 'error', text: 'Lütfen bir mesaj yazın veya dosya ekleyin.' });
      return;
    }

    setSending(true);
    try {
      const res = await apiSendMessage(sessionToken, selectedPartner, draftText, draftFile);
      if (!res.ok) {
        setFeedback({ tone: 'error', text: res.message || 'Mesaj gönderilemedi.' });
        return;
      }
      setDraftText('');
      setDraftFile(null);
      setFeedback({ tone: 'success', text: 'Mesajınız gönderildi.' });
      await loadMessages();
    } finally {
      setSending(false);
    }
  };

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

  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E0F2FE] text-[#0F4C81] flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-[#0F172A]">Mesajlar Bölümü İçin Giriş Yapın</h1>
        <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
          Öğretmeninizle veya kullanıcı adını bildiğiniz sınıf arkadaşınızla metin ve dosya paylaşmak için öğrenci ya da öğretmen hesabınızla giriş yapmalısınız.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/giris')}
            className="h-11 px-6 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] text-white text-sm font-semibold cursor-pointer"
          >
            Giriş Yap / Öğrenci Kayıt Ol
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Başlık Kartı */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#E0F2FE] text-[#0F4C81] flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">Mesajlar</h1>
            <p className="text-xs sm:text-sm text-[#475569]">
              {isAdmin
                ? 'Öğrencilerden gelen mesajları yanıtlayabilir ve öğrenci içi tüm yazışmaları inceleyebilirsiniz.'
                : 'Öğretmeninize veya kullanıcı adını yazdığınız arkadaşınıza metin ve dosya gönderebilirsiniz.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setViewTab('inbox')}
                className={`px-3 h-9 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  viewTab === 'inbox' ? 'bg-[#0F4C81] text-white' : 'text-slate-600'
                }`}
              >
                Mesaj Kutum
              </button>
              <button
                type="button"
                onClick={() => setViewTab('audit')}
                className={`px-3 h-9 rounded-lg text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1 ${
                  viewTab === 'audit' ? 'bg-[#0F4C81] text-white' : 'text-slate-600'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Tüm Yazışmalar ({allMessages.length})
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => void loadMessages()}
            disabled={loading}
            title="Yenile"
            className="h-10 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>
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

      {/* Öğretmen: Tüm Öğrenci Mesajlarını Denetleme */}
      {isAdmin && viewTab === 'audit' ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">Tüm Öğrenci ve Öğretmen Yazışmaları</h2>
              <p className="text-xs text-[#64748B]">
                Öğrencilerin birbirleriyle ve öğretmenle paylaştığı tüm metin ve dosya içerikleri listelenir.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value)}
                placeholder="Kullanıcı adı veya mesaj ara..."
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
          </div>

          {filteredAuditMessages.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              Henüz kayıtlı mesaj bulunmuyor.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
              {filteredAuditMessages.map((msg) => (
                <div key={msg.id} className="p-4 hover:bg-slate-50/70 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-[#0F172A]">
                      <span
                        className={`px-2 py-0.5 rounded-md ${
                          msg.senderRole === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-sky-100 text-[#0F4C81]'
                        }`}
                      >
                        {msg.senderUsername}
                      </span>
                      <span className="text-slate-400">→</span>
                      <span
                        className={`px-2 py-0.5 rounded-md ${
                          msg.recipientRole === 'admin'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {msg.recipientUsername}
                      </span>
                    </div>
                    <span className="text-slate-400 tabular-nums">{formatDateTimeTr(msg.createdAt)}</span>
                  </div>
                  {msg.body && <p className="text-sm text-slate-700 whitespace-pre-wrap">{msg.body}</p>}
                  {msg.attachment && (
                    <button
                      type="button"
                      disabled={downloadingId === msg.attachment.id}
                      onClick={() => void handleDownload(msg.attachment!)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] bg-[#F0F9FF] hover:bg-[#E0F2FE] border border-[#BAE6FD] px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {msg.attachment.fileName} ({formatFileSize(msg.attachment.sizeBytes)})
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Normal Mesajlaşma Görünümü */
        <div className="grid grid-cols-1 md:grid-cols-[270px_minmax(0,1fr)] gap-4">
          {/* Sol: Sohbet Listesi + Kullanıcı Adı ile Yeni Mesaj */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs space-y-3">
            <form onSubmit={handleStartConversation} className="space-y-2">
              <label
                htmlFor="new-partner-input"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-500"
              >
                {isAdmin ? 'Öğrenciye Yaz (Kullanıcı Adı)' : 'Arkadaşına Yaz (Kullanıcı Adı)'}
              </label>
              <div className="flex gap-1.5">
                <input
                  id="new-partner-input"
                  type="text"
                  value={newPartnerInput}
                  onChange={(e) => setNewPartnerInput(e.target.value)}
                  placeholder="Örn: ayse5a"
                  className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
                <button
                  type="submit"
                  title="Sohbet Başlat"
                  className="h-9 px-2.5 rounded-lg bg-[#0F4C81] hover:bg-[#0B3961] text-white cursor-pointer flex items-center justify-center shrink-0"
                >
                  <UserPlus className="w-4 h-4" />
                </button>
              </div>
              {!isAdmin && (
                <p className="text-[11px] text-slate-500 leading-snug">
                  Gizlilik nedeniyle diğer öğrencilerin listesi gösterilmez. Arkadaşınıza yazmak için kullanıcı adını tam yazmalısınız.
                </p>
              )}
            </form>

            <div className="border-t border-slate-100 pt-2.5 space-y-1">
              {threads.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">Henüz mesaj yok.</p>
              ) : (
                threads.map((t) => {
                  const active =
                    selectedPartner.toLowerCase() === t.partnerUsername.toLowerCase();
                  return (
                    <button
                      key={t.partnerUsername}
                      type="button"
                      onClick={() => setSelectedPartner(t.partnerUsername)}
                      className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? 'bg-[#EFF6FF] border-[#0284C7]'
                          : 'border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A] truncate">
                          {t.partnerRole === 'admin' ? (
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : (
                            <GraduationCap className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          )}
                          {t.partnerUsername}
                          {t.partnerRole === 'admin' && (
                            <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                              Öğretmen
                            </span>
                          )}
                        </span>
                        {t.unreadCount > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                            {t.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {t.lastMessage
                          ? t.lastMessage.body || (t.lastMessage.attachment ? '📎 Dosya eklendi' : '')
                          : 'Mesaj göndermek için tıklayın'}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Sağ: Aktif Sohbet Alanı */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col min-h-[460px] overflow-hidden">
            {selectedPartner ? (
              <>
                <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {selectedPartner.toLowerCase() === teacherUsername.toLowerCase() ? (
                      <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                    ) : (
                      <GraduationCap className="w-4 h-4 text-[#0284C7] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F172A] truncate">{selectedPartner}</p>
                      <p className="text-[11px] text-slate-500">
                        {selectedPartner.toLowerCase() === teacherUsername.toLowerCase()
                          ? 'Ders Öğretmeni'
                          : 'Kullanıcı adı ile özel mesajlaşma'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[420px]">
                  {activeThreadMessages.length === 0 ? (
                    <div className="text-center text-xs text-slate-400 py-14">
                      <strong>{selectedPartner}</strong> ile henüz mesajınız yok. Aşağıdan metin veya dosya gönderebilirsiniz.
                    </div>
                  ) : (
                    activeThreadMessages.map((msg) => {
                      const mine = msg.senderId === user.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm space-y-2 ${
                              mine
                                ? 'bg-[#0F4C81] text-white rounded-br-sm'
                                : 'bg-slate-100 text-slate-900 rounded-bl-sm'
                            }`}
                          >
                            {msg.body && <p className="whitespace-pre-wrap break-words">{msg.body}</p>}
                            {msg.attachment && (
                              <button
                                type="button"
                                disabled={downloadingId === msg.attachment.id}
                                onClick={() => void handleDownload(msg.attachment!)}
                                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg cursor-pointer transition ${
                                  mine
                                    ? 'bg-white/15 hover:bg-white/25 text-white'
                                    : 'bg-white hover:bg-sky-50 text-[#0F4C81] border border-slate-200'
                                }`}
                              >
                                <Download className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate max-w-[200px]">
                                  {msg.attachment.fileName}
                                </span>
                                <span className="opacity-75">
                                  ({formatFileSize(msg.attachment.sizeBytes)})
                                </span>
                              </button>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-1 px-1 tabular-nums">
                            {mine ? 'Siz' : msg.senderUsername} · {formatDateTimeTr(msg.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>

                <form onSubmit={handleSend} className="p-3.5 border-t border-slate-100 bg-slate-50/50 space-y-2">
                  {draftFile && (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs text-[#0F4C81]">
                      <span className="inline-flex items-center gap-1.5 truncate font-medium">
                        <Paperclip className="w-3.5 h-3.5 shrink-0" />
                        {draftFile.fileName} ({formatFileSize(draftFile.sizeBytes)})
                      </span>
                      <button
                        type="button"
                        onClick={() => setDraftFile(null)}
                        aria-label="Dosyayı kaldır"
                        className="p-0.5 hover:bg-sky-100 rounded cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-end gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => void handleFileChange(e)}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Dosya Ekle (maks. 5 MB)"
                      className="h-11 w-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>
                    <textarea
                      rows={2}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      placeholder="Mesajınızı yazın... (Metin ve/veya dosya gönderebilirsiniz)"
                      className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0284C7] resize-none"
                    />
                    <button
                      type="submit"
                      disabled={sending}
                      className="h-11 px-4 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Gönder</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-8 text-center text-sm text-slate-500">
                Soldaki alandan bir sohbet seçin veya kullanıcı adı girerek yeni mesaj başlatın.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
