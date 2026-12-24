import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  HelpCircle,
  Link2,
  ListChecks,
  PenLine,
  RotateCcw,
  Sparkles,
  TextCursorInput,
  XCircle,
} from 'lucide-react';
import {
  foldTurkishToAscii,
  matchesTurkishAnswer,
  normalizeTurkish,
} from '../data/curriculumEnricher';
import { Evaluation, Topic } from '../types/database';

interface MultiFormatEvaluationProps {
  topic: Topic;
  evaluation: Evaluation;
}

type EvalSectionFilter =
  | 'all'
  | 'matching'
  | 'fillblank'
  | 'shortanswer'
  | 'mcq'
  | 'extra';

function seededShuffle<T>(items: T[], seedText: string): T[] {
  const result = [...items];
  let seed = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
}

function evaluateShortAnswerKeywords(
  userText: string,
  expectedKeywords: string[]
): { matched: string[]; missing: string[]; ratio: number } {
  const normUser = normalizeTurkish(userText);
  const asciiUser = foldTurkishToAscii(userText);

  const matched: string[] = [];
  const missing: string[] = [];

  for (const kw of expectedKeywords) {
    const normKw = normalizeTurkish(kw);
    const asciiKw = foldTurkishToAscii(kw);
    if (!normKw) continue;
    if (normUser.includes(normKw) || asciiUser.includes(asciiKw)) {
      matched.push(kw);
    } else {
      missing.push(kw);
    }
  }

  const total = matched.length + missing.length;
  const ratio = total > 0 ? matched.length / total : 0;
  return { matched, missing, ratio };
}

