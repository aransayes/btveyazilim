import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialDatabase } from '../data/seedData';
import {
  buildExtraEvaluationItemsForTopic,
  buildLectureNoteForTopic,
  buildPresentationSlidesForTopic,
} from '../data/curriculumEnricher';
import type {
  Activity,
  ClassRoster,
  CompetitionItem,
  DocumentItem,
  Evaluation,
  GameItem,
  Grade,
  LectureNote,
  LessonPlan,
  MenuItem,
  NewsItem,
  NormalizedDatabase,
  ResourceItem,
  SiteSettings,
  StudyContent,
  TechTip,
  Theme,
  Topic,
} from '../types/database';

const STORAGE_KEY = 'bty_ogretmen_gunlugu_db_v1';
const AUTH_SESSION_KEY = 'bty_admin_session_v1';

export interface TopicBundle {
  grade: Grade;
  theme: Theme;
  topic: Topic;
  lessonPlan?: LessonPlan;
  studyContent?: StudyContent;
  lectureNote?: LectureNote;
  mainActivity?: Activity;
  extraActivity?: Activity;
  evaluation?: Evaluation;
}

interface DatabaseContextValue {
  db: NormalizedDatabase;
  isAdmin: boolean;
  loginAdmin: (username: string, password: string) => boolean;
  logoutAdmin: () => void;

  // Relational query helpers
  getThemesByGrade: (gradeId: 'grade-5' | 'grade-6') => Theme[];
  getTopicsByGrade: (gradeId: 'grade-5' | 'grade-6') => Topic[];
  getTopicsByTheme: (themeId: string) => Topic[];
  getTopicBundle: (topicId: string) => TopicBundle | null;

  // Site settings
  updateSiteSettings: (patch: Partial<SiteSettings>) => void;

  // Left Menu CRUD
  addMenuItem: (item: Omit<MenuItem, 'id' | 'order'>) => void;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  moveMenuItem: (id: string, direction: 'up' | 'down') => void;

  // News CRUD
  addNews: (item: Omit<NewsItem, 'id'>) => void;
  updateNews: (id: string, patch: Partial<NewsItem>) => void;
  deleteNews: (id: string) => void;

  // Curriculum Topic + Related Tables CRUD
  addTopicWithDefaults: (payload: {
    gradeId: 'grade-5' | 'grade-6';
    themeId: string;
    weekNumber: number;
    pageNumber: string;
    title: string;
    summary: string;
  }) => string;
  updateTopic: (id: string, patch: Partial<Topic>) => void;
  deleteTopic: (id: string) => void;
  updateLessonPlan: (topicId: string, patch: Partial<LessonPlan>) => void;
  updateStudyContent: (topicId: string, patch: Partial<StudyContent>) => void;
  updateLectureNote: (topicId: string, patch: Partial<LectureNote>) => void;
  updateActivity: (activityId: string, patch: Partial<Activity>) => void;
  updateEvaluation: (topicId: string, patch: Partial<Evaluation>) => void;

  // Tech Tips CRUD
  addTechTip: (item: Omit<TechTip, 'id'>) => void;
  updateTechTip: (id: string, patch: Partial<TechTip>) => void;
  deleteTechTip: (id: string) => void;

  // Games CRUD
  addGame: (item: Omit<GameItem, 'id'>) => void;
  updateGame: (id: string, patch: Partial<GameItem>) => void;
  deleteGame: (id: string) => void;

  // Competitions CRUD
  addCompetition: (item: Omit<CompetitionItem, 'id'>) => void;
  updateCompetition: (id: string, patch: Partial<CompetitionItem>) => void;
  deleteCompetition: (id: string) => void;

  // Documents CRUD
  addDocument: (item: Omit<DocumentItem, 'id'>) => void;
  updateDocument: (id: string, patch: Partial<DocumentItem>) => void;
  deleteDocument: (id: string) => void;

