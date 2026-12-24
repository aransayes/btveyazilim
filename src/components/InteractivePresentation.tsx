import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  HelpCircle,
  Layers,
  Lightbulb,
  Maximize2,
  Minimize2,
  MessageSquare,
  Presentation,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { PresentationSlide, Topic } from '../types/database';

interface InteractivePresentationProps {
  topic: Topic;
  gradeName: string;
  themeTitle: string;
  slides: PresentationSlide[];
}

const SLIDE_KIND_LABELS: Record<PresentationSlide['kind'], string> = {
  cover: 'Kapak',
  concept: 'Kavram',
  steps: 'Adım Adım',
  flipcards: 'Kavram Kartları',
  example: 'Gerçek Hayat',
  quickcheck: 'Hızlı Kontrol',
  summary: 'Özet',
};

export const InteractivePresentation: React.FC<InteractivePresentationProps> = ({
  topic,
  gradeName,
  themeTitle,
  slides,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [revealedStepsMap, setRevealedStepsMap] = useState<Record<string, number>>({});
  const [flippedCardsMap, setFlippedCardsMap] = useState<Record<string, boolean>>({});
  const [quickCheckAnswers, setQuickCheckAnswers] = useState<Record<string, number | null>>({});

  useEffect(() => {
    setCurrentIndex(0);
    setRevealedStepsMap({});
    setFlippedCardsMap({});
    setQuickCheckAnswers({});
  }, [topic.id]);

  const totalSlides = slides.length;
  const safeIndex = Math.min(currentIndex, Math.max(totalSlides - 1, 0));
  const currentSlide = slides[safeIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName ?? '';
      if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
        return;
      }

      if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => Math.min(prev + 1, totalSlides - 1));
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalSlides, isFullscreen]);

  if (!currentSlide || totalSlides === 0) {
    return null;
  }

  const goPrev = () => setCurrentIndex((prev) => Math.max(prev - 1, 0));
  const goNext = () => setCurrentIndex((prev) => Math.min(prev + 1, totalSlides - 1));

  const progressPercent = Math.round(((safeIndex + 1) / totalSlides) * 100);

  const stepsList = currentSlide.steps ?? [];
  const revealedStepCount = revealedStepsMap[currentSlide.id] ?? (stepsList.length > 0 ? 1 : 0);

  const handleRevealNextStep = () => {
    setRevealedStepsMap((prev) => ({
      ...prev,
      [currentSlide.id]: Math.min((prev[currentSlide.id] ?? 1) + 1, stepsList.length),
    }));
  };

  const handleRevealAllSteps = () => {
    setRevealedStepsMap((prev) => ({
      ...prev,
      [currentSlide.id]: stepsList.length,
    }));
  };

  const handleResetSteps = () => {
    setRevealedStepsMap((prev) => ({
      ...prev,
      [currentSlide.id]: 1,
    }));
  };

  const toggleCardFlip = (slideId: string, cardIdx: number) => {
    const key = `${slideId}-${cardIdx}`;
    setFlippedCardsMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const flipAllCards = (slideId: string, count: number, value: boolean) => {
    setFlippedCardsMap((prev) => {
      const next = { ...prev };
      for (let i = 0; i < count; i += 1) {
        next[`${slideId}-${i}`] = value;
      }
      return next;
    });
  };

  const selectedQuickOption = quickCheckAnswers[currentSlide.id] ?? null;

  const renderSlideBody = (slide: PresentationSlide, largeMode: boolean) => {
    const headingClass = largeMode
      ? 'text-2xl sm:text-4xl font-extrabold text-slate-900 leading-tight'
      : 'text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug';
    const bodyTextClass = largeMode ? 'text-lg sm:text-xl leading-relaxed' : 'text-sm sm:text-base leading-relaxed';

    switch (slide.kind) {
      case 'cover':
        return (
          <div className="flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold uppercase tracking-wide text-indigo-700">
                <Presentation className="w-4 h-4" />
                <span>{slide.tag || 'Etkileşimli Ders Sunusu'}</span>
              </div>
              <h3 className={largeMode ? 'text-3xl sm:text-5xl font-extrabold text-slate-900 leading-tight' : 'text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight'}>
                {slide.title}
              </h3>
              {slide.subtitle && (
                <p className={`${bodyTextClass} text-slate-600 max-w-3xl`}>{slide.subtitle}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sınıf ve Hafta</div>
                <div className="mt-1 font-bold text-slate-900">
                  {gradeName} · {topic.weekLabel}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tema</div>
                <div className="mt-1 font-bold text-slate-900 line-clamp-2">{themeTitle}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ders Kitabı</div>
                <div className="mt-1 font-bold text-slate-900 tabular-nums">Sayfa {topic.pageNumber}</div>
              </div>
            </div>

            {slide.highlightBox && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <p className={`${bodyTextClass} text-indigo-950 font-medium`}>{slide.highlightBox}</p>
              </div>
            )}
          </div>
        );

      case 'concept':
        return (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-teal-700">
                {slide.tag || 'Temel Kavramlar'}
              </div>
              <h3 className={headingClass}>{slide.title}</h3>
              {slide.subtitle && <p className={`${bodyTextClass} text-slate-600`}>{slide.subtitle}</p>}
            </div>

            {slide.bullets && slide.bullets.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {slide.bullets.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 flex items-start gap-3"
                  >
                    <span className="w-7 h-7 rounded-lg bg-teal-600 text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                      {idx + 1}
                    </span>
                    <p className={`${bodyTextClass} text-slate-800`}>{item}</p>
                  </div>
                ))}
              </div>
            )}

            {slide.highlightBox && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className={`${bodyTextClass} text-amber-950 font-medium`}>{slide.highlightBox}</p>
              </div>
            )}
          </div>
        );

      case 'steps':
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                  {slide.tag || 'Adım Adım İnceleyelim'}
                </div>
                <h3 className={headingClass}>{slide.title}</h3>
                {slide.subtitle && <p className={`${bodyTextClass} text-slate-600`}>{slide.subtitle}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 tabular-nums px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200">
                  Açılan Adım: {revealedStepCount} / {stepsList.length}
                </span>
                {revealedStepCount < stepsList.length && (
                  <>
                    <button
                      type="button"
                      onClick={handleRevealNextStep}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      Sonraki Adımı Aç
                    </button>
                    <button
                      type="button"
                      onClick={handleRevealAllSteps}
                      className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Tümünü Göster
                    </button>
                  </>
                )}
                {revealedStepCount > 1 && (
                  <button
                    type="button"
                    onClick={handleResetSteps}
                    className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Başa Al
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {stepsList.map((step, idx) => {
                const isRevealed = idx < revealedStepCount;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-4 transition ${
                      isRevealed
                        ? 'border-indigo-200 bg-indigo-50/50'
                        : 'border-dashed border-slate-300 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-8 h-8 rounded-lg text-sm font-bold flex items-center justify-center shrink-0 tabular-nums ${
                          isRevealed ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      {isRevealed ? (
                        <p className={`${bodyTextClass} text-slate-800 pt-0.5`}>{step}</p>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedStepsMap((prev) => ({
                              ...prev,
                              [slide.id]: Math.max(prev[slide.id] ?? 1, idx + 1),
                            }))
                          }
                          className="text-left text-sm font-semibold text-indigo-700 hover:text-indigo-900 pt-1 cursor-pointer"
                        >
                          Adım {idx + 1} gizli — görmek için tıklayın veya &ldquo;Sonraki Adımı Aç&rdquo; butonunu kullanın
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'flipcards': {
        const cards = slide.cards ?? [];
        const flippedCount = cards.filter((_, idx) => flippedCardsMap[`${slide.id}-${idx}`]).length;
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wide text-violet-700">
                  {slide.tag || 'Etkileşimli Kavram Kartları'}
                </div>
                <h3 className={headingClass}>{slide.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Açıklamasını görmek için kartların üzerine tıklayın.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 tabular-nums px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200">
                  Çevrilen: {flippedCount} / {cards.length}
                </span>
                <button
                  type="button"
                  onClick={() => flipAllCards(slide.id, cards.length, true)}
                  className="min-h-[40px] px-3 py-2 rounded-lg bg-violet-600 text-white text-xs sm:text-sm font-semibold hover:bg-violet-700 transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Tümünü Çevir
                </button>
                <button
                  type="button"
                  onClick={() => flipAllCards(slide.id, cards.length, false)}
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ön Yüze Dön
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {cards.map((card, idx) => {
                const isFlipped = Boolean(flippedCardsMap[`${slide.id}-${idx}`]);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleCardFlip(slide.id, idx)}
                    aria-pressed={isFlipped}
                    className={`min-h-[124px] text-left rounded-xl border p-4 transition flex flex-col justify-between gap-3 cursor-pointer ${
                      isFlipped
                        ? 'border-violet-400 bg-violet-50 text-slate-900 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wide">
                      <span className={isFlipped ? 'text-violet-700' : 'text-slate-500'}>
                        {isFlipped ? 'Açıklama' : `Kavram #${idx + 1}`}
                      </span>
                      <span className="inline-flex items-center gap-1 text-violet-600">
                        <Layers className="w-3.5 h-3.5" />
                        {isFlipped ? 'Ön yüze dön' : 'Kartı çevir'}
                      </span>
                    </div>
                    <div className={isFlipped ? `${bodyTextClass} text-slate-800` : `${largeMode ? 'text-xl' : 'text-base sm:text-lg'} font-bold text-slate-900`}>
                      {isFlipped ? card.back : card.front}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'example':
        return (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                {slide.tag || 'Gerçek Hayat Bağlantısı'}
              </div>
              <h3 className={headingClass}>{slide.title}</h3>
              {slide.subtitle && <p className={`${bodyTextClass} text-slate-600`}>{slide.subtitle}</p>}
            </div>

            {slide.highlightBox && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
                <div className="text-xs font-bold uppercase tracking-wide text-emerald-800 mb-2">
                  Örnek Olay / Senaryo
                </div>
                <p className={`${bodyTextClass} text-slate-800`}>{slide.highlightBox}</p>
              </div>
            )}

            {slide.bullets && slide.bullets.length > 0 && (
              <ul className="space-y-2.5">
                {slide.bullets.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-slate-700">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className={bodyTextClass}>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {slide.promptQuestion && (
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 flex items-start gap-3">
                <MessageSquare className="w-5 h-5 text-sky-700 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-sky-800 mb-1">
                    Sınıf İçi Tartışma Sorusu
                  </div>
                  <p className={`${bodyTextClass} text-sky-950 font-semibold`}>{slide.promptQuestion}</p>
                </div>
              </div>
            )}
          </div>
        );

      case 'quickcheck': {
        const qc = slide.quickCheck;
        if (!qc) return null;
        const hasAnswered = selectedQuickOption !== null;
        const isCorrect = selectedQuickOption === qc.correctIndex;
        const optionLetters = ['A', 'B', 'C', 'D', 'E'];

        return (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-amber-700">
                {slide.tag || 'Anında Kontrol'}
              </div>
              <h3 className={headingClass}>{slide.title}</h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <p className={`${largeMode ? 'text-xl' : 'text-base sm:text-lg'} font-bold text-slate-900`}>
                  {qc.question}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {qc.options.map((opt, idx) => {
                const isSelected = selectedQuickOption === idx;
                const isRightOption = idx === qc.correctIndex;

                let btnStyle = 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40 text-slate-800';
                if (hasAnswered) {
                  if (isRightOption) {
                    btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                  } else if (isSelected && !isRightOption) {
                    btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                  } else {
                    btnStyle = 'border-slate-200 bg-slate-50/60 text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setQuickCheckAnswers((prev) => ({
                        ...prev,
                        [slide.id]: idx,
                      }))
                    }
                    className={`min-h-[48px] text-left rounded-xl border px-4 py-3 transition flex items-center gap-3 cursor-pointer ${btnStyle}`}
                  >
                    <span className="w-7 h-7 rounded-md bg-slate-900/10 text-xs font-extrabold flex items-center justify-center shrink-0">
                      {optionLetters[idx] ?? idx + 1}
                    </span>
                    <span className={`${bodyTextClass} font-medium flex-1`}>{opt}</span>
                    {hasAnswered && isRightOption && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    )}
                    {hasAnswered && isSelected && !isRightOption && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {hasAnswered && (
              <div
                className={`rounded-xl border p-4 flex flex-wrap items-start justify-between gap-3 ${
                  isCorrect
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-rose-300 bg-rose-50 text-rose-950'
                }`}
              >
                <div className="flex items-start gap-2.5 flex-1 min-w-[220px]">
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="font-bold text-sm sm:text-base">
                      {isCorrect ? 'Doğru Cevap!' : 'Tekrar Düşünelim'}
                    </div>
                    <p className="text-sm leading-relaxed">{qc.explanation}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setQuickCheckAnswers((prev) => ({
                      ...prev,
                      [slide.id]: null,
                    }))
                  }
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-current/25 bg-white/80 text-xs font-semibold hover:bg-white transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Tekrar Dene
                </button>
              </div>
            )}
          </div>
        );
      }

      case 'summary':
      default:
        return (
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                {slide.tag || 'Dersin Özeti'}
              </div>
              <h3 className={headingClass}>{slide.title}</h3>
              {slide.subtitle && <p className={`${bodyTextClass} text-slate-600`}>{slide.subtitle}</p>}
            </div>

            {slide.bullets && slide.bullets.length > 0 && (
              <div className="space-y-2.5">
                {slide.bullets.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                    <span className={`${bodyTextClass} text-slate-800`}>{item}</span>
                  </div>
                ))}
              </div>
            )}

            {slide.highlightBox && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <p className={`${bodyTextClass} text-indigo-950 font-semibold`}>{slide.highlightBox}</p>
              </div>
            )}

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setCurrentIndex(0)}
                className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Sunuyu Başa Al
              </button>
            </div>
          </div>
        );
    }
  };

  const renderDeckShell = (largeMode: boolean) => (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden flex flex-col ${
        largeMode ? 'w-full max-w-6xl max-h-[92vh]' : ''
      }`}
    >
      {/* Top Bar */}
      <div className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
            <Presentation className="w-5 h-5 text-indigo-300" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-300 font-medium truncate">
              {gradeName} · {topic.weekLabel} · Etkileşimli Sunu
            </div>
            <div className="text-sm sm:text-base font-bold text-white truncate">{topic.title}</div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="px-3 py-1.5 rounded-lg bg-white/10 text-xs sm:text-sm font-bold text-white tabular-nums whitespace-nowrap shrink-0">
            Slayt {safeIndex + 1} / {totalSlides}
          </span>
          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-semibold transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {largeMode ? (
              <>
                <Minimize2 className="w-4 h-4" />
                Tam Ekrandan Çık
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                Akıllı Tahta Tam Ekran
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-slate-100">
        <div
          className="h-full bg-indigo-600 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Slide Stage */}
      <div
        className={`p-5 sm:p-7 flex-1 overflow-y-auto ${
          largeMode ? 'min-h-[460px]' : 'min-h-[340px]'
        }`}
      >
        {renderSlideBody(currentSlide, largeMode)}
      </div>

      {/* Bottom Controls & Slide Strip */}
      <div className="border-t border-slate-200 bg-slate-50 px-4 sm:px-6 py-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={goPrev}
            disabled={safeIndex === 0}
            className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            Önceki
          </button>

          <div className="text-xs text-slate-500 hidden sm:block">
            Klavye kısayolları: Sol / Sağ ok tuşları{largeMode ? ' · ESC ile çıkış' : ''}
          </div>

          <button
            type="button"
            onClick={goNext}
            disabled={safeIndex >= totalSlides - 1}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sonraki
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Clickable Slide Selector Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {slides.map((s, idx) => {
            const active = idx === safeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                title={`${idx + 1}. ${s.title}`}
                className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                <span className="tabular-nums font-bold">{idx + 1}</span>
                <span className="hidden md:inline">{SLIDE_KIND_LABELS[s.kind]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <section aria-label="Etkileşimli Ders Sunusu" className="space-y-2">
      {renderDeckShell(false)}

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tam Ekran Ders Sunusu"
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          {renderDeckShell(true)}
        </div>
      )}
    </section>
  );
};
