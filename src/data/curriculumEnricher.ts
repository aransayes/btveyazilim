import type {
  FillBlankItem,
  LectureNote,
  LessonPlan,
  MatchingPair,
  PresentationSlide,
  ShortAnswerItem,
  StudyContent,
  Topic,
} from '../types/database';

/**
 * Türkçe büyük/küçük harf duyarlılığını ve fazla boşluk/noktalama farklarını temizler.
 */
export function normalizeTurkish(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/[.,;:!?'"`’‘“”()[\]{}\-_/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Türkçe özel harfleri (ç, ğ, ı, ö, ş, ü) ASCII karşılıklarına dönüştürür.
 * Klavyeden şapkalı veya noktasız harf yazan öğrencilere hoşgörülü kontrol sağlar.
 */
export function foldTurkishToAscii(input: string): string {
  return normalizeTurkish(input)
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
}

/**
 * Öğrenci boşluk doldurma cevabının kabul edilen cevaplardan biriyle eşleşip eşleşmediğini denetler.
 */
export function matchesTurkishAnswer(
  userInput: string,
  acceptedList: string[],
): boolean {
  const normUser = normalizeTurkish(userInput);
  if (!normUser) return false;
  const asciiUser = foldTurkishToAscii(userInput);

  return acceptedList.some((candidate) => {
    const normCand = normalizeTurkish(candidate);
    if (!normCand) return false;
    return normUser === normCand || asciiUser === foldTurkishToAscii(candidate);
  });
}

const STOP_WORDS = new Set([
  've',
  'veya',
  'ile',
  'için',
  'icin',
  'gibi',
  'olan',
  'olarak',
  'bir',
  'bu',
  'şu',
  'su',
  'da',
  'de',
  'ki',
  'mi',
  'mı',
  'mu',
  'mü',
  'daha',
  'çok',
  'cok',
  'en',
  'her',
  'hem',
  'ise',
  'ama',
  'fakat',
  'ancak',
  'üzere',
  'uzere',
  'kadar',
  'göre',
  'gore',
  'sonra',
  'önce',
  'once',
  'nasıl',
  'nasil',
  'neden',
  'niçin',
  'nicin',
  'hangi',
  'nedir',
  'edir',
  'olur',
  'olup',
  'eden',
  'eder',
  'etmek',
  'yapmak',
  'kullanılır',
  'kullanilir',
  'sağlar',
  'saglar',
  'böylece',
  'boylece',
]);

function extractKeywords(text: string, maxCount = 5): string[] {
  const tokens = normalizeTurkish(text)
    .split(' ')
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  const unique: string[] = [];
  for (const token of tokens) {
    const stem = token.length > 6 ? token.slice(0, 6) : token;
    if (!unique.some((u) => foldTurkishToAscii(u).startsWith(foldTurkishToAscii(stem)))) {
      unique.push(token);
    }
    if (unique.length >= maxCount) break;
  }
  return unique;
}

function shorten(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

function firstSentence(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const match = clean.match(/^[^.!?]+[.!?]/);
  return match ? match[0].trim() : clean;
}

function stripLeadingNumber(step: string): string {
  return step.replace(/^\d+[.)]\s*/, '').trim();
}

/**
 * Konu anlatımı için 7 slaytlık zenginleştirici ve etkileşimli sunu oluşturur.
 */
export function buildPresentationSlidesForTopic(
  topic: Topic,
  plan?: LessonPlan,
  study?: StudyContent,
): PresentationSlide[] {
  const gradeLabel = topic.gradeId === 'grade-6' ? '6. Sınıf' : '5. Sınıf';
  const sections = study?.sections ?? [];
  const keyTerms = study?.keyTerms ?? [];
  const outcomes = plan?.ogrenmeCiktilari ?? [];
  const hour1 = plan?.hour1Steps ?? [];
  const hour2 = plan?.hour2Steps ?? [];
  const values = plan?.degerler ?? [];
  const areaSkills = plan?.alanBecerileri ?? [];

  const firstSection = sections[0];
  const secondSection = sections[1];

  // Slayt 1: Kapak ve Ders Hedefi
  const slide1: PresentationSlide = {
    id: `slide-${topic.id}-1`,
    kind: 'cover',
    tag: `${gradeLabel} · ${topic.weekLabel}`,
    title: topic.title,
    subtitle:
      topic.summary ||
      study?.intro ||
      `${topic.title} konusunun temel kavramlarını, kullanım alanlarını ve uygulama adımlarını keşfediyoruz.`,
    bullets:
      outcomes.length > 0
        ? outcomes.slice(0, 3)
        : [
            `${topic.title} konusunun temel kavramlarını günlük hayatla ilişkilendirme`,
            'Adım adım uygulama yaparak kalıcı öğrenme sağlama',
            'Bilinçli, güvenli ve üretken dijital alışkanlıklar geliştirme',
          ],
    highlightBox: `Ders Kitabı: Sayfa ${topic.pageNumber} · Süre: ${plan?.duration ?? '2 Ders Saati (40 + 40 dk)'}`,
  };

  // Slayt 2: Temel Kavram ve Giriş
  const conceptBullets: string[] = [];
  if (firstSection?.keyPoints && firstSection.keyPoints.length > 0) {
    conceptBullets.push(...firstSection.keyPoints.slice(0, 4));
  } else if (firstSection?.paragraphs && firstSection.paragraphs.length > 0) {
    conceptBullets.push(...firstSection.paragraphs.map((p) => shorten(p, 165)).slice(0, 3));
  } else if (study?.intro) {
    conceptBullets.push(shorten(study.intro, 180));
  }
  if (secondSection?.paragraphs?.[0] && conceptBullets.length < 4) {
    conceptBullets.push(shorten(secondSection.paragraphs[0], 165));
  }
  if (conceptBullets.length === 0) {
    conceptBullets.push(
      `${topic.title} konusunun günlük yaşamdaki yerini ve önemini tanırız.`,
      'Temel terimleri doğru bağlamda kullanarak problemi sistematik biçimde inceleriz.',
    );
  }

  const slide2: PresentationSlide = {
    id: `slide-${topic.id}-2`,
    kind: 'concept',
    tag: 'Temel Kavramlar',
    title: firstSection?.heading ?? `${topic.title}: Neleri Bilmeliyiz?`,
    subtitle: study?.intro ? firstSentence(study.intro) : undefined,
    bullets: conceptBullets,
    highlightBox:
      areaSkills.length > 0
        ? `Maarif Alan Becerisi: ${areaSkills[0]}`
        : 'İpucu: Yeni kavramları kendi cümlelerinle örnekleyerek daha kolay hatırlayabilirsin.',
  };

  // Slayt 3: Adım Adım Keşif (Kademeli Açılan Adımlar)
  const rawSteps: string[] = [];
  if (secondSection?.keyPoints && secondSection.keyPoints.length >= 3) {
    rawSteps.push(...secondSection.keyPoints.slice(0, 5));
  } else if (hour1.length + hour2.length > 0) {
    rawSteps.push(
      ...hour1.slice(0, 3).map(stripLeadingNumber),
      ...hour2.slice(0, 2).map(stripLeadingNumber),
    );
  } else if (sections.length > 0) {
    rawSteps.push(
      ...sections.flatMap((s) => s.keyPoints ?? s.paragraphs.map((p) => shorten(p, 140))).slice(0, 5),
    );
  }
  if (rawSteps.length < 3) {
    rawSteps.push(
      'Konuyla ilgili günlük yaşam problemini veya ihtiyacı tanımla.',
      'Uygun dijital aracı, kuralı veya yöntemi dikkatlice seç.',
      'Uygulamayı adım adım gerçekleştir ve çıktıyı kontrol et.',
      'Sonucu arkadaşlarınla paylaşarak geri bildirim al ve geliştir.',
    );
  }

  const slide3: PresentationSlide = {
    id: `slide-${topic.id}-3`,
    kind: 'steps',
    tag: 'Adım Adım Süreç',
    title: secondSection?.heading ?? `${topic.title} Uygulama Adımları`,
    subtitle: 'Her adımı sırayla açarak derste birlikte inceleyelim.',
    steps: rawSteps.slice(0, 5),
    highlightBox: plan?.kopruKurma
      ? shorten(plan.kopruKurma, 175)
      : 'Her adımı sırayla tamamlamak hataları erken fark etmeni sağlar.',
  };

  // Slayt 4: Etkileşimli Kavram Kartları (Tıkla-Çevir)
  const cards =
    keyTerms.length >= 3
      ? keyTerms.slice(0, 6).map((t) => ({
          front: t.term,
          back: t.definition,
        }))
      : [
          {
            front: topic.title,
            back: topic.summary || `${topic.title} konusunun temel ilke ve uygulamalarını kapsar.`,
          },
          {
            front: 'Bilinçli Kullanım',
            back: 'Teknolojiyi amaçlı, güvenli, etik kurallara uygun ve verimli biçimde kullanmaktır.',
          },
          {
            front: 'Sistematik Yaklaşım',
            back: 'Bir işi veya problemi mantıklı, düzenli ve kontrol edilebilir adımlara bölerek çözmektir.',
          },
          {
            front: 'Değerlendirme',
            back: 'Oluşturulan ürünün veya çözümün doğruluğunu, eksiklerini ve geliştirilecek yönlerini incelemektir.',
          },
        ];

  const slide4: PresentationSlide = {
    id: `slide-${topic.id}-4`,
    kind: 'flipcards',
    tag: 'Etkileşimli Kartlar',
    title: 'Kavram Kartlarını Çevir ve Keşfet',
    subtitle: 'Kartların üzerine tıklayarak kavramların anlamlarını açabilir, sınıfça tahmin oyunu oynayabilirsiniz.',
    cards,
    highlightBox: 'Akıllı Tahta Önerisi: Kartı çevirmeden önce sınıftan tanım tahmini alın.',
  };

  // Slayt 5: Gerçek Hayat Senaryosu & Sınıf Tartışması
  const slide5: PresentationSlide = {
    id: `slide-${topic.id}-5`,
    kind: 'example',
    tag: 'Günlük Hayat Bağlantısı',
    title: 'Gerçek Hayattan Örnek ve Tartışma',
    subtitle:
      study?.realLifeExample ??
      plan?.kopruKurma ??
      `${topic.title} konusunda öğrendiklerimiz okulda, evde ve çevrim içi ortamlarda doğru kararlar almamızı kolaylaştırır.`,
    bullets: [
      `Bu senaryoda ${topic.title.toLocaleLowerCase('tr-TR')} bilgimizi hangi adımda kullanmalıyız?`,
      'Aynı durumla sen karşılaşsaydın farklı olarak neye dikkat ederdin?',
      values.length > 0
        ? `Bu olayda "${values[0]}" değerini davranışımıza nasıl yansıtabiliriz?`
        : 'Bu konuda arkadaşlarına önereceğin en önemli kural ne olurdu?',
    ],
    highlightBox:
      plan?.zenginlestirme
        ? `Derinleştirme Fikri: ${shorten(plan.zenginlestirme, 175)}`
        : 'Sınıf Tartışması: 2 dakika düşün, sıra arkadaşınla paylaş ve ortak fikrinizi sınıfa sun.',
    promptQuestion: 'Sınıf Tartışması: 2 dakika düşün, sıra arkadaşınla paylaş ve ortak fikrinizi sınıfa sun.',
  };

  // Slayt 6: Sunu İçi Hızlı Kontrol Sorusu
  const primaryTerm = keyTerms[0];
  const distractorTerms = keyTerms.slice(1, 4);
  const quickCheck =
    primaryTerm && distractorTerms.length >= 2
      ? {
          prompt: `Aşağıdaki açıklamalardan hangisi "${primaryTerm.term}" kavramını en doğru şekilde tanımlar?`,
          options: [
            shorten(primaryTerm.definition, 120),
            shorten(distractorTerms[0].definition, 120),
            shorten(distractorTerms[1].definition, 120),
            distractorTerms[2]
              ? shorten(distractorTerms[2].definition, 120)
              : 'Yalnızca donanım kablolarını birbirine bağlayan fiziksel parçadır.',
          ],
          correctIndex: 0,
          explanation: `Doğru cevap A seçeneğidir: ${primaryTerm.term}, ${primaryTerm.definition}`,
        }
      : {
          prompt: `"${topic.title}" konusunu uygularken aşağıdakilerden hangisi en doğru yaklaşımdır?`,
          options: [
            'Adımları planlayarak, güvenli ve kurallara uygun şekilde ilerlemek',
            'Hiç kontrol yapmadan ilk karşılaşılan seçeneği rastgele uygulamak',
            'Temel kavramları incelemeden doğrudan sonuca atlamak',
            'Oluşan hataları görmezden gelerek çalışmayı yarım bırakmak',
          ],
          correctIndex: 0,
          explanation: `${topic.title} konusunda planlı, bilinçli ve kontrollü ilerlemek hem doğruluğu hem güvenliği artırır.`,
        };

  // Doğru cevabın yerini deterministik olarak konuya göre dağıt (hep A olmasın)
  const seedHash = topic.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const targetIdx = seedHash % quickCheck.options.length;
  const shuffledOptions = [...quickCheck.options];
  const [correctOpt] = shuffledOptions.splice(quickCheck.correctIndex, 1);
  shuffledOptions.splice(targetIdx, 0, correctOpt);
  const letters = ['A', 'B', 'C', 'D'];

  const slide6: PresentationSlide = {
    id: `slide-${topic.id}-6`,
    kind: 'quickcheck',
    tag: 'Hızlı Kontrol',
    title: 'Anladık mı? Kendini Test Et',
    subtitle: 'Doğru seçeneğe tıkla ve anında geri bildirim al.',
    quickCheck: {
      question: quickCheck.prompt,
      options: shuffledOptions,
      correctIndex: targetIdx,
      explanation: `Doğru seçenek ${letters[targetIdx]}: ${
        primaryTerm
          ? `${primaryTerm.term} — ${primaryTerm.definition}`
          : 'Planlı, güvenli ve kavramlara dayalı uygulama her zaman en sağlıklı sonucu verir.'
      }`,
    },
  };

  // Slayt 7: Dersin Özeti ve Çıkış Kartı
  const summaryPoints: string[] = [];
  if (study?.summaryNote) {
    summaryPoints.push(study.summaryNote);
  }
  for (const sec of sections.slice(0, 3)) {
    if (sec.keyPoints?.[0]) {
      summaryPoints.push(`${sec.heading}: ${sec.keyPoints[0]}`);
    } else if (sec.paragraphs?.[0]) {
      summaryPoints.push(`${sec.heading}: ${shorten(firstSentence(sec.paragraphs[0]), 145)}`);
    }
  }
  if (summaryPoints.length < 3) {
    summaryPoints.push(
      `${topic.title} konusunun temel kavramlarını ve kullanım ilkelerini öğrendik.`,
      'Sırada etkileşimli etkinlikler, haftalık ders notu ve çok yönlü değerlendirme var.',
    );
  }

  const slide7: PresentationSlide = {
    id: `slide-${topic.id}-7`,
    kind: 'summary',
    tag: 'Ders Özeti',
    title: 'Bugün Neler Öğrendik?',
    subtitle: 'Dersi kapatmadan önce temel kazanımları birlikte hatırlayalım.',
    bullets: summaryPoints.slice(0, 4),
    highlightBox:
      'Sonraki Adım: "Ders Notları" sekmesinden haftanın özetini defterine geçirebilir, "Değerlendirme" sekmesinde bilgilerini ölçebilirsin.',
  };

  return [slide1, slide2, slide3, slide4, slide5, slide6, slide7];
}

/**
 * Her hafta için indirilebilir / yazdırılabilir düzenli öğrenci ders notu oluşturur.
 */
export function buildLectureNoteForTopic(
  topic: Topic,
  plan?: LessonPlan,
  study?: StudyContent,
): LectureNote {
  const sections = study?.sections ?? [];
  const keyTerms = study?.keyTerms ?? [];
  const outcomes = plan?.ogrenmeCiktilari ?? [];

  const quickSummary =
    study?.summaryNote ||
    study?.intro ||
    topic.summary ||
    `${topic.title} haftasında temel kavramlar, günlük yaşam örnekleri ve güvenli uygulama adımları işlenmektedir.`;

  const bulletNotes: string[] = [];
  for (const sec of sections) {
    if (sec.keyPoints && sec.keyPoints.length > 0) {
      for (const kp of sec.keyPoints.slice(0, 2)) {
        bulletNotes.push(`${sec.heading}: ${kp}`);
      }
    } else if (sec.paragraphs && sec.paragraphs.length > 0) {
      bulletNotes.push(`${sec.heading}: ${shorten(firstSentence(sec.paragraphs[0]), 165)}`);
    }
  }
  if (outcomes.length > 0 && bulletNotes.length < 6) {
    bulletNotes.push(`Temel Hedef: ${outcomes[0]}`);
  }
  if (study?.realLifeExample && bulletNotes.length < 7) {
    bulletNotes.push(`Günlük Hayat Örneği: ${shorten(firstSentence(study.realLifeExample), 165)}`);
  }
  if (bulletNotes.length < 4) {
    bulletNotes.push(
      `${topic.title} konusundaki temel kavramları doğru anlamıyla kullanmalıyız.`,
      'Uygulama yaparken işlem basamaklarını sırayla takip etmek hataları azaltır.',
      'Dijital ortamlarda etik kurallara, gizliliğe ve güvenliğe her zaman özen göstermeliyiz.',
      'Öğrendiklerimizi günlük hayattaki problemlere uygulayarak kalıcı hâle getirmeliyiz.',
    );
  }

  const keyTable =
    keyTerms.length > 0
      ? keyTerms.map((t) => ({ concept: t.term, explanation: t.definition }))
      : [
          {
            concept: topic.title,
            explanation:
              topic.summary || 'Haftanın temel konusu ve uygulama alanıdır.',
          },
          {
            concept: 'Planlı Uygulama',
            explanation: 'Görevleri adım adım sıralayarak düzenli biçimde gerçekleştirmektir.',
          },
          {
            concept: 'Dijital Sorumluluk',
            explanation: 'Teknolojiyi güvenli, etik ve bilinçli biçimde kullanma alışkanlığıdır.',
          },
        ];

  const examTips: string[] = [];
  if (keyTerms.length >= 2) {
    examTips.push(
      `"${keyTerms[0].term}" ile "${keyTerms[1].term}" kavramlarının arasındaki farkı mutlaka karşılaştırarak tekrar et.`,
    );
  }
  if (sections[0]?.heading) {
    examTips.push(
      `"${sections[0].heading}" başlığındaki temel örnekleri kendi cümlelerinle açıklayabilmeye çalış.`,
    );
  }
  examTips.push(
    `Ders kitabının ${topic.pageNumber}. sayfasındaki görselleri ve etkinlik yönergelerini sınav öncesinde gözden geçir.`,
  );
  if (plan?.degerler && plan.degerler.length > 0) {
    examTips.push(
      `Bu konuda öne çıkan "${plan.degerler[0]}" değerinin günlük dijital alışkanlıklara nasıl yansıdığını örnekleyebil.`,
    );
  }

  const homeworkPrompt =
    plan?.zenginlestirme
      ? `Evde Pekiştirme: ${shorten(plan.zenginlestirme, 210)}`
      : `Evde Pekiştirme: "${topic.title}" konusuyla ilgili günlük hayatında karşılaştığın 2 somut örneği defterine yaz ve gelecek derste arkadaşlarınla paylaş.`;

  return {
    id: `note-${topic.id}`,
    topicId: topic.id,
    quickSummary,
    bulletNotes: bulletNotes.slice(0, 7),
    keyTable,
    examTips: examTips.slice(0, 4),
    homeworkPrompt,
  };
}

/**
 * Her konu için Eşleştirme, Boşluk Doldurma ve Kısa Cevaplı Açık Uçlu Sorular üretir.
 */
export function buildExtraEvaluationItemsForTopic(
  topic: Topic,
  plan?: LessonPlan,
  study?: StudyContent,
): {
  matchingItems: MatchingPair[];
  fillBlankItems: FillBlankItem[];
  shortAnswerItems: ShortAnswerItem[];
} {
  const keyTerms = study?.keyTerms ?? [];
  const sections = study?.sections ?? [];

  // 1. Eşleştirme (4-5 çift)
  const matchingItems: MatchingPair[] = keyTerms.slice(0, 5).map((kt, idx) => ({
    id: `match-${topic.id}-${idx + 1}`,
    left: kt.term,
    right: shorten(kt.definition, 145),
  }));

  if (matchingItems.length < 4) {
    const fallbackPairs: Array<{ left: string; right: string }> = [
      {
        left: topic.title,
        right: shorten(
          topic.summary || `${topic.title} haftasının temel öğrenme alanıdır.`,
          140,
        ),
      },
      {
        left: 'Dijital Güvenlik',
        right: 'Kişisel verileri ve cihazları çevrim içi tehditlere karşı koruma önlemleridir.',
      },
      {
        left: 'Algoritmik Düşünme',
        right: 'Bir problemi mantıklı, sıralı ve tekrarlanabilir adımlara ayırarak çözmektir.',
      },
      {
        left: 'Bilinçli Teknoloji',
        right: 'Bilişim araçlarını amacına uygun, etik ve verimli biçimde kullanmaktır.',
      },
    ];
    for (const pair of fallbackPairs) {
      if (matchingItems.length >= 4) break;
      if (!matchingItems.some((m) => normalizeTurkish(m.left) === normalizeTurkish(pair.left))) {
        matchingItems.push({
          id: `match-${topic.id}-${matchingItems.length + 1}`,
          left: pair.left,
          right: pair.right,
        });
      }
    }
  }

  // 2. Boşluk Doldurma (3-4 cümle, kavram bankası uyumlu)
  const fillBlankItems: FillBlankItem[] = [];
  const usableTerms = keyTerms.filter(
    (kt) => kt.term.trim().length >= 2 && kt.term.trim().length <= 36,
  );

  usableTerms.slice(0, 4).forEach((kt, idx) => {
    const cleanDef = kt.definition.trim().replace(/\.$/, '');
    const lowerFirst =
      cleanDef.length > 0
        ? cleanDef[0].toLocaleLowerCase('tr-TR') + cleanDef.slice(1)
        : cleanDef;

    // Tanım metninin içinde terim geçiyorsa onu çıkarıp cümleyi doğal yap
    const escaped = kt.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const defHasTerm = new RegExp(escaped, 'i').test(cleanDef);

    if (defHasTerm) {
      const parts = cleanDef.split(new RegExp(escaped, 'i'));
      fillBlankItems.push({
        id: `fill-${topic.id}-${idx + 1}`,
        sentenceBefore: parts[0].trim(),
        sentenceAfter: `${parts.slice(1).join(kt.term).trim()}.`,
        answer: kt.term,
        acceptedAnswers: [kt.term],
        hint: `İlk harfi "${kt.term[0].toLocaleUpperCase('tr-TR')}", toplam ${kt.term.length} karakterden oluşur.`,
      });
    } else if (idx % 2 === 0) {
      fillBlankItems.push({
        id: `fill-${topic.id}-${idx + 1}`,
        sentenceBefore: `${shorten(cleanDef, 140)} kavramı`,
        sentenceAfter: 'olarak adlandırılır.',
        answer: kt.term,
        acceptedAnswers: [kt.term],
        hint: `İlk harfi "${kt.term[0].toLocaleUpperCase('tr-TR')}" olan temel bir konu kavramıdır.`,
      });
    } else {
      fillBlankItems.push({
        id: `fill-${topic.id}-${idx + 1}`,
        sentenceBefore: 'Bu derste öğrendiğimiz',
        sentenceAfter: `kavramı, kısaca ${shorten(lowerFirst, 130)} anlamına gelir.`,
        answer: kt.term,
        acceptedAnswers: [kt.term],
        hint: `Kelime bankasındaki "${kt.term[0].toLocaleUpperCase('tr-TR')}..." ile başlayan terimi incele.`,
      });
    }
  });

  if (fillBlankItems.length < 3) {
    const fallbacks: Omit<FillBlankItem, 'id'>[] = [
      {
        sentenceBefore: 'Dijital araçları kullanırken kişisel verilerimizi korumak için',
        sentenceAfter: 'kurallarına dikkat etmeliyiz.',
        answer: 'güvenlik',
        acceptedAnswers: ['güvenlik', 'siber güvenlik', 'dijital güvenlik'],
        hint: 'G harfi ile başlayan temel koruma kavramı.',
      },
      {
        sentenceBefore: 'Bir işi veya problemi en kısa ve doğru yoldan çözmek için oluşturulan sıralı adımlara',
        sentenceAfter: 'denir.',
        answer: 'algoritma',
        acceptedAnswers: ['algoritma'],
        hint: 'A harfi ile başlar.',
      },
      {
        sentenceBefore: 'İnternette ve dijital ortamda başkalarının haklarına ve emeğine saygı göstermeye bilişim',
        sentenceAfter: 'denir.',
        answer: 'etiği',
        acceptedAnswers: ['etiği', 'etik'],
        hint: 'E harfi ile başlar.',
      },
    ];
    for (const fb of fallbacks) {
      if (fillBlankItems.length >= 3) break;
      fillBlankItems.push({
        id: `fill-${topic.id}-${fillBlankItems.length + 1}`,
        ...fb,
      });
    }
  }

  // 3. Kısa Cevaplı Açık Uçlu Sorular (3 soru)
  const term1 = keyTerms[0];
  const term2 = keyTerms[1];
  const sec1 = sections[0];
  const shortAnswerItems: ShortAnswerItem[] = [
    {
      id: `short-${topic.id}-1`,
      question: term1
        ? `"${term1.term}" kavramını kendi cümlelerinle kısaca açıkla ve bu konuyla bağlantısını belirt.`
        : `"${topic.title}" konusunun temel amacını kendi cümlelerinle 1-2 cümlede açıkla.`,
      sampleAnswer: term1
        ? `${term1.term}: ${term1.definition}`
        : study?.summaryNote || topic.summary || `${topic.title}, bilişim araçlarını bilinçli ve etkili kullanmamızı sağlar.`,
      expectedKeywords: extractKeywords(
        term1
          ? `${term1.term} ${term1.definition}`
          : `${topic.title} ${study?.summaryNote ?? topic.summary}`,
        5,
      ),
      guidance: 'Kavramın ne işe yaradığını ve hangi durumda kullanıldığını belirtmeye çalış.',
    },
    {
      id: `short-${topic.id}-2`,
      question: `"${topic.title}" konusunda öğrendiklerini günlük hayatında veya okul çalışmalarında nasıl kullanabilirsin? Somut bir örnek ver.`,
      sampleAnswer:
        study?.realLifeExample ||
        plan?.kopruKurma ||
        `${topic.title} konusundaki bilgileri ders projelerimi düzenli hazırlarken, güvenli ve doğru dijital seçimler yaparken kullanabilirim.`,
      expectedKeywords: extractKeywords(
        `${study?.realLifeExample ?? ''} ${topic.title} ${sec1?.heading ?? ''} örnek kullanım`,
        5,
      ),
      guidance: 'Evde, okulda ya da bilgisayar başında yaşadığın gerçek bir durumu örnek olarak yazabilirsin.',
    },
    {
      id: `short-${topic.id}-3`,
      question: term2
        ? `"${term2.term}" konusunda dikkat edilmesi gereken en önemli nokta nedir? Kısaca yaz.`
        : `"${topic.title}" uygulaması yaparken hata yapmamak veya güvenliği korumak için nelere dikkat etmelisin?`,
      sampleAnswer: term2
        ? `${term2.term} açısından en önemli nokta şudur: ${term2.definition}`
        : study?.summaryNote ||
          'Adımları sırayla izlemek, güvenilir araçlar seçmek ve sonucu kontrol etmek gerekir.',
      expectedKeywords: extractKeywords(
        term2
          ? `${term2.term} ${term2.definition}`
          : `${study?.summaryNote ?? ''} dikkat kontrol güvenli düzenli`,
        5,
      ),
      guidance: 'En az bir temel kuralı veya dikkat edilecek adımı gerekçesiyle yaz.',
    },
  ];

  return {
    matchingItems,
    fillBlankItems,
    shortAnswerItems,
  };
}
