import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  ClipboardList,
  FileText,
  Layers,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';

interface GradeCurriculumPageProps {
  gradeId: 'grade-5' | 'grade-6';
  onNavigate: (path: string) => void;
}

const THEME_HEADER_ACCENTS: Record<string, string> = {
  teal: 'bg-teal-700 text-white',
  emerald: 'bg-emerald-700 text-white',
  purple: 'bg-purple-700 text-white',
  rose: 'bg-rose-700 text-white',
  amber: 'bg-amber-700 text-white',
  orange: 'bg-orange-700 text-white',
  sky: 'bg-sky-700 text-white',
  navy: 'bg-[#0F4C81] text-white',
};

const THEME_SUBTLE_BG: Record<string, string> = {
  teal: 'bg-teal-50/70 border-teal-200/80 text-teal-900',
  emerald: 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900',
  purple: 'bg-purple-50/70 border-purple-200/80 text-purple-900',
  rose: 'bg-rose-50/70 border-rose-200/80 text-rose-900',
  amber: 'bg-amber-50/70 border-amber-200/80 text-amber-900',
  orange: 'bg-orange-50/70 border-orange-200/80 text-orange-900',
  sky: 'bg-sky-50/70 border-sky-200/80 text-sky-900',
  navy: 'bg-slate-50 border-slate-200 text-slate-900',
};

