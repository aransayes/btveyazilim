import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderOpen,
  Gamepad2,
  Lightbulb,
  LogIn,
  LogOut,
  Maximize2,
  Menu,
  Minimize2,
  Monitor,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';
import { useAuth } from '../store/AuthContext';
import { IconMapper } from './IconMapper';

interface LayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const FONT_SCALES = [0.9, 1, 1.15, 1.3] as const;

export const Layout: React.FC<LayoutProps> = ({ currentPath, onNavigate, children }) => {
  const { db, isAdmin } = useDatabase();
  const { user, logout, logClick } = useAuth();
  const [scaleIndex, setScaleIndex] = useState<number>(1);
  const [boardFocusMode, setBoardFocusMode] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [lessonsExpanded, setLessonsExpanded] = useState<boolean>(
    currentPath.startsWith('/ders-anlatimi') || currentPath.startsWith('/konu')
  );
  const [lessonsHover, setLessonsHover] = useState<boolean>(false);
  const [tipIndex, setTipIndex] = useState<number>(0);

  const fontScale = FONT_SCALES[scaleIndex];

  useEffect(() => {
    document.documentElement.style.setProperty('--board-font-scale', String(fontScale));
  }, [fontScale]);

  useEffect(() => {
    if (currentPath.startsWith('/ders-anlatimi') || currentPath.startsWith('/konu')) {
      setLessonsExpanded(true);
    }
  }, [currentPath]);

  const visibleMenus = useMemo(
    () =>
      [...db.menuItems]
        .filter((m) => m.visible)
        .sort((a, b) => a.order - b.order),
    [db.menuItems]
  );

  const activeTips = useMemo(
    () => db.techTips.filter((t) => t.active),
    [db.techTips]
  );

  const currentTip = activeTips.length > 0 ? activeTips[tipIndex % activeTips.length] : null;

  const handleNav = (route: string, label?: string) => {
    setMobileMenuOpen(false);
    if (label) logClick(route, label);
    onNavigate(route);
  };

  const decreaseFont = () => setScaleIndex((prev) => Math.max(0, prev - 1));
  const resetFont = () => setScaleIndex(1);
  const increaseFont = () => setScaleIndex((prev) => Math.min(FONT_SCALES.length - 1, prev + 1));

  const isRouteActive = (route: string) => {
    const cleanCurrent = currentPath.split('?')[0];
    if (route === '/') return cleanCurrent === '/' || cleanCurrent === '';
    return cleanCurrent === route || cleanCurrent.startsWith(`${route}/`);
  };

  const showRightSidebar =
    !boardFocusMode &&
    (db.siteSettings.showTechTipWidget ||
      db.siteSettings.showGamesWidget ||
      db.siteSettings.showCompetitionsWidget);

  const renderLeftMenuItems = () => (
    <nav aria-label="Ana Menü" className="space-y-1">
      {visibleMenus.map((item) => {
        if (item.hasSubmenu) {
          const submenuOpen = lessonsExpanded || lessonsHover;
          const isGrade5Active = isRouteActive('/ders-anlatimi/5');
          const isGrade6Active = isRouteActive('/ders-anlatimi/6');
          const isAnyLessonActive =
            isGrade5Active || isGrade6Active || currentPath.startsWith('/konu');

          return (
            <div
              key={item.id}
              onMouseEnter={() => setLessonsHover(true)}
              onMouseLeave={() => setLessonsHover(false)}
              className="rounded-xl"
            >
              <button
                type="button"
                onClick={() => setLessonsExpanded((prev) => !prev)}
                aria-expanded={submenuOpen}
                className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left text-sm font-semibold transition-colors cursor-pointer ${
                  isAnyLessonActive
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0F4C81]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <IconMapper
                    name={item.icon}
                    className={`w-4 h-4 shrink-0 ${
                      isAnyLessonActive ? 'text-[#BAE6FD]' : 'text-[#0284C7]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    submenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {submenuOpen && (
                <div className="mt-1 ml-3 pl-3 border-l border-[#CBD5E1] space-y-1">
                  <button
                    type="button"
                    onClick={() => handleNav('/ders-anlatimi/5')}
                    className={`w-full min-h-[40px] flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isGrade5Active
                        ? 'bg-[#E0F2FE] text-[#0F4C81] font-semibold'
                        : 'text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>5. Sınıflar</span>
                    <span className="text-xs font-mono text-[#64748B]">6 Tema</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('/ders-anlatimi/6')}
                    className={`w-full min-h-[40px] flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isGrade6Active
                        ? 'bg-[#E0F2FE] text-[#0F4C81] font-semibold'
                        : 'text-[#334155] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                    }`}
                  >
                    <span>6. Sınıflar</span>
                    <span className="text-xs font-mono text-[#64748B]">6 Tema</span>
                  </button>
                </div>
              )}
            </div>
          );
        }

        const active = isRouteActive(item.route);
        const isAdminLink = item.route === '/yonetim';

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleNav(item.route, `Menü: ${item.label}`)}
            className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left text-sm font-semibold transition-colors cursor-pointer ${
              active
                ? 'bg-[#0F4C81] text-white shadow-xs'
                : 'text-[#0F172A] hover:bg-[#EFF6FF] hover:text-[#0F4C81]'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <IconMapper
                name={item.icon}
                className={`w-4 h-4 shrink-0 ${
                  active
                    ? 'text-[#BAE6FD]'
                    : isAdminLink
                    ? 'text-[#D97706]'
                    : 'text-[#0284C7]'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {isAdminLink && isAdmin && (
              <span
                className={`text-[11px] font-mono ${
                  active ? 'text-[#BAE6FD]' : 'text-[#059669]'
                }`}
              >
                Açık
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Üst Eğitim Bannerı ve Akıllı Tahta Araç Çubuğu */}
      <header className="no-print relative overflow-hidden bg-gradient-to-r from-[#0B3961] via-[#0F4C81] to-[#0284C7] text-white border-b border-[#075985]">
        {/* Özgün Geometrik & Devre Çizgisi SVG Arka Planı */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 220"
          aria-hidden="true"
        >
          <defs>
            <pattern id="bty-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path
                d="M 48 0 L 0 0 0 48"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="0.7"
                strokeOpacity="0.35"
              />
            </pattern>
          </defs>
          <rect width="1440" height="220" fill="url(#bty-grid)" />
          <g stroke="#E0F2FE" strokeWidth="1.5" fill="none" strokeOpacity="0.65">
            <path d="M 960 40 H 1080 L 1115 75 H 1260" />
            <path d="M 1020 155 H 1160 L 1195 120 H 1360" />
            <path d="M 1180 20 V 60 L 1220 100 H 1390" />
            <circle cx="960" cy="40" r="4" fill="#38BDF8" />
            <circle cx="1260" cy="75" r="4" fill="#34D399" />
            <circle cx="1020" cy="155" r="4" fill="#FBBF24" />
            <circle cx="1360" cy="120" r="4" fill="#38BDF8" />
            <rect x="1290" y="32" width="52" height="52" rx="10" strokeOpacity="0.5" />
            <rect x="1304" y="46" width="24" height="24" rx="5" fill="#38BDF8" fillOpacity="0.25" />
          </g>
        </svg>

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 py-4 sm:py-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Marka ve Başlık */}
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Menüyü aç veya kapat"
                className="lg:hidden min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white transition-colors cursor-pointer shrink-0"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <button
                type="button"
                onClick={() => handleNav('/')}
                className="flex items-center gap-3.5 text-left group cursor-pointer min-w-0"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0 shadow-sm group-hover:bg-white/20 transition-colors">
                  <svg
                    viewBox="0 0 48 48"
                    className="w-8 h-8 sm:w-9 sm:h-9"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="5"
                      y="8"
                      width="38"
                      height="26"
                      rx="5"
                      stroke="#FFFFFF"
                      strokeWidth="2.8"
                    />
                    <path d="M18 40H30" stroke="#BAE6FD" strokeWidth="2.8" strokeLinecap="round" />
                    <path d="M24 34V40" stroke="#BAE6FD" strokeWidth="2.8" strokeLinecap="round" />
                    <path
                      d="M17 17L12.5 21L17 25"
                      stroke="#34D399"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M31 17L35.5 21L31 25"
                      stroke="#34D399"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M26 15.5L22 26.5"
                      stroke="#FCD34D"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="min-w-0">
                  <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight leading-snug text-white truncate">
                    {db.siteSettings.bannerTitle}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#E0F2FE] leading-snug mt-0.5 line-clamp-2">
                    {db.siteSettings.bannerSubtitle}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#BAE6FD] mt-1 font-medium">
                    {db.siteSettings.teacherName} · {db.siteSettings.schoolName} ·{' '}
                    {db.siteSettings.academicYear}
                  </p>
                </div>
              </button>
            </div>

            {/* Akıllı Tahta Yazı Ölçekleme ve Odak Modu Araç Çubuğu */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div
                className="inline-flex items-center rounded-xl bg-white/15 border border-white/20 p-1"
                role="group"
                aria-label="Akıllı tahta yazı boyutu"
              >
                <span className="hidden sm:inline-flex items-center gap-1.5 pl-2 pr-1.5 text-xs font-semibold text-[#E0F2FE] whitespace-nowrap">
                  <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                  Tahta Yazısı
                </span>
                <button
                  type="button"
                  onClick={decreaseFont}
                  disabled={scaleIndex === 0}
                  title="Yazıları Küçült"
                  aria-label="Yazıları Küçült"
                  className="min-w-[38px] min-h-[36px] px-2.5 rounded-lg text-xs font-bold text-white hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={resetFont}
                  title="Varsayılan Boyuta Dön"
                  aria-label="Varsayılan Yazı Boyutu"
                  className="min-w-[46px] min-h-[36px] px-2 rounded-lg text-xs font-mono font-semibold text-[#E0F2FE] hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                >
                  %{Math.round(fontScale * 100)}
                </button>
                <button
                  type="button"
                  onClick={increaseFont}
                  disabled={scaleIndex === FONT_SCALES.length - 1}
                  title="Yazıları Büyüt"
                  aria-label="Yazıları Büyüt"
                  className="min-w-[38px] min-h-[36px] px-2.5 rounded-lg text-xs font-bold text-white hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={() => setBoardFocusMode((prev) => !prev)}
                title={boardFocusMode ? 'Normal Görünüme Dön' : 'Akıllı Tahta Odak Modu'}
                className="hidden lg:inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {boardFocusMode ? (
                  <>
                    <Minimize2 className="w-4 h-4" />
                    Normal Görünüm
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-4 h-4" />
                    Tahta Modu
                  </>
                )}
              </button>

              {user ? (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 border border-white/25 pl-3 pr-1.5 py-1 min-h-[44px]">
                  <button
                    type="button"
                    onClick={() => handleNav(isAdmin ? '/yonetim' : '/odevler', 'Hesabım')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#BAE6FD] cursor-pointer whitespace-nowrap"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{user.username}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/15 text-[#E0F2FE]">
                      {isAdmin ? 'Öğretmen' : 'Öğrenci'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void logout();
                      onNavigate('/');
                    }}
                    title="Çıkış Yap"
                    aria-label="Çıkış Yap"
                    className="w-8 h-8 rounded-lg hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleNav('/giris', 'Giriş / Kayıt')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white text-[#0F4C81] hover:bg-[#E0F2FE] text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4" />
                  Giriş / Kayıt
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobil Çekmece Menü */}
      {mobileMenuOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-[290px] max-w-[85vw] bg-white h-full shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#E2E8F0]">
              <span className="font-bold text-[#0F4C81] text-sm">Ders ve Araç Menüsü</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Menüyü kapat"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">{renderLeftMenuItems()}</div>
          </div>
        </div>
      )}

      {/* Ana 3 Sütunlu Eğitim Portalı Gövdesi */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6">
        <div
          className={`grid grid-cols-1 gap-6 items-start ${
            boardFocusMode
              ? 'lg:grid-cols-1'
              : showRightSidebar
              ? 'lg:grid-cols-[250px_minmax(0,1fr)_290px]'
              : 'lg:grid-cols-[250px_minmax(0,1fr)]'
          }`}
        >
          {/* Sol Menü */}
          {!boardFocusMode && (
            <aside className="no-print hidden lg:block sticky top-5">
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-3 shadow-xs">
                <div className="px-3 pt-1 pb-2.5 mb-2 border-b border-[#F1F5F9]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    Ders Portalı Menüsü
                  </p>
                </div>
                {renderLeftMenuItems()}
              </div>
            </aside>
          )}

          {/* Orta Ana İçerik */}
          <main className="min-w-0 space-y-6">{children}</main>

          {/* Sağ Panel: Günün Teknolojik İpucu, Oyunlar Klasörü, Yarışmalar */}
          {showRightSidebar && (
            <aside className="no-print space-y-5 lg:sticky lg:top-5">
              {/* 1. Günün Teknolojik İpucu */}
              {db.siteSettings.showTechTipWidget && currentTip && (
                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                        <Lightbulb className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-[#0F172A] leading-tight">
                          Günün Teknolojik İpucu
                        </h2>
                        <p className="text-[11px] font-medium text-[#64748B] truncate">
                          {currentTip.category} · {(tipIndex % activeTips.length) + 1}/
                          {activeTips.length}
                        </p>
                      </div>
                    </div>
                    {activeTips.length > 1 && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setTipIndex(
                              (prev) => (prev - 1 + activeTips.length) % activeTips.length
                            )
                          }
                          aria-label="Önceki ipucu"
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTipIndex((prev) => (prev + 1) % activeTips.length)}
                          aria-label="Sonraki ipucu"
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="mt-3">
                    <h3 className="text-sm font-bold text-[#0F4C81]">{currentTip.title}</h3>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mt-1.5">
                      {currentTip.content}
                    </p>
                  </div>
                </section>
              )}

              {/* 2. Oyunlar Klasörü */}
              {db.siteSettings.showGamesWidget && (
                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#DCFCE7] text-[#059669] flex items-center justify-center shrink-0">
                        <FolderOpen className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-[#0F172A] leading-tight">
                          Oyunlar Klasörü
                        </h2>
                        <p className="text-[11px] font-medium text-[#64748B]">
                          {db.games.length} eğitsel oyun
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNav('/oyunlar')}
                      className="text-xs font-semibold text-[#0284C7] hover:text-[#0F4C81] cursor-pointer whitespace-nowrap"
                    >
                      Tümü
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    {db.games.slice(0, 4).map((game) =>
                      game.kind === 'builtin' ? (
                        <button
                          key={game.id}
                          type="button"
                          onClick={() => handleNav(`/oyunlar?oyun=${game.builtinKey}`)}
                          className="w-full text-left p-2.5 rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] hover:bg-[#F0F9FF] transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#0F4C81] truncate">
                              {game.title}
                            </span>
                            <Gamepad2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                          </div>
                          <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                            {game.category} · {game.gradeLevel}
                          </p>
                        </button>
                      ) : (
                        <a
                          key={game.id}
                          href={game.url || '#/oyunlar'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full text-left p-2.5 rounded-xl border border-[#E2E8F0] hover:border-[#0284C7] hover:bg-[#F0F9FF] transition-colors group"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#0F4C81] truncate">
                              {game.title}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
                          </div>
                          <p className="text-[11px] text-[#64748B] mt-0.5 truncate">
                            {game.category} · {game.gradeLevel}
                          </p>
                        </a>
                      )
                    )}
                  </div>
                </section>
              )}

              {/* 3. Yarışmalar */}
              {db.siteSettings.showCompetitionsWidget && (
                <section className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center shrink-0">
                        <Trophy className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-[#0F172A] leading-tight">
                          Yarışmalar
                        </h2>
                        <p className="text-[11px] font-medium text-[#64748B]">
                          Bilişim & Robotik
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNav('/yarismalar')}
                      className="text-xs font-semibold text-[#0284C7] hover:text-[#0F4C81] cursor-pointer whitespace-nowrap"
                    >
                      Tümü
                    </button>
                  </div>

                  <div className="mt-3 divide-y divide-[#F1F5F9]">
                    {db.competitions.slice(0, 4).map((comp) => (
                      <div key={comp.id} className="py-2.5 first:pt-0 last:pb-0">
                        <button
                          type="button"
                          onClick={() => handleNav('/yarismalar')}
                          className="text-left w-full group cursor-pointer"
                        >
                          <h3 className="text-xs font-bold text-[#0F172A] group-hover:text-[#0284C7] leading-snug">
                            {comp.title}
                          </h3>
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            {comp.organizer} · {comp.deadline}
                          </p>
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </aside>
          )}
        </div>
      </div>

      {/* Alt Bilgi (Footer) */}
      <footer className="no-print mt-auto border-t border-[#E2E8F0] bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <p className="text-center sm:text-left">{db.siteSettings.footerNote}</p>
          <div className="flex flex-wrap items-center justify-center gap-4 font-medium">
            <button
              type="button"
              onClick={() => handleNav('/ders-anlatimi/5')}
              className="hover:text-[#0F4C81] cursor-pointer"
            >
              5. Sınıflar
            </button>
            <button
              type="button"
              onClick={() => handleNav('/ders-anlatimi/6')}
              className="hover:text-[#0F4C81] cursor-pointer"
            >
              6. Sınıflar
            </button>
            <button
              type="button"
              onClick={() => handleNav('/sinif-yonetimi')}
              className="hover:text-[#0F4C81] cursor-pointer"
            >
              Sınıf Yönetimi
            </button>
            <button
              type="button"
              onClick={() => handleNav('/yonetim')}
              className="hover:text-[#0F4C81] cursor-pointer"
            >
              Yönetim Paneli
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
