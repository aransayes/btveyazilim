import React, { useMemo, useRef, useState } from 'react';
import {
  Settings,
  Menu as MenuIcon,
  Newspaper,
  BookOpen,
  PanelRight,
  FileText,
  Users,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  Download,
  Upload,
  RotateCcw,
  Pin,
  X,
  ExternalLink,
  AlertTriangle,
  Activity,
  Database,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';
import { AVAILABLE_ICONS, IconMapper } from '../components/IconMapper';
import { StudentTrackingTab, SupabaseSyncTab } from '../components/admin/AdminSupabaseTabs';
import {
  DocumentCategory,
  DocumentItem,
  GameItem,
  HubCategory,
  MenuItem,
  NewsItem,
  ResourceItem,
  TechTip,
  CompetitionItem,
} from '../types/database';

interface AdminPanelPageProps {
  onNavigate: (path: string) => void;
}

type AdminTab =
  | 'genel'
  | 'menu'
  | 'haberler'
  | 'mufredat'
  | 'sag-panel'
  | 'evrak-kaynak'
  | 'sinif-yedek'
  | 'ogrenci-takip'
  | 'supabase';

const TAB_ITEMS: { id: AdminTab; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'genel', label: 'Genel & Banner', icon: Settings },
  { id: 'menu', label: 'Sol Menü', icon: MenuIcon },
  { id: 'haberler', label: 'Haberler (Orta)', icon: Newspaper },
  { id: 'mufredat', label: 'Ders & Müfredat', icon: BookOpen },
  { id: 'sag-panel', label: 'Sağ Panel', icon: PanelRight },
  { id: 'evrak-kaynak', label: 'Evrak & Atölye', icon: FileText },
  { id: 'sinif-yedek', label: 'Sınıflar & Yedek', icon: Users },
  { id: 'ogrenci-takip', label: 'Öğrenci Takibi', icon: Activity },
  { id: 'supabase', label: 'Veritabanı (Supabase)', icon: Database },
];

const DOC_CATEGORY_OPTIONS: { value: DocumentCategory; label: string }[] = [
  { value: 'zumre', label: 'Zümre Tutanakları' },
  { value: 'ders-plani', label: 'Yıllık / Günlük Plan' },
  { value: 'kulup', label: 'Kulüp Dosyaları' },
  { value: 'laboratuvar', label: 'BT Sınıfı / Laboratuvar' },
  { value: 'rehberlik-bep', label: 'Rehberlik & BEP' },
];

const HUB_CATEGORY_OPTIONS: { value: HubCategory; label: string }[] = [
  { value: 'kodlama', label: 'Kodlama Atölyesi' },
  { value: '3d-tasarim', label: '3 Boyutlu Tasarım' },
  { value: 'yapay-zeka', label: 'Yapay Zekâ' },
];