export const GradeCurriculumPage: React.FC<GradeCurriculumPageProps> = ({
  gradeId,
  onNavigate,
}) => {
  const { db, getThemesByGrade, getTopicsByGrade } = useDatabase();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedThemeId, setSelectedThemeId] = useState<string>('all');

  const grade = db.grades[gradeId] ?? db.grades['grade-5'];
  const themes = getThemesByGrade(grade.id);
  const allTopics = getTopicsByGrade(grade.id);

  // Reset theme filter if grade switches and selected theme does not belong to current grade
  const effectiveThemeId = useMemo(() => {
    if (selectedThemeId === 'all') return 'all';
    return themes.some((t) => t.id === selectedThemeId) ? selectedThemeId : 'all';
  }, [selectedThemeId, themes]);

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('tr-TR');

  const groupedThemes = useMemo(() => {
    return themes
      .filter((theme) => effectiveThemeId === 'all' || theme.id === effectiveThemeId)
      .map((theme) => {
        const themeTopics = allTopics
          .filter((topic) => topic.themeId === theme.id)
          .filter((topic) => {
            if (!normalizedQuery) return true;
            const hay = `${topic.weekLabel} ${topic.title} ${topic.summary} ${theme.title}`.toLocaleLowerCase('tr-TR');
            return hay.includes(normalizedQuery);
          });
        return { theme, topics: themeTopics };
      })
      .filter((group) => group.topics.length > 0);
  }, [themes, allTopics, effectiveThemeId, normalizedQuery]);

  const totalVisibleTopics = groupedThemes.reduce((acc, g) => acc + g.topics.length, 0);

  return (
    <div className="space-y-6">
      {/* Üst Başlık ve Sınıf Geçiş Kartı */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#0284C7] uppercase">
              Türkiye Yüzyılı Maarif Modeli · Ders Anlatımı
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {grade.name} Bilişim Teknolojileri ve Yazılım
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              {grade.subtitle} — Toplam <strong className="font-semibold text-slate-900">{themes.length} Tema</strong> ·{' '}
              <strong className="font-semibold text-slate-900">{allTopics.length} Haftalık Alt Başlık</strong> · Her konu
              için 2 saatlik Maarif ders planı, etkileşimli sunu, haftalık ders notu, etkinlik ve çok türlü değerlendirme sayfası hazırdır.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => onNavigate('/ders-anlatimi/5')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                grade.id === 'grade-5'
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white hover:text-[#0F4C81]'
              }`}
            >
              5. Sınıflar
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/ders-anlatimi/6')}
              className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors ${
                grade.id === 'grade-6'
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white hover:text-[#0F4C81]'
              }`}
            >
              6. Sınıflar
            </button>
          </div>
        </div>

        {/* Arama ve Tema Filtresi */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Hafta, tema veya alt başlık ara (ör. 3. Hafta, Yapay Zekâ, Algoritma)..."
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Aramayı temizle"
                className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedThemeId('all')}
              className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                effectiveThemeId === 'all'
                  ? 'border-[#0F4C81] bg-[#0F4C81] text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              Tüm Temalar ({allTopics.length})
            </button>
            {themes.map((theme) => {
              const count = allTopics.filter((t) => t.themeId === theme.id).length;
              const isSelected = effectiveThemeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setSelectedThemeId(theme.id)}
                  className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {theme.order}. Tema ({count})
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sonuç Özeti */}
      {normalizedQuery && (
        <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
          <span>
            <strong>&ldquo;{searchQuery}&rdquo;</strong> araması için <strong>{totalVisibleTopics}</strong> alt başlık
            bulundu.
          </span>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedThemeId('all');
            }}
            className="font-semibold text-[#0F4C81] hover:underline"
          >
            Filtreleri Sıfırla
          </button>
        </div>
      )}

      {/* Temalara Göre Gruplanmış İçindekiler */}
      {groupedThemes.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Layers className="mx-auto h-10 w-10 text-slate-300" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">Aramanızla eşleşen konu bulunamadı</h2>
          <p className="mt-1 text-sm text-slate-600">
            Farklı bir anahtar kelime deneyebilir veya tüm temaları görüntüleyebilirsiniz.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedThemeId('all');
            }}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d68]"
          >
            Tüm Konuları Göster
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedThemes.map(({ theme, topics }) => {
            const headerTone = THEME_HEADER_ACCENTS[theme.accentColor] ?? THEME_HEADER_ACCENTS.navy;
            const subtleTone = THEME_SUBTLE_BG[theme.accentColor] ?? THEME_SUBTLE_BG.navy;

            return (
              <section
                key={theme.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                {/* Tema Ana Başlığı */}
                <div className={`px-5 py-4 ${headerTone}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/20 text-sm font-bold">
                        {theme.order}
                      </span>
                      <h2 className="text-base font-bold tracking-tight sm:text-lg">{theme.title}</h2>
                    </div>
                    <span className="text-xs font-medium text-white/90">
                      Ders Kitabı s. {theme.pageNumber} · {topics.length} Alt Başlık
                    </span>
                  </div>
                </div>

                {/* Tema Açıklaması */}
                <div className={`border-b px-5 py-3 text-sm leading-relaxed ${subtleTone}`}>
                  {theme.description}
                </div>

                {/* Alt Başlıklar Listesi */}
                <div className="divide-y divide-slate-100">
                  {topics.map((topic) => (
                    <article
                      key={topic.id}
                      className="group p-5 transition-colors hover:bg-slate-50/80"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-slate-500">
                            <span className="font-mono text-[#0F4C81]">{topic.weekLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>Ders Kitabı s. {topic.pageNumber}</span>
                            <span aria-hidden="true">·</span>
                            <span>2 Ders Saati</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onNavigate(`/konu/${topic.id}?tab=plan`)}
                            className="mt-1 block text-left text-base font-bold text-slate-900 transition-colors group-hover:text-[#0F4C81] sm:text-lg"
                          >
                            {topic.title}
                          </button>

                          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{topic.summary}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigate(`/konu/${topic.id}?tab=plan`)}
                          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#0c3d68]"
                        >
                          <span>Dersi Aç</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Doğrudan Alt Bölüm Bağlantıları */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate(`/konu/${topic.id}?tab=plan`)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0F4C81] hover:bg-sky-50/60 hover:text-[#0F4C81]"
                        >
                          <ClipboardList className="h-3.5 w-3.5 text-[#0F4C81]" />
                          <span>2 Saatlik Ders Planı</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/konu/${topic.id}?tab=konu`)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#0284C7] hover:bg-sky-50/60 hover:text-[#0284C7]"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#0284C7]" />
                          <span>Konu Anlatımı</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/konu/${topic.id}?tab=notlar`)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-500 hover:bg-indigo-50/60 hover:text-indigo-700"
                        >
                          <FileText className="h-3.5 w-3.5 text-indigo-600" />
                          <span>Ders Notu</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/konu/${topic.id}?tab=etkinlik`)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-600 hover:bg-emerald-50/60 hover:text-emerald-700"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Etkinlik &amp; Ek Etkinlik</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/konu/${topic.id}?tab=degerlendirme`)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-600 hover:bg-amber-50/60 hover:text-amber-700"
                        >
                          <CheckSquare className="h-3.5 w-3.5 text-amber-600" />
                          <span>Değerlendirme</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Öğretmen Hatırlatma Kutusu */}
      <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
        <div className="flex items-start gap-3">
          <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#0F4C81]" />
          <div className="text-sm leading-relaxed text-slate-700">
            <strong className="font-semibold text-slate-900">Öğretmen Notu:</strong> Tüm temalar ve alt başlıklar MEB{' '}
            {grade.name} ders kitabı içindekiler sıralamasına göre düzenlenmiştir. Yönetim Paneli üzerinden yeni hafta
            ekleyebilir, ders planlarını ve etkinlikleri okulunuza göre özelleştirebilirsiniz.
          </div>
        </div>
      </section>
    </div>
  );
};
