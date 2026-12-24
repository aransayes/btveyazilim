import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  Clock,
  Lightbulb,
  Printer,
  RotateCcw,
  Sparkles,
  Square,
  Target,
  XCircle,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';

export type TopicTabKey = 'plan' | 'konu' | 'etkinlik' | 'degerlendirme';

interface TopicDetailPageProps {
  topicId: string;
  initialTab?: TopicTabKey;
  onNavigate: (path: string) => void;
}

export const TopicDetailPage: React.FC<TopicDetailPageProps> = ({
  topicId,
  initialTab = 'plan',
  onNavigate,
}) => {
  const { getTopicBundle, getTopicsByGrade } = useDatabase();
  const bundle = getTopicBundle(topicId);

  const [activeTab, setActiveTab] = useState<TopicTabKey>(initialTab);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [rubricChecks, setRubricChecks] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setCheckedSteps({});
    setSelectedAnswers({});
    setRubricChecks({});
  }, [topicId]);

  const gradeTopics = useMemo(() => {
    if (!bundle) return [];
    return getTopicsByGrade(bundle.grade.id);
  }, [bundle, getTopicsByGrade]);

  if (!bundle) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Konu kaydı bulunamadı</h1>
        <p className="mt-1 text-sm text-slate-600">
          Seçtiğiniz hafta veya konu başlığı silinmiş ya da taşınmış olabilir.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/ders-anlatimi/5')}
            className="min-h-[42px] rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d68]"
          >
            5. Sınıf Müfredatı
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/ders-anlatimi/6')}
            className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            6. Sınıf Müfredatı
          </button>
        </div>
      </div>
    );
  }

  const { grade, theme, topic, lessonPlan, studyContent, mainActivity, extraActivity, evaluation } = bundle;
  const currentIndex = gradeTopics.findIndex((t) => t.id === topic.id);
  const prevTopic = currentIndex > 0 ? gradeTopics[currentIndex - 1] : null;
  const nextTopic = currentIndex >= 0 && currentIndex < gradeTopics.length - 1 ? gradeTopics[currentIndex + 1] : null;

  const handleTabChange = (tab: TopicTabKey) => {
    setActiveTab(tab);
    onNavigate(`/konu/${topic.id}?tab=${tab}`);
  };

  const toggleActivityStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const totalQuestions = evaluation?.questions.length ?? 0;
  const answeredCount = evaluation
    ? evaluation.questions.filter((q) => selectedAnswers[q.id] !== undefined).length
    : 0;
  const correctCount = evaluation
    ? evaluation.questions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Üst Yol İzleyici (Breadcrumb) ve Başlık Kartı */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <nav aria-label="Sayfa yolu" className="no-print flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-[#0F4C81] hover:underline"
          >
            Ana Sayfa
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <button
            type="button"
            onClick={() => onNavigate(`/ders-anlatimi/${grade.number}`)}
            className="hover:text-[#0F4C81] hover:underline"
          >
            {grade.name}
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          <span className="truncate text-slate-700">{theme.title}</span>
        </nav>

        <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#0284C7]">
              {grade.name} · {topic.weekLabel} · Ders Kitabı s. {topic.pageNumber} ·{' '}
              {lessonPlan?.duration ?? '2 Ders Saati (40 + 40 dk)'}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {topic.title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{topic.summary}</p>
          </div>

          <div className="no-print flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate(`/ders-anlatimi/${grade.number}`)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Haftalara Dön</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0F4C81] px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-white hover:bg-[#0c3d68]"
            >
              <Printer className="h-4 w-4" />
              <span>Yazdır</span>
            </button>
          </div>
        </div>

        {/* 4 Bağlantılı Sekme */}
        <div
          role="tablist"
          aria-label="Konu bölümleri"
          className="no-print mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 sm:grid-cols-4"
        >
          {[
            { key: 'plan' as TopicTabKey, label: '2 Saatlik Ders Planı', icon: ClipboardList },
            { key: 'konu' as TopicTabKey, label: 'Konu Anlatımı', icon: BookOpen },
            { key: 'etkinlik' as TopicTabKey, label: 'Etkinlik & Ek Etkinlik', icon: Sparkles },
            { key: 'degerlendirme' as TopicTabKey, label: 'Değerlendirme', icon: CheckSquare },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.key)}
                className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'border-[#0F4C81] bg-[#0F4C81] text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* SEKME 1: 2 SAATLİK MAARİF MODELİ DERS PLANI */}
      {activeTab === 'plan' && lessonPlan && (
        <div className="space-y-5">
          {/* Plan Künyesi */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Türkiye Yüzyılı Maarif Modeli — 2 Saatlik Ders Planı
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {grade.name} · {theme.title} · {topic.weekLabel}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-[#0F4C81]">
                <Clock className="h-4 w-4" />
                <span>{lessonPlan.duration}</span>
              </div>
            </div>

            {/* Beceri ve Bileşen Tablosu */}
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <h3 className="text-xs font-bold tracking-wider text-[#0F4C81] uppercase">
                  BTY Alan Becerileri (BTYAB)
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {lessonPlan.alanBecerileri.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284C7]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <h3 className="text-xs font-bold tracking-wider text-[#0F4C81] uppercase">
                  Kavramsal Beceriler &amp; Eğilimler
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {lessonPlan.kavramsalBeceriler.map((item, idx) => (
                    <li key={`kb-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                  {lessonPlan.egilimler.map((item, idx) => (
                    <li key={`eg-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <h3 className="text-xs font-bold tracking-wider text-[#0F4C81] uppercase">
                  Sosyal-Duygusal Öğrenme (SDB) &amp; Erdem-Değer-Eylem
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {lessonPlan.sdb.map((item, idx) => (
                    <li key={`sdb-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-purple-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                  {lessonPlan.degerler.map((item, idx) => (
                    <li key={`deg-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <h3 className="text-xs font-bold tracking-wider text-[#0F4C81] uppercase">
                  Okuryazarlık Becerileri &amp; Öğrenme Çıktıları
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                  {lessonPlan.okuryazarlik.map((item, idx) => (
                    <li key={`ok-${idx}`} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 border-t border-slate-200 pt-2.5">
                  <p className="text-xs font-bold text-slate-800">Öğrenme Çıktıları:</p>
                  <ul className="mt-1 space-y-1 text-sm text-slate-700">
                    {lessonPlan.ogrenmeCiktilari.map((item, idx) => (
                      <li key={`oc-${idx}`}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* Öğrenme-Öğretme Yaşantıları */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Öğrenme-Öğretme Yaşantıları</h2>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <h3 className="text-sm font-bold text-slate-900">Temel Kabuller</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{lessonPlan.temelKabuller}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <h3 className="text-sm font-bold text-slate-900">Ön Değerlendirme Süreci</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{lessonPlan.onDegerlendirme}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <h3 className="text-sm font-bold text-slate-900">Köprü Kurma</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{lessonPlan.kopruKurma}</p>
              </div>
            </div>

            {/* 1. ve 2. Ders Saati Akışı */}
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-[#0F4C81]">1. Ders Saati (40 Dakika)</h3>
                  <span className="font-mono text-xs font-semibold text-sky-800">Keşfetme &amp; Anlamlandırma</span>
                </div>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-800">
                  {lessonPlan.hour1Steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0F4C81] font-mono text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-emerald-900">2. Ders Saati (40 Dakika)</h3>
                  <span className="font-mono text-xs font-semibold text-emerald-800">Uygulama &amp; Değerlendirme</span>
                </div>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-800">
                  {lessonPlan.hour2Steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-700 font-mono text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Farklılaştırma ve Öğretmen Yansıtmaları */}
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                <h3 className="text-sm font-bold text-amber-950">Farklılaştırma · Zenginleştirme</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{lessonPlan.zenginlestirme}</p>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4">
                <h3 className="text-sm font-bold text-sky-950">Farklılaştırma · Destekleme</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{lessonPlan.destekleme}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h3 className="text-sm font-bold text-slate-900">Öğretmen Yansıtmaları</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{lessonPlan.ogretmenYansitmalari}</p>
              </div>
            </div>

            <div className="no-print mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => handleTabChange('konu')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
              >
                <span>Konu Anlatımına Geç</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* SEKME 2: KONU ANLATIMI */}
      {activeTab === 'konu' && studyContent && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Konuya Giriş</h2>
            <p className="mt-2 text-base leading-relaxed text-slate-700">{studyContent.intro}</p>

            {/* Numaralı Bölümler */}
            <div className="mt-6 space-y-5">
              {studyContent.sections.map((section, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0F4C81] font-mono text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 sm:text-lg">{section.heading}</h3>
                  </div>

                  <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700 sm:text-base">
                    {section.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>

                  {section.keyPoints && section.keyPoints.length > 0 && (
                    <ul className="mt-3.5 space-y-1.5 border-t border-slate-200/80 pt-3 text-sm text-slate-800">
                      {section.keyPoints.map((kp, kpIdx) => (
                        <li key={kpIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            {/* Anahtar Kavramlar Sözlüğü */}
            {studyContent.keyTerms.length > 0 && (
              <div className="mt-6">
                <h3 className="text-base font-bold text-slate-900">Anahtar Kavramlar</h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {studyContent.keyTerms.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
                    >
                      <dt className="text-sm font-bold text-[#0F4C81]">{item.term}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-slate-600">{item.definition}</dd>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Günlük Yaşamdan Örnek ve Özet Not */}
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5">
                <div className="flex items-center gap-2 text-amber-900">
                  <Lightbulb className="h-5 w-5 shrink-0 text-amber-600" />
                  <h3 className="text-sm font-bold uppercase tracking-wide">Günlük Yaşamdan Örnek</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-800">{studyContent.realLifeExample}</p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
                <div className="flex items-center gap-2 text-emerald-900">
                  <Target className="h-5 w-5 shrink-0 text-emerald-600" />
                  <h3 className="text-sm font-bold uppercase tracking-wide">Dersin Özeti · Unutma</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-800">{studyContent.summaryNote}</p>
              </div>
            </div>

            <div className="no-print mt-6 flex flex-wrap justify-between gap-3">
              <button
                type="button"
                onClick={() => handleTabChange('plan')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Ders Planı</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange('etkinlik')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                <span>Etkinliklere Geç</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* SEKME 3: ETKİNLİK VE EK ETKİNLİK */}
      {activeTab === 'etkinlik' && (
        <div className="space-y-5">
          {[
            { data: mainActivity, heading: 'Sınıf İçi Ana Etkinlik', tone: 'navy' },
            { data: extraActivity, heading: 'Ek Etkinlik (Pekiştirme / Zenginleştirme)', tone: 'emerald' },
          ].map(({ data, heading, tone }) => {
            if (!data) return null;
            const totalSteps = data.steps.length;
            const completedSteps = data.steps.filter((_, idx) => checkedSteps[`${data.id}-${idx}`]).length;

            return (
              <section
                key={data.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p
                      className={`text-xs font-bold tracking-wider uppercase ${
                        tone === 'navy' ? 'text-[#0F4C81]' : 'text-emerald-700'
                      }`}
                    >
                      {heading} · {data.type}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-slate-900">{data.title}</h2>
                  </div>
                  <div className="text-right text-xs font-semibold text-slate-600">
                    <div>Süre: {data.duration}</div>
                    <div className="mt-0.5 font-mono text-emerald-700">
                      Tamamlanan: {completedSteps} / {totalSteps} adım
                    </div>
                  </div>
                </div>

                {/* Gerekli Materyaller */}
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    Gerekli Araç ve Materyaller
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-700">{data.materials.join(' · ')}</p>
                </div>

                {/* Adım Adım Yönergeler (Etkileşimli Kontrol Listesi) */}
                <div className="mt-5">
                  <h3 className="text-sm font-bold text-slate-900">Uygulama Adımları</h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Sınıfta uygularken tamamladığınız adımların üzerine tıklayarak işaretleyebilirsiniz.
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {data.steps.map((step, idx) => {
                      const key = `${data.id}-${idx}`;
                      const checked = !!checkedSteps[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleActivityStep(key)}
                          className={`flex min-h-[48px] w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                            checked
                              ? 'border-emerald-300 bg-emerald-50/60 text-emerald-950'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                          ) : (
                            <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                          )}
                          <span className={`text-sm leading-relaxed ${checked ? 'line-through opacity-80' : ''}`}>
                            <strong className="font-mono font-semibold text-[#0F4C81]">Adım {idx + 1}:</strong> {step}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Beklenen Ürün / Çıktı */}
                <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50/50 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-[#0F4C81] uppercase">
                    Beklenen Öğrenme Çıktısı / Ürün
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-800">{data.expectedOutput}</p>
                </div>
              </section>
            );
          })}

          <div className="no-print flex flex-wrap justify-between gap-3">
            <button
              type="button"
              onClick={() => handleTabChange('konu')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Konu Anlatımı</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('degerlendirme')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              <span>Değerlendirmeye Geç</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* SEKME 4: DEĞERLENDİRME VE EK DEĞERLENDİRME */}
      {activeTab === 'degerlendirme' && evaluation && (
        <div className="space-y-5">
          {/* Etkileşimli Çoktan Seçmeli Değerlendirme */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Konu Değerlendirme Testi</h2>
                <p className="mt-0.5 text-sm text-slate-600">
                  Her soruda doğru olduğunu düşündüğünüz seçeneğe tıklayın; anında dönüt ve açıklamayı görün.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-right font-mono text-xs font-semibold text-slate-800">
                  Doğru: <span className="text-emerald-700">{correctCount}</span> / {totalQuestions}
                </div>
                {answeredCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedAnswers({})}
                    className="no-print inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Testi Sıfırla</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-5">
              {evaluation.questions.map((q, qIdx) => {
                const chosen = selectedAnswers[q.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = chosen === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/40 p-5"
                  >
                    <p className="text-base font-bold text-slate-900">
                      <span className="mr-2 font-mono text-[#0F4C81]">Soru {qIdx + 1}.</span>
                      {q.question}
                    </p>

                    <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const letter = ['A', 'B', 'C', 'D'][optIdx] ?? String(optIdx + 1);
                        let btnStyle =
                          'border-slate-200 bg-white text-slate-800 hover:border-[#0284C7] hover:bg-sky-50/40';

                        if (isAnswered) {
                          if (optIdx === q.correctIndex) {
                            btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                          } else if (optIdx === chosen) {
                            btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                          } else {
                            btnStyle = 'border-slate-200 bg-white/70 text-slate-500';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${btnStyle}`}
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 bg-white/70 font-mono text-xs font-bold">
                              {letter}
                            </span>
                            <span className="flex-1">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div
                        className={`mt-3.5 flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                          isCorrect
                            ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                            : 'border-rose-200 bg-rose-50/80 text-rose-950'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                        ) : (
                          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                        )}
                        <div>
                          <p className="font-bold">
                            {isCorrect ? 'Harika! Doğru yanıt verdiniz.' : 'Tekrar deneyebilir veya açıklamayı inceleyebilirsiniz.'}
                          </p>
                          <p className="mt-0.5 leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {answeredCount === totalQuestions && totalQuestions > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
                <div className="flex items-center gap-3">
                  <Award className="h-7 w-7 text-[#0F4C81]" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Test Tamamlandı! Başarı Oranı: %{Math.round((correctCount / totalQuestions) * 100)}
                    </p>
                    <p className="text-xs text-slate-600">
                      {correctCount === totalQuestions
                        ? 'Mükemmel sonuç! Tüm soruları doğru yanıtladınız.'
                        : 'Yanlış yanıtladığınız soruların açıklamalarını inceleyerek konuyu pekiştirebilirsiniz.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAnswers({})}
                  className="no-print min-h-[40px] rounded-xl bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c3d68]"
                >
                  Yeniden Çöz
                </button>
              </div>
            )}
          </section>

          {/* Ek Değerlendirme (Performans Görevi ve Öz Değerlendirme Dereceli Anahtarı) */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <p className="text-xs font-bold tracking-wider text-amber-700 uppercase">
              Ek Değerlendirme · {evaluation.extraAssessment.type}
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">{evaluation.extraAssessment.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {evaluation.extraAssessment.taskDescription}
            </p>

            <div className="mt-5">
              <h3 className="text-sm font-bold text-slate-900">
                Performans &amp; Öz Değerlendirme Ölçütleri (Kontrol Listesi)
              </h3>
              <div className="mt-3 space-y-2">
                {evaluation.extraAssessment.rubricCriteria.map((criteria, idx) => {
                  const checked = !!rubricChecks[idx];
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setRubricChecks((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${
                        checked
                          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                          : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:bg-white'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <Square className="h-5 w-5 shrink-0 text-slate-400" />
                      )}
                      <span>{criteria}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Önceki / Sonraki Hafta Alt Navigasyonu */}
      <nav
        aria-label="Haftalar arası geçiş"
        className="no-print grid gap-3 sm:grid-cols-2"
      >
        {prevTopic ? (
          <button
            type="button"
            onClick={() => onNavigate(`/konu/${prevTopic.id}?tab=${activeTab}`)}
            className="flex min-h-[64px] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left transition-colors hover:border-[#0F4C81] hover:bg-sky-50/40"
          >
            <ArrowLeft className="h-5 w-5 shrink-0 text-[#0F4C81]" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Önceki · {prevTopic.weekLabel}</p>
              <p className="truncate text-sm font-bold text-slate-900">{prevTopic.title}</p>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextTopic && (
          <button
            type="button"
            onClick={() => onNavigate(`/konu/${nextTopic.id}?tab=${activeTab}`)}
            className="flex min-h-[64px] items-center justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-right transition-colors hover:border-[#0F4C81] hover:bg-sky-50/40"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500">Sonraki · {nextTopic.weekLabel}</p>
              <p className="truncate text-sm font-bold text-slate-900">{nextTopic.title}</p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-[#0F4C81]" />
          </button>
        )}
      </nav>
    </div>
  );
};
