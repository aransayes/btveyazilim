import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Shuffle,
  Timer,
  Users,
  Trophy,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  UserCheck,
  Edit3,
  Check,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';

type ToolTab = 'picker' | 'timer' | 'groups' | 'scoreboard';

function playChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.14);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.36);
    });
  } catch {
    // Ignore audio context restrictions cleanly
  }
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ClassroomToolsPage: React.FC = () => {
  const { db, addClassRoster, updateClassRoster } = useDatabase();
  const [activeTab, setActiveTab] = useState<ToolTab>('picker');

  /* --- 1. Random Student Picker State --- */
  const [selectedRosterId, setSelectedRosterId] = useState<string>(
    db.classRosters[0]?.id ?? ''
  );
  const [noRepeat, setNoRepeat] = useState(true);
  const [pickedHistory, setPickedHistory] = useState<string[]>([]);
  const [currentPick, setCurrentPick] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [editingRoster, setEditingRoster] = useState(false);
  const [rosterDraft, setRosterDraft] = useState('');
  const [newClassName, setNewClassName] = useState('');
  const [showNewClassForm, setShowNewClassForm] = useState(false);

  const activeRoster = useMemo(
    () =>
      db.classRosters.find((r) => r.id === selectedRosterId) ?? db.classRosters[0] ?? null,
    [db.classRosters, selectedRosterId]
  );

  const availableStudents = useMemo(() => {
    if (!activeRoster) return [];
    if (!noRepeat) return activeRoster.students;
    return activeRoster.students.filter((s) => !pickedHistory.includes(s));
  }, [activeRoster, noRepeat, pickedHistory]);

  const handleSelectRoster = (id: string) => {
    setSelectedRosterId(id);
    setPickedHistory([]);
    setCurrentPick(null);
    setEditingRoster(false);
  };

  const handlePickStudent = () => {
    if (isSpinning || availableStudents.length === 0) return;
    setIsSpinning(true);
    let ticks = 0;
    const totalTicks = 14;
    const pool = availableStudents;

    const interval = window.setInterval(() => {
      const randomPreview = pool[Math.floor(Math.random() * pool.length)];
      setCurrentPick(randomPreview);
      ticks += 1;
      if (ticks >= totalTicks) {
        window.clearInterval(interval);
        const winner = pool[Math.floor(Math.random() * pool.length)];
        setCurrentPick(winner);
        setPickedHistory((prev) => [winner, ...prev]);
        setIsSpinning(false);
      }
    }, 65);
  };

  const openRosterEdit = () => {
    if (!activeRoster) return;
    setRosterDraft(activeRoster.students.join('\n'));
    setEditingRoster(true);
  };

  const saveRosterEdit = () => {
    if (!activeRoster) return;
    const list = rosterDraft
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (list.length > 0) {
      updateClassRoster(activeRoster.id, { students: list });
      setPickedHistory([]);
      setCurrentPick(null);
    }
    setEditingRoster(false);
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newClassName.trim();
    if (!trimmed) return;
    addClassRoster(trimmed, ['Öğrenci 1', 'Öğrenci 2', 'Öğrenci 3', 'Öğrenci 4']);
    setNewClassName('');
    setShowNewClassForm(false);
  };

  /* --- 2. Smart Board Timer & Stopwatch State --- */
  const [timerMode, setTimerMode] = useState<'countdown' | 'stopwatch'>('countdown');
  const [secondsLeft, setSecondsLeft] = useState(300); // 5 min default
  const [stopwatchSec, setStopwatchSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [customMinutes, setCustomMinutes] = useState('5');
  const [customSeconds, setCustomSeconds] = useState('0');
  const [timerFinished, setTimerFinished] = useState(false);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      if (timerMode === 'countdown') {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(id);
            setTimerRunning(false);
            setTimerFinished(true);
            if (soundRef.current) playChime();
            return 0;
          }
          return prev - 1;
        });
      } else {
        setStopwatchSec((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerMode]);

  const applyPreset = (mins: number) => {
    setTimerMode('countdown');
    setTimerRunning(false);
    setTimerFinished(false);
    setSecondsLeft(mins * 60);
    setCustomMinutes(String(mins));
    setCustomSeconds('0');
  };

  const applyCustomTime = (e: React.FormEvent) => {
    e.preventDefault();
    const m = Math.max(0, Math.min(180, Number(customMinutes) || 0));
    const s = Math.max(0, Math.min(59, Number(customSeconds) || 0));
    if (m === 0 && s === 0) return;
    setTimerMode('countdown');
    setTimerRunning(false);
    setTimerFinished(false);
    setSecondsLeft(m * 60 + s);
  };

  /* --- 3. Random Group Generator State --- */
  const [groupCount, setGroupCount] = useState(4);
  const [generatedGroups, setGeneratedGroups] = useState<string[][]>([]);

  const handleGenerateGroups = () => {
    if (!activeRoster || activeRoster.students.length === 0) return;
    const shuffled = [...activeRoster.students];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const count = Math.max(2, Math.min(groupCount, shuffled.length));
    const buckets: string[][] = Array.from({ length: count }, () => []);
    shuffled.forEach((student, index) => {
      buckets[index % count].push(student);
    });
    setGeneratedGroups(buckets);
  };

  /* --- 4. Team Scoreboard State --- */
  const [teams, setTeams] = useState([
    { id: 't1', name: 'Algoritma Takımı', score: 0 },
    { id: 't2', name: 'Kodlama Takımı', score: 0 },
    { id: 't3', name: 'Tasarım Takımı', score: 0 },
    { id: 't4', name: 'Yapay Zekâ Takımı', score: 0 },
  ]);
  const [newTeamName, setNewTeamName] = useState('');

  const adjustScore = (id: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === id ? { ...t, score: Math.max(0, t.score + delta) } : t))
    );
  };

  const addTeam = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newTeamName.trim();
    if (!name) return;
    setTeams((prev) => [...prev, { id: `t-${Date.now()}`, name, score: 0 }]);
    setNewTeamName('');
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Tabs */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
          Akıllı Tahta Destekli Sınıf İçi Araçlar
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Sınıf Yönetimi Araçları</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ders etkinliklerinde adil öğrenci seçimi, zaman yönetimi, grup oluşturma ve takım puanı
          takibi için tek ekranlık akıllı tahta araçları.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'picker' as ToolTab, label: 'Rastgele Öğrenci Seç', icon: Shuffle },
            { id: 'timer' as ToolTab, label: 'Kronometre & Geri Sayım', icon: Timer },
            { id: 'groups' as ToolTab, label: 'Grup Oluşturucu', icon: Users },
            { id: 'scoreboard' as ToolTab, label: 'Takım Puan Tahtası', icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#0F4C81] text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: RANDOM STUDENT PICKER */}
      {activeTab === 'picker' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {db.classRosters.map((roster) => (
                <button
                  key={roster.id}
                  type="button"
                  onClick={() => handleSelectRoster(roster.id)}
                  className={`min-h-[40px] whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    activeRoster?.id === roster.id
                      ? 'bg-[#0284C7] text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {roster.className} ({roster.students.length})
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowNewClassForm((v) => !v)}
                className="inline-flex min-h-[40px] items-center gap-1 whitespace-nowrap rounded-xl border border-dashed border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
                Şube Ekle
              </button>
            </div>

            {activeRoster && (
              <button
                type="button"
                onClick={openRosterEdit}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Edit3 className="h-4 w-4" />
                Listeyi Düzenle
              </button>
            )}
          </div>

          {showNewClassForm && (
            <form
              onSubmit={handleCreateClass}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"
            >
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="Yeni şube adı (örn: 5/C)"
                className="min-h-[40px] flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
              />
              <button
                type="submit"
                className="min-h-[40px] whitespace-nowrap rounded-lg bg-[#0F4C81] px-4 text-sm font-semibold text-white hover:bg-[#0c3d69]"
              >
                Oluştur
              </button>
            </form>
          )}

          {editingRoster && activeRoster && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-700">
                {activeRoster.className} Öğrenci Listesi (Her satıra bir öğrenci adı yazın)
              </p>
              <textarea
                rows={6}
                value={rosterDraft}
                onChange={(e) => setRosterDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={saveRosterEdit}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <Check className="h-4 w-4" />
                  Kaydet
                </button>
                <button
                  type="button"
                  onClick={() => setEditingRoster(false)}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}

          {/* Giant Smart Board Result Stage */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {activeRoster ? `${activeRoster.className} Şubesi` : 'Şube Seçin'} · Kalan Öğrenci:{' '}
              {availableStudents.length}
            </p>
            <div className="mt-4 min-h-[72px] flex items-center justify-center">
              {currentPick ? (
                <p className="text-4xl font-extrabold tracking-tight text-[#0F4C81] sm:text-5xl">
                  {currentPick}
                </p>
              ) : (
                <p className="text-xl font-semibold text-slate-400">
                  Öğrenci seçmek için aşağıdaki düğmeye tıklayın
                </p>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={isSpinning || availableStudents.length === 0}
                onClick={handlePickStudent}
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#0F4C81] px-6 py-3 text-base font-bold text-white shadow-sm hover:bg-[#0c3d69] disabled:opacity-50"
              >
                <Shuffle className="h-5 w-5" />
                {isSpinning ? 'Seçiliyor...' : 'Rastgele Öğrenci Seç'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPickedHistory([]);
                  setCurrentPick(null);
                }}
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
                Turu Sıfırla
              </button>
            </div>

            <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={noRepeat}
                onChange={(e) => setNoRepeat(e.target.checked)}
                className="h-4 w-4 rounded accent-[#0F4C81]"
              />
              Aynı öğrenci tüm sınıf tamamlanmadan tekrar seçilmesin
            </label>
          </div>

          {pickedHistory.length > 0 && (
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <UserCheck className="h-4 w-4 text-[#059669]" />
                Bu Turda Seçilen Öğrenciler ({pickedHistory.length})
              </h3>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {pickedHistory.map((name, idx) => (
                  <span
                    key={`${name}-${idx}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {pickedHistory.length - idx}. {name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: SMART BOARD TIMER & STOPWATCH */}
      {activeTab === 'timer' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setTimerMode('countdown');
                  setTimerRunning(false);
                  setTimerFinished(false);
                }}
                className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${
                  timerMode === 'countdown'
                    ? 'bg-[#0284C7] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                Geri Sayım
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerMode('stopwatch');
                  setTimerRunning(false);
                  setTimerFinished(false);
                }}
                className={`min-h-[40px] whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${
                  timerMode === 'stopwatch'
                    ? 'bg-[#0284C7] text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                Kronometre
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-4 w-4 text-[#059669]" />
                  Zil Sesi Açık
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4 text-slate-400" />
                  Zil Sesi Kapalı
                </>
              )}
            </button>
          </div>

          <div
            className={`rounded-2xl border px-6 py-10 text-center transition-colors ${
              timerFinished
                ? 'border-amber-300 bg-amber-50'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {timerMode === 'countdown' ? 'Etkinlik Geri Sayımı' : 'Geçen Süre (Kronometre)'}
            </p>
            <p
              className={`mt-3 text-6xl font-extrabold tracking-tight tabular-nums sm:text-7xl ${
                timerFinished ? 'text-amber-700' : 'text-[#0F4C81]'
              }`}
            >
              {formatClock(timerMode === 'countdown' ? secondsLeft : stopwatchSec)}
            </p>
            {timerFinished && (
              <p className="mt-2 text-base font-bold text-amber-800">
                Süre doldu! Çalışmanızı kaydedip paylaşabilirsiniz.
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setTimerFinished(false);
                  setTimerRunning((r) => !r);
                }}
                className={`inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl px-6 py-3 text-base font-bold text-white ${
                  timerRunning
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-[#059669] hover:bg-emerald-700'
                }`}
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-5 w-5" />
                    Duraklat
                  </>
                ) : (
                  <>
                    <Play className="h-5 w-5" />
                    Başlat
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerFinished(false);
                  if (timerMode === 'countdown') {
                    setSecondsLeft(
                      (Number(customMinutes) || 5) * 60 + (Number(customSeconds) || 0)
                    );
                  } else {
                    setStopwatchSec(0);
                  }
                }}
                className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-4 w-4" />
                Sıfırla
              </button>
            </div>
          </div>

          {timerMode === 'countdown' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-600">Hızlı Süre Seçimi</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {[1, 3, 5, 10, 15, 20].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => applyPreset(m)}
                      className="min-h-[40px] whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 hover:border-[#0284C7] hover:bg-sky-50"
                    >
                      {m} dk
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={applyCustomTime}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <p className="text-xs font-semibold text-slate-600">Özel Süre Belirle</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    max={180}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    aria-label="Dakika"
                    className="min-h-[40px] w-20 rounded-xl border border-slate-200 bg-white px-3 text-center text-sm font-bold tabular-nums text-slate-900"
                  />
                  <span className="text-xs font-semibold text-slate-600">dk</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={customSeconds}
                    onChange={(e) => setCustomSeconds(e.target.value)}
                    aria-label="Saniye"
                    className="min-h-[40px] w-20 rounded-xl border border-slate-200 bg-white px-3 text-center text-sm font-bold tabular-nums text-slate-900"
                  />
                  <span className="text-xs font-semibold text-slate-600">sn</span>
                  <button
                    type="submit"
                    className="min-h-[40px] whitespace-nowrap rounded-xl bg-[#0F4C81] px-4 text-sm font-semibold text-white hover:bg-[#0c3d69]"
                  >
                    Ayarla
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: RANDOM GROUP GENERATOR */}
      {activeTab === 'groups' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Şube Seç</span>
                <select
                  value={activeRoster?.id ?? ''}
                  onChange={(e) => handleSelectRoster(e.target.value)}
                  className="mt-1 block min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-800 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                >
                  {db.classRosters.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.className} ({r.students.length} öğrenci)
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Grup Sayısı</span>
                <select
                  value={groupCount}
                  onChange={(e) => setGroupCount(Number(e.target.value))}
                  className="mt-1 block min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-800 focus:border-[#0284C7] focus:bg-white focus:outline-none"
                >
                  {[2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} Grup
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={handleGenerateGroups}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl bg-[#0F4C81] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0c3d69]"
            >
              <Shuffle className="h-4 w-4" />
              Grupları Oluştur / Karıştır
            </button>
          </div>

          {generatedGroups.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center text-sm text-slate-500">
              İş birlikli etkinlikler için şube ve grup sayısını seçip "Grupları Oluştur" düğmesine
              basın.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {generatedGroups.map((members, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <p className="text-sm font-bold text-[#0F4C81]">
                    {idx + 1}. Grup ({members.length} kişi)
                  </p>
                  <ul className="mt-2.5 space-y-1.5">
                    {members.map((m, i) => (
                      <li
                        key={`${m}-${i}`}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-800"
                      >
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: TEAM SCOREBOARD */}
      {activeTab === 'scoreboard' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <form onSubmit={addTeam} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                placeholder="Yeni takım adı..."
                className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-800 focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0F4C81] px-4 text-sm font-semibold text-white hover:bg-[#0c3d69]"
              >
                <Plus className="h-4 w-4" />
                Takım Ekle
              </button>
            </form>

            <button
              type="button"
              onClick={() => setTeams((prev) => prev.map((t) => ({ ...t, score: 0 })))}
              className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Tüm Puanları Sıfırla
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {teams.map((team) => (
              <div
                key={team.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={team.name}
                    onChange={(e) =>
                      setTeams((prev) =>
                        prev.map((t) => (t.id === team.id ? { ...t, name: e.target.value } : t))
                      )
                    }
                    className="w-full rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-base font-bold text-slate-900 focus:border-slate-300 focus:bg-white focus:outline-none"
                  />
                  {teams.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setTeams((prev) => prev.filter((t) => t.id !== team.id))}
                      aria-label="Takımı sil"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <p className="my-4 text-center text-5xl font-extrabold tabular-nums text-[#0F4C81]">
                  {team.score}
                </p>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => adjustScore(team.id, -1)}
                    className="min-h-[44px] rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-700"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustScore(team.id, 1)}
                    className="min-h-[44px] rounded-xl bg-[#0284C7] text-sm font-bold text-white hover:bg-sky-700"
                  >
                    +1
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustScore(team.id, 5)}
                    className="min-h-[44px] rounded-xl bg-[#059669] text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    +5
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