export const MultiFormatEvaluation: React.FC<MultiFormatEvaluationProps> = ({
  topic,
  evaluation,
}) => {
  const matchingItems = evaluation.matchingItems ?? [];
  const fillBlankItems = evaluation.fillBlankItems ?? [];
  const shortAnswerItems = evaluation.shortAnswerItems ?? [];
  const mcqQuestions = evaluation.questions ?? [];

  const [activeFilter, setActiveFilter] = useState<EvalSectionFilter>('all');

  // 1. Matching state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchingPairsMap, setMatchingPairsMap] = useState<Record<string, string>>({});
  const [matchingChecked, setMatchingChecked] = useState(false);

  // 2. Fill-in-the-blank state
  const [fillValues, setFillValues] = useState<Record<string, string>>({});
  const [activeBlankId, setActiveBlankId] = useState<string | null>(null);
  const [fillHintsOpen, setFillHintsOpen] = useState<Record<string, boolean>>({});
  const [fillChecked, setFillChecked] = useState(false);

  // 3. Short-answer state
  const [shortTexts, setShortTexts] = useState<Record<string, string>>({});
  const [shortCheckedMap, setShortCheckedMap] = useState<Record<string, boolean>>({});
  const [shortSamplesOpen, setShortSamplesOpen] = useState<Record<string, boolean>>({});
  const [shortSelfDone, setShortSelfDone] = useState<Record<string, boolean>>({});

  // 4. MCQ state
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});

  // 5. Extra assessment rubric state
  const [rubricChecks, setRubricChecks] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setActiveFilter('all');
    setSelectedLeftId(null);
    setMatchingPairsMap({});
    setMatchingChecked(false);
    setFillValues({});
    setActiveBlankId(null);
    setFillHintsOpen({});
    setFillChecked(false);
    setShortTexts({});
    setShortCheckedMap({});
    setShortSamplesOpen({});
    setShortSelfDone({});
    setMcqAnswers({});
    setRubricChecks({});
  }, [topic.id]);

  const shuffledRightItems = useMemo(
    () => seededShuffle(matchingItems, `${topic.id}-matching`),
    [matchingItems, topic.id]
  );

  const wordBank = useMemo(
    () =>
      seededShuffle(
        fillBlankItems.map((item) => ({ id: item.id, word: item.answer })),
        `${topic.id}-wordbank`
      ),
    [fillBlankItems, topic.id]
  );

  // Compute scores & unified progress
  const matchingCorrectCount = matchingItems.filter(
    (item) => matchingPairsMap[item.id] === item.id
  ).length;
  const matchingPairedCount = Object.keys(matchingPairsMap).length;

  const fillCorrectCount = fillBlankItems.filter((item) =>
    matchesTurkishAnswer(fillValues[item.id] ?? '', [
      item.answer,
      ...(item.acceptedAnswers ?? []),
    ])
  ).length;
  const fillAnsweredCount = fillBlankItems.filter(
    (item) => (fillValues[item.id] ?? '').trim().length > 0
  ).length;

  const shortCompletedCount = shortAnswerItems.filter((item) => {
    if (shortSelfDone[item.id]) return true;
    if (!shortCheckedMap[item.id]) return false;
    const res = evaluateShortAnswerKeywords(shortTexts[item.id] ?? '', item.expectedKeywords);
    return res.ratio >= 0.5;
  }).length;
  const shortAnsweredCount = shortAnswerItems.filter(
    (item) => (shortTexts[item.id] ?? '').trim().length > 0 || shortSelfDone[item.id]
  ).length;

  const mcqAnsweredCount = mcqQuestions.filter((q) => mcqAnswers[q.id] !== undefined).length;
  const mcqCorrectCount = mcqQuestions.filter((q) => mcqAnswers[q.id] === q.correctIndex).length;

  const totalInteractiveItems =
    matchingItems.length +
    fillBlankItems.length +
    shortAnswerItems.length +
    mcqQuestions.length;

  const totalAttemptedItems =
    matchingPairedCount + fillAnsweredCount + shortAnsweredCount + mcqAnsweredCount;

  const totalSuccessfulItems =
    (matchingChecked ? matchingCorrectCount : 0) +
    (fillChecked ? fillCorrectCount : 0) +
    shortCompletedCount +
    mcqCorrectCount;

  const completionPercent =
    totalInteractiveItems > 0
      ? Math.round((totalAttemptedItems / totalInteractiveItems) * 100)
      : 0;

  const handleResetAll = () => {
    setSelectedLeftId(null);
    setMatchingPairsMap({});
    setMatchingChecked(false);
    setFillValues({});
    setActiveBlankId(null);
    setFillHintsOpen({});
    setFillChecked(false);
    setShortTexts({});
    setShortCheckedMap({});
    setShortSamplesOpen({});
    setShortSelfDone({});
    setMcqAnswers({});
    setRubricChecks({});
  };

  // Matching interaction helpers
  const getPairNumberForLeft = (leftId: string): number | null => {
    const idx = matchingItems.findIndex((item) => item.id === leftId);
    if (idx === -1 || !matchingPairsMap[leftId]) return null;
    return idx + 1;
  };

  const getLeftIdPairedToRight = (rightId: string): string | null => {
    const entry = Object.entries(matchingPairsMap).find(([, rId]) => rId === rightId);
    return entry ? entry[0] : null;
  };

  const handleClickLeft = (leftId: string) => {
    setMatchingChecked(false);
    if (selectedLeftId === leftId) {
      setSelectedLeftId(null);
      return;
    }
    if (matchingPairsMap[leftId] && selectedLeftId === null) {
      // Unpair on click if already paired and nothing else selected
      setMatchingPairsMap((prev) => {
        const next = { ...prev };
        delete next[leftId];
        return next;
      });
      return;
    }
    setSelectedLeftId(leftId);
  };

  const handleClickRight = (rightId: string) => {
    setMatchingChecked(false);
    const existingLeft = getLeftIdPairedToRight(rightId);

    if (!selectedLeftId) {
      if (existingLeft) {
        setMatchingPairsMap((prev) => {
          const next = { ...prev };
          delete next[existingLeft];
          return next;
        });
      }
      return;
    }

    setMatchingPairsMap((prev) => {
      const next = { ...prev };
      if (existingLeft) {
        delete next[existingLeft];
      }
      next[selectedLeftId] = rightId;
      return next;
    });
    setSelectedLeftId(null);
  };

  const handleRevealMatching = () => {
    const solved: Record<string, string> = {};
    matchingItems.forEach((item) => {
      solved[item.id] = item.id;
    });
    setMatchingPairsMap(solved);
    setSelectedLeftId(null);
    setMatchingChecked(true);
  };

  // Fill-in-the-blank interaction helpers
  const handleSelectWordFromBank = (word: string) => {
    setFillChecked(false);
    const targetId =
      activeBlankId ??
      fillBlankItems.find((item) => !(fillValues[item.id] ?? '').trim())?.id ??
      fillBlankItems[0]?.id;
    if (!targetId) return;

    setFillValues((prev) => ({ ...prev, [targetId]: word }));

    // Advance active blank to next empty blank
    const nextEmpty = fillBlankItems.find(
      (item) => item.id !== targetId && !(fillValues[item.id] ?? '').trim()
    );
    setActiveBlankId(nextEmpty ? nextEmpty.id : null);
  };

  const handleRevealFillBlanks = () => {
    const solved: Record<string, string> = {};
    fillBlankItems.forEach((item) => {
      solved[item.id] = item.answer;
    });
    setFillValues(solved);
    setFillChecked(true);
  };

  const filterButtons: { key: EvalSectionFilter; label: string; count?: number }[] = [
    { key: 'all', label: 'Tümü' },
    { key: 'matching', label: 'Eşleştirme', count: matchingItems.length },
    { key: 'fillblank', label: 'Boşluk Doldurma', count: fillBlankItems.length },
    { key: 'shortanswer', label: 'Kısa Cevaplı', count: shortAnswerItems.length },
    { key: 'mcq', label: 'Çoktan Seçmeli', count: mcqQuestions.length },
    { key: 'extra', label: 'Ek Değerlendirme' },
  ];

  const showSection = (section: Exclude<EvalSectionFilter, 'all'>) =>
    activeFilter === 'all' || activeFilter === section;

  const optionLetters = ['A', 'B', 'C', 'D', 'E'];

  return (
    <div className="space-y-6">
      {/* Unified Progress & Score Summary Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-wide text-indigo-700">
              Çok Türlü Ölçme ve Değerlendirme · {topic.weekLabel}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Öğrenme Kanıtları ve Kendini Değerlendirme
            </h2>
            <p className="text-sm text-slate-600">
              Eşleştirme, boşluk doldurma, kısa cevaplı açık uçlu sorular ve çoktan seçmeli test ile konuyu pekiştir.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            className="min-h-[42px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Tümünü Sıfırla
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5">
            <div className="text-xs font-semibold text-indigo-800">Genel Başarı</div>
            <div className="mt-1 text-lg sm:text-xl font-extrabold text-indigo-950 tabular-nums">
              {totalSuccessfulItems} / {totalInteractiveItems}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs font-semibold text-slate-600">Eşleştirme</div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              {matchingChecked ? `${matchingCorrectCount} / ${matchingItems.length}` : `${matchingPairedCount} / ${matchingItems.length} eş`}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs font-semibold text-slate-600">Boşluk Doldurma</div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              {fillChecked ? `${fillCorrectCount} / ${fillBlankItems.length}` : `${fillAnsweredCount} / ${fillBlankItems.length} dolu`}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs font-semibold text-slate-600">Kısa Cevaplı</div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              {shortCompletedCount} / {shortAnswerItems.length}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 col-span-2 lg:col-span-1">
            <div className="text-xs font-semibold text-slate-600">Çoktan Seçmeli</div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
              {mcqCorrectCount} / {mcqQuestions.length}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
            <span>Tamamlanma Durumu</span>
            <span className="tabular-nums">
              {totalAttemptedItems} / {totalInteractiveItems} soru yanıtlandı (%{completionPercent})
            </span>
          </div>
          <div className="h-2 w-full rounded-md bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {/* Segmented Filter Switcher */}
        <div className="flex flex-wrap gap-2 pt-1">
          {filterButtons.map((btn) => {
            const active = activeFilter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => setActiveFilter(btn.key)}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{btn.label}</span>
                {typeof btn.count === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[11px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                    }`}
                  >
                    {btn.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: EŞLEŞTİRME */}
      {showSection('matching') && matchingItems.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-indigo-700">
                <Link2 className="w-5 h-5" />
                <h3 className="text-lg font-extrabold text-slate-900">1. Eşleştirme Etkinliği</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Önce soldaki kavramı seç, ardından sağdaki uygun açıklamaya tıklayarak eşleştir. Eşleşmeyi kaldırmak için eşleşmiş bir öğeye tekrar tıkla.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMatchingChecked(true)}
                disabled={matchingPairedCount === 0}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs sm:text-sm font-semibold hover:bg-indigo-700 disabled:opacity-40 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cevapları Kontrol Et
              </button>
              <button
                type="button"
                onClick={handleRevealMatching}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                Doğruları Göster
              </button>
              <button
                type="button"
                onClick={() => {
                  setMatchingPairsMap({});
                  setSelectedLeftId(null);
                  setMatchingChecked(false);
                }}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sıfırla
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Kavramlar (Sol Sütun)
              </div>
              {matchingItems.map((item, idx) => {
                const isSelected = selectedLeftId === item.id;
                const pairedRightId = matchingPairsMap[item.id];
                const isPaired = Boolean(pairedRightId);
                const isCorrect = matchingChecked && pairedRightId === item.id;
                const isWrong = matchingChecked && isPaired && pairedRightId !== item.id;

                let cardStyle = 'border-slate-200 bg-slate-50/70 hover:border-indigo-300 text-slate-800';
                if (isSelected) {
                  cardStyle = 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-200 text-indigo-950';
                } else if (isCorrect) {
                  cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isWrong) {
                  cardStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                } else if (isPaired) {
                  cardStyle = 'border-indigo-300 bg-indigo-50/60 text-slate-900';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleClickLeft(item.id)}
                    className={`w-full min-h-[52px] text-left rounded-xl border p-3.5 transition flex items-center justify-between gap-3 cursor-pointer ${cardStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                          isSelected || isPaired
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm sm:text-base font-semibold">{item.left}</span>
                    </div>

                    {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                    {isWrong && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Right Column */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Açıklamalar (Sağ Sütun)
              </div>
              {shuffledRightItems.map((item) => {
                const pairedLeftId = getLeftIdPairedToRight(item.id);
                const pairNum = pairedLeftId ? getPairNumberForLeft(pairedLeftId) : null;
                const isCorrect = matchingChecked && pairedLeftId === item.id;
                const isWrong = matchingChecked && pairedLeftId !== null && pairedLeftId !== item.id;

                let cardStyle = 'border-slate-200 bg-white hover:border-indigo-300 text-slate-800';
                if (isCorrect) {
                  cardStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isWrong) {
                  cardStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                } else if (pairedLeftId) {
                  cardStyle = 'border-indigo-300 bg-indigo-50/60 text-slate-900';
                } else if (selectedLeftId) {
                  cardStyle = 'border-indigo-200 bg-indigo-50/20 hover:border-indigo-500 text-slate-800';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleClickRight(item.id)}
                    className={`w-full min-h-[52px] text-left rounded-xl border p-3.5 transition flex items-start justify-between gap-3 cursor-pointer ${cardStyle}`}
                  >
                    <div className="flex items-start gap-2.5">
                      {pairNum !== null ? (
                        <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                          {pairNum}
                        </span>
                      ) : (
                        <span className="w-7 h-7 rounded-lg border border-dashed border-slate-300 text-slate-400 text-xs font-bold flex items-center justify-center shrink-0">
                          ?
                        </span>
                      )}
                      <span className="text-sm sm:text-base leading-snug">{item.right}</span>
                    </div>

                    {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
                    {isWrong && <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          {matchingChecked && (
            <div
              className={`rounded-xl border p-4 flex items-center gap-3 text-sm font-semibold ${
                matchingCorrectCount === matchingItems.length
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              {matchingCorrectCount === matchingItems.length ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <span className="tabular-nums">
                {matchingCorrectCount === matchingItems.length
                  ? `Tebrikler! ${matchingItems.length} eşleştirmenin tamamı doğru.`
                  : `${matchingItems.length} eşleştirmeden ${matchingCorrectCount} tanesi doğru. Yanlış eşleşen kartlara tıklayıp yeniden deneyebilirsin.`}
              </span>
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: BOŞLUK DOLDURMA */}
      {showSection('fillblank') && fillBlankItems.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-teal-700">
                <TextCursorInput className="w-5 h-5" />
                <h3 className="text-lg font-extrabold text-slate-900">2. Boşluk Doldurma Etkinliği</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Kelime bankasından bir kavrama tıklayarak ya da doğrudan yazarak cümlelerdeki boşlukları tamamla.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFillChecked(true)}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-teal-600 text-white text-xs sm:text-sm font-semibold hover:bg-teal-700 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cevapları Kontrol Et
              </button>
              <button
                type="button"
                onClick={handleRevealFillBlanks}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                Doğruları Göster
              </button>
              <button
                type="button"
                onClick={() => {
                  setFillValues({});
                  setFillChecked(false);
                  setActiveBlankId(null);
                }}
                className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sıfırla
              </button>
            </div>
          </div>

          {/* Kelime Bankası */}
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wide text-teal-800">
              Kelime Bankası (Boşluğa yerleştirmek için tıkla)
            </div>
            <div className="flex flex-wrap gap-2">
              {wordBank.map((entry) => {
                const isUsed = Object.values(fillValues).some((v) =>
                  matchesTurkishAnswer(v, [entry.word])
                );
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleSelectWordFromBank(entry.word)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                      isUsed
                        ? 'bg-teal-100 border border-teal-300 text-teal-700 line-through opacity-75'
                        : 'bg-white border border-teal-300 text-teal-950 hover:bg-teal-600 hover:text-white shadow-xs'
                    }`}
                  >
                    {entry.word}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            {fillBlankItems.map((item, idx) => {
              const currentVal = fillValues[item.id] ?? '';
              const isCorrect =
                fillChecked &&
                matchesTurkishAnswer(currentVal, [item.answer, ...(item.acceptedAnswers ?? [])]);
              const isWrong = fillChecked && !isCorrect;
              const hintVisible = Boolean(fillHintsOpen[item.id]);

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-4 space-y-2.5 transition ${
                    isCorrect
                      ? 'border-emerald-400 bg-emerald-50/60'
                      : isWrong
                      ? 'border-rose-300 bg-rose-50/60'
                      : activeBlankId === item.id
                      ? 'border-teal-400 bg-teal-50/30'
                      : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base text-slate-800 leading-relaxed">
                    <span className="w-6 h-6 rounded-md bg-slate-900 text-white text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{item.sentenceBefore}</span>
                    <input
                      type="text"
                      value={currentVal}
                      onFocus={() => setActiveBlankId(item.id)}
                      onChange={(e) => {
                        setFillChecked(false);
                        setFillValues((prev) => ({ ...prev, [item.id]: e.target.value }));
                      }}
                      placeholder="kavramı yaz..."
                      aria-label={`Boşluk ${idx + 1}`}
                      className={`min-h-[40px] w-44 sm:w-56 px-3 py-1.5 rounded-lg border text-sm sm:text-base font-semibold bg-white focus:outline-none focus:ring-2 ${
                        isCorrect
                          ? 'border-emerald-500 text-emerald-900 focus:ring-emerald-200'
                          : isWrong
                          ? 'border-rose-400 text-rose-900 focus:ring-rose-200'
                          : 'border-slate-300 text-slate-900 focus:border-teal-500 focus:ring-teal-200'
                      }`}
                    />
                    <span>{item.sentenceAfter}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setFillHintsOpen((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {hintVisible ? 'İpucunu Gizle' : 'İpucu Göster'}
                    </button>

                    {isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        Doğru
                      </span>
                    )}
                    {isWrong && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700">
                        <XCircle className="w-4 h-4" />
                        Yanlış — Doğru cevap: <strong className="underline">{item.answer}</strong>
                      </span>
                    )}
                  </div>

                  {hintVisible && (
                    <div className="text-xs sm:text-sm text-teal-900 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                      <strong>İpucu:</strong> {item.hint}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {fillChecked && (
            <div
              className={`rounded-xl border p-4 flex items-center gap-3 text-sm font-semibold ${
                fillCorrectCount === fillBlankItems.length
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-amber-300 bg-amber-50 text-amber-900'
              }`}
            >
              {fillCorrectCount === fillBlankItems.length ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : (
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
              )}
              <span className="tabular-nums">
                {fillCorrectCount === fillBlankItems.length
                  ? `Harika! ${fillBlankItems.length} boşluğun tamamını doğru doldurdun.`
                  : `${fillBlankItems.length} boşluktan ${fillCorrectCount} tanesi doğru.`}
              </span>
            </div>
          )}
        </section>
      )}

      {/* SECTION 3: KISA CEVAPLI AÇIK UÇLU SORULAR */}
      {showSection('shortanswer') && shortAnswerItems.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-violet-700">
              <PenLine className="w-5 h-5" />
              <h3 className="text-lg font-extrabold text-slate-900">
                3. Kısa Cevaplı Açık Uçlu Sorular
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Kendi cümlelerinle kısa ve net cevaplar yaz. &ldquo;Cevabımı Kontrol Et&rdquo; ile hangi anahtar kavramlara değindiğini anında gör ve örnek cevapla karşılaştır.
            </p>
          </div>

          <div className="space-y-4">
            {shortAnswerItems.map((item, idx) => {
              const userText = shortTexts[item.id] ?? '';
              const checked = Boolean(shortCheckedMap[item.id]);
              const sampleOpen = Boolean(shortSamplesOpen[item.id]);
              const selfDone = Boolean(shortSelfDone[item.id]);
              const evalResult = checked
                ? evaluateShortAnswerKeywords(userText, item.expectedKeywords)
                : null;

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-violet-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="space-y-1">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900">
                        {item.question}
                      </h4>
                      <p className="text-xs text-slate-500">{item.guidance}</p>
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={userText}
                    onChange={(e) => {
                      setShortTexts((prev) => ({ ...prev, [item.id]: e.target.value }));
                      if (shortCheckedMap[item.id]) {
                        setShortCheckedMap((prev) => ({ ...prev, [item.id]: false }));
                      }
                    }}
                    placeholder="Kendi cümlelerinle cevabını buraya yaz..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm sm:text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setShortCheckedMap((prev) => ({ ...prev, [item.id]: true }))
                      }
                      disabled={userText.trim().length < 2}
                      className="min-h-[40px] px-3.5 py-2 rounded-lg bg-violet-600 text-white text-xs sm:text-sm font-semibold hover:bg-violet-700 disabled:opacity-40 transition whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cevabımı Kontrol Et
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setShortSamplesOpen((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="min-h-[40px] px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      {sampleOpen ? 'Örnek Cevabı Gizle' : 'Örnek Cevabı Gör'}
                    </button>
                  </div>

                  {evalResult && (
                    <div
                      className={`rounded-xl border p-4 space-y-2.5 text-sm ${
                        evalResult.ratio >= 0.6
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                          : evalResult.ratio > 0
                          ? 'border-amber-300 bg-amber-50 text-amber-950'
                          : 'border-rose-300 bg-rose-50 text-rose-950'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold">
                        {evalResult.ratio >= 0.6 ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        ) : (
                          <HelpCircle className="w-5 h-5 text-amber-600 shrink-0" />
                        )}
                        <span>
                          {evalResult.ratio >= 0.6
                            ? 'Harika! Temel kavramlara güçlü biçimde değindin.'
                            : evalResult.ratio > 0
                            ? 'İyi bir başlangıç! Aşağıdaki eksik kavramları da ekleyerek cevabını zenginleştirebilirsin.'
                            : 'Cevabını biraz daha geliştirip aşağıdaki anahtar kavramları kullanmayı deneyebilirsin.'}
                        </span>
                      </div>

                      {evalResult.matched.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold">Değindiğin kavramlar:</span>
                          {evalResult.matched.map((kw) => (
                            <span
                              key={kw}
                              className="px-2 py-0.5 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-semibold"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}

                      {evalResult.missing.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold">Ekleyebileceğin kavramlar:</span>
                          {evalResult.missing.map((kw) => (
                            <span
                              key={kw}
                              className="px-2 py-0.5 rounded-md bg-white border border-slate-300 text-slate-700 text-xs font-semibold"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {sampleOpen && (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 space-y-3">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-800">
                        <Sparkles className="w-4 h-4" />
                        <span>Örnek Cevap</span>
                      </div>
                      <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                        {item.sampleAnswer}
                      </p>
                      <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-indigo-950 cursor-pointer pt-1">
                        <input
                          type="checkbox"
                          checked={selfDone}
                          onChange={(e) =>
                            setShortSelfDone((prev) => ({
                              ...prev,
                              [item.id]: e.target.checked,
                            }))
                          }
                          className="w-4 h-4 accent-indigo-600 rounded"
                        />
                        <span>Örnek cevapla karşılaştırdım, konuyu anladım.</span>
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 4: ÇOKTAN SEÇMELİ TEST */}
      {showSection('mcq') && mcqQuestions.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-indigo-700">
                <ListChecks className="w-5 h-5" />
                <h3 className="text-lg font-extrabold text-slate-900">4. Çoktan Seçmeli Test</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                Doğru olduğunu düşündüğün seçeneğe tıkla ve açıklamasını hemen incele.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 tabular-nums whitespace-nowrap shrink-0">
                Doğru: {mcqCorrectCount} / {mcqQuestions.length}
              </span>
              {mcqAnsweredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setMcqAnswers({})}
                  className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Testi Sıfırla
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {mcqQuestions.map((q, qIdx) => {
              const selectedIdx = mcqAnswers[q.id];
              const isAnswered = selectedIdx !== undefined;
              const isCorrect = selectedIdx === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-slate-900 text-white text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                      {qIdx + 1}
                    </span>
                    <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                      {q.question}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isPicked = selectedIdx === optIdx;
                      const isRight = optIdx === q.correctIndex;

                      let btnStyle =
                        'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40 text-slate-800';
                      if (isAnswered) {
                        if (isRight) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                        } else if (isPicked && !isRight) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-950';
                        } else {
                          btnStyle = 'border-slate-200 bg-white/60 text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setMcqAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`min-h-[46px] text-left rounded-xl border px-3.5 py-2.5 transition flex items-center gap-2.5 cursor-pointer ${btnStyle}`}
                        >
                          <span className="w-6 h-6 rounded-md bg-slate-900/10 text-xs font-extrabold flex items-center justify-center shrink-0">
                            {optionLetters[optIdx] ?? optIdx + 1}
                          </span>
                          <span className="text-sm sm:text-base font-medium flex-1">{opt}</span>
                          {isAnswered && isRight && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                          )}
                          {isAnswered && isPicked && !isRight && (
                            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div
                      className={`rounded-xl border p-3.5 text-sm flex items-start gap-2.5 ${
                        isCorrect
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                          : 'border-rose-300 bg-rose-50 text-rose-950'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <span className="font-bold">
                          {isCorrect ? 'Doğru! ' : 'Yanlış! '}
                        </span>
                        <span>{q.explanation}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 5: EK DEĞERLENDİRME & PERFORMANS RUBRİĞİ */}
      {showSection('extra') && evaluation.extraAssessment && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-amber-700">
                <Award className="w-5 h-5" />
                <span className="text-xs font-bold uppercase tracking-wide">
                  Ek Değerlendirme · {evaluation.extraAssessment.type}
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">
                {evaluation.extraAssessment.title}
              </h3>
            </div>

            <span className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold tabular-nums">
              Öz Değerlendirme:{' '}
              {
                evaluation.extraAssessment.rubricCriteria.filter((_, idx) => rubricChecks[idx])
                  .length
              }{' '}
              / {evaluation.extraAssessment.rubricCriteria.length}
            </span>
          </div>

          <p className="text-sm sm:text-base text-slate-700 leading-relaxed rounded-xl border border-slate-200 bg-slate-50 p-4">
            {evaluation.extraAssessment.taskDescription}
          </p>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
              <ClipboardCheck className="w-4 h-4 text-indigo-600" />
              <span>Değerlendirme Ölçütleri (Kontrol Listesi)</span>
            </div>
            {evaluation.extraAssessment.rubricCriteria.map((criterion, idx) => {
              const checked = Boolean(rubricChecks[idx]);
              return (
                <label
                  key={idx}
                  className={`min-h-[46px] rounded-xl border p-3.5 flex items-start gap-3 cursor-pointer transition ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                      : 'border-slate-200 bg-white hover:border-indigo-300 text-slate-800'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setRubricChecks((prev) => ({ ...prev, [idx]: e.target.checked }))
                    }
                    className="w-4 h-4 mt-1 accent-emerald-600 rounded"
                  />
                  <span className="text-sm sm:text-base leading-relaxed">{criterion}</span>
                </label>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
