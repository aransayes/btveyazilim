import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Box,
  Code2,
  Cpu,
  FileText,
  Pin,
  Timer,
  X,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';
import { NewsItem } from '../types/database';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { db, getThemesByGrade, getTopicsByGrade } = useDatabase();
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);

  const grade5Themes = useMemo(() => getThemesByGrade('grade-5'), [getThemesByGrade]);
  const grade6Themes = useMemo(() => getThemesByGrade('grade-6'), [getThemesByGrade]);
  const grade5Topics = useMemo(() => getTopicsByGrade('grade-5'), [getTopicsByGrade]);
  const grade6Topics = useMemo(() => getTopicsByGrade('grade-6'), [getTopicsByGrade]);

  const sortedNews = useMemo(() => {
    return [...db.news].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.date.localeCompare(a.date);
    });
  }, [db.news]);

  const quickShortcuts = [
    {
      label: 'Sınıf Yönetimi',
      desc: 'Rastgele öğrenci seçici & kronometre',
      route: '/sinif-yonetimi',
      icon: Timer,
      iconBg: 'bg-[#FEF3C7] text-[#D97706]',
    },
    {
      label: 'Kodlama Atölyesi',
      desc: 'Scratch, akış şeması & algoritma',
      route: '/kodlama',
      icon: Code2,
      iconBg: 'bg-[#E0F2FE] text-[#0284C7]',
    },
    {
      label: '3B Tasarım',
      desc: 'Tinkercad & 3B baskı rehberi',
      route: '/3d-tasarim',
      icon: Box,
      iconBg: 'bg-[#DCFCE7] text-[#059669]',
    },
    {
      label: 'Yapay Zekâ',
      desc: 'Veri, modelleme & YZ etiği',
      route: '/yapay-zeka',
      icon: Cpu,
      iconBg: 'bg-[#EDE9FE] text-[#6D28D9]',
    },
    {
      label: 'Öğretmen Evrakları',
      desc: 'Zümre, kulüp, plan & BEP',
      route: '/evraklar',
      icon: FileText,
      iconBg: 'bg-[#F1F5F9] text-[#0F4C81]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Karşılama Kartı */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-7 shadow-xs">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
            Türkiye Yüzyılı Maarif Modeli · BTY Ders Portalı
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-2">
            {db.siteSettings.welcomeTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#475569] leading-relaxed mt-3">
            {db.siteSettings.welcomeText}
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => onNavigate('/ders-anlatimi/5')}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3961] text-white text-sm font-bold transition-colors cursor-pointer shadow-xs"
            >
              <BookOpen className="w-4 h-4" />
              5. Sınıf Derslerine Başla
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/ders-anlatimi/6')}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-bold transition-colors cursor-pointer shadow-xs"
            >
              <BookOpen className="w-4 h-4" />
              6. Sınıf Derslerine Başla
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/sinif-yonetimi')}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8FAFC] text-[#0F172A] border border-[#CBD5E1] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Timer className="w-4 h-4 text-[#D97706]" />
              Sınıf Yönetimi Araçları
            </button>
          </div>
        </div>
      </section>

      {/* 5. ve 6. Sınıf Temalar Özeti */}
      <section aria-label="Sınıf Düzeyleri" className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 5. Sınıf Kartı */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
              <div>
                <h3 className="text-lg font-extrabold text-[#0F4C81]">5. Sınıflar</h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {grade5Themes.length} Ana Tema · {grade5Topics.length} Haftalık Konu Başlığı
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/ders-anlatimi/5')}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#0F4C81] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Tümünü Aç
              </button>
            </div>

            <ul className="mt-3 space-y-2">
              {grade5Themes.map((theme) => (
                <li key={theme.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('/ders-anlatimi/5')}
                    className="w-full text-left flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[#1E293B] group-hover:text-[#0284C7] truncate">
                      {theme.title}
                    </span>
                    <span className="text-xs font-mono text-[#64748B] shrink-0">
                      s. {theme.pageNumber}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 6. Sınıf Kartı */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
              <div>
                <h3 className="text-lg font-extrabold text-[#0284C7]">6. Sınıflar</h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {grade6Themes.length} Ana Tema · {grade6Topics.length} Haftalık Konu Başlığı
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/ders-anlatimi/6')}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0284C7] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                Tümünü Aç
              </button>
            </div>

            <ul className="mt-3 space-y-2">
              {grade6Themes.map((theme) => (
                <li key={theme.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('/ders-anlatimi/6')}
                    className="w-full text-left flex items-center justify-between gap-2 py-1.5 px-2 rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[#1E293B] group-hover:text-[#0284C7] truncate">
                      {theme.title}
                    </span>
                    <span className="text-xs font-mono text-[#64748B] shrink-0">
                      s. {theme.pageNumber}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Hızlı Atölye ve Öğretmen Kısayolları */}
      <section aria-label="Hızlı Erişim">
        <h3 className="text-base font-bold text-[#0F172A] mb-3">Hızlı Ders ve Atölye Erişimi</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {quickShortcuts.map((card) => {
            const IconComp = card.icon;
            return (
              <button
                key={card.route}
                type="button"
                onClick={() => onNavigate(card.route)}
                className="bg-white rounded-2xl border border-[#E2E8F0] hover:border-[#0284C7] p-4 text-left transition-all shadow-xs hover:shadow-sm cursor-pointer group flex items-start gap-3"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
                >
                  <IconComp className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F172A] group-hover:text-[#0F4C81]">
                    {card.label}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-snug">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Haberler ve Duyurular */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 shadow-xs">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
          <div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">Haberler ve Duyurular</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              BTY sınıfı gündemi, etkinlik duyuruları ve öğretmen notları
            </p>
          </div>
          <span className="text-xs font-mono text-[#64748B]">{sortedNews.length} kayıt</span>
        </div>

        {sortedNews.length === 0 ? (
          <p className="text-sm text-[#64748B] py-6 text-center">
            Henüz duyuru eklenmemiş. Yönetim Panelinden yeni haber ekleyebilirsiniz.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#F1F5F9]">
            {sortedNews.map((item) => (
              <article key={item.id} className="py-4 first:pt-1 last:pb-1">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#64748B] font-medium">
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 text-[#D97706] font-bold">
                          <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                          Sabit
                        </span>
                      )}
                      {item.pinned && <span aria-hidden="true">·</span>}
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={item.date} className="font-mono">
                        {item.date}
                      </time>
                    </div>
                    <h4 className="text-base font-bold text-[#0F172A] mt-1">{item.title}</h4>
                    <p className="text-sm text-[#475569] leading-relaxed mt-1">{item.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNews(item)}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] text-[#0F4C81] border border-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer shrink-0 self-start"
                  >
                    Devamını Oku
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Haber Detay Penceresi */}
      {selectedNews && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-[1px]"
          onClick={() => setSelectedNews(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#E2E8F0] max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 p-5 border-b border-[#E2E8F0]">
              <div>
                <p className="text-xs font-semibold text-[#0284C7]">
                  {selectedNews.category} · {selectedNews.date}
                </p>
                <h3 className="text-lg font-extrabold text-[#0F172A] mt-1">
                  {selectedNews.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNews(null)}
                aria-label="Kapat"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
              <p className="font-semibold text-[#0F172A]">{selectedNews.summary}</p>
              <p className="whitespace-pre-line">{selectedNews.content}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