  // Resources (Kodlama / 3B / Yapay Zekâ) CRUD
  addResource: (item: Omit<ResourceItem, 'id'>) => void;
  updateResource: (id: string, patch: Partial<ResourceItem>) => void;
  deleteResource: (id: string) => void;

  // Class Rosters CRUD
  addClassRoster: (className: string, students: string[]) => void;
  updateClassRoster: (id: string, patch: Partial<ClassRoster>) => void;
  deleteClassRoster: (id: string) => void;

  // Export / Import / Reset
  exportDatabaseJson: () => string;
  importDatabaseJson: (jsonText: string) => { ok: boolean; message: string };
  resetDatabase: () => void;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function hydrateDatabase(parsed: Partial<NormalizedDatabase>): NormalizedDatabase {
  const defaults = createInitialDatabase();
  const merged: NormalizedDatabase = {
    ...defaults,
    ...parsed,
    version: Math.max(defaults.version, parsed.version ?? 1),
    siteSettings: { ...defaults.siteSettings, ...parsed.siteSettings },
    studyContents: { ...(parsed.studyContents ?? defaults.studyContents) },
    evaluations: { ...(parsed.evaluations ?? defaults.evaluations) },
    lectureNotes: { ...(parsed.lectureNotes ?? {}) },
  };

  Object.values(merged.topics).forEach((topic) => {
    const plan = Object.values(merged.lessonPlans).find((lp) => lp.topicId === topic.id);
    const study = Object.values(merged.studyContents).find((sc) => sc.topicId === topic.id);
    const defaultStudy = Object.values(defaults.studyContents).find((sc) => sc.topicId === topic.id);

    if (study && (!Array.isArray(study.slides) || study.slides.length === 0)) {
      const fallbackSlides =
        defaultStudy?.slides && defaultStudy.slides.length > 0
          ? defaultStudy.slides
          : buildPresentationSlidesForTopic(topic, plan, study);
      merged.studyContents[study.id] = {
        ...study,
        slides: fallbackSlides,
      };
    }

    const resolvedStudy = study ? merged.studyContents[study.id] : defaultStudy;

    const existingNote = Object.values(merged.lectureNotes).find((ln) => ln.topicId === topic.id);
    if (!existingNote) {
      const defaultNote = Object.values(defaults.lectureNotes).find((ln) => ln.topicId === topic.id);
      const generatedNote = defaultNote ?? buildLectureNoteForTopic(topic, plan, resolvedStudy);
      merged.lectureNotes[generatedNote.id] = generatedNote;
    }

    const evaluation = Object.values(merged.evaluations).find((ev) => ev.topicId === topic.id);
    if (evaluation) {
      const defaultEval = Object.values(defaults.evaluations).find((ev) => ev.topicId === topic.id);
      const hasMatching =
        Array.isArray(evaluation.matchingItems) && evaluation.matchingItems.length > 0;
      const hasFillBlank =
        Array.isArray(evaluation.fillBlankItems) && evaluation.fillBlankItems.length > 0;
      const hasShortAnswer =
        Array.isArray(evaluation.shortAnswerItems) && evaluation.shortAnswerItems.length > 0;

      if (!hasMatching || !hasFillBlank || !hasShortAnswer) {
        const extra = buildExtraEvaluationItemsForTopic(topic, plan, resolvedStudy);
        merged.evaluations[evaluation.id] = {
          ...evaluation,
          matchingItems: hasMatching
            ? evaluation.matchingItems
            : defaultEval?.matchingItems && defaultEval.matchingItems.length > 0
              ? defaultEval.matchingItems
              : extra.matchingItems,
          fillBlankItems: hasFillBlank
            ? evaluation.fillBlankItems
            : defaultEval?.fillBlankItems && defaultEval.fillBlankItems.length > 0
              ? defaultEval.fillBlankItems
              : extra.fillBlankItems,
          shortAnswerItems: hasShortAnswer
            ? evaluation.shortAnswerItems
            : defaultEval?.shortAnswerItems && defaultEval.shortAnswerItems.length > 0
              ? defaultEval.shortAnswerItems
              : extra.shortAnswerItems,
        };
      }
    }
  });

  return merged;
}

function loadInitialDatabase(): NormalizedDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialDatabase();
    const parsed = JSON.parse(raw) as Partial<NormalizedDatabase>;
    if (
      parsed &&
      parsed.grades &&
      parsed.themes &&
      parsed.topics &&
      parsed.siteSettings &&
      Array.isArray(parsed.menuItems)
    ) {
      return hydrateDatabase(parsed);
    }
  } catch {
    // Bozuk veri varsa başlangıç veritabanına dön
  }
  return createInitialDatabase();
}

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<NormalizedDatabase>(() => loadInitialDatabase());
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(AUTH_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Depolama kotası doluysa sessizce devam et
    }
  }, [db]);

  const loginAdmin = (username: string, password: string): boolean => {
    if (username.trim() === 'ibrahim' && password === '123456') {
      setIsAdmin(true);
      try {
        window.sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
      } catch {
        // ignore
      }
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    try {
      window.sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const value = useMemo<DatabaseContextValue>(() => {
    const getThemesByGrade = (gradeId: 'grade-5' | 'grade-6'): Theme[] =>
      Object.values(db.themes)
        .filter((t) => t.gradeId === gradeId)
        .sort((a, b) => a.order - b.order);

    const getTopicsByGrade = (gradeId: 'grade-5' | 'grade-6'): Topic[] =>
      Object.values(db.topics)
        .filter((t) => t.gradeId === gradeId)
        .sort((a, b) => a.weekNumber - b.weekNumber || a.order - b.order);

    const getTopicsByTheme = (themeId: string): Topic[] =>
      Object.values(db.topics)
        .filter((t) => t.themeId === themeId)
        .sort((a, b) => a.weekNumber - b.weekNumber || a.order - b.order);

    const getTopicBundle = (topicId: string): TopicBundle | null => {
      const topic = db.topics[topicId];
      if (!topic) return null;
      const grade = db.grades[topic.gradeId];
      const theme = db.themes[topic.themeId];
      if (!grade || !theme) return null;

      const lessonPlan = Object.values(db.lessonPlans).find((lp) => lp.topicId === topicId);
      const studyContent = Object.values(db.studyContents).find((sc) => sc.topicId === topicId);
      const lectureNote = Object.values(db.lectureNotes).find((ln) => ln.topicId === topicId);
      const topicActivities = Object.values(db.activities).filter((a) => a.topicId === topicId);
      const mainActivity = topicActivities.find((a) => !a.isExtra);
      const extraActivity = topicActivities.find((a) => a.isExtra);
      const evaluation = Object.values(db.evaluations).find((ev) => ev.topicId === topicId);

      return {
        grade,
        theme,
        topic,
        lessonPlan,
        studyContent,
        lectureNote,
        mainActivity,
        extraActivity,
        evaluation,
      };
    };

    return {
      db,
      isAdmin,
      loginAdmin,
      logoutAdmin,
      getThemesByGrade,
      getTopicsByGrade,
      getTopicsByTheme,
      getTopicBundle,

      updateSiteSettings: (patch) =>
        setDb((prev) => ({
          ...prev,
          siteSettings: { ...prev.siteSettings, ...patch },
        })),

      addMenuItem: (item) =>
        setDb((prev) => {
          const maxOrder = prev.menuItems.reduce((m, i) => Math.max(m, i.order), 0);
          const id = makeId('menu');
          const route = item.route.trim() || `/sayfa/${id}`;
          return {
            ...prev,
            menuItems: [...prev.menuItems, { ...item, id, route, order: maxOrder + 1 }],
          };
        }),

      updateMenuItem: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          menuItems: prev.menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      deleteMenuItem: (id) =>
        setDb((prev) => ({
          ...prev,
          menuItems: prev.menuItems.filter((m) => m.id !== id),
        })),

      moveMenuItem: (id, direction) =>
        setDb((prev) => {
          const sorted = [...prev.menuItems].sort((a, b) => a.order - b.order);
          const idx = sorted.findIndex((m) => m.id === id);
          if (idx === -1) return prev;
          const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
          if (targetIdx < 0 || targetIdx >= sorted.length) return prev;
          const swapped = [...sorted];
          const temp = swapped[idx];
          swapped[idx] = swapped[targetIdx];
          swapped[targetIdx] = temp;
          return {
            ...prev,
            menuItems: swapped.map((item, i) => ({ ...item, order: i + 1 })),
          };
        }),

      addNews: (item) =>
        setDb((prev) => ({
          ...prev,
          news: [{ ...item, id: makeId('news') }, ...prev.news],
        })),

      updateNews: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          news: prev.news.map((n) => (n.id === id ? { ...n, ...patch } : n)),
        })),

      deleteNews: (id) =>
        setDb((prev) => ({
          ...prev,
          news: prev.news.filter((n) => n.id !== id),
        })),

      addTopicWithDefaults: ({ gradeId, themeId, weekNumber, pageNumber, title, summary }) => {
        const topicId = makeId(gradeId === 'grade-5' ? 'g5-custom' : 'g6-custom');
        setDb((prev) => {
          const existingCount = Object.values(prev.topics).filter((t) => t.gradeId === gradeId).length;
          const newTopic: Topic = {
            id: topicId,
            gradeId,
            themeId,
            order: existingCount + 1,
            weekNumber,
            weekLabel: `${weekNumber}. Hafta`,
            pageNumber: pageNumber || '—',
            title: title.toUpperCase(),
            summary,
          };
          const newLessonPlan: LessonPlan = {
            id: `lp-${topicId}`,
            topicId,
            duration: '2 Ders Saati (40 + 40 Dakika)',
            alanBecerileri: ['BTYAB1.2 Bilişim Teknolojileri ile Çalışma'],
            kavramsalBeceriler: ['KB2.8 Sorgulama', 'KB2.13 Yapılandırma'],
            egilimler: ['E1.1 Merak', 'E2.2 Sorumluluk'],
            sdb: ['SDB2.1 İletişim', 'SDB2.2 İş Birliği'],
            degerler: ['D3 Çalışkanlık', 'D16 Sorumluluk'],
            okuryazarlik: ['OB2 Dijital Okuryazarlık'],
            ogrenmeCiktilari: [`${title} konusunun temel kavramlarını ve uygulamalarını açıklayabilme.`],
            temelKabuller: 'Öğrencilerin önceki haftalardaki temel bilişim kavramlarına sahip olduğu kabul edilir.',
            onDegerlendirme: 'Kısa sınıf içi soru-cevap ile öğrencilerin konu hakkındaki ön bilgileri yoklanır.',
            kopruKurma: 'Günlük yaşamdan somut bir örnek verilerek yeni konu ile önceki öğrenmeler arasında bağ kurulur.',
            hour1Steps: [
              'Giriş (10 dk): Konu başlığı ve temel kavramlar akıllı tahtada tanıtılır.',
              'Keşif (30 dk): Örnekler üzerinden etkileşimli konu anlatımı gerçekleştirilir.',
            ],
            hour2Steps: [
              'Uygulama (25 dk): Öğrenciler rehberli etkinlik çalışmasını tamamlar.',
              'Değerlendirme (15 dk): Kısa test ve sınıf içi yansıtma yapılır.',
            ],
            zenginlestirme: 'İleri düzey öğrenciler konuyla ilgili özgün bir mini proje veya araştırma kartı hazırlar.',
            destekleme: 'Adım adım görsel rehber ve eşli çalışma desteği sağlanır.',
            ogretmenYansitmalari: 'Öğrencilerin aktif katılım düzeyi ve etkinlik çıktıları ders sonunda gözden geçirilir.',
          };
          const newStudy: StudyContent = {
            id: `sc-${topicId}`,
            topicId,
            intro: summary || `${title} konusunun temel bilgileri aşağıda özetlenmiştir.`,
            sections: [
              {
                heading: 'Temel Kavramlar ve Uygulama',
                paragraphs: [summary || 'Bu bölüm Yönetim Paneli üzerinden kolayca güncellenebilir.'],
                keyPoints: ['Konunun günlük yaşamla bağlantısını inceleyin.', 'Öğrenilen adımları uygulamalı olarak tekrarlayın.'],
              },
            ],
            keyTerms: [{ term: title, definition: summary || 'Ders kapsamındaki temel kavram.' }],
            realLifeExample: 'Günlük okul ve ev yaşamında bu konunun karşılığı olan örnekleri sınıfça tartışınız.',
            summaryNote: 'Düzenli tekrar ve uygulama ile konuyu kalıcı hâle getirebilirsiniz.',
          };
          newStudy.slides = buildPresentationSlidesForTopic(newTopic, newLessonPlan, newStudy);
          const newLectureNote = buildLectureNoteForTopic(newTopic, newLessonPlan, newStudy);
          const extraEval = buildExtraEvaluationItemsForTopic(newTopic, newLessonPlan, newStudy);
          const mainAct: Activity = {
            id: `act-main-${topicId}`,
            topicId,
            isExtra: false,
            title: `${title} Uygulama Etkinliği`,
            type: 'Sınıf İçi Uygulama',
            duration: '25 Dakika',
            materials: ['Defter / Bilgisayar', 'Akıllı tahta'],
            steps: [
              'Konunun temel adımlarını gözden geçirin.',
              'Verilen örnek problemi kendi çözümünüzle tamamlayın.',
              'Sonucu sıra arkadaşınızla karşılaştırın.',
            ],
            expectedOutput: 'Konu kazanımlarını yansıtan tamamlanmış etkinlik çalışması.',
          };
          const extraAct: Activity = {
            id: `act-extra-${topicId}`,
            topicId,
            isExtra: true,
            title: `${title} Ek Pekiştirme Görevi`,
            type: 'Ek Etkinlik',
            duration: '15 Dakika',
            materials: ['Çalışma kâğıdı'],
            steps: ['Konuyla ilgili günlük hayattan 2 yeni örnek bulup kısaca açıklayın.'],
            expectedOutput: 'Örnek listesi.',
          };
          const newEval: Evaluation = {
            id: `ev-${topicId}`,
            topicId,
            questions: [
              {
                id: `q-${topicId}-1`,
                question: `${title} konusu hakkında aşağıdakilerden hangisi doğrudur?`,
                options: [
                  'Konunun temel amacı bilinçli ve üretken teknoloji kullanımıdır.',
                  'Yalnızca yetişkinler içindir.',
                  'Günlük yaşamla ilgisi yoktur.',
                  'Planlama gerektirmez.',
                ],
                correctIndex: 0,
                explanation: 'BTY dersi öğrencilerin bilinçli, güvenli ve üretken bireyler olmasını hedefler.',
              },
            ],
            matchingItems: extraEval.matchingItems,
            fillBlankItems: extraEval.fillBlankItems,
            shortAnswerItems: extraEval.shortAnswerItems,
            extraAssessment: {
              title: `${title} Performans Görevi`,
              type: 'Performans Görevi',
              taskDescription: `${title} konusunu özetleyen kısa bir görsel afiş veya uygulama örneği hazırlayınız.`,
              rubricCriteria: ['Konu kavramları doğru kullanılmıştır.', 'Çalışma düzenli ve özgündür.'],
            },
          };

          return {
            ...prev,
            topics: { ...prev.topics, [topicId]: newTopic },
            lessonPlans: { ...prev.lessonPlans, [newLessonPlan.id]: newLessonPlan },
            studyContents: { ...prev.studyContents, [newStudy.id]: newStudy },
            lectureNotes: { ...prev.lectureNotes, [newLectureNote.id]: newLectureNote },
            activities: {
              ...prev.activities,
              [mainAct.id]: mainAct,
              [extraAct.id]: extraAct,
            },
            evaluations: { ...prev.evaluations, [newEval.id]: newEval },
          };
        });
        return topicId;
      },

      updateTopic: (id, patch) =>
        setDb((prev) => {
          const existing = prev.topics[id];
          if (!existing) return prev;
          const updated: Topic = {
            ...existing,
            ...patch,
            weekLabel:
              patch.weekNumber !== undefined
                ? `${patch.weekNumber}. Hafta`
                : patch.weekLabel ?? existing.weekLabel,
          };
          return {
            ...prev,
            topics: { ...prev.topics, [id]: updated },
          };
        }),

      deleteTopic: (id) =>
        setDb((prev) => {
          const nextTopics = { ...prev.topics };
          delete nextTopics[id];
          const nextLessonPlans = { ...prev.lessonPlans };
          Object.values(nextLessonPlans).forEach((lp) => {
            if (lp.topicId === id) delete nextLessonPlans[lp.id];
          });
          const nextStudy = { ...prev.studyContents };
          Object.values(nextStudy).forEach((sc) => {
            if (sc.topicId === id) delete nextStudy[sc.id];
          });
          const nextLectureNotes = { ...prev.lectureNotes };
          Object.values(nextLectureNotes).forEach((ln) => {
            if (ln.topicId === id) delete nextLectureNotes[ln.id];
          });
          const nextActivities = { ...prev.activities };
          Object.values(nextActivities).forEach((a) => {
            if (a.topicId === id) delete nextActivities[a.id];
          });
          const nextEvaluations = { ...prev.evaluations };
          Object.values(nextEvaluations).forEach((ev) => {
            if (ev.topicId === id) delete nextEvaluations[ev.id];
          });
          return {
            ...prev,
            topics: nextTopics,
            lessonPlans: nextLessonPlans,
            studyContents: nextStudy,
            lectureNotes: nextLectureNotes,
            activities: nextActivities,
            evaluations: nextEvaluations,
          };
        }),

      updateLessonPlan: (topicId, patch) =>
        setDb((prev) => {
          const found = Object.values(prev.lessonPlans).find((lp) => lp.topicId === topicId);
          if (!found) return prev;
          return {
            ...prev,
            lessonPlans: {
              ...prev.lessonPlans,
              [found.id]: { ...found, ...patch },
            },
          };
        }),

      updateStudyContent: (topicId, patch) =>
        setDb((prev) => {
          const found = Object.values(prev.studyContents).find((sc) => sc.topicId === topicId);
          if (!found) return prev;
          return {
            ...prev,
            studyContents: {
              ...prev.studyContents,
              [found.id]: { ...found, ...patch },
            },
          };
        }),

      updateLectureNote: (topicId, patch) =>
        setDb((prev) => {
          const found = Object.values(prev.lectureNotes).find((ln) => ln.topicId === topicId);
          if (found) {
            return {
              ...prev,
              lectureNotes: {
                ...prev.lectureNotes,
                [found.id]: { ...found, ...patch },
              },
            };
          }
          const topic = prev.topics[topicId];
          if (!topic) return prev;
          const plan = Object.values(prev.lessonPlans).find((lp) => lp.topicId === topicId);
          const study = Object.values(prev.studyContents).find((sc) => sc.topicId === topicId);
          const created = {
            ...buildLectureNoteForTopic(topic, plan, study),
            ...patch,
          };
          return {
            ...prev,
            lectureNotes: {
              ...prev.lectureNotes,
              [created.id]: created,
            },
          };
        }),

      updateActivity: (activityId, patch) =>
        setDb((prev) => {
          const found = prev.activities[activityId];
          if (!found) return prev;
          return {
            ...prev,
            activities: {
              ...prev.activities,
              [activityId]: { ...found, ...patch },
            },
          };
        }),

      updateEvaluation: (topicId, patch) =>
        setDb((prev) => {
          const found = Object.values(prev.evaluations).find((ev) => ev.topicId === topicId);
          if (!found) return prev;
          return {
            ...prev,
            evaluations: {
              ...prev.evaluations,
              [found.id]: { ...found, ...patch },
            },
          };
        }),

      addTechTip: (item) =>
        setDb((prev) => ({
          ...prev,
          techTips: [{ ...item, id: makeId('tip') }, ...prev.techTips],
        })),

      updateTechTip: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          techTips: prev.techTips.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      deleteTechTip: (id) =>
        setDb((prev) => ({
          ...prev,
          techTips: prev.techTips.filter((t) => t.id !== id),
        })),

      addGame: (item) =>
        setDb((prev) => ({
          ...prev,
          games: [...prev.games, { ...item, id: makeId('game') }],
        })),

      updateGame: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          games: prev.games.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),

      deleteGame: (id) =>
        setDb((prev) => ({
          ...prev,
          games: prev.games.filter((g) => g.id !== id),
        })),

      addCompetition: (item) =>
        setDb((prev) => ({
          ...prev,
          competitions: [{ ...item, id: makeId('comp') }, ...prev.competitions],
        })),

      updateCompetition: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          competitions: prev.competitions.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),

      deleteCompetition: (id) =>
        setDb((prev) => ({
          ...prev,
          competitions: prev.competitions.filter((c) => c.id !== id),
        })),

      addDocument: (item) =>
        setDb((prev) => ({
          ...prev,
          documents: [{ ...item, id: makeId('doc') }, ...prev.documents],
        })),

      updateDocument: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          documents: prev.documents.map((d) => (d.id === id ? { ...d, ...patch } : d)),
        })),

      deleteDocument: (id) =>
        setDb((prev) => ({
          ...prev,
          documents: prev.documents.filter((d) => d.id !== id),
        })),

      addResource: (item) =>
        setDb((prev) => ({
          ...prev,
          resources: [{ ...item, id: makeId('res') }, ...prev.resources],
        })),

      updateResource: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          resources: prev.resources.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),

      deleteResource: (id) =>
        setDb((prev) => ({
          ...prev,
          resources: prev.resources.filter((r) => r.id !== id),
        })),

      addClassRoster: (className, students) =>
        setDb((prev) => ({
          ...prev,
          classRosters: [
            ...prev.classRosters,
            { id: makeId('roster'), className, students },
          ],
        })),

      updateClassRoster: (id, patch) =>
        setDb((prev) => ({
          ...prev,
          classRosters: prev.classRosters.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        })),

      deleteClassRoster: (id) =>
        setDb((prev) => ({
          ...prev,
          classRosters: prev.classRosters.filter((r) => r.id !== id),
        })),

      exportDatabaseJson: () => JSON.stringify(db, null, 2),

      importDatabaseJson: (jsonText) => {
        try {
          const parsed = JSON.parse(jsonText) as Partial<NormalizedDatabase>;
          if (!parsed || !parsed.grades || !parsed.themes || !parsed.topics || !parsed.siteSettings) {
            return { ok: false, message: 'Geçersiz yedek dosyası biçimi. Zorunlu tablolar eksik.' };
          }
          setDb(hydrateDatabase(parsed));
          return { ok: true, message: 'Veritabanı yedeği başarıyla içe aktarıldı.' };
        } catch {
          return { ok: false, message: 'JSON dosyası okunamadı. Lütfen geçerli bir yedek seçiniz.' };
        }
      },

      resetDatabase: () => {
        const fresh = createInitialDatabase();
        setDb(fresh);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        } catch {
          // ignore
        }
      },
    };
  }, [db, isAdmin]);

  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
};

export function useDatabase(): DatabaseContextValue {
  const ctx = useContext(DatabaseContext);
  if (!ctx) {
    throw new Error('useDatabase must be used inside DatabaseProvider');
  }
  return ctx;
}
