import React, { useMemo, useState } from 'react';
import {
  Code2,
  Box,
  Cpu,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Star,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';
import { HubCategory } from '../types/database';

interface ResourceHubPageProps {
  hubCategory: HubCategory;
  onNavigate: (path: string) => void;
}

const HUB_META: Record<
  HubCategory,
  {
    eyebrow: string;
    title: string;
    description: string;
    curriculumLink: string;
    curriculumLabel: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  kodlama: {
    eyebrow: 'Algoritma ve Blok Tabanlı Programlama',
    title: 'Kodlama Atölyesi (5. ve 6. Sınıflar)',
    description:
      'Algoritmik düşünme, döngüler, koşul yapıları ve blok tabanlı oyun geliştirme için ders içi uygulama rehberleri ve etkileşimli robot rota test aracı.',
    curriculumLink: '/ders-anlatimi/5',
    curriculumLabel: '5. Sınıf Yazılım Temasına Git',
    icon: Code2,
  },
  '3d-tasarim': {
    eyebrow: 'Üç Boyutlu Modelleme ve Üretim',
    title: '3 Boyutlu Tasarım Atölyesi',
    description:
      'Tinkercad ile temel 3B modelleme, grup/delik işlemleri, okul projeleri için prototip hazırlama ve 3B yazıcı filament-süre hesaplama aracı.',
    curriculumLink: '/ders-anlatimi/6',
    curriculumLabel: '6. Sınıf Dijital Ürün Temasına Git',
    icon: Box,
  },
  'yapay-zeka': {
    eyebrow: 'Türkiye Yüzyılı Maarif Modeli · 5. Tema',
    title: 'Yapay Zekâ Okuryazarlığı ve Uygulamaları',
    description:
      'Öğrenciler için güvenli ve anlaşılır yapay zekâ temel kavramları, veri seti kalitesi, etik kullanım ve etkileşimli sınıflandırma simülatörü.',
    curriculumLink: '/ders-anlatimi/6',
    curriculumLabel: '6. Sınıf Yapay Zekâ Temasına Git',
    icon: Cpu,
  },
};

/* --- 1) Interactive Mini Lab for Kodlama: 4x4 Grid Algorithm Tester --- */
type MoveDir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const DIR_LABELS: Record<MoveDir, string> = {
  UP: 'Yukarı',
  DOWN: 'Aşağı',
  LEFT: 'Sola',
  RIGHT: 'Sağa',
};

const GRID_SIZE = 4;
const START_POS = { r: 3, c: 0 };
const GOAL_POS = { r: 0, c: 3 };
const OBSTACLES = [
  { r: 2, c: 1 },
  { r: 1, c: 2 },
  { r: 3, c: 2 },
];

function isObstacle(r: number, c: number) {
  return OBSTACLES.some((o) => o.r === r && o.c === c);
}

const RobotAlgorithmLab: React.FC = () => {
  const [commands, setCommands] = useState<MoveDir[]>([]);
  const [robotPos, setRobotPos] = useState(START_POS);
  const [isRunning, setIsRunning] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState(
    'Robotu engellere çarpmadan yıldıza ulaştıracak komut sırasını oluşturun.'
  );

  const addCommand = (dir: MoveDir) => {
    if (isRunning || commands.length >= 12) return;
    setCommands((prev) => [...prev, dir]);
    setStatus('idle');
  };

  const removeLastCommand = () => {
    if (isRunning) return;
    setCommands((prev) => prev.slice(0, -1));
  };

  const resetLab = () => {
    if (isRunning) return;
    setCommands([]);
    setRobotPos(START_POS);
    setActiveStepIndex(null);
    setStatus('idle');
    setStatusMessage('Robot başlangıç noktasına döndü. Yeni algoritmanızı deneyin.');
  };

  const runAlgorithm = () => {
    if (isRunning || commands.length === 0) return;
    setIsRunning(true);
    setStatus('idle');
    setRobotPos(START_POS);
    setStatusMessage('Algoritma adım adım çalıştırılıyor...');

    let current = { ...START_POS };
    let idx = 0;

    const timer = window.setInterval(() => {
      if (idx >= commands.length) {
        window.clearInterval(timer);
        setIsRunning(false);
        setActiveStepIndex(null);
        if (current.r === GOAL_POS.r && current.c === GOAL_POS.c) {
          setStatus('success');
          setStatusMessage(
            `Tebrikler! Robot ${commands.length} adımda hedef yıldıza güvenle ulaştı.`
          );
        } else {
          setStatus('error');
          setStatusMessage(
            'Komutlar bitti ancak robot hedefe ulaşamadı. Eksik adımları ekleyip tekrar test edin.'
          );
        }
        return;
      }

      const cmd = commands[idx];
      setActiveStepIndex(idx);
      const next = { ...current };
      if (cmd === 'UP') next.r -= 1;
      if (cmd === 'DOWN') next.r += 1;
      if (cmd === 'LEFT') next.c -= 1;
      if (cmd === 'RIGHT') next.c += 1;

      const outOfBounds =
        next.r < 0 || next.r >= GRID_SIZE || next.c < 0 || next.c >= GRID_SIZE;

      if (outOfBounds || isObstacle(next.r, next.c)) {
        window.clearInterval(timer);
        setIsRunning(false);
        setStatus('error');
        setStatusMessage(
          outOfBounds
            ? `${idx + 1}. adımda (${DIR_LABELS[cmd]}) robot saha dışına çıktı! Hata ayıklayıp tekrar deneyin.`
            : `${idx + 1}. adımda (${DIR_LABELS[cmd]}) robot engele çarptı! Algoritmayı düzeltin.`
        );
        return;
      }

      current = next;
      setRobotPos(current);
      idx += 1;

      if (current.r === GOAL_POS.r && current.c === GOAL_POS.c) {
        window.clearInterval(timer);
        setIsRunning(false);
        setActiveStepIndex(null);
        setStatus('success');
        setStatusMessage(`Harika! Robot ${idx} adımda hedef yıldıza ulaştı.`);
      }
    }, 380);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#059669]">
            Etkileşimli Algoritma Laboratuvarı
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            4×4 Mini Robot Rota ve Hata Ayıklama Aracı
          </h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          En fazla 12 adım · Şu an: {commands.length}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 4x4 Grid */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
              const r = Math.floor(idx / GRID_SIZE);
              const c = idx % GRID_SIZE;
              const isRobot = robotPos.r === r && robotPos.c === c;
              const isGoal = GOAL_POS.r === r && GOAL_POS.c === c;
              const blocked = isObstacle(r, c);

              return (
                <div
                  key={`${r}-${c}`}
                  className={`flex h-16 w-16 items-center justify-center rounded-xl border text-xs font-bold transition-all sm:h-18 sm:w-18 ${
                    isRobot
                      ? 'border-[#0F4C81] bg-[#0F4C81] text-white shadow-sm'
                      : blocked
                      ? 'border-slate-300 bg-slate-300/80 text-slate-600'
                      : isGoal
                      ? 'border-amber-300 bg-amber-50 text-amber-700'
                      : 'border-slate-200 bg-white text-slate-400'
                  }`}
                >
                  {isRobot ? (
                    <span className="text-sm font-extrabold">BOT</span>
                  ) : blocked ? (
                    <span>ENGEL</span>
                  ) : isGoal ? (
                    <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
                  ) : (
                    <span>
                      {r + 1},{c + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className={`mt-4 flex w-full items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              status === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : status === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            {status === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : status === 'error' ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <Sparkles className="h-4 w-4 shrink-0 text-[#0284C7]" />
            )}
            <span>{statusMessage}</span>
          </div>
        </div>

        {/* Command Controls */}
        <div className="flex flex-col justify-between space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-800">1. Yön Komutu Ekle</p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => addCommand('UP')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-[#0284C7] hover:bg-sky-50 disabled:opacity-50"
              >
                <ArrowUp className="h-4 w-4 text-[#0F4C81]" />
                Yukarı
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => addCommand('DOWN')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-[#0284C7] hover:bg-sky-50 disabled:opacity-50"
              >
                <ArrowDown className="h-4 w-4 text-[#0F4C81]" />
                Aşağı
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => addCommand('LEFT')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-[#0284C7] hover:bg-sky-50 disabled:opacity-50"
              >
                <ArrowLeft className="h-4 w-4 text-[#0F4C81]" />
                Sola
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={() => addCommand('RIGHT')}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-[#0284C7] hover:bg-sky-50 disabled:opacity-50"
              >
                <ArrowRight className="h-4 w-4 text-[#0F4C81]" />
                Sağa
              </button>
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-800">2. Algoritma Sıran</p>
            <div className="mt-2 min-h-[84px] rounded-xl border border-slate-200 bg-slate-50 p-3">
              {commands.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Henüz komut eklenmedi. Yukarıdaki yön düğmelerine tıklayarak algoritma adımlarını
                  sıralayın.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {commands.map((cmd, idx) => (
                    <span
                      key={`${cmd}-${idx}`}
                      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        activeStepIndex === idx
                          ? 'border-[#0284C7] bg-[#0284C7] text-white'
                          : 'border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {idx + 1}. {DIR_LABELS[cmd]}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={isRunning || commands.length === 0}
              onClick={runAlgorithm}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              Algoritmayı Çalıştır
            </button>
            <button
              type="button"
              disabled={isRunning || commands.length === 0}
              onClick={removeLastCommand}
              className="min-h-[44px] whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Son Adımı Sil
            </button>
            <button
              type="button"
              disabled={isRunning}
              onClick={resetLab}
              className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" />
              Sıfırla
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --- 2) Interactive Mini Lab for 3D Design: Print & Filament Estimator --- */
const PrintEstimatorLab: React.FC = () => {
  const [widthMm, setWidthMm] = useState(50);
  const [depthMm, setDepthMm] = useState(40);
  const [heightMm, setHeightMm] = useState(25);
  const [infill, setInfill] = useState(20);
  const [layerHeight, setLayerHeight] = useState<number>(0.2);

  const metrics = useMemo(() => {
    const outerVolCm3 = (widthMm * depthMm * heightMm) / 1000;
    // Approximate effective plastic volume (shell ~28% + infill fraction of interior)
    const effectiveRatio = Math.min(1, 0.24 + (infill / 100) * 0.76);
    const plasticVolCm3 = outerVolCm3 * effectiveRatio;
    const plaDensity = 1.24; // g/cm^3
    const grams = plasticVolCm3 * plaDensity;
    const filamentMeters = grams / 2.98; // ~2.98g per meter of 1.75mm PLA
    const layerFactor = 0.2 / layerHeight;
    const estimatedMinutes = Math.max(8, Math.round(plasticVolCm3 * 2.1 * layerFactor + 6));
    const hours = Math.floor(estimatedMinutes / 60);
    const mins = estimatedMinutes % 60;
    return {
      outerVolCm3: outerVolCm3.toFixed(1),
      grams: grams.toFixed(1),
      filamentMeters: filamentMeters.toFixed(1),
      timeText: hours > 0 ? `${hours} sa ${mins} dk` : `${mins} dk`,
      layers: Math.ceil(heightMm / layerHeight),
    };
  }, [widthMm, depthMm, heightMm, infill, layerHeight]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
            Etkileşimli 3B Baskı Hesaplayıcı
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            PLA Filament Ağırlığı ve Tahmini Baskı Süresi Aracı
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Layers className="h-4 w-4 text-[#0F4C81]" />
          1.75 mm PLA Standardı
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">En (mm)</span>
              <input
                type="number"
                min={10}
                max={220}
                value={widthMm}
                onChange={(e) => setWidthMm(Math.max(10, Math.min(220, Number(e.target.value) || 10)))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Boy (mm)</span>
              <input
                type="number"
                min={10}
                max={220}
                value={depthMm}
                onChange={(e) => setDepthMm(Math.max(10, Math.min(220, Number(e.target.value) || 10)))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-700">Yükseklik (mm)</span>
              <input
                type="number"
                min={5}
                max={200}
                value={heightMm}
                onChange={(e) => setHeightMm(Math.max(5, Math.min(200, Number(e.target.value) || 5)))}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 tabular-nums focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>İç Doluluk Oranı (Infill)</span>
              <span className="tabular-nums text-[#0F4C81]">%{infill}</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={infill}
              onChange={(e) => setInfill(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F4C81]"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700">Katman Kalınlığı</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { val: 0.12, label: '0.12 mm (İnce)' },
                { val: 0.2, label: '0.20 mm (Standart)' },
                { val: 0.28, label: '0.28 mm (Hızlı)' },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setLayerHeight(opt.val)}
                  className={`min-h-[40px] rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                    layerHeight === opt.val
                      ? 'border-[#0F4C81] bg-[#0F4C81] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-xs font-medium text-slate-500">Model Hacmi</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
              {metrics.outerVolCm3} <span className="text-sm font-medium text-slate-500">cm³</span>
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-xs font-medium text-slate-500">Tahmini Filament</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#0F4C81]">
              {metrics.grams} <span className="text-sm font-medium text-slate-500">g</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500">≈ {metrics.filamentMeters} metre</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-xs font-medium text-slate-500">Tahmini Baskı Süresi</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-[#059669]">
              {metrics.timeText}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5">
            <p className="text-xs font-medium text-slate-500">Toplam Katman</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
              {metrics.layers}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Ders planı için yaklaşık değer</p>
          </div>
        </div>
      </div>
    </section>
  );
};

/* --- 3) Interactive Mini Lab for AI: Dataset Balance & Classification Simulator --- */
const DatasetBiasSimulator: React.FC = () => {
  const [plasticSamples, setPlasticSamples] = useState(30);
  const [paperSamples, setPaperSamples] = useState(30);
  const [glassSamples, setGlassSamples] = useState(30);

  const simulation = useMemo(() => {
    const total = plasticSamples + paperSamples + glassSamples;
    const calcClassAcc = (count: number) => {
      const volumeScore = Math.min(1, count / 35);
      const balanceRatio = total > 0 ? count / (total / 3) : 0;
      const balancePenalty = balanceRatio < 0.5 ? 0.25 : balanceRatio < 0.75 ? 0.1 : 0;
      const acc = Math.round(Math.max(25, Math.min(97, (42 + volumeScore * 52 - balancePenalty * 100))));
      return acc;
    };

    const plasticAcc = calcClassAcc(plasticSamples);
    const paperAcc = calcClassAcc(paperSamples);
    const glassAcc = calcClassAcc(glassSamples);
    const avgAcc = Math.round((plasticAcc + paperAcc + glassAcc) / 3);

    const maxSample = Math.max(plasticSamples, paperSamples, glassSamples);
    const minSample = Math.min(plasticSamples, paperSamples, glassSamples);
    const imbalanceRatio = minSample === 0 ? 10 : maxSample / minSample;

    let insight =
      'Veri setin dengeli ve yeterli! Yapay zekâ modeli üç geri dönüşüm türünü de yüksek doğrulukla ayırt edebilir.';
    let tone: 'good' | 'warn' | 'bad' = 'good';

    if (total < 35) {
      insight =
        'Toplam örnek sayısı çok az. Yapay zekâ yeterli örüntü öğrenemediği için yeni nesnelerde sık hata yapar.';
      tone = 'bad';
    } else if (imbalanceRatio >= 2.2) {
      insight =
        'Veri dengesizliği (önyargı) oluştu! Az örneği olan atık türü model tarafından sıkça yanlış sınıflandırılıyor.';
      tone = 'warn';
    }

    return { plasticAcc, paperAcc, glassAcc, avgAcc, total, insight, tone };
  }, [plasticSamples, paperSamples, glassSamples]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D97706]">
            Etkileşimli Yapay Zekâ Simülatörü
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            Geri Dönüşüm Veri Seti ve Doğruluk Laboratuvarı
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Sliders className="h-4 w-4 text-[#0F4C81]" />
          Toplam Örnek: {simulation.total}
        </span>
      </div>

      <p className="mt-2 text-sm text-slate-600">
        Bir geri dönüşüm kutusu yapay zekâsı eğittiğini düşün. Her sınıf için kaç fotoğraf
        eklediğini değiştirerek veri miktarının ve dengesinin model doğruluğunu nasıl etkilediğini
        gözlemle.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          {[
            {
              label: 'Plastik Şişe Fotoğrafı',
              value: plasticSamples,
              setter: setPlasticSamples,
              color: 'accent-[#0284C7]',
            },
            {
              label: 'Kâğıt / Karton Fotoğrafı',
              value: paperSamples,
              setter: setPaperSamples,
              color: 'accent-[#059669]',
            },
            {
              label: 'Cam Kavanoz Fotoğrafı',
              value: glassSamples,
              setter: setGlassSamples,
              color: 'accent-[#D97706]',
            },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-800">
                <span>{item.label}</span>
                <span className="tabular-nums text-[#0F4C81]">{item.value} örnek</span>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                step={5}
                value={item.value}
                onChange={(e) => item.setter(Number(e.target.value))}
                className={`mt-2 w-full ${item.color}`}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
              <span className="text-sm font-semibold text-slate-700">
                Genel Tahmin Doğruluğu
              </span>
              <span className="text-3xl font-extrabold tabular-nums text-[#0F4C81]">
                %{simulation.avgAcc}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {[
                { name: 'Plastik Tanıma', acc: simulation.plasticAcc, bar: 'bg-[#0284C7]' },
                { name: 'Kâğıt Tanıma', acc: simulation.paperAcc, bar: 'bg-[#059669]' },
                { name: 'Cam Tanıma', acc: simulation.glassAcc, bar: 'bg-[#D97706]' },
              ].map((row) => (
                <div key={row.name}>
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{row.name}</span>
                    <span className="tabular-nums">%{row.acc}</span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${row.bar}`}
                      style={{ width: `${row.acc}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`mt-4 rounded-xl border p-3 text-xs font-medium leading-relaxed ${
              simulation.tone === 'good'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : simulation.tone === 'warn'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            {simulation.insight}
          </div>
        </div>
      </div>
    </section>
  );
};

export const ResourceHubPage: React.FC<ResourceHubPageProps> = ({
  hubCategory,
  onNavigate,
}) => {
  const { db } = useDatabase();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const meta = HUB_META[hubCategory];
  const HeaderIcon = meta.icon;

  const items = useMemo(
    () => db.resources.filter((r) => r.hubCategory === hubCategory),
    [db.resources, hubCategory]
  );

  return (
    <div className="space-y-6">
      {/* Page Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F4C81]/10 text-[#0F4C81]">
              <HeaderIcon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
                {meta.eyebrow}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900">{meta.title}</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{meta.description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(meta.curriculumLink)}
            className="min-h-[42px] shrink-0 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-[#0F4C81] hover:bg-slate-100"
          >
            {meta.curriculumLabel}
          </button>
        </div>
      </section>

      {/* Interactive Learning Lab specific to hub */}
      {hubCategory === 'kodlama' && <RobotAlgorithmLab />}
      {hubCategory === '3d-tasarim' && <PrintEstimatorLab />}
      {hubCategory === 'yapay-zeka' && <DatasetBiasSimulator />}

      {/* Curated Resources & Classroom Guides */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            Ders İçi Uygulama Rehberleri ve Araçlar ({items.length})
          </h2>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Bu alana henüz kaynak eklenmedi. Yönetim Paneli üzerinden yeni uygulama rehberi
            ekleyebilirsiniz.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {items.map((item) => {
              const isOpen = expandedId === item.id;
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-[#0284C7]/50"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold text-[#0284C7]">
                        {item.toolName} · {item.level}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isOpen ? null : item.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
                      >
                        {isOpen ? (
                          <>
                            <ChevronUp className="h-4 w-4" />
                            Adımları Gizle
                          </>
                        ) : (
                          <>
                            <ChevronDown className="h-4 w-4" />
                            Uygulama Adımları ({item.steps.length})
                          </>
                        )}
                      </button>

                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F4C81] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#0c3d69]"
                        >
                          <span>Aracı Aç</span>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  {isOpen && item.steps.length > 0 && (
                    <ol className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                      {item.steps.map((step, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                        >
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F4C81]/10 text-xs font-bold text-[#0F4C81]">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