export const AdminPanelPage: React.FC<AdminPanelPageProps> = ({ onNavigate }) => {
  const {
    db,
    logoutAdmin,
    getThemesByGrade,
    getTopicsByGrade,
    getTopicBundle,
    updateSiteSettings,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    moveMenuItem,
    addNews,
    updateNews,
    deleteNews,
    addTopicWithDefaults,
    updateTopic,
    deleteTopic,
    updateLessonPlan,
    updateStudyContent,
    updateLectureNote,
    updateActivity,
    updateEvaluation,
    addTechTip,
    updateTechTip,
    deleteTechTip,
    addGame,
    updateGame,
    deleteGame,
    addCompetition,
    updateCompetition,
    deleteCompetition,
    addDocument,
    updateDocument,
    deleteDocument,
    addResource,
    updateResource,
    deleteResource,
    addClassRoster,
    updateClassRoster,
    deleteClassRoster,
    exportDatabaseJson,
    importDatabaseJson,
    resetDatabase,
  } = useDatabase();

  const [activeTab, setActiveTab] = useState<AdminTab>('genel');
  const [toast, setToast] = useState<{ text: string; tone?: 'success' | 'error' } | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  const showToast = (text: string, tone: 'success' | 'error' = 'success') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  /* -------------------- 1) GENEL & BANNER STATE -------------------- */
  const [settingsForm, setSettingsForm] = useState(db.siteSettings);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteSettings(settingsForm);
    showToast('Banner ve genel site ayarları kaydedildi.');
  };

  /* -------------------- 2) SOL MENU STATE -------------------- */
  const sortedMenus = useMemo(
    () => [...db.menuItems].sort((a, b) => a.order - b.order),
    [db.menuItems]
  );
  const [newMenuForm, setNewMenuForm] = useState({
    label: '',
    icon: 'FileText',
    customContent: '',
  });
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [editMenuForm, setEditMenuForm] = useState<{
    label: string;
    icon: string;
    customContent: string;
  }>({ label: '', icon: 'FileText', customContent: '' });

  const handleAddMenu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMenuForm.label.trim()) return;
    addMenuItem({
      label: newMenuForm.label.trim(),
      icon: newMenuForm.icon,
      route: '',
      type: 'custom',
      visible: true,
      customContent:
        newMenuForm.customContent.trim() ||
        'Bu özel sayfa yönetim panelinden oluşturuldu. İçeriği dilediğiniz zaman düzenleyebilirsiniz.',
    });
    setNewMenuForm({ label: '', icon: 'FileText', customContent: '' });
    showToast('Yeni menü ve özel sayfa eklendi.');
  };

  const startEditMenu = (item: MenuItem) => {
    setEditingMenuId(item.id);
    setEditMenuForm({
      label: item.label,
      icon: item.icon,
      customContent: item.customContent || '',
    });
  };

  const saveEditMenu = (item: MenuItem) => {
    if (!editMenuForm.label.trim()) return;
    updateMenuItem(item.id, {
      label: editMenuForm.label.trim(),
      icon: editMenuForm.icon,
      ...(item.type === 'custom' ? { customContent: editMenuForm.customContent } : {}),
    });
    setEditingMenuId(null);
    showToast('Menü öğesi güncellendi.');
  };

  /* -------------------- 3) HABERLER STATE -------------------- */
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsForm, setNewsForm] = useState<Omit<NewsItem, 'id'>>({
    title: '',
    category: 'Duyuru',
    date: new Date().toISOString().slice(0, 10),
    summary: '',
    content: '',
    pinned: false,
  });

  const handleSaveNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsForm.title.trim() || !newsForm.summary.trim()) return;
    if (editingNewsId) {
      updateNews(editingNewsId, newsForm);
      setEditingNewsId(null);
      showToast('Haber güncellendi.');
    } else {
      addNews(newsForm);
      showToast('Yeni haber orta alana eklendi.');
    }
    setNewsForm({
      title: '',
      category: 'Duyuru',
      date: new Date().toISOString().slice(0, 10),
      summary: '',
      content: '',
      pinned: false,
    });
  };

  const startEditNews = (item: NewsItem) => {
    setEditingNewsId(item.id);
    setNewsForm({
      title: item.title,
      category: item.category,
      date: item.date,
      summary: item.summary,
      content: item.content,
      pinned: Boolean(item.pinned),
    });
  };

  /* -------------------- 4) MUFREDAT & DERS ICERIGI STATE -------------------- */
  const [selectedGrade, setSelectedGrade] = useState<'grade-5' | 'grade-6'>('grade-5');
  const gradeThemes = useMemo(
    () => getThemesByGrade(selectedGrade),
    [getThemesByGrade, selectedGrade]
  );
  const gradeTopics = useMemo(
    () => getTopicsByGrade(selectedGrade),
    [getTopicsByGrade, selectedGrade]
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [newTopicForm, setNewTopicForm] = useState({
    themeId: '',
    weekNumber: 1,
    pageNumber: 10,
    title: '',
    summary: '',
  });

  const activeTopicId = useMemo(() => {
    if (selectedTopicId && gradeTopics.some((t) => t.id === selectedTopicId)) {
      return selectedTopicId;
    }
    return gradeTopics[0]?.id || '';
  }, [selectedTopicId, gradeTopics]);

  const activeBundle = useMemo(
    () => (activeTopicId ? getTopicBundle(activeTopicId) : null),
    [activeTopicId, getTopicBundle]
  );

  const [topicDraft, setTopicDraft] = useState<{
    topicId: string;
    title: string;
    weekNumber: number;
    pageNumber: string;
    summary: string;
    duration: string;
    learningOutcomes: string;
    temelKabuller: string;
    onDegerlendirme: string;
    kopruKurma: string;
    hour1Steps: string;
    hour2Steps: string;
    zenginlestirme: string;
    destekleme: string;
    ogretmenYansitmalari: string;
    intro: string;
    realLifeExample: string;
    summaryNote: string;
    mainActId: string;
    mainActTitle: string;
    mainActDuration: string;
    mainActSteps: string;
    mainActOutput: string;
    extraActId: string;
    extraActTitle: string;
    extraActDuration: string;
    extraActSteps: string;
    extraActOutput: string;
    extraAssessment: string;
    noteQuickSummary: string;
    noteBulletNotes: string;
    noteExamTips: string;
    noteHomeworkPrompt: string;
    matchingLines: string;
    fillBlankLines: string;
    shortAnswerLines: string;
  } | null>(null);

  const loadTopicIntoDraft = (topicId: string) => {
    setSelectedTopicId(topicId);
    const b = getTopicBundle(topicId);
    if (!b) return;
    setTopicDraft({
      topicId: b.topic.id,
      title: b.topic.title,
      weekNumber: b.topic.weekNumber,
      pageNumber: b.topic.pageNumber,
      summary: b.topic.summary,
      duration: b.lessonPlan?.duration || '2 Ders Saati (40 + 40 dk)',
      learningOutcomes: (b.lessonPlan?.ogrenmeCiktilari || []).join('\n'),
      temelKabuller: b.lessonPlan?.temelKabuller || '',
      onDegerlendirme: b.lessonPlan?.onDegerlendirme || '',
      kopruKurma: b.lessonPlan?.kopruKurma || '',
      hour1Steps: (b.lessonPlan?.hour1Steps || []).join('\n'),
      hour2Steps: (b.lessonPlan?.hour2Steps || []).join('\n'),
      zenginlestirme: b.lessonPlan?.zenginlestirme || '',
      destekleme: b.lessonPlan?.destekleme || '',
      ogretmenYansitmalari: b.lessonPlan?.ogretmenYansitmalari || '',
      intro: b.studyContent?.intro || '',
      realLifeExample: b.studyContent?.realLifeExample || '',
      summaryNote: b.studyContent?.summaryNote || '',
      mainActId: b.mainActivity?.id || '',
      mainActTitle: b.mainActivity?.title || '',
      mainActDuration: b.mainActivity?.duration || '20 Dakika',
      mainActSteps: (b.mainActivity?.steps || []).join('\n'),
      mainActOutput: b.mainActivity?.expectedOutput || '',
      extraActId: b.extraActivity?.id || '',
      extraActTitle: b.extraActivity?.title || '',
      extraActDuration: b.extraActivity?.duration || '15 Dakika',
      extraActSteps: (b.extraActivity?.steps || []).join('\n'),
      extraActOutput: b.extraActivity?.expectedOutput || '',
      extraAssessment: b.evaluation?.extraAssessment?.taskDescription || '',
      noteQuickSummary: b.lectureNote?.quickSummary || '',
      noteBulletNotes: (b.lectureNote?.bulletNotes || []).join('\n'),
      noteExamTips: (b.lectureNote?.examTips || []).join('\n'),
      noteHomeworkPrompt: b.lectureNote?.homeworkPrompt || '',
      matchingLines: (b.evaluation?.matchingItems || [])
        .map((m) => `${m.left} | ${m.right}`)
        .join('\n'),
      fillBlankLines: (b.evaluation?.fillBlankItems || [])
        .map((f) => `${f.sentenceBefore} | ${f.answer} | ${f.sentenceAfter}`)
        .join('\n'),
      shortAnswerLines: (b.evaluation?.shortAnswerItems || [])
        .map((s) => `${s.question} | ${s.sampleAnswer} | ${(s.expectedKeywords || []).join(', ')}`)
        .join('\n'),
    });
  };

  const currentDraft = useMemo(() => {
    if (topicDraft && topicDraft.topicId === activeTopicId) return topicDraft;
    if (!activeBundle) return null;
    return {
      topicId: activeBundle.topic.id,
      title: activeBundle.topic.title,
      weekNumber: activeBundle.topic.weekNumber,
      pageNumber: activeBundle.topic.pageNumber,
      summary: activeBundle.topic.summary,
      duration: activeBundle.lessonPlan?.duration || '2 Ders Saati (40 + 40 dk)',
      learningOutcomes: (activeBundle.lessonPlan?.ogrenmeCiktilari || []).join('\n'),
      temelKabuller: activeBundle.lessonPlan?.temelKabuller || '',
      onDegerlendirme: activeBundle.lessonPlan?.onDegerlendirme || '',
      kopruKurma: activeBundle.lessonPlan?.kopruKurma || '',
      hour1Steps: (activeBundle.lessonPlan?.hour1Steps || []).join('\n'),
      hour2Steps: (activeBundle.lessonPlan?.hour2Steps || []).join('\n'),
      zenginlestirme: activeBundle.lessonPlan?.zenginlestirme || '',
      destekleme: activeBundle.lessonPlan?.destekleme || '',
      ogretmenYansitmalari: activeBundle.lessonPlan?.ogretmenYansitmalari || '',
      intro: activeBundle.studyContent?.intro || '',
      realLifeExample: activeBundle.studyContent?.realLifeExample || '',
      summaryNote: activeBundle.studyContent?.summaryNote || '',
      mainActId: activeBundle.mainActivity?.id || '',
      mainActTitle: activeBundle.mainActivity?.title || '',
      mainActDuration: activeBundle.mainActivity?.duration || '20 Dakika',
      mainActSteps: (activeBundle.mainActivity?.steps || []).join('\n'),
      mainActOutput: activeBundle.mainActivity?.expectedOutput || '',
      extraActId: activeBundle.extraActivity?.id || '',
      extraActTitle: activeBundle.extraActivity?.title || '',
      extraActDuration: activeBundle.extraActivity?.duration || '15 Dakika',
      extraActSteps: (activeBundle.extraActivity?.steps || []).join('\n'),
      extraActOutput: activeBundle.extraActivity?.expectedOutput || '',
      extraAssessment: activeBundle.evaluation?.extraAssessment?.taskDescription || '',
      noteQuickSummary: activeBundle.lectureNote?.quickSummary || '',
      noteBulletNotes: (activeBundle.lectureNote?.bulletNotes || []).join('\n'),
      noteExamTips: (activeBundle.lectureNote?.examTips || []).join('\n'),
      noteHomeworkPrompt: activeBundle.lectureNote?.homeworkPrompt || '',
      matchingLines: (activeBundle.evaluation?.matchingItems || [])
        .map((m) => `${m.left} | ${m.right}`)
        .join('\n'),
      fillBlankLines: (activeBundle.evaluation?.fillBlankItems || [])
        .map((f) => `${f.sentenceBefore} | ${f.answer} | ${f.sentenceAfter}`)
        .join('\n'),
      shortAnswerLines: (activeBundle.evaluation?.shortAnswerItems || [])
        .map((s) => `${s.question} | ${s.sampleAnswer} | ${(s.expectedKeywords || []).join(', ')}`)
        .join('\n'),
    };
  }, [topicDraft, activeTopicId, activeBundle]);

  const updateDraftField = (key: string, value: string | number) => {
    if (!currentDraft) return;
    setTopicDraft({ ...currentDraft, [key]: value });
  };

  const handleSaveTopicBundle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDraft) return;
    const splitLines = (txt: string) =>
      txt
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

    updateTopic(currentDraft.topicId, {
      title: currentDraft.title.trim(),
      weekNumber: Number(currentDraft.weekNumber) || 1,
      pageNumber: String(currentDraft.pageNumber).trim() || '1',
      summary: currentDraft.summary.trim(),
    });

    updateLessonPlan(currentDraft.topicId, {
      duration: currentDraft.duration.trim(),
      ogrenmeCiktilari: splitLines(currentDraft.learningOutcomes),
      temelKabuller: currentDraft.temelKabuller.trim(),
      onDegerlendirme: currentDraft.onDegerlendirme.trim(),
      kopruKurma: currentDraft.kopruKurma.trim(),
      hour1Steps: splitLines(currentDraft.hour1Steps),
      hour2Steps: splitLines(currentDraft.hour2Steps),
      zenginlestirme: currentDraft.zenginlestirme.trim(),
      destekleme: currentDraft.destekleme.trim(),
      ogretmenYansitmalari: currentDraft.ogretmenYansitmalari.trim(),
    });

    updateStudyContent(currentDraft.topicId, {
      intro: currentDraft.intro.trim(),
      realLifeExample: currentDraft.realLifeExample.trim(),
      summaryNote: currentDraft.summaryNote.trim(),
    });

    if (currentDraft.mainActId) {
      updateActivity(currentDraft.mainActId, {
        title: currentDraft.mainActTitle.trim(),
        duration: currentDraft.mainActDuration.trim(),
        steps: splitLines(currentDraft.mainActSteps),
        expectedOutput: currentDraft.mainActOutput.trim(),
      });
    }

    if (currentDraft.extraActId) {
      updateActivity(currentDraft.extraActId, {
        title: currentDraft.extraActTitle.trim(),
        duration: currentDraft.extraActDuration.trim(),
        steps: splitLines(currentDraft.extraActSteps),
        expectedOutput: currentDraft.extraActOutput.trim(),
      });
    }

    updateLectureNote(currentDraft.topicId, {
      quickSummary: currentDraft.noteQuickSummary.trim(),
      bulletNotes: currentDraft.noteBulletNotes
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      examTips: currentDraft.noteExamTips
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      homeworkPrompt: currentDraft.noteHomeworkPrompt.trim(),
    });

    const parsedMatching = currentDraft.matchingLines
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const [left = '', right = ''] = line.split('|').map((part) => part.trim());
        return {
          id: `${currentDraft.topicId}-m-${idx + 1}`,
          left,
          right,
        };
      })
      .filter((item) => item.left && item.right);

    const parsedFillBlanks = currentDraft.fillBlankLines
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split('|').map((part) => part.trim());
        const answer = parts[1] || '';
        return {
          id: `${currentDraft.topicId}-fb-${idx + 1}`,
          sentenceBefore: parts[0] || '',
          answer,
          sentenceAfter: parts[2] || '',
          acceptedAnswers: answer ? [answer] : [],
          hint: answer ? `İlk harf: ${answer[0]}` : 'Konu kavramlarını gözden geçir.',
        };
      })
      .filter((item) => item.answer);

    const parsedShortAnswers = currentDraft.shortAnswerLines
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split('|').map((part) => part.trim());
        const expectedKeywords = (parts[2] || '')
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean);
        return {
          id: `${currentDraft.topicId}-sa-${idx + 1}`,
          question: parts[0] || '',
          sampleAnswer: parts[1] || '',
          expectedKeywords,
          guidance: 'Kendi cümlelerinle kısa ve net bir açıklama yaz.',
        };
      })
      .filter((item) => item.question && item.sampleAnswer);

    updateEvaluation(currentDraft.topicId, {
      matchingItems:
        parsedMatching.length > 0
          ? parsedMatching
          : activeBundle?.evaluation?.matchingItems || [],
      fillBlankItems:
        parsedFillBlanks.length > 0
          ? parsedFillBlanks
          : activeBundle?.evaluation?.fillBlankItems || [],
      shortAnswerItems:
        parsedShortAnswers.length > 0
          ? parsedShortAnswers
          : activeBundle?.evaluation?.shortAnswerItems || [],
      extraAssessment: {
        title: activeBundle?.evaluation?.extraAssessment?.title || 'Ek Performans Görevi',
        type: activeBundle?.evaluation?.extraAssessment?.type || 'Performans Görevi',
        taskDescription: currentDraft.extraAssessment.trim(),
        rubricCriteria: activeBundle?.evaluation?.extraAssessment?.rubricCriteria || [],
      },
    });

    showToast('Ders planı, konu anlatımı, ders notu, etkinlik ve değerlendirme kaydedildi.');
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const targetThemeId = newTopicForm.themeId || gradeThemes[0]?.id;
    if (!targetThemeId || !newTopicForm.title.trim()) return;
    const newId = addTopicWithDefaults({
      gradeId: selectedGrade,
      themeId: targetThemeId,
      weekNumber: Number(newTopicForm.weekNumber) || gradeTopics.length + 1,
      pageNumber: String(newTopicForm.pageNumber).trim() || '1',
      title: newTopicForm.title.trim(),
      summary: newTopicForm.summary.trim() || `${newTopicForm.title.trim()} konusunun Maarif Modeli ders akışı.`,
    });
    setShowAddTopic(false);
    setNewTopicForm({ themeId: '', weekNumber: gradeTopics.length + 2, pageNumber: 10, title: '', summary: '' });
    setSelectedTopicId(newId);
    setTopicDraft(null);
    showToast('Yeni alt başlık ve 2 saatlik Maarif ders paketi oluşturuldu.');
  };

  /* -------------------- 5) SAG PANEL (IPUCU / OYUN / YARISMA) -------------------- */
  const [rightSubTab, setRightSubTab] = useState<'ipucu' | 'oyun' | 'yarisma'>('ipucu');

  // Tech Tips
  const [editingTipId, setEditingTipId] = useState<string | null>(null);
  const [tipForm, setTipForm] = useState<Omit<TechTip, 'id'>>({
    title: '',
    category: 'Dijital İpucu',
    content: '',
    active: true,
  });

  const handleSaveTip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipForm.title.trim() || !tipForm.content.trim()) return;
    if (editingTipId) {
      updateTechTip(editingTipId, tipForm);
      setEditingTipId(null);
      showToast('Teknolojik ipucu güncellendi.');
    } else {
      addTechTip(tipForm);
      showToast('Yeni teknolojik ipucu eklendi.');
    }
    setTipForm({ title: '', category: 'Dijital İpucu', content: '', active: true });
  };

  // Games
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [gameForm, setGameForm] = useState<Omit<GameItem, 'id'>>({
    title: '',
    description: '',
    category: 'Kodlama',
    gradeLevel: '5. ve 6. Sınıf',
    kind: 'link',
    url: '',
  });

  const handleSaveGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameForm.title.trim() || !gameForm.description.trim()) return;
    if (editingGameId) {
      updateGame(editingGameId, gameForm);
      setEditingGameId(null);
      showToast('Oyun bilgisi güncellendi.');
    } else {
      addGame({ ...gameForm, kind: 'link' });
      showToast('Yeni oyun Oyunlar Klasörüne eklendi.');
    }
    setGameForm({
      title: '',
      description: '',
      category: 'Kodlama',
      gradeLevel: '5. ve 6. Sınıf',
      kind: 'link',
      url: '',
    });
  };

  // Competitions
  const [editingCompId, setEditingCompId] = useState<string | null>(null);
  const [compForm, setCompForm] = useState<Omit<CompetitionItem, 'id'>>({
    title: '',
    organizer: '',
    deadline: '',
    gradeLevel: '5. ve 6. Sınıf',
    summary: '',
    url: '',
  });

  const handleSaveComp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compForm.title.trim() || !compForm.organizer.trim()) return;
    if (editingCompId) {
      updateCompetition(editingCompId, compForm);
      setEditingCompId(null);
      showToast('Yarışma bilgisi güncellendi.');
    } else {
      addCompetition(compForm);
      showToast('Yeni yarışma eklendi.');
    }
    setCompForm({
      title: '',
      organizer: '',
      deadline: '',
      gradeLevel: '5. ve 6. Sınıf',
      summary: '',
      url: '',
    });
  };

  /* -------------------- 6) EVRAKLAR & ATOLYE KAYNAKLARI -------------------- */
  const [docSubTab, setDocSubTab] = useState<'evrak' | 'kaynak'>('evrak');
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [docForm, setDocForm] = useState<Omit<DocumentItem, 'id'>>({
    title: '',
    category: 'zumre',
    gradeScope: '5. ve 6. Sınıflar',
    updatedAt: new Date().toISOString().slice(0, 10),
    description: '',
    content: '',
  });

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docForm.title.trim() || !docForm.content.trim()) return;
    if (editingDocId) {
      updateDocument(editingDocId, docForm);
      setEditingDocId(null);
      showToast('Evrak güncellendi.');
    } else {
      addDocument(docForm);
      showToast('Yeni öğretmen evrağı eklendi.');
    }
    setDocForm({
      title: '',
      category: 'zumre',
      gradeScope: '5. ve 6. Sınıflar',
      updatedAt: new Date().toISOString().slice(0, 10),
      description: '',
      content: '',
    });
  };

  const [editingResId, setEditingResId] = useState<string | null>(null);
  const [resForm, setResForm] = useState<{
    hubCategory: HubCategory;
    title: string;
    level: string;
    toolName: string;
    description: string;
    stepsText: string;
    url: string;
  }>({
    hubCategory: 'kodlama',
    title: '',
    level: '5. Sınıf',
    toolName: '',
    description: '',
    stepsText: '',
    url: '',
  });

  const handleSaveRes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resForm.title.trim() || !resForm.toolName.trim()) return;
    const payload: Omit<ResourceItem, 'id'> = {
      hubCategory: resForm.hubCategory,
      title: resForm.title.trim(),
      level: resForm.level.trim() || '5. ve 6. Sınıf',
      toolName: resForm.toolName.trim(),
      description: resForm.description.trim(),
      steps: resForm.stepsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      url: resForm.url.trim() || undefined,
    };
    if (editingResId) {
      updateResource(editingResId, payload);
      setEditingResId(null);
      showToast('Atölye kaynağı güncellendi.');
    } else {
      addResource(payload);
      showToast('Yeni atölye kaynağı eklendi.');
    }
    setResForm({
      hubCategory: 'kodlama',
      title: '',
      level: '5. Sınıf',
      toolName: '',
      description: '',
      stepsText: '',
      url: '',
    });
  };

  /* -------------------- 7) SINIF LISTELERI & YEDEK -------------------- */
  const [newClassName, setNewClassName] = useState('');
  const [newStudentsText, setNewStudentsText] = useState('');
  const [editingRosterId, setEditingRosterId] = useState<string | null>(null);
  const [editRosterName, setEditRosterName] = useState('');
  const [editRosterStudents, setEditRosterStudents] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddRoster = (e: React.FormEvent) => {
    e.preventDefault();
    const list = newStudentsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!newClassName.trim() || list.length === 0) return;
    addClassRoster(newClassName.trim(), list);
    setNewClassName('');
    setNewStudentsText('');
    showToast('Yeni sınıf listesi eklendi.');
  };

  const handleExportJson = () => {
    const json = exportDatabaseJson();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bty-ogretmen-gunlugu-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Veritabanı yedeği (.json) indirildi.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = importDatabaseJson(String(reader.result || ''));
      showToast(result.message, result.ok ? 'success' : 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetAll = () => {
    resetDatabase();
    setConfirmReset(false);
    setTopicDraft(null);
    showToast('Tüm veriler başlangıç Maarif Modeli içeriğine sıfırlandı.');
  };

  const handleLogout = () => {
    logoutAdmin();
    onNavigate('/');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
            İçerik Yönetim Sistemi (CMS)
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
            Yönetim Paneli
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Sol menüyü, orta haber akışını, 5. ve 6. sınıf Maarif ders planlarını, sağ paneli ve tüm site ayarlarını buradan yönetin.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="h-10 px-4 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium text-sm whitespace-nowrap transition cursor-pointer"
          >
            Siteyi Gör
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="h-10 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm inline-flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Güvenli Çıkış
          </button>
        </div>
      </div>

      {/* Inline Toast */}
      {toast && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm font-medium ${
            toast.tone === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.tone === 'error' ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 rounded-lg hover:bg-black/5 cursor-pointer"
            aria-label="Bildirimi kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2 flex flex-wrap gap-1.5">
        {TAB_ITEMS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setConfirmDeleteKey(null);
                if (tab.id === 'genel') setSettingsForm(db.siteSettings);
              }}
              className={`h-10 px-3.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-[#0F4C81] text-white shadow-sm'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: GENEL & BANNER ================= */}
      {activeTab === 'genel' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
        >
          <h2 className="text-lg font-bold text-slate-900">
            Üst Banner, Karşılama Alanı ve Sağ Panel Görünürlüğü
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Banner Ana Başlık
              </label>
              <input
                type="text"
                value={settingsForm.bannerTitle}
                onChange={(e) => setSettingsForm({ ...settingsForm, bannerTitle: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Banner Alt Başlık
              </label>
              <input
                type="text"
                value={settingsForm.bannerSubtitle}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, bannerSubtitle: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Öğretmen Adı Soyadı
              </label>
              <input
                type="text"
                value={settingsForm.teacherName}
                onChange={(e) => setSettingsForm({ ...settingsForm, teacherName: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Okul Adı
              </label>
              <input
                type="text"
                value={settingsForm.schoolName}
                onChange={(e) => setSettingsForm({ ...settingsForm, schoolName: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Eğitim-Öğretim Yılı
              </label>
              <input
                type="text"
                value={settingsForm.academicYear}
                onChange={(e) => setSettingsForm({ ...settingsForm, academicYear: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Ana Sayfa Karşılama Başlığı
              </label>
              <input
                type="text"
                value={settingsForm.welcomeTitle}
                onChange={(e) => setSettingsForm({ ...settingsForm, welcomeTitle: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Ana Sayfa Karşılama Metni (Orta Alan)
            </label>
            <textarea
              rows={3}
              value={settingsForm.welcomeText}
              onChange={(e) => setSettingsForm({ ...settingsForm, welcomeText: e.target.value })}
              className="w-full p-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1">
              Alt Bilgi (Footer) Notu
            </label>
            <input
              type="text"
              value={settingsForm.footerNote}
              onChange={(e) => setSettingsForm({ ...settingsForm, footerNote: e.target.value })}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
            />
          </div>

          <div className="pt-3 border-t border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 mb-3">
              Sağ Panel Kutularını Aç / Kapat
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { key: 'showTechTipWidget' as const, label: 'Günün Teknolojik İpucu' },
                { key: 'showGamesWidget' as const, label: 'Oyunlar Klasörü' },
                { key: 'showCompetitionsWidget' as const, label: 'Yarışmalar Menüsü' },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={settingsForm[toggle.key]}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, [toggle.key]: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#0F4C81]"
                  />
                  <span className="text-sm font-medium text-slate-800">{toggle.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="h-11 px-6 rounded-xl bg-[#0F4C81] hover:bg-[#0c3c66] text-white font-semibold inline-flex items-center gap-2 cursor-pointer transition"
            >
              <Save className="w-4 h-4" />
              Ayarları Kaydet
            </button>
          </div>
        </form>
      )}

      {/* ================= TAB 2: SOL MENU ================= */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          {/* Add Custom Menu */}
          <form
            onSubmit={handleAddMenu}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Sol Menüye Yeni Sayfa / Menü Ekle
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Menü Başlığı
                </label>
                <input
                  type="text"
                  required
                  value={newMenuForm.label}
                  onChange={(e) => setNewMenuForm({ ...newMenuForm, label: e.target.value })}
                  placeholder="Örn: Robotik Atölyesi, Veli Rehberi..."
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Menü İkonu
                </label>
                <div className="flex items-center gap-2">
                  <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0F4C81] shrink-0">
                    <IconMapper name={newMenuForm.icon} className="w-5 h-5" />
                  </div>
                  <select
                    value={newMenuForm.icon}
                    onChange={(e) => setNewMenuForm({ ...newMenuForm, icon: e.target.value })}
                    className="w-full h-11 px-3 rounded-xl border border-slate-300 text-slate-900 bg-white"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic.value} value={ic.value}>
                        {ic.label} ({ic.value})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Özel Sayfa İçeriği
              </label>
              <textarea
                rows={4}
                value={newMenuForm.customContent}
                onChange={(e) => setNewMenuForm({ ...newMenuForm, customContent: e.target.value })}
                placeholder="Bu menüye tıklandığında öğrencilerin göreceği metni ve bağlantıları yazın..."
                className="w-full p-3.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>
            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-2 cursor-pointer transition"
            >
              <Plus className="w-4 h-4" />
              Menüyü Ekle
            </button>
          </form>

          {/* Existing Menu List */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Mevcut Sol Menü Öğeleri ({sortedMenus.length})
            </h2>
            {sortedMenus.map((item, idx) => {
              const isEditing = editingMenuId === item.id;
              const isAdminRoute = item.route === '/yonetim';
              const delKey = `menu-${item.id}`;
              return (
                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-4 bg-slate-50/60 space-y-3"
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editMenuForm.label}
                          onChange={(e) =>
                            setEditMenuForm({ ...editMenuForm, label: e.target.value })
                          }
                          className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-slate-900"
                        />
                        <select
                          value={editMenuForm.icon}
                          onChange={(e) =>
                            setEditMenuForm({ ...editMenuForm, icon: e.target.value })
                          }
                          className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-slate-900"
                        >
                          {AVAILABLE_ICONS.map((ic) => (
                            <option key={ic.value} value={ic.value}>
                              {ic.label} ({ic.value})
                            </option>
                          ))}
                        </select>
                      </div>
                      {item.type === 'custom' && (
                        <textarea
                          rows={4}
                          value={editMenuForm.customContent}
                          onChange={(e) =>
                            setEditMenuForm({ ...editMenuForm, customContent: e.target.value })
                          }
                          className="w-full p-3 rounded-lg border border-slate-300 bg-white text-slate-900 text-sm"
                        />
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => saveEditMenu(item)}
                          className="h-10 px-4 rounded-lg bg-[#0F4C81] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Save className="w-4 h-4" /> Kaydet
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingMenuId(null)}
                          className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium cursor-pointer"
                        >
                          Vazgeç
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0F4C81] shrink-0">
                          <IconMapper name={item.icon} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 truncate">
                            {item.label}
                          </div>
                          <div className="text-xs text-slate-500">
                            {item.type === 'custom' ? 'Özel Sayfa' : 'Sistem Menüsü'} · Yol:{' '}
                            {item.route} · {item.visible ? 'Görünür' : 'Gizli'}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveMenuItem(item.id, 'up')}
                          className="h-10 w-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                          title="Yukarı Taşı"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === sortedMenus.length - 1}
                          onClick={() => moveMenuItem(item.id, 'down')}
                          className="h-10 w-10 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 flex items-center justify-center cursor-pointer"
                          title="Aşağı Taşı"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        {!isAdminRoute && (
                          <button
                            type="button"
                            onClick={() => {
                              updateMenuItem(item.id, { visible: !item.visible });
                              showToast(
                                item.visible ? 'Menü gizlendi.' : 'Menü tekrar görünür yapıldı.'
                              );
                            }}
                            className="h-10 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {item.visible ? (
                              <>
                                <EyeOff className="w-4 h-4 text-slate-500" /> Gizle
                              </>
                            ) : (
                              <>
                                <Eye className="w-4 h-4 text-emerald-600" /> Göster
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startEditMenu(item)}
                          className="h-10 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4 text-[#0284C7]" /> Düzenle
                        </button>
                        {!isAdminRoute &&
                          (confirmDeleteKey === delKey ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteMenuItem(item.id);
                                  setConfirmDeleteKey(null);
                                  showToast('Menü öğesi silindi.');
                                }}
                                className="h-10 px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                              >
                                Silmeyi Onayla
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(null)}
                                className="h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs cursor-pointer"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(delKey)}
                              className="h-10 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" /> Çıkar
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 3: HABERLER (ORTA ALAN) ================= */}
      {activeTab === 'haberler' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveNews}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                {editingNewsId ? 'Haberi Düzenle' : 'Ana Sayfaya Yeni Haber / Duyuru Ekle'}
              </h2>
              {editingNewsId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNewsId(null);
                    setNewsForm({
                      title: '',
                      category: 'Duyuru',
                      date: new Date().toISOString().slice(0, 10),
                      summary: '',
                      content: '',
                      pinned: false,
                    });
                  }}
                  className="text-sm text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Düzenlemeyi İptal Et
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Haber Başlığı
                </label>
                <input
                  type="text"
                  required
                  value={newsForm.title}
                  onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                  placeholder="Örn: Bilişim Haftası Scratch Yarışması Başlıyor!"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Tarih</label>
                <input
                  type="date"
                  value={newsForm.date}
                  onChange={(e) => setNewsForm({ ...newsForm, date: e.target.value })}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Kategori</label>
                <input
                  type="text"
                  value={newsForm.category}
                  onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
                  placeholder="Duyuru, Etkinlik, Proje, Yarışma..."
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900"
                />
              </div>
              <label className="flex items-center gap-2.5 pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(newsForm.pinned)}
                  onChange={(e) => setNewsForm({ ...newsForm, pinned: e.target.checked })}
                  className="w-4 h-4 accent-[#0F4C81]"
                />
                <span className="text-sm font-semibold text-slate-700">
                  Ana sayfada en üste sabitle
                </span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Kısa Özet</label>
              <input
                type="text"
                required
                value={newsForm.summary}
                onChange={(e) => setNewsForm({ ...newsForm, summary: e.target.value })}
                placeholder="Haber kartında görünecek 1-2 cümlelik özet"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Haber Detay Metni
              </label>
              <textarea
                rows={4}
                value={newsForm.content}
                onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
                placeholder="Haberin tüm ayrıntılarını buraya yazın..."
                className="w-full p-3.5 rounded-xl border border-slate-300 text-slate-900"
              />
            </div>

            <button
              type="submit"
              className="h-11 px-5 rounded-xl bg-[#0F4C81] hover:bg-[#0c3c66] text-white font-semibold inline-flex items-center gap-2 cursor-pointer transition"
            >
              {editingNewsId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {editingNewsId ? 'Değişiklikleri Kaydet' : 'Haberi Yayınla'}
            </button>
          </form>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              Yayındaki Haberler ({db.news.length})
            </h2>
            {db.news.map((item) => {
              const delKey = `news-${item.id}`;
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                      <span className="font-semibold text-[#0284C7]">{item.category}</span>
                      <span>·</span>
                      <span>{item.date}</span>
                      {item.pinned && (
                        <span className="text-amber-700 font-semibold inline-flex items-center gap-1">
                          <Pin className="w-3 h-3" /> Sabitli
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-slate-900">{item.title}</div>
                    <p className="text-sm text-slate-600 line-clamp-2 mt-0.5">{item.summary}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateNews(item.id, { pinned: !item.pinned })}
                      className="h-10 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                    >
                      {item.pinned ? 'Sabiti Kaldır' : 'Sabitle'}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditNews(item)}
                      className="h-10 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#0284C7]" /> Düzenle
                    </button>
                    {confirmDeleteKey === delKey ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            deleteNews(item.id);
                            setConfirmDeleteKey(null);
                            showToast('Haber silindi.');
                          }}
                          className="h-10 px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Onayla
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs cursor-pointer"
                        >
                          İptal
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(delKey)}
                        className="h-10 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 4: DERS & MUFREDAT ================= */}
      {activeTab === 'mufredat' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(['grade-5', 'grade-6'] as const).map((gid) => (
                  <button
                    key={gid}
                    type="button"
                    onClick={() => {
                      setSelectedGrade(gid);
                      setSelectedTopicId('');
                      setTopicDraft(null);
                    }}
                    className={`h-10 px-4 rounded-xl text-sm font-semibold cursor-pointer transition ${
                      selectedGrade === gid
                        ? 'bg-[#0F4C81] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {gid === 'grade-5' ? '5. Sınıf Müfredatı' : '6. Sınıf Müfredatı'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowAddTopic((p) => !p)}
                className="h-10 px-4 rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Yeni Alt Başlık Ekle
              </button>
            </div>

            {showAddTopic && (
              <form
                onSubmit={handleCreateTopic}
                className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-3"
              >
                <h3 className="font-bold text-slate-900 text-sm">
                  {selectedGrade === 'grade-5' ? '5. Sınıfa' : '6. Sınıfa'} Yeni Hafta / Alt Başlık Ekle
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tema</label>
                    <select
                      value={newTopicForm.themeId || gradeThemes[0]?.id || ''}
                      onChange={(e) => setNewTopicForm({ ...newTopicForm, themeId: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    >
                      {gradeThemes.map((th) => (
                        <option key={th.id} value={th.id}>
                          {th.order}. Tema: {th.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Hafta No
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={newTopicForm.weekNumber}
                      onChange={(e) =>
                        setNewTopicForm({ ...newTopicForm, weekNumber: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kitap Sayfa No
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={newTopicForm.pageNumber}
                      onChange={(e) =>
                        setNewTopicForm({ ...newTopicForm, pageNumber: Number(e.target.value) })
                      }
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={newTopicForm.title}
                  onChange={(e) => setNewTopicForm({ ...newTopicForm, title: e.target.value })}
                  placeholder="Alt başlık adı (Örn: Güvenli Parola Tasarımı)"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <input
                  type="text"
                  value={newTopicForm.summary}
                  onChange={(e) => setNewTopicForm({ ...newTopicForm, summary: e.target.value })}
                  placeholder="Kısa konu özeti"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="h-10 px-4 rounded-lg bg-[#059669] text-white text-sm font-semibold cursor-pointer"
                  >
                    Konuyu Oluştur
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddTopic(false)}
                    className="h-10 px-4 rounded-lg border border-slate-300 bg-white text-sm cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </div>
              </form>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Düzenlenecek Hafta / Alt Başlık Seçin ({gradeTopics.length} Konu)
              </label>
              <select
                value={activeTopicId}
                onChange={(e) => loadTopicIntoDraft(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium"
              >
                {gradeTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.weekNumber}. Hafta — {t.title} (s. {t.pageNumber})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {currentDraft && (
            <form
              onSubmit={handleSaveTopicBundle}
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {currentDraft.weekNumber}. Hafta İçerik Düzenleyici
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ders planı, konu anlatımı, etkinlik ve değerlendirme tek kayıt altında güncellenir.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/konu/${currentDraft.topicId}`)}
                    className="h-10 px-3.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Sayfayı Aç
                  </button>
                  {confirmDeleteKey === `topic-${currentDraft.topicId}` ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          deleteTopic(currentDraft.topicId);
                          setSelectedTopicId('');
                          setTopicDraft(null);
                          setConfirmDeleteKey(null);
                          showToast('Alt başlık silindi.');
                        }}
                        className="h-10 px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        Silmeyi Onayla
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="h-10 px-3 rounded-xl border border-slate-300 text-xs cursor-pointer"
                      >
                        İptal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`topic-${currentDraft.topicId}`)}
                      className="h-10 px-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                    >
                      Konuyu Sil
                    </button>
                  )}
                </div>
              </div>

              {/* Temel Konu Bilgileri */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alt Başlık Adı
                  </label>
                  <input
                    type="text"
                    value={currentDraft.title}
                    onChange={(e) => updateDraftField('title', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Hafta No
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={currentDraft.weekNumber}
                    onChange={(e) => updateDraftField('weekNumber', Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sayfa No
                  </label>
                  <input
                    type="text"
                    value={currentDraft.pageNumber}
                    onChange={(e) => updateDraftField('pageNumber', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Konu Özeti
                  </label>
                  <input
                    type="text"
                    value={currentDraft.summary}
                    onChange={(e) => updateDraftField('summary', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* Maarif 2 Saatlik Ders Plani */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="font-bold text-[#0F4C81] text-sm">
                  1. Türkiye Yüzyılı Maarif Modeli 2 Saatlik Ders Planı
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Süre</label>
                    <input
                      type="text"
                      value={currentDraft.duration}
                      onChange={(e) => updateDraftField('duration', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Temel Kabuller
                    </label>
                    <input
                      type="text"
                      value={currentDraft.temelKabuller}
                      onChange={(e) => updateDraftField('temelKabuller', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ön Değerlendirme Süreci
                    </label>
                    <textarea
                      rows={2}
                      value={currentDraft.onDegerlendirme}
                      onChange={(e) => updateDraftField('onDegerlendirme', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Köprü Kurma
                    </label>
                    <textarea
                      rows={2}
                      value={currentDraft.kopruKurma}
                      onChange={(e) => updateDraftField('kopruKurma', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Öğrenme Çıktıları (Her satıra 1 çıktı)
                    </label>
                    <textarea
                      rows={3}
                      value={currentDraft.learningOutcomes}
                      onChange={(e) => updateDraftField('learningOutcomes', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      1. Ders Saati Akışı (Her satıra 1 adım)
                    </label>
                    <textarea
                      rows={4}
                      value={currentDraft.hour1Steps}
                      onChange={(e) => updateDraftField('hour1Steps', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      2. Ders Saati Akışı (Her satıra 1 adım)
                    </label>
                    <textarea
                      rows={4}
                      value={currentDraft.hour2Steps}
                      onChange={(e) => updateDraftField('hour2Steps', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Farklılaştırma — Zenginleştirme
                    </label>
                    <textarea
                      rows={2}
                      value={currentDraft.zenginlestirme}
                      onChange={(e) => updateDraftField('zenginlestirme', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Farklılaştırma — Destekleme
                    </label>
                    <textarea
                      rows={2}
                      value={currentDraft.destekleme}
                      onChange={(e) => updateDraftField('destekleme', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Öğretmen Yansıtmaları
                    </label>
                    <input
                      type="text"
                      value={currentDraft.ogretmenYansitmalari}
                      onChange={(e) => updateDraftField('ogretmenYansitmalari', e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Konu Anlatimi */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="font-bold text-[#0F4C81] text-sm">2. Konu Anlatımı</h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Giriş Açıklaması
                  </label>
                  <textarea
                    rows={3}
                    value={currentDraft.intro}
                    onChange={(e) => updateDraftField('intro', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Günlük Yaşam Örneği
                    </label>
                    <textarea
                      rows={2}
                      value={currentDraft.realLifeExample}
                      onChange={(e) => updateDraftField('realLifeExample', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Kısa Özet Notu
                    </label>
                    <textarea
                      rows={2}
                      value={currentDraft.summaryNote}
                      onChange={(e) => updateDraftField('summaryNote', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Etkinlik & Ek Etkinlik */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="font-bold text-[#0F4C81] text-sm">
                  3. Sınıf İçi Etkinlik & Ek Etkinlik
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">Ana Etkinlik</div>
                    <input
                      type="text"
                      value={currentDraft.mainActTitle}
                      onChange={(e) => updateDraftField('mainActTitle', e.target.value)}
                      placeholder="Etkinlik başlığı"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="text"
                      value={currentDraft.mainActDuration}
                      onChange={(e) => updateDraftField('mainActDuration', e.target.value)}
                      placeholder="Süre"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <textarea
                      rows={3}
                      value={currentDraft.mainActSteps}
                      onChange={(e) => updateDraftField('mainActSteps', e.target.value)}
                      placeholder="Uygulama adımları (her satıra 1 adım)"
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="text"
                      value={currentDraft.mainActOutput}
                      onChange={(e) => updateDraftField('mainActOutput', e.target.value)}
                      placeholder="Beklenen öğrenci ürünü"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="text-xs font-bold text-slate-700">Ek Etkinlik</div>
                    <input
                      type="text"
                      value={currentDraft.extraActTitle}
                      onChange={(e) => updateDraftField('extraActTitle', e.target.value)}
                      placeholder="Ek etkinlik başlığı"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="text"
                      value={currentDraft.extraActDuration}
                      onChange={(e) => updateDraftField('extraActDuration', e.target.value)}
                      placeholder="Süre"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <textarea
                      rows={3}
                      value={currentDraft.extraActSteps}
                      onChange={(e) => updateDraftField('extraActSteps', e.target.value)}
                      placeholder="Ek etkinlik adımları (her satıra 1 adım)"
                      className="w-full p-2.5 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="text"
                      value={currentDraft.extraActOutput}
                      onChange={(e) => updateDraftField('extraActOutput', e.target.value)}
                      placeholder="Beklenen ürün"
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Haftalık Ders Notu */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="font-bold text-[#0F4C81] text-sm">
                  4. Haftalık Ders Notu (Öğrenci Defter Özeti)
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Haftanın Kısa Özeti
                  </label>
                  <textarea
                    rows={2}
                    value={currentDraft.noteQuickSummary}
                    onChange={(e) => updateDraftField('noteQuickSummary', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Deftere Yazılacak Maddeler (Her satır bir madde)
                    </label>
                    <textarea
                      rows={4}
                      value={currentDraft.noteBulletNotes}
                      onChange={(e) => updateDraftField('noteBulletNotes', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Sınav &amp; Tekrar İpuçları (Her satır bir ipucu)
                    </label>
                    <textarea
                      rows={4}
                      value={currentDraft.noteExamTips}
                      onChange={(e) => updateDraftField('noteExamTips', e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Haftanın Kısa Pekiştirme Görevi
                  </label>
                  <input
                    type="text"
                    value={currentDraft.noteHomeworkPrompt}
                    onChange={(e) => updateDraftField('noteHomeworkPrompt', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              {/* Çok Türlü Değerlendirme & Ek Performans Görevi */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h3 className="font-bold text-[#0F4C81] text-sm">
                  5. Çok Türlü Değerlendirme &amp; Performans Görevi
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Eşleştirme Soruları (Her satır: Kavram | Karşılık)
                  </label>
                  <textarea
                    rows={4}
                    value={currentDraft.matchingLines}
                    onChange={(e) => updateDraftField('matchingLines', e.target.value)}
                    placeholder="Örnek: Algoritma | Bir problemi çözmek için izlenen sıralı adımlar"
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Boşluk Doldurma Soruları (Her satır: Boşluktan Önce | Doğru Kelime | Boşluktan Sonra)
                  </label>
                  <textarea
                    rows={4}
                    value={currentDraft.fillBlankLines}
                    onChange={(e) => updateDraftField('fillBlankLines', e.target.value)}
                    placeholder="Örnek: Güvenli parola oluştururken | karmaşık | karakterler kullanmalıyız."
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Kısa Cevaplı Açık Sorular (Her satır: Soru | Örnek Cevap | anahtar1, anahtar2)
                  </label>
                  <textarea
                    rows={3}
                    value={currentDraft.shortAnswerLines}
                    onChange={(e) => updateDraftField('shortAnswerLines', e.target.value)}
                    placeholder="Örnek: Güçlü bir parolada neler bulunmalıdır? | Büyük-küçük harf, rakam ve sembol içermelidir. | harf, rakam, sembol"
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Ek Değerlendirme / Performans Görevi Açıklaması
                  </label>
                  <textarea
                    rows={2}
                    value={currentDraft.extraAssessment}
                    onChange={(e) => updateDraftField('extraAssessment', e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="h-11 px-6 rounded-xl bg-[#0F4C81] hover:bg-[#0c3c66] text-white font-semibold inline-flex items-center gap-2 cursor-pointer transition"
                >
                  <Save className="w-4 h-4" />
                  Ders Paketini Kaydet
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ================= TAB 5: SAG PANEL ================= */}
      {activeTab === 'sag-panel' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'ipucu' as const, label: `Günün İpuçları (${db.techTips.length})` },
              { id: 'oyun' as const, label: `Oyunlar Klasörü (${db.games.length})` },
              { id: 'yarisma' as const, label: `Yarışmalar (${db.competitions.length})` },
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setRightSubTab(sub.id)}
                className={`h-10 px-4 rounded-xl text-sm font-semibold cursor-pointer transition ${
                  rightSubTab === sub.id
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>

          {/* 5A: GUNUN TEKNOLOJIK IPUCU */}
          {rightSubTab === 'ipucu' && (
            <div className="space-y-5">
              <form
                onSubmit={handleSaveTip}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  {editingTipId ? 'Teknolojik İpucunu Düzenle' : 'Yeni Teknolojik İpucu Ekle'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={tipForm.title}
                    onChange={(e) => setTipForm({ ...tipForm, title: e.target.value })}
                    placeholder="İpucu başlığı (Örn: Ctrl + Shift + T Kısayolu)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    value={tipForm.category}
                    onChange={(e) => setTipForm({ ...tipForm, category: e.target.value })}
                    placeholder="Kategori (Kısayollar, Güvenlik, Verimlilik...)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={tipForm.content}
                  onChange={(e) => setTipForm({ ...tipForm, content: e.target.value })}
                  placeholder="İpucu açıklaması..."
                  className="w-full p-3.5 rounded-xl border border-slate-300"
                />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tipForm.active}
                      onChange={(e) => setTipForm({ ...tipForm, active: e.target.checked })}
                      className="w-4 h-4 accent-[#0F4C81]"
                    />
                    Sağ panelde gösterilsin
                  </label>
                  <button
                    type="submit"
                    className="h-10 px-5 rounded-xl bg-[#0F4C81] text-white text-sm font-semibold cursor-pointer"
                  >
                    {editingTipId ? 'Güncelle' : 'İpucu Ekle'}
                  </button>
                </div>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                {db.techTips.map((tip) => (
                  <div
                    key={tip.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-amber-700">{tip.category}</div>
                      <div className="font-bold text-slate-900">{tip.title}</div>
                      <p className="text-sm text-slate-600 mt-0.5">{tip.content}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateTechTip(tip.id, { active: !tip.active })}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                      >
                        {tip.active ? 'Aktif' : 'Pasif'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTipId(tip.id);
                          setTipForm({
                            title: tip.title,
                            category: tip.category,
                            content: tip.content,
                            active: tip.active,
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteTechTip(tip.id);
                          showToast('İpucu silindi.');
                        }}
                        className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5B: OYUNLAR KLASORU */}
          {rightSubTab === 'oyun' && (
            <div className="space-y-5">
              <form
                onSubmit={handleSaveGame}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  {editingGameId ? 'Oyunu Düzenle' : 'Oyunlar Klasörüne Yeni Oyun Ekle'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={gameForm.title}
                    onChange={(e) => setGameForm({ ...gameForm, title: e.target.value })}
                    placeholder="Oyun adı (Örn: Code.org Labirent)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    value={gameForm.category}
                    onChange={(e) => setGameForm({ ...gameForm, category: e.target.value })}
                    placeholder="Kategori (Kodlama, Güvenlik, Mantık)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    value={gameForm.gradeLevel}
                    onChange={(e) => setGameForm({ ...gameForm, gradeLevel: e.target.value })}
                    placeholder="Sınıf (5. Sınıf, 6. Sınıf, 5. ve 6. Sınıf)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                </div>
                <input
                  type="url"
                  value={gameForm.url || ''}
                  onChange={(e) => setGameForm({ ...gameForm, url: e.target.value })}
                  placeholder="Oyun bağlantısı (https://...)"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300"
                />
                <textarea
                  rows={2}
                  required
                  value={gameForm.description}
                  onChange={(e) => setGameForm({ ...gameForm, description: e.target.value })}
                  placeholder="Öğrenciler için kısa oyun açıklaması"
                  className="w-full p-3.5 rounded-xl border border-slate-300"
                />
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#059669] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {editingGameId ? 'Oyunu Güncelle' : 'Klasöre Ekle'}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                {db.games.map((g) => (
                  <div
                    key={g.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#0284C7]">
                        {g.category} · {g.gradeLevel} ·{' '}
                        {g.kind === 'builtin' ? 'Yerleşik Oyun' : 'Harici Bağlantı'}
                      </div>
                      <div className="font-bold text-slate-900">{g.title}</div>
                      <p className="text-sm text-slate-600">{g.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGameId(g.id);
                          setGameForm({
                            title: g.title,
                            description: g.description,
                            category: g.category,
                            gradeLevel: g.gradeLevel,
                            kind: g.kind,
                            builtinKey: g.builtinKey,
                            url: g.url || '',
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteGame(g.id);
                          showToast('Oyun klasörden kaldırıldı.');
                        }}
                        className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5C: YARISMALAR */}
          {rightSubTab === 'yarisma' && (
            <div className="space-y-5">
              <form
                onSubmit={handleSaveComp}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  {editingCompId ? 'Yarışmayı Düzenle' : 'Yeni Yarışma Ekle'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={compForm.title}
                    onChange={(e) => setCompForm({ ...compForm, title: e.target.value })}
                    placeholder="Yarışma adı"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    required
                    value={compForm.organizer}
                    onChange={(e) => setCompForm({ ...compForm, organizer: e.target.value })}
                    placeholder="Düzenleyen kurum (MEB, TÜBİTAK, TEKNOFEST...)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    value={compForm.deadline}
                    onChange={(e) => setCompForm({ ...compForm, deadline: e.target.value })}
                    placeholder="Son başvuru (Örn: 15 Mart 2026)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    value={compForm.gradeLevel}
                    onChange={(e) => setCompForm({ ...compForm, gradeLevel: e.target.value })}
                    placeholder="Hedef kitle (5. ve 6. Sınıflar)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                </div>
                <input
                  type="url"
                  value={compForm.url}
                  onChange={(e) => setCompForm({ ...compForm, url: e.target.value })}
                  placeholder="Resmi başvuru / bilgi linki (https://...)"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300"
                />
                <textarea
                  rows={2}
                  value={compForm.summary}
                  onChange={(e) => setCompForm({ ...compForm, summary: e.target.value })}
                  placeholder="Yarışma özeti ve katılım şartları"
                  className="w-full p-3.5 rounded-xl border border-slate-300"
                />
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#0F4C81] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingCompId ? 'Yarışmayı Güncelle' : 'Yarışma Ekle'}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                {db.competitions.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-amber-700">
                        {c.organizer} · Son Başvuru: {c.deadline}
                      </div>
                      <div className="font-bold text-slate-900">{c.title}</div>
                      <p className="text-sm text-slate-600">{c.summary}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCompId(c.id);
                          setCompForm({
                            title: c.title,
                            organizer: c.organizer,
                            deadline: c.deadline,
                            gradeLevel: c.gradeLevel,
                            summary: c.summary,
                            url: c.url,
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteCompetition(c.id);
                          showToast('Yarışma silindi.');
                        }}
                        className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 6: EVRAKLAR & ATOLYE KAYNAKLARI ================= */}
      {activeTab === 'evrak-kaynak' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDocSubTab('evrak')}
              className={`h-10 px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                docSubTab === 'evrak'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              Öğretmen Evrakları ({db.documents.length})
            </button>
            <button
              type="button"
              onClick={() => setDocSubTab('kaynak')}
              className={`h-10 px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                docSubTab === 'kaynak'
                  ? 'bg-[#0284C7] text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              Kodlama / 3B / Yapay Zekâ Kaynakları ({db.resources.length})
            </button>
          </div>

          {docSubTab === 'evrak' ? (
            <div className="space-y-5">
              <form
                onSubmit={handleSaveDoc}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  {editingDocId ? 'Evrağı Düzenle' : 'Yeni Öğretmen Evrağı Ekle'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    value={docForm.title}
                    onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                    placeholder="Evrak başlığı"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <select
                    value={docForm.category}
                    onChange={(e) =>
                      setDocForm({ ...docForm, category: e.target.value as DocumentCategory })
                    }
                    className="h-11 px-3.5 rounded-xl border border-slate-300 bg-white"
                  >
                    {DOC_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={docForm.gradeScope}
                    onChange={(e) => setDocForm({ ...docForm, gradeScope: e.target.value })}
                    placeholder="Kapsam (5. ve 6. Sınıflar)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                </div>
                <input
                  type="text"
                  value={docForm.description}
                  onChange={(e) => setDocForm({ ...docForm, description: e.target.value })}
                  placeholder="Kısa açıklama"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300"
                />
                <textarea
                  rows={5}
                  required
                  value={docForm.content}
                  onChange={(e) => setDocForm({ ...docForm, content: e.target.value })}
                  placeholder="Evrak tam metni (Word ve yazdırılabilir şablon olarak indirilebilir)..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#0F4C81] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingDocId ? 'Evrağı Güncelle' : 'Evrağı Kaydet'}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                {db.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#0284C7]">
                        {doc.gradeScope} · Güncelleme: {doc.updatedAt}
                      </div>
                      <div className="font-bold text-slate-900">{doc.title}</div>
                      <p className="text-sm text-slate-600">{doc.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDocId(doc.id);
                          setDocForm({
                            title: doc.title,
                            category: doc.category,
                            gradeScope: doc.gradeScope,
                            updatedAt: doc.updatedAt,
                            description: doc.description,
                            content: doc.content,
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteDocument(doc.id);
                          showToast('Evrak silindi.');
                        }}
                        className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <form
                onSubmit={handleSaveRes}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  {editingResId ? 'Kaynağı Düzenle' : 'Atölyeye Yeni Rehber / Kaynak Ekle'}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    value={resForm.hubCategory}
                    onChange={(e) =>
                      setResForm({ ...resForm, hubCategory: e.target.value as HubCategory })
                    }
                    className="h-11 px-3.5 rounded-xl border border-slate-300 bg-white"
                  >
                    {HUB_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={resForm.title}
                    onChange={(e) => setResForm({ ...resForm, title: e.target.value })}
                    placeholder="Kaynak başlığı"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="text"
                    required
                    value={resForm.toolName}
                    onChange={(e) => setResForm({ ...resForm, toolName: e.target.value })}
                    placeholder="Araç adı (Scratch, Tinkercad...)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={resForm.level}
                    onChange={(e) => setResForm({ ...resForm, level: e.target.value })}
                    placeholder="Sınıf düzeyi (5. Sınıf, 6. Sınıf...)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                  <input
                    type="url"
                    value={resForm.url}
                    onChange={(e) => setResForm({ ...resForm, url: e.target.value })}
                    placeholder="Harici bağlantı (isteğe bağlı)"
                    className="h-11 px-3.5 rounded-xl border border-slate-300"
                  />
                </div>
                <input
                  type="text"
                  value={resForm.description}
                  onChange={(e) => setResForm({ ...resForm, description: e.target.value })}
                  placeholder="Kısa açıklama"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300"
                />
                <textarea
                  rows={3}
                  value={resForm.stepsText}
                  onChange={(e) => setResForm({ ...resForm, stepsText: e.target.value })}
                  placeholder="Uygulama adımları (her satıra 1 adım)"
                  className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="h-10 px-5 rounded-xl bg-[#0F4C81] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingResId ? 'Kaynağı Güncelle' : 'Kaynağı Ekle'}
                </button>
              </form>

              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
                {db.resources.map((res) => (
                  <div
                    key={res.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#0284C7]">
                        {res.hubCategory} · {res.toolName} · {res.level}
                      </div>
                      <div className="font-bold text-slate-900">{res.title}</div>
                      <p className="text-sm text-slate-600">{res.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingResId(res.id);
                          setResForm({
                            hubCategory: res.hubCategory,
                            title: res.title,
                            level: res.level,
                            toolName: res.toolName,
                            description: res.description,
                            stepsText: res.steps.join('\n'),
                            url: res.url || '',
                          });
                        }}
                        className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteResource(res.id);
                          showToast('Kaynak silindi.');
                        }}
                        className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 7: SINIF LISTELERI & YEDEK ================= */}
      {activeTab === 'sinif-yedek' && (
        <div className="space-y-6">
          {/* Add Roster */}
          <form
            onSubmit={handleAddRoster}
            className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Sınıf Yönetimi İçin Yeni Şube Listesi Ekle
            </h2>
            <input
              type="text"
              required
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              placeholder="Şube adı (Örn: 5-C, 6-B)"
              className="w-full sm:w-64 h-11 px-3.5 rounded-xl border border-slate-300"
            />
            <textarea
              rows={4}
              required
              value={newStudentsText}
              onChange={(e) => setNewStudentsText(e.target.value)}
              placeholder="Her satıra bir öğrenci adı yazın..."
              className="w-full p-3.5 rounded-xl border border-slate-300 text-sm"
            />
            <button
              type="submit"
              className="h-10 px-5 rounded-xl bg-[#059669] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Şubeyi Ekle
            </button>
          </form>

          {/* Existing Rosters */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">
              Kayıtlı Şube Listeleri ({db.classRosters.length})
            </h2>
            {db.classRosters.map((roster) => {
              const isEd = editingRosterId === roster.id;
              return (
                <div
                  key={roster.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  {isEd ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editRosterName}
                        onChange={(e) => setEditRosterName(e.target.value)}
                        className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold"
                      />
                      <textarea
                        rows={5}
                        value={editRosterStudents}
                        onChange={(e) => setEditRosterStudents(e.target.value)}
                        className="w-full p-3 rounded-lg border border-slate-300 bg-white text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const list = editRosterStudents
                              .split('\n')
                              .map((s) => s.trim())
                              .filter(Boolean);
                            updateClassRoster(roster.id, {
                              className: editRosterName.trim() || roster.className,
                              students: list,
                            });
                            setEditingRosterId(null);
                            showToast('Şube listesi güncellendi.');
                          }}
                          className="h-9 px-4 rounded-lg bg-[#0F4C81] text-white text-xs font-semibold cursor-pointer"
                        >
                          Kaydet
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingRosterId(null)}
                          className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs cursor-pointer"
                        >
                          İptal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-slate-900">
                          {roster.className} ({roster.students.length} Öğrenci)
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                          {roster.students.join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRosterId(roster.id);
                            setEditRosterName(roster.className);
                            setEditRosterStudents(roster.students.join('\n'));
                          }}
                          className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold cursor-pointer"
                        >
                          Düzenle
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteClassRoster(roster.id);
                            showToast('Şube listesi silindi.');
                          }}
                          className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Backup & Restore */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              Veritabanı Yedekleme ve Geri Yükleme
            </h2>
            <p className="text-sm text-slate-600">
              GitHub Pages üzerinde statik çalıştığı için yaptığınız tüm düzenlemeler tarayıcınızda saklanır. Farklı bir bilgisayara veya akıllı tahtaya aktarmak için yedeği dışa aktarabilir, istediğiniz zaman geri yükleyebilirsiniz.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportJson}
                className="h-11 px-4 rounded-xl bg-[#0F4C81] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Yedeği İndir (.json)
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-11 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Yedekten Geri Yükle
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportJson}
                className="hidden"
              />

              {confirmReset ? (
                <div className="inline-flex items-center gap-2 p-1.5 rounded-xl bg-rose-50 border border-rose-200">
                  <span className="text-xs font-semibold text-rose-800 px-2">
                    Tüm değişiklikler sıfırlansın mı?
                  </span>
                  <button
                    type="button"
                    onClick={handleResetAll}
                    className="h-9 px-3 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Evet, Sıfırla
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="h-9 px-3 rounded-lg bg-white border border-slate-300 text-xs cursor-pointer"
                  >
                    Vazgeç
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="h-11 px-4 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Fabrika Ayarlarına Dön
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ogrenci-takip' && (
        <StudentTrackingTab onNavigate={onNavigate} showToast={showToast} />
      )}

      {activeTab === 'supabase' && <SupabaseSyncTab showToast={showToast} />}
    </div>
  );
};
