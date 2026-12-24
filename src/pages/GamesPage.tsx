import React, { useEffect, useState } from 'react';
import {
  Gamepad2,
  Binary,
  ShieldCheck,
  ListOrdered,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  Trophy,
} from 'lucide-react';
import { useDatabase } from '../store/DatabaseContext';

interface GamesPageProps {
  initialGameKey?: string;
}

type BuiltinKey = 'binary' | 'cyber-quiz' | 'algorithm-sort';

/* --- GAME 1: Binary Number Hunter (5-bit: 16, 8, 4, 2, 1) --- */
const BIT_WEIGHTS = [16, 8, 4, 2, 1];

function randomTarget(prev?: number): number {
  let next = Math.floor(Math.random() * 31) + 1;
  if (next === prev) next = ((next + 7) % 31) + 1;
  return next;
}

const BinaryHunterGame: React.FC = () => {
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 0]);
  const [target, setTarget] = useState<number>(() => randomTarget());
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const currentVal = bits.reduce((acc, bit, idx) => acc + bit * BIT_WEIGHTS[idx], 0);

  const toggleBit = (index: number) => {
    setBits((prev) => prev.map((b, i) => (i === index ? (b === 1 ? 0 : 1) : b)));
    setFeedback(null);
  };

  const checkAnswer = () => {
    if (currentVal === target) {
      setScore((s) => s + 10);
      setStreak((st) => st + 1);
      setFeedback(`Doğru! ${target} sayısının 5 bitlik ikili karşılığı: ${bits.join('')}`);
      const next = randomTarget(target);
      window.setTimeout(() => {
        setTarget(next);
        setBits([0, 0, 0, 0, 0]);
      }, 900);
    } else {
      setStreak(0);
      setFeedback(
        `Şu anki toplamın ${currentVal}. Hedef sayı ${target} için bit anahtarlarını tekrar kontrol et.`
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900">İkili Sayı (Binary) Avcısı</h2>
          <p className="text-sm text-slate-600">
            0 ve 1 anahtarlarını açıp kapatarak hedef onluk sayıyı oluştur.
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm font-bold text-slate-700">
          <span className="tabular-nums text-[#0F4C81]">Puan: {score}</span>
          <span className="tabular-nums text-[#059669]">Seri: {streak}</span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Hedef Onluk Sayı
        </p>
        <p className="mt-1 text-5xl font-extrabold tabular-nums text-[#0F4C81]">{target}</p>

        <div className="mt-6 grid grid-cols-5 gap-2 sm:gap-3 max-w-lg mx-auto">
          {BIT_WEIGHTS.map((weight, idx) => {
            const active = bits[idx] === 1;
            return (
              <button
                key={weight}
                type="button"
                onClick={() => toggleBit(idx)}
                className={`flex flex-col items-center justify-center rounded-2xl border py-4 transition-all ${
                  active
                    ? 'border-[#0284C7] bg-[#0284C7] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#0284C7]/60'
                }`}
              >
                <span className="text-xs font-semibold opacity-80">{weight}</span>
                <span className="mt-1 text-3xl font-extrabold tabular-nums">{bits[idx]}</span>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-sm font-semibold text-slate-700">
          Oluşturduğun Sayı:{' '}
          <span className="text-lg font-extrabold tabular-nums text-[#0284C7]">{currentVal}</span>{' '}
          <span className="text-xs text-slate-500">(İkili: {bits.join('')})</span>
        </p>

        {feedback && (
          <div className="mx-auto mt-4 max-w-lg rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-800">
            {feedback}
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={checkAnswer}
            className="min-h-[44px] whitespace-nowrap rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Kontrol Et
          </button>
          <button
            type="button"
            onClick={() => {
              setBits([0, 0, 0, 0, 0]);
              setTarget(randomTarget(target));
              setFeedback(null);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
            Yeni Sayı
          </button>
        </div>
      </div>
    </div>
  );
};

/* --- GAME 2: Cyber Security Shield (6 Scenarios) --- */
const CYBER_SCENARIOS = [
  {
    id: 1,
    text: 'Oyun sohbetinde tanımadığın biri bedava oyun parası göndermek için şifreni ve e-posta adresini istiyor.',
    isSafe: false,
    explanation:
      'Riskli! Hiçbir güvenilir kurum veya kişi hediye için şifreni istemez. Bu bir oltalama (phishing) tuzağıdır.',
  },
  {
    id: 2,
    text: 'Bilişim ödevin için EBA ve MEB uzantılı (.gov.tr / .edu.tr) kaynaklardan bilgi araştırıyorsun ve kaynakça ekliyorsun.',
    isSafe: true,
    explanation:
      'Güvenli! Resmî eğitim kaynaklarını kullanmak ve kaynakça göstermek dijital vatandaşlık ve etik ilkelere uygundur.',
  },
  {
    id: 3,
    text: 'Tüm hesaplarında kolay hatırlamak için sadece kendi doğum tarihini (örneğin 12052014) parola olarak kullanıyorsun.',
    isSafe: false,
    explanation:
      'Riskli! Kişisel bilgilerle oluşturulan basit parolalar kolayca tahmin edilir. Büyük/küçük harf, rakam ve sembol içeren güçlü parola seçmelisin.',
  },
  {
    id: 4,
    text: 'Sınıf arkadaşının fotoğrafını sosyal medyada paylaşmadan önce ondan ve velisinden izin alıyorsun.',
    isSafe: true,
    explanation:
      'Güvenli! Başkalarının görsellerini izinsiz paylaşmamak mahremiyet ve dijital etik kurallarının gereğidir.',
  },
  {
    id: 5,
    text: 'İnternette açılan "Tebrikler, tablet kazandınız! Hemen indir!" penceresindeki dosyayı bilgisayarına indiriyorsun.',
    isSafe: false,
    explanation:
      'Riskli! Gerçekçi olmayan ödül pencereleri genellikle zararlı yazılım (virüs/truva atı) bulaştırır.',
  },
  {
    id: 6,
    text: 'E-posta hesabında şifrene ek olarak iki aşamalı doğrulama (2FA) özelliğini etkinleştiriyorsun.',
    isSafe: true,
    explanation:
      'Güvenli! İki aşamalı doğrulama, şifren ele geçirilse bile hesabına izinsiz erişimi engeller.',
  },
];

const CyberShieldGame: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);

  const done = index >= CYBER_SCENARIOS.length;
  const current = CYBER_SCENARIOS[index];

  const handleChoice = (choiceSafe: boolean) => {
    if (answered !== null || done) return;
    const correct = choiceSafe === current.isSafe;
    setAnswered(correct);
    if (correct) setScore((s) => s + 1);
  };

  const nextScenario = () => {
    setAnswered(null);
    setIndex((i) => i + 1);
  };

  const restart = () => {
    setIndex(0);
    setScore(0);
    setAnswered(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Siber Güvenlik Kalkanı</h2>
          <p className="text-sm text-slate-600">
            Her dijital senaryoyu oku, güvenli mi yoksa riskli mi olduğuna karar ver.
          </p>
        </div>
        <span className="text-sm font-bold tabular-nums text-[#0F4C81]">
          Kalkan Puanı: {score} / {CYBER_SCENARIOS.length}
        </span>
      </div>

      {done ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
          <Trophy className="mx-auto h-12 w-12 text-amber-500" />
          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            Görev Tamamlandı! {score} / {CYBER_SCENARIOS.length} Doğru
          </h3>
          <p className="mt-1.5 text-sm text-slate-700">
            {score >= 5
              ? 'Harika bir dijital vatandaşsın! Siber güvenlik kalkanın tam güçte.'
              : 'İyi deneme! Açıklamaları tekrar inceleyerek kalkan puanını yükseltebilirsin.'}
          </p>
          <button
            type="button"
            onClick={restart}
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F4C81] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0c3d69]"
          >
            <RotateCcw className="h-4 w-4" />
            Tekrar Oyna
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <p className="text-xs font-semibold text-[#0284C7]">
            Senaryo {index + 1} / {CYBER_SCENARIOS.length}
          </p>
          <p className="mt-3 text-lg font-bold leading-relaxed text-slate-900">{current.text}</p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={answered !== null}
              onClick={() => handleChoice(true)}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-3 text-sm font-bold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
            >
              <CheckCircle2 className="h-5 w-5" />
              Güvenli Davranış
            </button>
            <button
              type="button"
              disabled={answered !== null}
              onClick={() => handleChoice(false)}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-3 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
            >
              <XCircle className="h-5 w-5" />
              Riskli Davranış
            </button>
          </div>

          {answered !== null && (
            <div
              className={`mt-5 rounded-xl border p-4 ${
                answered
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-rose-200 bg-rose-50 text-rose-900'
              }`}
            >
              <p className="text-sm font-bold">
                {answered ? 'Tebrikler, doğru karar!' : 'Dikkat! Doğru cevap farklıydı.'}
              </p>
              <p className="mt-1 text-sm">{current.explanation}</p>
              <button
                type="button"
                onClick={nextScenario}
                className="mt-3 min-h-[40px] rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d69]"
              >
                {index + 1 === CYBER_SCENARIOS.length ? 'Sonucu Gör' : 'Sonraki Senaryo'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* --- GAME 3: Algorithm Sorting Master (3 Tasks) --- */
const ALGO_TASKS = [
  {
    title: 'Görev 1: Güvenli Dosya Kaydetme ve Yedekleme',
    correct: [
      'Belgeyi oluştur ve içeriğini tamamla.',
      'Dosya > Farklı Kaydet seçeneğini aç.',
      'Anlamlı bir dosya adı ve doğru klasörü seç.',
      'Kaydet düğmesine bas ve yedek kopyasını kontrol et.',
    ],
    initial: [
      'Kaydet düğmesine bas ve yedek kopyasını kontrol et.',
      'Belgeyi oluştur ve içeriğini tamamla.',
      'Anlamlı bir dosya adı ve doğru klasörü seç.',
      'Dosya > Farklı Kaydet seçeneğini aç.',
    ],
  },
  {
    title: 'Görev 2: Blok Tabanlı Oyunda Puan Artırma Algoritması',
    correct: [
      'Başlangıçta Puan değişkenini 0 yap.',
      'Karakter hareket ederken sürekli kontrol döngüsü başlat.',
      'Eğer karakter yıldıza değerse Puanı 1 artır.',
      'Puan 10 olduğunda "Tebrikler, Kazandın!" mesajını göster.',
    ],
    initial: [
      'Eğer karakter yıldıza değerse Puanı 1 artır.',
      'Puan 10 olduğunda "Tebrikler, Kazandın!" mesajını göster.',
      'Başlangıçta Puan değişkenini 0 yap.',
      'Karakter hareket ederken sürekli kontrol döngüsü başlat.',
    ],
  },
  {
    title: 'Görev 3: Yapay Zekâ Görüntü Sınıflandırma Modeli Kurma',
    correct: [
      'Sınıflandırılacak problem ve kategorileri belirle.',
      'Her kategori için dengeli ve çeşitli örnek veriler topla.',
      'Veri seti ile modeli eğit.',
      'Yeni test görüntüleriyle modelin doğruluğunu ölç ve iyileştir.',
    ],
    initial: [
      'Veri seti ile modeli eğit.',
      'Yeni test görüntüleriyle modelin doğruluğunu ölç ve iyileştir.',
      'Sınıflandırılacak problem ve kategorileri belirle.',
      'Her kategori için dengeli ve çeşitli örnek veriler topla.',
    ],
  },
];

const AlgorithmSortGame: React.FC = () => {
  const [taskIdx, setTaskIdx] = useState(0);
  const [steps, setSteps] = useState<string[]>(ALGO_TASKS[0].initial);
  const [checked, setChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const selectTask = (idx: number) => {
    setTaskIdx(idx);
    setSteps([...ALGO_TASKS[idx].initial]);
    setChecked('idle');
  };

  const moveStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setSteps(copy);
    setChecked('idle');
  };

  const verifyOrder = () => {
    const target = ALGO_TASKS[taskIdx].correct;
    const isExact = steps.every((s, idx) => s === target[idx]);
    setChecked(isExact ? 'correct' : 'wrong');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Algoritma Sıralama Ustası</h2>
          <p className="text-sm text-slate-600">
            Karışık verilen işlem basamaklarını yukarı/aşağı oklarla doğru mantıksal sıraya diz.
          </p>
        </div>
        <div className="flex gap-1.5">
          {ALGO_TASKS.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => selectTask(idx)}
              className={`min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                taskIdx === idx
                  ? 'bg-[#0F4C81] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              Görev {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="text-base font-bold text-slate-900">{ALGO_TASKS[taskIdx].title}</h3>

        <div className="mt-4 space-y-2.5">
          {steps.map((step, idx) => (
            <div
              key={step}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F4C81]/10 text-xs font-bold text-[#0F4C81]">
                  {idx + 1}
                </span>
                <span className="text-sm font-medium text-slate-800">{step}</span>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveStep(idx, -1)}
                  aria-label="Yukarı taşı"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === steps.length - 1}
                  onClick={() => moveStep(idx, 1)}
                  aria-label="Aşağı taşı"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {checked !== 'idle' && (
          <div
            className={`mt-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
              checked === 'correct'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {checked === 'correct'
              ? 'Mükemmel! Algoritma basamaklarını eksiksiz ve doğru sırayla dizdin.'
              : 'Bazı adımların sırası henüz doğru değil. Başlangıç ve sonuç adımlarını kontrol edip tekrar dene.'}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={verifyOrder}
            className="min-h-[44px] whitespace-nowrap rounded-xl bg-[#059669] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Sıralamayı Kontrol Et
          </button>
          <button
            type="button"
            onClick={() => selectTask(taskIdx)}
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
            Karıştır
          </button>
        </div>
      </div>
    </div>
  );
};

export const GamesPage: React.FC<GamesPageProps> = ({ initialGameKey }) => {
  const { db } = useDatabase();
  const [selectedGame, setSelectedGame] = useState<BuiltinKey>('binary');

  useEffect(() => {
    if (
      initialGameKey === 'binary' ||
      initialGameKey === 'cyber-quiz' ||
      initialGameKey === 'algorithm-sort'
    ) {
      setSelectedGame(initialGameKey);
    }
  }, [initialGameKey]);

  const externalGames = db.games.filter((g) => g.kind === 'link');

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F4C81]/10 text-[#0F4C81]">
            <Gamepad2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
              Eğitsel Oyunlar Klasörü
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Bilişim ve Kodlama Oyunları
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              5. ve 6. sınıf BTY konularını pekiştiren tarayıcı içi eğitsel oyunlar ve öğretmeninizin
              eklediği özel oyun bağlantıları.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { key: 'binary' as BuiltinKey, label: 'İkili Sayı Avcısı', icon: Binary },
            { key: 'cyber-quiz' as BuiltinKey, label: 'Siber Güvenlik Kalkanı', icon: ShieldCheck },
            { key: 'algorithm-sort' as BuiltinKey, label: 'Algoritma Sıralama', icon: ListOrdered },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = selectedGame === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedGame(tab.key)}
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

      {/* Active Built-in Playable Game */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        {selectedGame === 'binary' && <BinaryHunterGame />}
        {selectedGame === 'cyber-quiz' && <CyberShieldGame />}
        {selectedGame === 'algorithm-sort' && <AlgorithmSortGame />}
      </section>

      {/* Teacher-Added External Games Folder */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Öğretmen Oyun Bağlantıları Klasörü ({externalGames.length})
            </h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Yönetim Paneli &gt; Sağ Panel bölümünden yeni oyun bağlantıları ekleyebilirsiniz.
            </p>
          </div>
        </div>

        {externalGames.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            Henüz dış bağlantı oyunu eklenmedi. Yönetim Paneli üzerinden kendi eğitsel oyunlarınızı
            bu klasöre ekleyebilirsiniz.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {externalGames.map((game) => (
              <article
                key={game.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <div>
                  <p className="text-xs font-semibold text-[#0284C7]">
                    {game.category} · {game.gradeLevel}
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-900">{game.title}</h3>
                  <p className="mt-1.5 text-sm text-slate-600">{game.description}</p>
                </div>
                {game.url && (
                  <a
                    href={game.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-[40px] w-fit items-center gap-1.5 rounded-xl bg-[#0F4C81] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d69]"
                  >
                    <span>Oyunu Aç</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
