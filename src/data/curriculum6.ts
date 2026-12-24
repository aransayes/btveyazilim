import type {
  Activity,
  Evaluation,
  LectureNote,
  LessonPlan,
  StudyContent,
  Theme,
  Topic,
} from '../types/database';
import type { GradeCurriculumBundle } from './curriculum5';
import {
  buildExtraEvaluationItemsForTopic,
  buildLectureNoteForTopic,
  buildPresentationSlidesForTopic,
} from './curriculumEnricher';

interface RawTopic6 {
  id: string;
  themeId: string;
  order: number;
  weekNumber: number;
  weekLabel: string;
  pageNumber: string;
  title: string;
  summary: string;
  alanBecerileri: string[];
  kavramsalBeceriler: string[];
  egilimler: string[];
  sdb: string[];
  degerler: string[];
  okuryazarlik: string[];
  ogrenmeCiktilari: string[];
  temelKabuller: string;
  onDegerlendirme: string;
  kopruKurma: string;
  hour1Steps: string[];
  hour2Steps: string[];
  zenginlestirme: string;
  destekleme: string;
  ogretmenYansitmalari: string;
  intro: string;
  section1Heading: string;
  section1Body: string[];
  section1Points: string[];
  section2Heading: string;
  section2Body: string[];
  section2Points: string[];
  keyTerms: { term: string; definition: string }[];
  realLifeExample: string;
  summaryNote: string;
  mainActivity: {
    title: string;
    type: string;
    duration: string;
    materials: string[];
    steps: string[];
    expectedOutput: string;
  };
  extraActivity: {
    title: string;
    type: string;
    duration: string;
    materials: string[];
    steps: string[];
    expectedOutput: string;
  };
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  extraAssessment: {
    title: string;
    type: string;
    taskDescription: string;
    rubricCriteria: string[];
  };
}

const GRADE6_THEMES: Theme[] = [
  {
    id: 'g6-t1',
    gradeId: 'grade-6',
    order: 1,
    title: '1. TEMA: BİLİŞİM TEKNOLOJİLERİNİN HAYATIMIZDAKİ YERİ',
    pageNumber: '08',
    accentColor: '#0284C7',
    description:
      'Yenilikçi bilişim teknolojilerini tanıma, günlük yaşamdaki dönüşümleri inceleme ve geleceğin bilişim trendlerini öngörme.',
  },
  {
    id: 'g6-t2',
    gradeId: 'grade-6',
    order: 2,
    title: '2. TEMA: DİJİTAL ÜRÜN TASARIMI VE GELİŞTİRME',
    pageNumber: '25',
    accentColor: '#059669',
    description:
      'Tablolama programları ile veri düzenleme-hesaplama, ses ve video dosyaları için senaryo ve kurgu oluşturma süreçleri.',
  },
  {
    id: 'g6-t3',
    gradeId: 'grade-6',
    order: 3,
    title: '3. TEMA: BİLGİSAYAR AĞLARI VE İLETİŞİM',
    pageNumber: '68',
    accentColor: '#7C3AED',
    description:
      'İletişim teknolojileri çeşitleri, internette ileri düzey arama operatörleri ve etkileşimli web araçlarıyla iş birliği.',
  },
  {
    id: 'g6-t4',
    gradeId: 'grade-6',
    order: 4,
    title: '4. TEMA: BİLİŞİM ETİĞİ VE SİBER GÜVENLİK',
    pageNumber: '89',
    accentColor: '#DB2777',
    description:
      'Bilişim etiği ilkeleri, telif hakkı bilinci, güvenli siber ortam stratejileri ve dijital lisans türlerini ayırt etme.',
  },
  {
    id: 'g6-t5',
    gradeId: 'grade-6',
    order: 5,
    title: '5. TEMA: YAPAY ZEKÂ',
    pageNumber: '111',
    accentColor: '#D97706',
    description:
      'Yapay zekâda verinin rolünü kavrama, güncel yapay zekâ araçlarını tanıma ve öğrenci düzeyinde model geliştirme.',
  },
  {
    id: 'g6-t6',
    gradeId: 'grade-6',
    order: 6,
    title: '6. TEMA: YAZILIM TASARIMI VE PROGRAMLAMA',
    pageNumber: '158',
    accentColor: '#0F4C81',
    description:
      'Blok tabanlı programlama ortamına giriş, değişken-koşul-döngü ile yazılım tasarlama ve yapay zekâ destekli ürün sunumu.',
  },
];

const RAW_GRADE6_TOPICS: RawTopic6[] = [
  {
    id: 'g6-w1',
    themeId: 'g6-t1',
    order: 1,
    weekNumber: 1,
    weekLabel: '1. Hafta',
    pageNumber: '11',
    title: 'YENİLİKÇİ BİLİŞİM TEKNOLOJİLERİ',
    summary:
      'Giyilebilir teknolojiler, nesnelerin interneti (IoT), artırılmış gerçeklik ve akıllı sistemlerin günlük hayata etkilerini inceler.',
    alanBecerileri: [
      'BTYAB1.1 Bilişim Teknolojilerini Sınıflandırma',
      'BTYAB1.2 Bilişim Teknolojileri ile Çalışma',
    ],
    kavramsalBeceriler: ['KB2.5 Sınıflandırma', 'KB2.7 Karşılaştırma', 'KB2.8 Sorgulama'],
    egilimler: ['E1.1 Merak', 'E3.4 Gerçeği Arama', 'E3.5 Açık Fikirlilik'],
    sdb: ['SDB2.1 İletişim', 'SDB2.3 Sosyal Farkındalık'],
    degerler: ['D3 Çalışkanlık', 'D5 Duyarlılık', 'D16 Sorumluluk'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık', 'OB8 Sürdürülebilirlik Okuryazarlığı'],
    ogrenmeCiktilari: [
      'BTY.6.1.1. Yenilikçi bilişim teknolojilerini kullanım alanlarına göre sınıflandırabilme.',
      'BTY.6.1.2. Yenilikçi teknolojilerin bireysel ve toplumsal yaşama katkılarını sorgulayabilme.',
    ],
    temelKabuller:
      'Öğrencilerin 5. sınıftan temel donanım, yazılım ve günlük bilişim cihazları hakkında ön bilgiye sahip olduğu kabul edilir.',
    onDegerlendirme:
      'Akıllı saat, akıllı ev termostatı, otonom süpürge ve VR gözlüğü görselleri akıllı tahtada gösterilerek öğrencilerin hangilerini deneyimlediği yoklanır.',
    kopruKurma:
      '“Eski telefonlar ile bugünkü akıllı saatler arasındaki fark nedir? Evinizdeki eşyalar internete bağlansa hayatınız nasıl değişirdi?” sorusuyla bağ kurulur.',
    hour1Steps: [
      'Giriş (10 dk): Yenilikçi teknoloji kavramı ve günümüzde hızla yaygınlaşan 5 temel alan (IoT, Giyilebilir Teknoloji, AR/VR, Bulut Bilişim, Robotik) etkileşimli slaytla tanıtılır.',
      'Keşif ve Sınıflandırma (20 dk): Öğrenciler sağlık, tarım, ulaşım, eğitim ve ev yaşamı başlıkları altında yenilikçi teknolojileri eşleştirir.',
      'Tartışma (10 dk): “Hangi yenilikçi teknoloji çevremizdeki bir sorunu çözebilir?” sorusu üzerine beyin fırtınası yapılır.',
    ],
    hour2Steps: [
      'Uygulamalı Atölye (25 dk): Gruplar “Akıllı Okul İçin Yenilikçi Çözüm” kartı tasarlar (sensör, veri, çıktı ve fayda basamaklarıyla).',
      'Paylaşım ve Geri Bildirim (10 dk): Gruplar tasarımlarını 1’er dakikalık sunumla sınıfa tanıtır.',
      'Özet ve Kapanış (5 dk): Teknolojide yenilikçilik ve sorumlu kullanım vurgulanır.',
    ],
    zenginlestirme:
      'İleri düzey öğrenciler kendi belirledikleri bir meslek dalında (ör. akıllı tarım veya teletıp) IoT sensör ağı akış şeması çizer.',
    destekleme:
      'Görsel eşleştirme kartları ve kısa tanım ipuçları ile teknoloji-alan eşleştirmesi adım adım desteklenir.',
    ogretmenYansitmalari:
      'Öğrencilerin yalnızca tüketici cihazları değil sağlık ve çevre odaklı yenilikçi teknolojileri de fark etmeleri gözlemlenir.',
    intro:
      'Yenilikçi bilişim teknolojileri, hayatımızı kolaylaştıran, zaman ve enerji tasarrufu sağlayan ve daha önce mümkün olmayan çözümler üreten modern sistemlerdir.',
    section1Heading: 'Öne Çıkan Yenilikçi Teknoloji Alanları',
    section1Body: [
      'Geleneksel masaüstü bilgisayarların ötesinde artık sensörler, internet bağlantısı ve yazılımlar günlük eşyalarımızın içine yerleşmiştir.',
      'Nesnelerin İnterneti (IoT), akıllı bileklikler, artırılmış gerçeklik (AR) ve sanal gerçeklik (VR) bu dönüşümün temel taşlarıdır.',
    ],
    section1Points: [
      'Nesnelerin İnterneti (IoT): İnternete bağlanıp veri paylaşabilen akıllı ev, sulama ve trafik sistemleri.',
      'Giyilebilir Teknolojiler: Nabız, adım ve uyku takibi yapan akıllı saat ve sağlık bantları.',
      'Artırılmış ve Sanal Gerçeklik (AR/VR): Gerçek dünyaya dijital katman ekleyen veya tamamen sanal ortam sunan uygulamalar.',
      'Bulut Bilişim: Verileri ve uygulamaları internet üzerindeki güvenli sunucularda saklama ve her yerden erişme.',
    ],
    section2Heading: 'Yenilikçi Teknolojilerin Kullanım Alanları',
    section2Body: [
      'Bu teknolojiler yalnızca eğlence için değil; sağlıkta erken tanı, tarımda su tasarrufu, ulaşımda güvenlik ve eğitimde görselleştirme için kullanılır.',
      'Türkiye’de yerli mühendislik projeleri, akıllı şehir uygulamaları ve insansız sistemler bu alanda güçlü örnekler sunar.',
    ],
    section2Points: [
      'Sağlık: Uzaktan hasta takibi, 3B yazıcı ile protez üretimi.',
      'Tarım: Toprak nemini ölçerek yalnızca gerektiğinde çalışan akıllı sulama sistemleri.',
      'Eğitim: Artırılmış gerçeklik ile insan vücudu veya güneş sistemini 3 boyutlu inceleme.',
    ],
    keyTerms: [
      { term: 'IoT (Nesnelerin İnterneti)', definition: 'Cihazların sensörler aracılığıyla internete bağlanarak veri alışverişi yapmasıdır.' },
      { term: 'Artırılmış Gerçeklik (AR)', definition: 'Gerçek dünya görüntüsünün üzerine dijital nesne veya bilgi ekleyen teknolojidir.' },
      { term: 'Giyilebilir Teknoloji', definition: 'Vücuda takılabilen ve sensörlerle veri toplayan akıllı cihazlardır.' },
      { term: 'Bulut Bilişim', definition: 'Dosya ve yazılımların internet sunucularında barındırılıp uzaktan kullanılmasıdır.' },
    ],
    realLifeExample:
      'Bir çiftçinin tarlasındaki nem sensörü toprağın kuruduğunu algıladığında cep telefonuna bildirim gönderir ve sulama vanası otomatik açılır.',
    summaryNote:
      'Yenilikçi bilişim teknolojileri doğru amaçla kullanıldığında hem bireysel yaşamı kolaylaştırır hem de sürdürülebilir bir dünya kurmamıza yardımcı olur.',
    mainActivity: {
      title: 'Akıllı Okul Çözüm Kartı Tasarımı',
      type: 'Grup Çalışması ve Tasarım',
      duration: '25 Dakika',
      materials: ['A4 çalışma kâğıdı veya akıllı tahta şablonu', 'Renkli kalemler'],
      steps: [
        '3-4 kişilik gruplar oluşturun ve okulda yaşanan bir sorunu belirleyin (ör. gereksiz yanan koridor ışıkları, kütüphane kitap takibi).',
        'Bu sorunu çözecek yenilikçi teknolojiyi seçin (IoT sensör, AR rehber, bulut sistemi vb.).',
        'Sistemin girdisini (ne algılıyor?), işlemini (ne karar veriyor?) ve çıktısını (ne yapıyor?) kart üzerine çizin.',
        'Sürdürülebilirlik ve gizlilik açısından bir önlem ekleyin.',
      ],
      expectedOutput: 'Okul yaşamını iyileştiren, sensör-veri-çıktı mantığı net bir yenilikçi teknoloji tasarım kartı.',
    },
    extraActivity: {
      title: 'Evimizdeki Gizli Sensörler Avı',
      type: 'Bireysel Gözlem',
      duration: '15 Dakika',
      materials: ['Defter', 'Kalem'],
      steps: [
        'Evde veya okulda bulunan en az 5 akıllı ya da sensörlü cihazı listeleyin.',
        'Her cihazın hangi veriyi algıladığını (ısı, hareket, ışık, ses) yanına yazın.',
        'Bir sonraki derste en ilginç örneği sınıfla paylaşın.',
      ],
      expectedOutput: 'Günlük yaşamda kullanılan sensör ve akıllı cihazları sınıflandıran gözlem listesi.',
    },
    questions: [
      {
        question: 'Topraktaki nem oranını ölçerek internete veri gönderen ve sulamayı otomatik başlatan sistem hangi teknolojiye örnektir?',
        options: ['Sanal Gerçeklik (VR)', 'Nesnelerin İnterneti (IoT)', 'Kelime İşlemci', 'Ses Düzenleyici'],
        correctIndex: 1,
        explanation: 'Sensörlerle veri toplayıp internet üzerinden iletişim kuran cihazlar Nesnelerin İnterneti (IoT) kapsamındadır.',
      },
      {
        question: 'Aşağıdakilerden hangisi giyilebilir teknolojiye örnek gösterilebilir?',
        options: ['Masaüstü bilgisayar', 'Nabız ölçen akıllı saat', 'Lazer yazıcı', 'Projeksiyon cihazı'],
        correctIndex: 1,
        explanation: 'Akıllı saatler vücuda takılarak sağlık ve hareket verileri toplayan giyilebilir teknolojilerdir.',
      },
      {
        question: 'Gerçek sınıf ortamını telefon kamerasından görürken masanın üzerinde 3 boyutlu gezegen modeli görmek hangi teknolojidir?',
        options: ['Artırılmış Gerçeklik (AR)', 'Bulut Depolama', 'Tablolama', 'E-posta'],
        correctIndex: 0,
        explanation: 'Artırılmış gerçeklik, gerçek dünya görüntüsünün üzerine dijital nesneler ekler.',
      },
    ],
    extraAssessment: {
      title: 'Yenilikçi Teknoloji Araştırma Posteri',
      type: 'Performans Görevi',
      taskDescription:
        'Sağlık, çevre veya eğitim alanında kullanılan bir yenilikçi bilişim teknolojisini seçerek avantajlarını, dikkat edilmesi gereken risklerini ve çalışma mantığını özetleyen tek sayfalık dijital veya kâğıt poster hazırlayınız.',
      rubricCriteria: [
        'Seçilen teknoloji doğru sınıflandırılmıştır.',
        'Günlük yaşam veya toplumsal faydası somut örnekle açıklanmıştır.',
        'Gizlilik, güvenlik veya çevre etkisine değinilmiştir.',
        'Görsel düzen ve Türkçe yazım kuralları özenlidir.',
      ],
    },
  },
  {
    id: 'g6-w2',
    themeId: 'g6-t1',
    order: 2,
    weekNumber: 2,
    weekLabel: '2. Hafta',
    pageNumber: '16',
    title: 'BİLİŞİM TEKNOLOJİLERİNİN GELECEĞİ',
    summary:
      'Geleceğin mesleklerini, yeşil bilişimi, otonom sistemleri ve yapay zekâ çağında insan becerilerinin önemini değerlendirir.',
    alanBecerileri: ['BTYAB1.1 Bilişim Teknolojilerini Sınıflandırma', 'BTYAB2.2 Soyutlama'],
    kavramsalBeceriler: ['KB2.12 Mevcut Veriye Dayalı Tahmin Etme', 'KB3.3 Eleştirel Düşünme'],
    egilimler: ['E1.1 Merak', 'E3.3 Yaratıcılık', 'E3.10 Eleştirel Bakma'],
    sdb: ['SDB1.1 Kendini Tanıma', 'SDB3.1 Uyum'],
    degerler: ['D3 Çalışkanlık', 'D16 Sorumluluk', 'D19 Vatanseverlik'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık', 'OB8 Sürdürülebilirlik Okuryazarlığı'],
    ogrenmeCiktilari: [
      'BTY.6.1.3. Bilişim teknolojilerindeki değişimi inceleyerek geleceğe yönelik öngörülerde bulunabilme.',
      'BTY.6.1.4. Geleceğin mesleklerinde dijital yetkinliklerin ve etik değerlerin rolünü açıklayabilme.',
    ],
    temelKabuller: 'Öğrenciler yenilikçi teknolojilerin temel türlerini ve günlük kullanım örneklerini bilir.',
    onDegerlendirme: '“20 yıl önce hangi meslekler yoktu, 20 yıl sonra hangi yeni meslekler ortaya çıkabilir?” sorusuyla hızlı anket yapılır.',
    kopruKurma: 'Telefonun tuşludan akıllıya geçişi üzerinden gelecekte ulaşım, sağlık ve eğitimin nasıl dönüşebileceği konuşulur.',
    hour1Steps: [
      'Zaman Çizelgesi (15 dk): Bilgisayarların oda büyüklüğünden cebe sığmasına kadar geçirdiği evrim özetlenir.',
      'Gelecek Trendleri (15 dk): Otonom araçlar, kuantum bilgisayarlar, yeşil bilişim ve geleceğin meslekleri (veri analisti, siber güvenlik uzmanı, robotik tasarımcısı, YZ etik uzmanı) incelenir.',
      'Sorgulama (10 dk): “Teknoloji ne kadar gelişirse gelişsin insanın hangi özellikleri vazgeçilmez kalır?” tartışması yürütülür.',
    ],
    hour2Steps: [
      'Tasarım Atölyesi (25 dk): Öğrenciler “2040 Yılından Bir Gün” gazete manşeti veya meslek kartı oluşturur.',
      'Sunum ve Yansıtma (15 dk): Seçilen meslekler için bugün hangi becerilerin geliştirilmesi gerektiği özetlenir.',
    ],
    zenginlestirme: 'Yeşil bilişim ve e-atık yönetimi üzerine okul geneli farkındalık önerisi hazırlanır.',
    destekleme: 'Geleceğin meslekleri bilgi kartları üzerinden eşleştirme yapılarak öğrencilerin kendi ilgi alanlarıyla bağ kurması sağlanır.',
    ogretmenYansitmalari: 'Öğrencilerin teknolojiye yalnızca hayranlık değil, eleştirel ve üretici bir bakış geliştirmesi izlenir.',
    intro:
      'Bilişim teknolojileri her geçen yıl daha hızlı, daha küçük ve daha akıllı hâle geliyor. Geleceğe hazırlanmak için yalnızca teknoloji kullanıcısı değil, aynı zamanda üreticisi olmak gerekir.',
    section1Heading: 'Geleceği Şekillendiren Teknolojiler',
    section1Body: [
      'Yakın gelecekte otonom (kendi kendine hareket eden) ulaşım sistemleri, akıllı enerji şebekeleri ve kişiselleştirilmiş sağlık teknolojileri yaygınlaşacaktır.',
      'Aynı zamanda veri merkezlerinin enerji tüketimini azaltan “Yeşil Bilişim” yaklaşımı gezegenimiz için kritik önem taşır.',
    ],
    section1Points: [
      'Otonom Sistemler: Çevresini sensörlerle algılayıp güvenli rota oluşturan araç ve robotlar.',
      'Yeşil Bilişim: Az enerji tüketen, geri dönüştürülebilir ve çevre dostu donanım-yazılım tasarımları.',
      'Kuantum Bilişim: Çok karmaşık bilimsel ve tıbbi hesaplamaları hızlandırmayı hedefleyen yeni nesil işlem sistemleri.',
    ],
    section2Heading: 'Geleceğin Meslekleri ve İnsan Becerileri',
    section2Body: [
      'Tekrarlayan işler otomasyona geçerken yaratıcılık, empati, etik karar verme, problem çözme ve veri okuryazarlığı gerektiren meslekler değer kazanmaktadır.',
      'Hangi mesleği seçersek seçelim bilişim becerileri o mesleğin ayrılmaz bir parçası olacaktır.',
    ],
    section2Points: [
      'Siber Güvenlik Uzmanı, Veri Bilimcisi, 3B Tasarım Mühendisi, Yapay Zekâ Eğitmeni.',
      'İnsanı öne çıkaran beceriler: Merak, eleştirel düşünme, ekip çalışması, ahlaki sorumluluk.',
    ],
    keyTerms: [
      { term: 'Yeşil Bilişim', definition: 'Bilişim araçlarının çevreye zararını ve enerji tüketimini en aza indiren üretim ve kullanım anlayışıdır.' },
      { term: 'Otonom Sistem', definition: 'İnsan müdahalesi olmadan sensör ve yazılımlarla karar verip hareket edebilen sistemdir.' },
      { term: 'E-Atık', definition: 'Kullanım ömrünü tamamlamış bilgisayar, telefon, pil ve elektronik cihaz atıklarıdır.' },
    ],
    realLifeExample:
      'Güneş enerjisiyle çalışan bir veri merkezi hem temiz enerji kullanır hem de eski donanımları geri dönüşüme kazandırarak yeşil bilişime katkı sağlar.',
    summaryNote:
      'Geleceğin dünyasında başarı, teknolojiyi bilinçli takip eden, üreten ve insani değerleri merkeze alan bireylerin olacaktır.',
    mainActivity: {
      title: '2040 Yılı Meslek Kartı Tasarımı',
      type: 'Bireysel Yaratıcı Çalışma',
      duration: '25 Dakika',
      materials: ['Kart şablonu', 'Kalem'],
      steps: [
        'Gelecekte yapmak istediğiniz veya yeni ortaya çıkacağını düşündüğünüz bir meslek seçin.',
        'Mesleğin adını, kullandığı bilişim araçlarını ve çözdüğü toplumsal sorunu yazın.',
        'Bu meslek için bugünden geliştirebileceğiniz 3 beceriyi listeleyin.',
      ],
      expectedOutput: 'Öğrencinin kariyer farkındalığını ve gelecek öngörüsünü yansıtan meslek kartı.',
    },
    extraActivity: {
      title: 'E-Atık Farkındalık Mini Anketi',
      type: 'Araştırma',
      duration: '15 Dakika',
      materials: ['Not defteri'],
      steps: [
        'Evdeki kullanılmayan eski şarj kablosu veya cihazların nasıl değerlendirildiğini ailenizle konuşun.',
        'Belediyelerin elektronik atık toplama noktalarını araştırıp 3 maddelik öneri yazın.',
      ],
      expectedOutput: 'E-atık geri dönüşümüne yönelik 3 maddelik çevre dostu eylem planı.',
    },
    questions: [
      {
        question: 'Bilgisayar ve veri merkezlerinin enerji tüketimini azaltmayı, elektronik atıkları geri dönüştürmeyi hedefleyen yaklaşım hangisidir?',
        options: ['Yeşil Bilişim', 'Sanal Gerçeklik', 'Korsan Yazılım', 'Veri Madenciliği'],
        correctIndex: 0,
        explanation: 'Yeşil bilişim, teknolojinin doğaya ve enerji kaynaklarına etkisini en aza indirmeyi amaçlar.',
      },
      {
        question: 'Geleceğin mesleklerinde makinelerin yerine geçmekte zorlandığı en önemli insan becerilerinden biri hangisidir?',
        options: ['Aynı sayıyı bin kez toplamak', 'Empati kurmak ve etik karar vermek', 'Dosya kopyalamak', 'Veri depolamak'],
        correctIndex: 1,
        explanation: 'Empati, yaratıcılık ve ahlaki/etik muhakeme insanı geleceğin mesleklerinde vazgeçilmez kılar.',
      },
      {
        question: 'Kullanım ömrü biten eski bir telefonu normal çöpe atmak yerine ne yapmalıyız?',
        options: ['Suya atmalıyız', 'Elektronik atık (e-atık) geri dönüşüm kutusuna bırakmalıyız', 'Yakmalıyız', 'Toprağa gömmeliyiz'],
        correctIndex: 1,
        explanation: 'Elektronik cihazlardaki piller ve metaller doğaya zarar verir; e-atık noktalarına teslim edilmelidir.',
      },
    ],
    extraAssessment: {
      title: 'Gelecekten Mektup: 2040’ta Bir Günüm',
      type: 'Yansıtma Yazısı',
      taskDescription:
        '2040 yılında yaşayan bir birey olarak bir gününüzde kullandığınız yenilikçi teknolojileri, bu teknolojilerin çevre dostu yönlerini ve dijital dengenizi nasıl koruduğunuzu anlatan 150 kelimelik bir metin yazınız.',
      rubricCriteria: [
        'En az iki geleceğe yönelik bilişim teknolojisi doğru bağlamda kullanılmıştır.',
        'Teknolojinin çevre veya toplum yararına katkısı vurgulanmıştır.',
        'Dijital denge ve etik sorumluluk bilinci yer almaktadır.',
      ],
    },
  },
  {
    id: 'g6-w3',
    themeId: 'g6-t2',
    order: 3,
    weekNumber: 3,
    weekLabel: '3. Hafta',
    pageNumber: '29',
    title: 'TABLOLAMA PROGRAMLARINA GİRİŞ',
    summary:
      'Elektronik tablo (satır, sütun, hücre), temel formüller (TOPLA, ORTALAMA, MİN, MAK) ve grafik oluşturma becerilerini uygular.',
    alanBecerileri: ['BTYAB4.1 Tasarım Araç ve Yöntemlerinden Yararlanma', 'BTYAB5.2 Verileri Toplama ve Düzenleme'],
    kavramsalBeceriler: ['KB2.5 Sınıflandırma', 'KB2.13 Yapılandırma'],
    egilimler: ['E3.6 Analitiklik', 'E3.7 Sistematiklik'],
    sdb: ['SDB1.2 Kendini Düzenleme', 'SDB2.2 İş Birliği'],
    degerler: ['D3 Çalışkanlık', 'D17 Tasarruf'],
    okuryazarlik: ['OB3 Finansal Okuryazarlık', 'OB7 Veri Okuryazarlığı'],
    ogrenmeCiktilari: [
      'BTY.6.2.1. Tablolama programlarının arayüz bileşenlerini (hücre, satır, sütun, çalışma sayfası) tanıyabilme.',
      'BTY.6.2.2. Temel formül ve işlevlerle hesaplama yaparak verileri grafikle görselleştirebilme.',
    ],
    temelKabuller: 'Öğrenciler temel aritmetik işlemleri, tablo okuma becerisini ve klavye kullanımını bilir.',
    onDegerlendirme: '“Sınıfımızın 30 öğrencisinin aylık kitap okuma sayısını el ile toplamak mı kolaydır yoksa tablolama programıyla mı?” sorusu yöneltilir.',
    kopruKurma: 'Amiral battı oyunundaki B4, C7 koordinatları ile elektronik tablodaki hücre adresleri arasında analoji kurulur.',
    hour1Steps: [
      'Arayüz Tanıtımı (15 dk): LibreOffice Calc / Excel / Google E-Tablolar üzerinde satır (1,2,3), sütun (A,B,C), hücre adresi (B2) ve formül çubuğu gösterilir.',
      'Formül Mantığı (25 dk): Her formülün “=” işaretiyle başladığı vurgulanır. =TOPLA(B2:B6), =ORTALAMA(B2:B6), =MAK(B2:B6), =MİN(B2:B6) canlı uygulanır.',
    ],
    hour2Steps: [
      'Uygulama: Harçlık ve Kitap Bütçesi (25 dk): Öğrenciler haftalık harçlık/tasarruf veya sınıf kitap okuma tablosu oluşturur, formül yazar ve sütun grafiği ekler.',
      'Kontrol ve Değerlendirme (15 dk): Bir değer değiştirildiğinde formül ve grafiğin otomatik güncellenmesi gözlemlenir.',
    ],
    zenginlestirme: 'Koşullu biçimlendirme veya =EĞER(B2>=50;"Başarılı";"Geliştirilmeli") işlevi denenir.',
    destekleme: 'Hazır veri şablonu verilerek öğrencinin yalnızca =TOPLA ve grafik ekleme adımlarına odaklanması sağlanır.',
    ogretmenYansitmalari: 'Formül yazarken hücre adresi yerine sabit sayı yazma hatasına dikkat edilip dinamik hesaplamanın önemi pekiştirilir.',
    intro:
      'Tablolama (hesap tablosu) programları; sayıları düzenli tablolarda tutmamızı, otomatik hesaplamalar yapmamızı ve verileri anlaşılır grafiklere dönüştürmemizi sağlar.',
    section1Heading: 'Hücre, Satır, Sütun ve Formüller',
    section1Body: [
      'Bir hesap tablosu dikey sütunlar (A, B, C...) ve yatay satırlardan (1, 2, 3...) oluşur. Bir sütun ile bir satırın kesiştiği kutucuğa hücre denir (örneğin B3).',
      'Formüller mutlaka eşittir (=) işaretiyle başlar. Böylece program yazdığımız ifadenin düz metin değil bir hesaplama olduğunu anlar.',
    ],
    section1Points: [
      '=TOPLA(B2:B8) -> B2’den B8’e kadar olan tüm sayıları toplar.',
      '=ORTALAMA(B2:B8) -> Seçilen aralıktaki sayıların aritmetik ortalamasını bulur.',
      '=MAK(B2:B8) ve =MİN(B2:B8) -> En büyük ve en küçük değeri bulur.',
    ],
    section2Heading: 'Verileri Grafikle Görselleştirme',
    section2Body: [
      'Uzun sayı listelerini okumak zordur; ancak aynı veriyi sütun, pasta veya çizgi grafiğine çevirdiğimizde karşılaştırma yapmak saniyeler sürer.',
      'Tablodaki bir sayıyı değiştirdiğinizde bağlı formüller ve grafik anında otomatik olarak güncellenir.',
    ],
    section2Points: [
      'Sütun grafiği: Farklı kategorileri karşılaştırmak için idealdir.',
      'Pasta grafiği: Bir bütün içindeki yüzdelik payları gösterir.',
      'Çizgi grafiği: Zaman içindeki artışı veya azalışı takip etmek için kullanılır.',
    ],
    keyTerms: [
      { term: 'Hücre', definition: 'Tablolama programında satır ve sütunun kesiştiği en küçük veri alanıdır (örn. C4).' },
      { term: 'Formül', definition: 'Eşittir (=) ile başlayan ve hücrelerdeki verilerle otomatik işlem yapan ifadedir.' },
      { term: 'Hücre Aralığı', definition: 'İki nokta üst üste ile belirtilen ardışık hücre grubudur (örn. A2:A10).' },
    ],
    realLifeExample:
      'Okul kütüphanesi sorumlusu, sınıfların bir ayda okuduğu kitap sayılarını tabloya girip =TOPLA formülü ve sütun grafiğiyle en çok okuyan sınıfı anında belirler.',
    summaryNote:
      'Tablolama programlarında hücre adresiyle formül yazmak, veriler değişse bile hesaplamaların hatasız kalmasını sağlar.',
    mainActivity: {
      title: 'Aylık Tasarruf ve Kitap Takip Tablosu',
      type: 'Bilgisayar Uygulaması',
      duration: '25 Dakika',
      materials: ['Bilgisayar', 'Tablolama Programı (Calc / Excel / E-Tablolar)'],
      steps: [
        'A1: “Hafta”, B1: “Harçlık (TL)”, C1: “Harcama (TL)”, D1: “Tasarruf (TL)” başlıklarını yazın.',
        '4 haftalık örnek değerler girin.',
        'D2 hücresine =B2-C2 yazıp aşağı doğru çoğaltın.',
        'D6 hücresine =TOPLA(D2:D5), D7 hücresine =ORTALAMA(D2:D5) formüllerini ekleyin.',
        'Hafta ve Tasarruf sütunlarını seçip bir sütun grafiği oluşturun.',
      ],
      expectedOutput: 'Otomatik hesaplama yapan formüllü bütçe tablosu ve sütun grafiği.',
    },
    extraActivity: {
      title: 'Hücre Koordinat Şifresi',
      type: 'Kâğıt-Kalem / Akıllı Tahta',
      duration: '10 Dakika',
      materials: ['5x5 harfli ızgara tablosu'],
      steps: [
        'Tahtadaki 5x5 hücre tablosunda verilen hücre adreslerindeki harfleri (örn. B2-A4-C1-D3) birleştirerek gizli bilişim terimini bulun.',
        'Kendi 4 harflik şifrenizi hücre adresleriyle yazıp sıra arkadaşınıza çözdürün.',
      ],
      expectedOutput: 'Hücre adresi okuma hızını artıran şifre çözme etkinliği.',
    },
    questions: [
      {
        question: 'Tablolama programlarında bir formül yazarken en başa hangi işaret konulmalıdır?',
        options: ['?', '=', '#', '*'],
        correctIndex: 1,
        explanation: 'Tüm formüller ve fonksiyonlar eşittir (=) işareti ile başlar.',
      },
      {
        question: 'C sütunu ile 5. satırın kesiştiği hücrenin adı nedir?',
        options: ['5C', 'C5', 'C-5-C', 'Sütun5'],
        correctIndex: 1,
        explanation: 'Hücre adreslerinde önce sütun harfi, sonra satır numarası yazılır: C5.',
      },
      {
        question: 'B2’den B10’a kadar olan sayıların ortalamasını bulmak için hangi formül doğru yazılmıştır?',
        options: ['ORTALAMA(B2:B10)', '=ORTALAMA(B2:B10)', '=TOPLA(B2;B10)', '=MİN(B2:B10)'],
        correctIndex: 1,
        explanation: 'Başında = işareti ve aralık için iki nokta üst üste kullanılan =ORTALAMA(B2:B10) ifadesi doğrudur.',
      },
    ],
    extraAssessment: {
      title: 'Sınıf İstatistik Raporu',
      type: 'Performans Görevi',
      taskDescription:
        'Sınıfınızdan en az 10 arkadaşınızın sevdiği spor dalı veya haftalık okuduğu sayfa sayısını toplayarak tablolama programına aktarın; toplam, ortalama, en yüksek ve en düşük değerleri formülle hesaplayıp pasta/sütun grafiği oluşturun.',
      rubricCriteria: [
        'Başlık satırı düzenli biçimlendirilmiştir.',
        'En az 3 farklı fonksiyon (=TOPLA, =ORTALAMA, =MAK/=MİN) doğru kullanılmıştır.',
        'Veriye uygun grafik türü seçilip başlık eklenmiştir.',
      ],
    },
  },
  {
    id: 'g6-w4',
    themeId: 'g6-t2',
    order: 4,
    weekNumber: 4,
    weekLabel: '4. Hafta',
    pageNumber: '44',
    title: 'SES DOSYASI İÇİN KURGU OLUŞTURMA',
    summary:
      'Ses kayıt ilkeleri, ses dosya biçimleri (MP3, WAV), ses kurgusu planlama ve ücretsiz ses düzenleme araçlarıyla podcast/radyo tiyatrosu üretimi.',
    alanBecerileri: ['BTYAB4.2 Tasarım Kurgusu Oluşturma', 'BTYAB4.3 Ürün Geliştirme'],
    kavramsalBeceriler: ['KB2.13 Yapılandırma', 'KB2.20 Sentezleme'],
    egilimler: ['E3.3 Yaratıcılık', 'E3.7 Sistematiklik'],
    sdb: ['SDB2.1 İletişim', 'SDB2.2 İş Birliği'],
    degerler: ['D7 Estetik', 'D14 Saygı'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık', 'OB9 Sanat Okuryazarlığı'],
    ogrenmeCiktilari: [
      'BTY.6.2.3. Bir ses ürünü için hedef kitleye uygun ses kurgusu/senaryosu oluşturabilme.',
      'BTY.6.2.4. Ses düzenleme araçlarıyla kesme, birleştirme, gürültü azaltma ve arka plan müziği dengeleme işlemlerini uygulayabilme.',
    ],
    temelKabuller: 'Öğrenciler mikrofon/hoparlör donanımlarını ve dosya kaydetme mantığını bilir.',
    onDegerlendirme: 'Kısa bir radyo tiyatrosu/podcast kesiti dinletilerek içindeki ses katmanları (konuşma, efekt, fon müziği) öğrencilere buldurulur.',
    kopruKurma: '“Bir hikâyeyi görüntüsüz, yalnızca seslerle nasıl hayal ettirebilirsiniz?” sorusuyla ses kurgusunun gücü keşfedilir.',
    hour1Steps: [
      'Ses Dosya Biçimleri ve Kalite (15 dk): WAV (yüksek kaliteli/büyük boyutlu) ve MP3/OGG (sıkıştırılmış/paylaşımı kolay) farkları anlatılır.',
      'Ses Kurgusu Senaryosu (25 dk): Giriş müziği, konuşma metni, ses efektleri ve kapanış bölümlerinden oluşan 60 saniyelik podcast senaryosu yazılır.',
    ],
    hour2Steps: [
      'Ses Düzenleme Uygulaması (30 dk): Audacity veya tarayıcı tabanlı ses düzenleyicide kesme, silme, ses düzeyi ayarlama (fade-in / fade-out) ve fon müziği ekleme uygulanır.',
      'Dinleme ve Akran Değerlendirmesi (10 dk): Seçilen 2-3 örnek ses kaydı sınıfta dinlenir, anlaşılırlık ve ses dengesi yorumlanır.',
    ],
    zenginlestirme: 'Çok kanallı kurgu ile bir kısa masalın iki karakterli sesli kitap bölümü hazırlanır.',
    destekleme: 'Hazır ses klipleri verilerek yalnızca kırpma ve sıraya dizme adımları uygulanır.',
    ogretmenYansitmalari: 'Arka plan müziğinin konuşma sesini bastırmaması ve telifsiz ses kaynağı seçimi vurgulanır.',
    intro:
      'Ses dosyaları eğitimde podcast, sesli kitap, duyuru ve radyo tiyatrosu olarak sıkça kullanılır. İyi bir ses ürünü, plansız kayıt yerine düzenli bir ses kurgusu ile başlar.',
    section1Heading: 'Ses Dosya Biçimleri ve Kurgu Aşamaları',
    section1Body: [
      'Dijital sesler farklı dosya uzantılarıyla saklanır. WAV dosyaları sıkıştırılmamış olduğu için çok net fakat dosya boyutu büyüktür; MP3 dosyaları ise internet paylaşımı için ideal boyuttadır.',
      'Kurgu aşamasında ses dalgaları zaman çizelgesi üzerinde görülür; gereksiz sessizlikler kesilir, ses efektleri eklenir ve ses seviyesi dengelenir.',
    ],
    section1Points: [
      'Planlama: Konu, süre, konuşmacı metni ve efekt listesini yazma.',
      'Kayıt: Sessiz ortamda, mikrofona uygun mesafede ve anlaşılır diksiyonla okuma.',
      'Düzenleme: Kesme, birleştirme, gürültü azaltma, yumuşak giriş/çıkış (fade).',
      'Dışa Aktarma: Kullanım amacına uygun biçimde (.mp3 veya .wav) kaydetme.',
    ],
    section2Heading: 'Etkili Ses Düzenleme İpuçları',
    section2Body: [
      'Fon müziği konuşmacının sesinden her zaman daha kısık olmalıdır. Ayrıca müzik ve ses efektlerinde mutlaka telifsiz (Creative Commons / kamu malı) kaynaklar tercih edilmelidir.',
    ],
    section2Points: [
      'Çoklu kanal (Track) kullanarak konuşma ve müziği ayrı katmanlarda düzenleyin.',
      'Giriş ve çıkışlarda ani kesilmeleri önlemek için sesi yavaşça artırıp azaltın.',
    ],
    keyTerms: [
      { term: 'Podcast', definition: 'İnternet üzerinden dinlenebilen, genellikle bölümler hâlinde hazırlanan dijital ses yayınıdır.' },
      { term: 'Ses Kanalı (Track)', definition: 'Ses düzenleme programında konuşma, müzik ve efektlerin ayrı ayrı yerleştirildiği zaman şeritleridir.' },
      { term: 'MP3 / WAV', definition: 'Yaygın kullanılan dijital ses dosya uzantılarıdır.' },
    ],
    realLifeExample:
      'Okulun “Teknoloji Saati” kulübü, her hafta 2 dakikalık güvenli internet ipuçlarını podcast olarak kaydedip okul web sitesinde yayınlar.',
    summaryNote:
      'Başarılı bir ses kurgusu; net konuşma, dengeli fon müziği, yerinde efekt ve telifsiz kaynak kullanımıyla oluşur.',
    mainActivity: {
      title: '60 Saniyelik Okul Podcast Kurgusu',
      type: 'Uygulamalı Tasarım',
      duration: '30 Dakika',
      materials: ['Mikrofon/Bilgisayar', 'Ses düzenleme aracı (Audacity vb.)', 'Senaryo kâğıdı'],
      steps: [
        'Konu seçin (ör. “Sağlıklı Ekran Kullanımı” veya “Haftanın Kitabı”).',
        '3 bölümlü kısa senaryoyu (Açılış – Ana Mesaj – Kapanış) yazın.',
        'Sesinizi kaydedip baştaki ve sondaki boşlukları kırpın.',
        'Telifsiz bir fon müziğini ikinci kanala ekleyip ses düzeyini konuşmayı bastırmayacak şekilde kısın.',
        'Çalışmayı MP3 olarak dışa aktarın.',
      ],
      expectedOutput: 'Giriş-gelişme-kapanış kurgusuna sahip, temiz ve dengeli 1 dakikalık MP3 ses dosyası.',
    },
    extraActivity: {
      title: 'Ses Efektleriyle Hikâye Tamamlama',
      type: 'Grup Etkinliği',
      duration: '15 Dakika',
      materials: ['Sınıf içi doğal nesneler (kâğıt hışırtısı, masa tıklaması vb.)'],
      steps: [
        'Kısa bir yağmurlu gün öyküsünü okurken grup arkadaşları canlı efekt sesleri üretir.',
        'Efektlerin anlatımı nasıl güçlendirdiği değerlendirilir.',
      ],
      expectedOutput: 'Ses efektlerinin atmosfer oluşturmadaki rolünü deneyimleyen mini drama.',
    },
    questions: [
      {
        question: 'Konuşma kaydının arkasına fon müziği eklerken dikkat edilmesi gereken en önemli kural nedir?',
        options: [
          'Fon müziği konuşmadan daha yüksek olmalıdır',
          'Fon müziği konuşmayı bastırmayacak düzeyde kısık olmalıdır',
          'Aynı anda üç farklı şarkı çalmalıdır',
          'Konuşma tamamen silinmelidir',
        ],
        correctIndex: 1,
        explanation: 'Dinleyicinin mesajı rahat anlayabilmesi için fon müziği konuşma sesinin altında dengelenmelidir.',
      },
      {
        question: 'Aşağıdakilerden hangisi bir ses dosyası uzantısıdır?',
        options: ['.jpg', '.mp3', '.xlsx', '.pptx'],
        correctIndex: 1,
        explanation: '.mp3 sıkıştırılmış dijital ses dosyası uzantısıdır.',
      },
      {
        question: 'Bir ses kaydının başlangıcındaki istenmeyen öksürük veya boşluk sesi hangi işlemle temizlenir?',
        options: ['Kırpma / Kesme', 'Yazı tipi büyütme', 'Satır ekleme', 'Sıkıştırma'],
        correctIndex: 0,
        explanation: 'Zaman çizelgesinde istenmeyen bölüm seçilip kesilerek/kırpılarak temizlenir.',
      },
    ],
    extraAssessment: {
      title: 'Ses Kurgusu Kontrol Listesi ve Öz Değerlendirme',
      type: 'Performans Görevi',
      taskDescription:
        'Hazırladığınız ses dosyasını sınıf arkadaşınızla değiştirerek dinleyin ve aşağıdaki ölçütlere göre geri bildirim verin.',
      rubricCriteria: [
        'Konuşma anlaşılır ve gürültüden arındırılmıştır.',
        'Başlangıç ve bitiş geçişleri yumuşak yapılmıştır.',
        'Kullanılan müzik ve efektler telif kurallarına uygundur.',
      ],
    },
  },
  {
    id: 'g6-w5',
    themeId: 'g6-t2',
    order: 5,
    weekNumber: 5,
    weekLabel: '5. Hafta',
    pageNumber: '53',
    title: 'VİDEO DOSYASI İÇİN KURGU OLUŞTURMA',
    summary:
      'Film şeridi (storyboard) hazırlama, video dosya biçimleri (MP4), zaman çizelgesi üzerinde sahne birleştirme, geçiş ve alt yazı ekleme.',
    alanBecerileri: ['BTYAB4.2 Tasarım Kurgusu Oluşturma', 'BTYAB4.3 Ürün Geliştirme'],
    kavramsalBeceriler: ['KB2.13 Yapılandırma', 'KB2.20 Sentezleme'],
    egilimler: ['E3.3 Yaratıcılık', 'E1.3 Azim ve Kararlılık'],
    sdb: ['SDB2.2 İş Birliği', 'SDB1.2 Kendini Düzenleme'],
    degerler: ['D7 Estetik', 'D16 Sorumluluk'],
    okuryazarlik: ['OB4 Görsel Okuryazarlık', 'OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.2.5. Video ürünü oluşturmadan önce hikâye panosu (storyboard) ile sahne kurgusu hazırlayabilme.',
      'BTY.6.2.6. Video düzenleme aracında görsel, video, metin, geçiş ve ses katmanlarını uyumlu biçimde birleştirebilme.',
    ],
    temelKabuller: 'Öğrenciler önceki haftadaki ses düzenleme, zaman çizelgesi ve görsel tasarım temel bilgilerine sahiptir.',
    onDegerlendirme: 'Kısa bir kamu spotu izletilerek kaç farklı sahne, yazı ve geçiş kullanıldığı öğrencilere saydırılır.',
    kopruKurma: '“Bir çizgi romanın kareleri ile bir videonun hikâye panosu (storyboard) nasıl benzer?” sorusuyla bağ kurulur.',
    hour1Steps: [
      'Video Temelleri ve Hikâye Panosu (20 dk): Çözünürlük (HD/Full HD), kare hızı (FPS), MP4 biçimi ve 4 karelik Storyboard çizimi açıklanır.',
      'Senaryo Tasarımı (20 dk): Öğrenciler “Okulumuzu Temiz Tutalım” veya “Siber Zorbalığa Hayır” temalı 4 sahnelik hikâye panosu çizer.',
    ],
    hour2Steps: [
      'Video Kurgu Atölyesi (30 dk): OpenShot / Shotcut / Clipchamp benzeri ücretsiz araçta görsel/video klipler zaman çizelgesine dizilir; başlık, alt yazı, geçiş efekti ve ses eklenir.',
      'Dışa Aktarma ve İnceleme (10 dk): MP4 olarak render alma mantığı gösterilir ve örnek projeler değerlendirilir.',
    ],
    zenginlestirme: 'Videoya işitme engelli bireyler için tam zamanlı alt yazı (erişilebilirlik) eklenir.',
    destekleme: 'Öğrencilere önceden hazırlanmış 4 telifsiz görsel klasörü sunularak sahne dizme ve yazı ekleme adımları kolaylaştırılır.',
    ogretmenYansitmalari: 'Aşırı efekt kullanımının mesajı dağıttığı, sade ve okunaklı kurgunun daha etkili olduğu vurgulanır.',
    intro:
      'Video, hareketli görüntülerin, metinlerin ve sesin bir araya gelmesiyle oluşan en güçlü dijital anlatım aracıdır. Etkili bir video kamera açılmadan önce hikâye panosuyla planlanır.',
    section1Heading: 'Hikâye Panosu (Storyboard) ve Video Bileşenleri',
    section1Body: [
      'Hikâye panosu, videoda yer alacak sahnelerin sırayla çizildiği, her sahnenin süresinin, yazısının ve sesinin not edildiği plandır.',
      'Video dosyaları genellikle yaygın uyumluluk ve dengeli dosya boyutu sunduğu için MP4 biçiminde dışa aktarılır.',
    ],
    section1Points: [
      'Zaman Çizelgesi (Timeline): Video, metin ve ses katmanlarının saniye saniye yönetildiği alan.',
      'Geçiş Efekti: Bir sahneden diğerine yumuşak geçişi sağlar (abartılmamalıdır).',
      'Alt Yazı ve Başlık: Mesajı güçlendirir ve erişilebilirliği artırır.',
    ],
    section2Heading: 'Video Kurgularken Dikkat Edilecekler',
    section2Body: [
      'Videoda kullanılan fotoğrafların net ve yatay (16:9) olması, yazıların ekranda okunacak kadar süre kalması ve kişisel verilerin izinsiz paylaşılmaması temel kurallardır.',
    ],
    section2Points: [
      'Başkalarının yüzünün göründüğü görüntüleri izinsiz kaydetmeyin ve yayınlamayın.',
      'Yazı rengi ile arka plan arasında yüksek kontrast sağlayın.',
    ],
    keyTerms: [
      { term: 'Storyboard (Hikâye Panosu)', definition: 'Videonun sahnelerini çizim ve notlarla önceden planlayan görsel taslaktır.' },
      { term: 'Render (Dışa Aktarma)', definition: 'Düzenlenen tüm katmanların tek bir izlenebilir video dosyasına (örn. MP4) dönüştürülmesidir.' },
      { term: 'FPS (Saniyedeki Kare Sayısı)', definition: 'Bir saniyede ekranda gösterilen görüntü karesi sayısıdır.' },
    ],
    realLifeExample:
      '6-A sınıfı öğrencileri 29 Ekim Cumhuriyet Bayramı için tarihî fotoğraflar, şiir seslendirmesi ve alt yazılarla 1 dakikalık anma videosu hazırlar.',
    summaryNote:
      'İyi bir video kurgusu; planlı bir hikâye panosu, sade geçişler, okunaklı yazılar ve telif/mahremiyet kurallarına özenle ortaya çıkar.',
    mainActivity: {
      title: '4 Sahnelik Kamu Spotu Videosu',
      type: 'Proje Uygulaması',
      duration: '30 Dakika',
      materials: ['Bilgisayar', 'Video düzenleme programı', 'Telifsiz görsel seti'],
      steps: [
        '4 kutuluk hikâye panosunda açılış, problem, çözüm ve kapanış sahnelerini planlayın.',
        'Görselleri zaman çizelgesine her biri 4-5 saniye olacak şekilde yerleştirin.',
        'Her sahneye kısa ve okunaklı bir mesaj yazısı ekleyin.',
        'Sahneler arasına yumuşak geçiş ve alt kanala telifsiz fon müziği ekleyip MP4 olarak kaydedin.',
      ],
      expectedOutput: 'Yaklaşık 20-30 saniyelik, mesajı net ve estetik bir kamu spotu videosu.',
    },
    extraActivity: {
      title: 'Kamu Spotu Eleştirmeni',
      type: 'Sınıf İçi Analiz',
      duration: '10 Dakika',
      materials: ['Akıllı tahta'],
      steps: [
        'Eğitsel bir kısa videoyu sessiz izleyerek mesajın anlaşılıp anlaşılmadığını tartışın.',
        'Alt yazının ve görsel seçiminin iletişim gücünü değerlendirin.',
      ],
      expectedOutput: 'Görsel okuryazarlık ve erişilebilirlik odaklı eleştirel değerlendirme notları.',
    },
    questions: [
      {
        question: 'Video çekimine veya kurgusuna başlamadan önce sahneleri kare kare planlamak için hazırlanan taslağa ne ad verilir?',
        options: ['Storyboard (Hikâye Panosu)', 'Tablolama', 'Antivirüs', 'IP Adresi'],
        correctIndex: 0,
        explanation: 'Storyboard, sahnelerin sırasını, metnini ve sesini önceden planlamayı sağlar.',
      },
      {
        question: 'Aşağıdakilerden hangisi en yaygın kullanılan video dosya uzantısıdır?',
        options: ['.mp4', '.docx', '.png', '.txt'],
        correctIndex: 0,
        explanation: '.mp4 hem yüksek görüntü kalitesi hem de düşük dosya boyutu sunan standart video biçimidir.',
      },
      {
        question: 'Düzenlenen video projesi tamamlandığında tüm cihazlarda izlenebilir tek bir video dosyasına dönüştürme işlemine ne denir?',
        options: ['Sıkıştırma Hatası', 'Dışa Aktarma (Render)', 'Biçim Bozulması', 'Kod Derleme'],
        correctIndex: 1,
        explanation: 'Dışa aktarma (render), proje dosyasını paylaşılabilir MP4 gibi video dosyasına dönüştürür.',
      },
    ],
    extraAssessment: {
      title: 'Eğitsel Kısa Video Projesi',
      type: 'Performans Görevi',
      taskDescription:
        'Seçtiğiniz bir okul kuralını veya bilim insanının hayatını anlatan 45 saniyelik bir video hazırlayıp hikâye panosuyla birlikte teslim ediniz.',
      rubricCriteria: [
        'Hikâye panosu ile video akışı birbiriyle tutarlıdır.',
        'Görüntü, metin ve ses uyumu sağlanmıştır.',
        'Erişilebilirlik için okunaklı başlık/alt yazı kullanılmıştır.',
        'Tüm medya ögeleri telifsiz veya özgün üretimdir.',
      ],
    },
  },
  {
    id: 'g6-w6',
    themeId: 'g6-t3',
    order: 6,
    weekNumber: 6,
    weekLabel: '6. Hafta',
    pageNumber: '71',
    title: 'İLETİŞİM TEKNOLOJİLERİ VE ÇEŞİTLERİ',
    summary:
      'Eş zamanlı (senkron) ve eş zamansız (asenkron) iletişim araçlarını ayırt eder; amaca uygun dijital iletişim aracı seçer.',
    alanBecerileri: ['BTYAB1.1 Bilişim Teknolojilerini Sınıflandırma', 'BTYAB1.2 Bilişim Teknolojileri ile Çalışma'],
    kavramsalBeceriler: ['KB2.5 Sınıflandırma', 'KB2.7 Karşılaştırma', 'KB3.1 Karar Verme'],
    egilimler: ['E1.6 Seçicilik', 'E2.2 Sorumluluk'],
    sdb: ['SDB2.1 İletişim', 'SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D14 Saygı', 'D8 Mahremiyet'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.3.1. Dijital iletişim teknolojilerini eş zamanlı ve eş zamansız olarak sınıflandırabilme.',
      'BTY.6.3.2. İletişim amacına ve güvenlik gereksinimlerine göre uygun iletişim aracını seçebilme.',
    ],
    temelKabuller: 'Öğrenciler 5. sınıftan bilgisayar ağları ve internet bağlantısı kavramlarını tanır.',
    onDegerlendirme: '“Öğretmeninize hafta sonu ödev dosyası göndermek için görüntülü arama mı yoksa e-posta mı daha uygundur?” sorusu tartışılır.',
    kopruKurma: 'Posta mektubu ile telefon görüşmesi arasındaki fark üzerinden asenkron ve senkron dijital iletişim açıklanır.',
    hour1Steps: [
      'Kavram Haritası (15 dk): Eş zamanlı (canlı ders, görüntülü görüşme, anlık sohbet) ve eş zamansız (e-posta, forum, blog, duyuru panosu) iletişim örnekleri karşılaştırılır.',
      'Doğru E-posta Yazımı (25 dk): Alıcı, Konu, Hitap, Mesaj Gövdesi, İmza ve Ek (Attachment) kuralları akıllı tahtada örneklenir.',
    ],
    hour2Steps: [
      'Senaryo Karar Oyunu (20 dk): Farklı okul/günlük yaşam durumları verilerek öğrencilerin en uygun iletişim aracını gerekçesiyle seçmesi sağlanır.',
      'Nezaket Kuralları (Netiket) Posterlemesi (20 dk): Dijital iletişimde büyük harfle bağırmama, saatlere dikkat etme ve nazik dil kullanma kuralları listelenir.',
    ],
    zenginlestirme: 'Uluslararası bir öğrenci kulübüyle saat farkı olan bir projede senkron/asenkron iletişim planı hazırlanır.',
    destekleme: 'Resimli eşleştirme tablosu ile araçların eş zamanlı/eş zamansız ayrımı pekiştirilir.',
    ogretmenYansitmalari: 'Öğrencilerin e-postada “Konu” kısmına tüm mesajı yazma hatasını düzeltmeleri gözlemlenir.',
    intro:
      'İletişim teknolojileri, dünyanın farklı noktalarındaki insanların saniyeler içinde bilgi, belge ve fikir paylaşmasını sağlar. Önemli olan duruma en uygun aracı seçmektir.',
    section1Heading: 'Eş Zamanlı ve Eş Zamansız İletişim',
    section1Body: [
      'İletişime katılan kişilerin aynı anda çevrim içi olmasını gerektiren araçlara eş zamanlı (senkron) iletişim araçları denir. Video konferans ve canlı ders uygulamaları buna örnektir.',
      'Tarafların aynı anda çevrim içi olmasının gerekmediği, mesajın uygun bir zamanda okunup yanıtlandığı araçlara ise eş zamansız (asenkron) iletişim denir. E-posta ve forumlar bu gruba girer.',
    ],
    section1Points: [
      'Eş Zamanlı (Senkron): Canlı video görüşme, sesli arama, anlık mesajlaşma.',
      'Eş Zamansız (Asenkron): E-posta, eğitim forumları, bloglar, okul duyuru portalları.',
    ],
    section2Heading: 'Etkili E-Posta ve Dijital Nezaket (Netiket)',
    section2Body: [
      'Resmî veya okul içi iletişimlerde e-posta kullanırken kısa ve açıklayıcı bir konu başlığı yazmak, nazik bir selamlama ile başlamak ve ad-soyad/sınıf bilgisiyle bitirmek önemlidir.',
    ],
    section2Points: [
      'TÜM METNİ BÜYÜK HARFLE yazmak dijital ortamda bağırmak anlamına gelir, kaçının.',
      'Tanımadığınız kişilerden gelen şüpheli bağlantılara ve eklere tıklamayın.',
      'Mesaj göndermeden önce yazım ve noktalama kurallarını kontrol edin.',
    ],
    keyTerms: [
      { term: 'Eş Zamanlı (Senkron) İletişim', definition: 'Gönderici ve alıcının aynı anda iletişimde bulunduğu anlık iletişim türüdür.' },
      { term: 'Eş Zamansız (Asenkron) İletişim', definition: 'Mesajların farklı zamanlarda okunup yanıtlanabildiği iletişim türüdür.' },
      { term: 'Netiket', definition: 'İnternet ve dijital iletişim ortamlarında uyulması gereken saygı ve görgü kurallarıdır.' },
    ],
    realLifeExample:
      'Bir öğrenci ödevini öğretmene gönderirken e-posta (eş zamansız), grup arkadaşlarıyla proje provası yaparken görüntülü görüşme (eş zamanlı) kullanır.',
    summaryNote:
      'Doğru iletişim aracı seçimi ve dijital nezaket kuralları, mesajımızın hem hızlı hem de saygılı biçimde ulaşmasını sağlar.',
    mainActivity: {
      title: 'Kusursuz E-Posta Taslağı ve Araç Seçimi',
      type: 'Uygulamalı Yazma',
      duration: '20 Dakika',
      materials: ['Çalışma kâğıdı veya metin editörü'],
      steps: [
        'Bilişim öğretmenine 3B tasarım kulübüne katılmak istediğini anlatan örnek bir e-posta taslağı yazın.',
        'Konu satırı, selamlama, kısa açıklama ve imza (Ad-Soyad, 6/A) bölümlerini eksiksiz doldurun.',
        'Verilen 4 farklı senaryo için eş zamanlı mı yoksa eş zamansız mı iletişim seçeceğinizi gerekçesiyle işaretleyin.',
      ],
      expectedOutput: 'Netiket kurallarına uygun örnek e-posta taslağı ve gerekçeli araç seçim tablosu.',
    },
    extraActivity: {
      title: 'Sınıf İletişim Anayasası',
      type: 'Grup Çalışması',
      duration: '15 Dakika',
      materials: ['Karton / Akıllı tahta'],
      steps: [
        'Sınıfın dijital iletişim gruplarında geçerli olacak 5 altın nezaket kuralını belirleyin.',
        'Kuralları kısa ve akılda kalıcı sloganlara dönüştürün.',
      ],
      expectedOutput: '5 maddelik sınıf dijital iletişim kuralları afişi.',
    },
    questions: [
      {
        question: 'Aşağıdakilerden hangisi eş zamansız (asenkron) iletişim aracına örnektir?',
        options: ['Canlı görüntülü ders', 'E-posta', 'Telefonla sesli görüşme', 'Canlı yayın sohbeti'],
        correctIndex: 1,
        explanation: 'E-posta alıcının aynı anda çevrim içi olmasını gerektirmez; bu nedenle eş zamansızdır.',
      },
      {
        question: 'Dijital iletişimde tüm mesajı BÜYÜK HARFLERLE yazmak neden uygun değildir?',
        options: [
          'Dosya boyutunu çok büyütür',
          'Karşı tarafa bağırıyormuş izlenimi verir ve okumayı zorlaştırır',
          'İnterneti yavaşlatır',
          'E-posta gönderilmez',
        ],
        correctIndex: 1,
        explanation: 'Netiket kurallarına göre tamamı büyük harf yazım bağırma/kabalık anlamı taşır.',
      },
      {
        question: 'Bir öğretmene ödev gönderirken e-postanın "Konu" bölümüne ne yazılmalıdır?',
        options: [
          'Boş bırakılmalıdır',
          'Tüm ödev metni yazılmalıdır',
          'Ödevin konusunu ve sınıfı özetleyen kısa bir başlık yazılmalıdır',
          'Sadece ünlem işareti konulmalıdır',
        ],
        correctIndex: 2,
        explanation: 'Kısa ve açıklayıcı bir konu başlığı alıcının e-postayı hızla anlamasını sağlar.',
      },
    ],
    extraAssessment: {
      title: 'İletişim Senaryosu Çözümleme Formu',
      type: 'Kısa Cevaplı Değerlendirme',
      taskDescription:
        'Acil duyuru, proje dosyası teslimi, uzaktaki bir uzmanla söyleşi ve sınıf anketi durumları için hangi iletişim araçlarını seçeceğinizi ve hangi güvenlik kuralına dikkat edeceğinizi yazınız.',
      rubricCriteria: [
        'Eş zamanlı ve eş zamansız ayrımı doğru yapılmıştır.',
        'Her senaryo için mantıklı gerekçe sunulmuştur.',
        'Güvenlik ve nezaket boyutu eklenmiştir.',
      ],
    },
  },
  {
    id: 'g6-w7',
    themeId: 'g6-t3',
    order: 7,
    weekNumber: 7,
    weekLabel: '7. Hafta',
    pageNumber: '78',
    title: 'İNTERNETTE İLERİ DÜZEY ARAMA',
    summary:
      'Arama motorlarında tırnak (""), eksi (-), site:, filetype: operatörlerini kullanmayı ve güvenilir bilgi doğrulama stratejilerini uygular.',
    alanBecerileri: ['BTYAB1.2 Bilişim Teknolojileri ile Çalışma', 'BTYAB5.2 Verileri Toplama ve Düzenleme'],
    kavramsalBeceriler: ['KB2.6 Bilgi Toplama', 'KB2.8 Sorgulama', 'KB3.3 Eleştirel Düşünme'],
    egilimler: ['E3.4 Gerçeği Arama', 'E3.9 Şüphe Duyma', 'E3.10 Eleştirel Bakma'],
    sdb: ['SDB1.2 Kendini Düzenleme', 'SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D6 Dürüstlük', 'D3 Çalışkanlık'],
    okuryazarlik: ['OB1 Bilgi Okuryazarlığı', 'OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.3.3. Arama motorlarında ileri düzey arama operatörlerini amaca uygun kullanabilme.',
      'BTY.6.3.4. Ulaşılan çevrim içi bilgilerin doğruluğunu ve güvenilirliğini kaynak ölçütleriyle değerlendirebilme.',
    ],
    temelKabuller: 'Öğrenciler 5. sınıftan temel anahtar kelime arama ve .gov/.edu/.org uzantılarını tanır.',
    onDegerlendirme: '“İnternette bir konuda 10 milyon sonuç çıktığında aradığınız PDF dokümanını 10 saniyede nasıl bulursunuz?” sorusu yöneltilir.',
    kopruKurma: 'Dev bir kütüphanede raf ve katalog filtresi kullanmak ile arama motoru operatörleri ilişkilendirilir.',
    hour1Steps: [
      'Arama Operatörleri (20 dk): "tam ifade", -hariçtutma, site:meb.gov.tr, filetype:pdf, OR operatörleri tahtada canlı aramalarla karşılaştırılır.',
      'Bilgi Doğrulama Testi (20 dk): Yazar, tarih, alan adı uzantısı (.gov.tr, .edu.tr) ve en az 2 güvenilir kaynakla çapraz kontrol tekniği işlenir.',
    ],
    hour2Steps: [
      'Bilgi Avcısı Yarışması (25 dk): Öğrencilere 5 görev verilir (ör. yalnızca .gov.tr sitelerinde iklim değişikliği PDF’si bulma).',
      'Sahte Haber Analizi (15 dk): Örnek iki web sayfası karşılaştırılarak güvenilir ve şüpheli ipuçları işaretlenir.',
    ],
    zenginlestirme: 'Tarih filtresi ve görsel ile tersine arama (kaynak doğrulama) tekniği incelenir.',
    destekleme: 'Operatör ipucu kartı ("" / - / site: / filetype:) öğrencilerin ekran kenarında rehber olarak sunulur.',
    ogretmenYansitmalari: 'Operatörlerde boşluk bırakma (site: meb.gov.tr yerine site:meb.gov.tr) hatası özellikle vurgulanır.',
    intro:
      'İnternette milyarlarca sayfa vardır. Doğru bilgiye hızla ulaşmak ve yanlış/sahte içeriklerden korunmak için ileri düzey arama operatörlerini bilmek büyük avantaj sağlar.',
    section1Heading: 'İleri Düzey Arama Operatörleri',
    section1Body: [
      'Arama çubuğuna sadece rastgele kelimeler yazmak yerine özel operatörler kullanarak sonuçları tam ihtiyacımıza göre daraltabiliriz.',
    ],
    section1Points: [
      '"tam ifade" (Tırnak): Kelimelerin tam olarak o sırayla geçtiği sayfaları bulur. Örn: "Türkiye Yüzyılı Maarif Modeli"',
      '-kelime (Eksi): İstenmeyen bir kavramı sonuçlardan çıkarır. Örn: jaguar -araba',
      'site:adres -> Yalnızca belirli bir web sitesinde veya uzantıda arar. Örn: site:tubitak.gov.tr uzay',
      'filetype:uzantı -> Belirli dosya türlerini bulur. Örn: siber güvenlik filetype:pdf',
    ],
    section2Heading: 'Bilgiyi Doğrulama Ölçütleri',
    section2Body: [
      'Arama sonucunda en üstte çıkan sayfa her zaman en doğru kaynak değildir; reklam veya tıklama tuzağı olabilir.',
      'Bir bilgiyi ödevde kullanmadan önce kurum güvenilirliği, güncellik tarihi ve başka kaynaklarla tutarlılığı mutlaka kontrol edilmelidir.',
    ],
    section2Points: [
      'Alan adına bakın: .gov.tr (resmî kurumlar), .edu.tr (üniversiteler), .k12.tr (okullar).',
      'Yayın tarihi ve kaynakça belirtilmiş mi kontrol edin.',
      'Şaşırtıcı bir iddiayı mutlaka ikinci bir güvenilir kaynaktan doğrulayın.',
    ],
    keyTerms: [
      { term: 'Arama Operatörü', definition: 'Arama motoru sonuçlarını filtrelemek ve netleştirmek için kullanılan özel komutlardır.' },
      { term: 'Dezenformasyon', definition: 'İnsanları yanıltmak amacıyla kasıtlı olarak yayılan yanlış veya çarpıtılmış bilgidir.' },
      { term: 'Çapraz Kontrol', definition: 'Bir bilginin doğruluğunu birden fazla bağımsız ve güvenilir kaynaktan teyit etmektir.' },
    ],
    realLifeExample:
      'Fen ödevi için “Güneş sistemi” sunumu arayan bir öğrenci “güneş sistemi site:edu.tr filetype:pdf” yazarak doğrudan üniversite kaynaklı güvenilir belgeye ulaşır.',
    summaryNote:
      'Doğru arama operatörleri zaman kazandırır; eleştirel doğrulama ise bizi bilgi kirliliğinden korur.',
    mainActivity: {
      title: 'İleri Arama Görev Kartları',
      type: 'Bilgisayar / Akıllı Tahta Uygulaması',
      duration: '25 Dakika',
      materials: ['İnternet tarayıcısı veya görev kâğıdı'],
      steps: [
        'Görev 1: Yalnızca meb.gov.tr içinde “bilişim etiği” araması için doğru sorguyu yazın.',
        'Görev 2: “python” kelimesini ararken yılan sonuçlarını hariç tutan sorguyu oluşturun.',
        'Görev 3: “sıfır atık” konusunda yalnızca PDF belgelerini listeleyen sorguyu yazın.',
        'Görev 4: Bulduğunuz bir kaynağın neden güvenilir olduğunu 2 kanıtla açıklayın.',
      ],
      expectedOutput: 'Operatörleri hatasız kullanan 4 arama sorgusu ve kaynak doğrulama raporu.',
    },
    extraActivity: {
      title: 'Doğru mu, Tıklama Tuzağı mı?',
      type: 'Sınıf Tartışması',
      duration: '15 Dakika',
      materials: ['3 örnek başlık kartı'],
      steps: [
        'Abartılı ve sansasyonel başlıklar ile bilimsel/nesnel başlıkları karşılaştırın.',
        'Tıklama tuzağı (clickbait) belirtilerini tahtada listeleyin.',
      ],
      expectedOutput: 'Tıklama tuzağını tanımaya yönelik 4 maddelik kontrol listesi.',
    },
    questions: [
      {
        question: '“elma” kelimesini ararken teknoloji markası olan sonuçları hariç tutmak için hangi sorgu doğrudur?',
        options: ['elma +marka', 'elma -telefon', 'elma*telefon', 'site:elma'],
        correctIndex: 1,
        explanation: 'Eksi (-) operatörü, önüne yazıldığı kelimenin geçtiği sonuçları aramadan çıkarır.',
      },
      {
        question: 'Sadece TÜBİTAK resmi sitesi içinde robotik araması yapmak için hangisi kullanılır?',
        options: ['filetype:tubitak.gov.tr robotik', 'site:tubitak.gov.tr robotik', '"tubitak" -robotik', 'robotik=tubitak'],
        correctIndex: 1,
        explanation: 'site: operatörü aramayı yalnızca belirtilen alan adıyla sınırlar.',
      },
      {
        question: 'Bir konuda yalnızca PDF belgelerine ulaşmak için hangi operatör eklenir?',
        options: ['filetype:pdf', 'pdf:arama', '-pdf', 'page:pdf'],
        correctIndex: 0,
        explanation: 'filetype:pdf operatörü arama sonuçlarını yalnızca PDF dosyalarına filtreler.',
      },
    ],
    extraAssessment: {
      title: 'Güvenilir Kaynak Dosyası',
      type: 'Araştırma Görevi',
      taskDescription:
        'İleri arama operatörlerini kullanarak “dijital sağlık” konusunda 2 farklı güvenilir (.gov.tr veya .edu.tr) kaynak bulunuz, kullandığınız arama sorgularını ve kaynakların güvenilirlik gerekçelerini yazınız.',
      rubricCriteria: [
        'En az iki farklı arama operatörü doğru söz dizimiyle kullanılmıştır.',
        'Seçilen kaynaklar güvenilir alan adlarına sahiptir.',
        'Kaynakça ve erişim bilgisi düzgün biçimde belirtilmiştir.',
      ],
    },
  },
  {
    id: 'g6-w8',
    themeId: 'g6-t3',
    order: 8,
    weekNumber: 8,
    weekLabel: '8. Hafta',
    pageNumber: '80',
    title: 'ETKİLEŞİMLİ WEB ARAÇLARI',
    summary:
      'Çevrim içi ortak dokümanlar, dijital panolar, zihin haritası ve etkileşimli sunum/anket araçlarıyla iş birlikli üretim yapmayı öğrenir.',
    alanBecerileri: ['BTYAB1.2 Bilişim Teknolojileri ile Çalışma', 'BTYAB4.1 Tasarım Araç ve Yöntemlerinden Yararlanma'],
    kavramsalBeceriler: ['KB2.13 Yapılandırma', 'KB2.20 Sentezleme'],
    egilimler: ['E2.2 Sorumluluk', 'E2.3 Girişkenlik', 'E3.3 Yaratıcılık'],
    sdb: ['SDB2.2 İş Birliği', 'SDB2.1 İletişim'],
    degerler: ['D4 Dostluk', 'D14 Saygı', 'D16 Sorumluluk'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.3.5. Etkileşimli web araçlarını (ortak pano, kavram haritası, anket, sunum) işlevlerine göre ayırt edebilme.',
      'BTY.6.3.6. Çevrim içi ortak çalışma araçlarını güvenlik ve gizlilik izinlerine dikkat ederek kullanabilme.',
    ],
    temelKabuller: 'Öğrenciler internet tarayıcısı kullanımı ve temel dijital belge hazırlama deneyimine sahiptir.',
    onDegerlendirme: '“Farklı evlerde bulunan 4 arkadaş aynı sunumu tek dosya üzerinde eş zamanlı nasıl hazırlayabilir?” sorusu sorulur.',
    kopruKurma: 'Sınıf panosuna hep birlikte yapışkan not asmak ile çevrim içi ortak dijital pano (Padlet/Whiteboard vb.) ilişkilendirilir.',
    hour1Steps: [
      'Web 2.0 / Etkileşimli Araç Türleri (15 dk): Ortak belge/sunum, dijital pano, zihin haritası, etkileşimli anket/quiz ve tasarım araçları sınıflandırılır.',
      'Paylaşım İzinleri Güvenliği (15 dk): “Görüntüleyen”, “Yorum Yapan” ve “Düzenleyen” yetkileri arasındaki farklar vurgulanır.',
      'Planlama (10 dk): Gruplar ortak oluşturacakları “Güvenli Okul Rehberi” dijital panosu için görev dağılımı yapar.',
    ],
    hour2Steps: [
      'İş Birlikli Üretim (25 dk): Öğrenciler ortak belge/pano şablonunda kendi bölümlerini eş zamanlı düzenler, birbirlerinin çalışmasına yapıcı yorum bırakır.',
      'Sergileme ve Değerlendirme (15 dk): Ortak ürün akıllı tahtada incelenir; iş birliğinde sorumluluk paylaşımı değerlendirilir.',
    ],
    zenginlestirme: 'QR kod oluşturarak hazırlanan dijital rehberin okul panosundan erişilebilir hâle getirilmesi planlanır.',
    destekleme: 'Adım adım ekran rehberi ile yalnızca metin ekleme ve yorum yapma işlevleri uygulanır.',
    ogretmenYansitmalari: 'Ortak çalışmada başkalarının yazdığını izinsiz silmeme ve yapıcı akran geri bildirimi verme davranışı izlenir.',
    intro:
      'Etkileşimli web araçları, yalnızca internetten bilgi okumak yerine içerik üretmemizi, aynı anda arkadaşlarımızla tek bir proje üzerinde çalışmamızı ve fikirlerimizi paylaşmamızı sağlar.',
    section1Heading: 'Başlıca Etkileşimli Web Araçları',
    section1Body: [
      'Kurulum gerektirmeden tarayıcı üzerinden çalışan bu araçlar, öğrencilerin takım hâlinde üretmesini kolaylaştırır.',
    ],
    section1Points: [
      'Ortak Doküman ve Sunumlar: Aynı anda birden fazla öğrencinin yazı, tablo ve slayt düzenlemesini sağlar.',
      'Dijital Panolar ve Beyaz Tahtalar: Fikir notları, görseller ve bağlantıları tek panoda toplar.',
      'Zihin / Kavram Haritası Araçları: Konular arasındaki ilişkileri görselleştirir.',
      'Etkileşimli Anket ve Quiz Araçları: Sınıf içi hızlı ölçme ve görüş toplama imkânı verir.',
    ],
    section2Heading: 'Ortak Çalışmada Yetki ve Güvenlik',
    section2Body: [
      'Bir belgeyi paylaşırken herkese “Düzenleyen” yetkisi vermek risklidir. Sadece okunmasını istediğimiz dosyalarda “Görüntüleyen” seçeneğini tercih etmeliyiz.',
    ],
    section2Points: [
      'Görüntüleyen: Sadece okuyabilir, değişiklik yapamaz.',
      'Yorum Yapan: Metni değiştiremez ancak öneri ve yorum ekleyebilir.',
      'Düzenleyen: Dosyaya doğrudan ekleme ve silme yapabilir.',
    ],
    keyTerms: [
      { term: 'Etkileşimli Web Aracı', definition: 'Kullanıcıların tarayıcı üzerinden içerik üretip iş birliği yapabildiği çevrim içi uygulamalardır.' },
      { term: 'Erişim Yetkisi', definition: 'Paylaşılan bir dosyada diğer kişilerin görüntüleme, yorumlama veya düzenleme sınırlarını belirleyen ayardır.' },
      { term: 'Sürüm Geçmişi', definition: 'Ortak bir belgede kimlerin ne zaman hangi değişikliği yaptığını gösteren kayıt sistemidir.' },
    ],
    realLifeExample:
      'Üç öğrenci fen projesi için ortak sunum açar; biri kapak ve kaynakçayı, ikincisi deney aşamalarını, üçüncüsü grafikleri aynı belge üzerinde düzenler.',
    summaryNote:
      'Etkileşimli web araçları ekip çalışmasını hızlandırır; ancak doğru paylaşım izni ve saygılı iş birliği şarttır.',
    mainActivity: {
      title: 'İş Birlikli Kavram Haritası ve Dijital Pano',
      type: 'Grup Uygulaması',
      duration: '25 Dakika',
      materials: ['Bilgisayar/Tablet', 'Ortak pano veya doküman aracı'],
      steps: [
        '4 kişilik gruplarda “İnternette Başarılı Araştırma” başlıklı ortak bir çalışma oluşturun.',
        'Her üye kendi renginde 1 bilgi kutusu ve 1 örnek eklesin.',
        'Grup lideri öğretmenle dosyayı “Yorum Yapan” yetkisiyle paylaşma ayarını göstersin.',
        'Her öğrenci bir arkadaşının kutusuna yapıcı bir geliştirme yorumu yazsın.',
      ],
      expectedOutput: 'Dört öğrencinin katkısını içeren, düzenli ve yorumlarla geliştirilmiş ortak dijital pano.',
    },
    extraActivity: {
      title: 'Yetki Dedektifi',
      type: 'Eşleştirme',
      duration: '10 Dakika',
      materials: ['Akıllı tahta'],
      steps: [
        '“Okul gazetesini tüm velilere açma”, “Öğretmenden taslak geri bildirimi alma”, “Grup arkadaşıyla slayt yazma” durumları için doğru yetki düzeyini eşleştirin.',
      ],
      expectedOutput: 'Paylaşım izinlerini duruma göre doğru eşleştirme.',
    },
    questions: [
      {
        question: 'Hazırladığınız ödevi sınıf arkadaşınızın yalnızca okuyup fikir yazmasını, ancak metni değiştirmemesini istiyorsanız hangi paylaşım yetkisini vermelisiniz?',
        options: ['Düzenleyen', 'Yorum Yapan', 'Sahip', 'Silici'],
        correctIndex: 1,
        explanation: '“Yorum Yapan” yetkisi belgeyi değiştirmeden geri bildirim ve öneri bırakmaya olanak tanır.',
      },
      {
        question: 'Aşağıdakilerden hangisi etkileşimli web araçlarının en önemli avantajlarından biridir?',
        options: [
          'Sadece tek bilgisayardan açılması',
          'Farklı yerlerdeki kişilerin aynı dosya üzerinde eş zamanlı çalışabilmesi',
          'İnternet olmadan her zaman paylaşım yapması',
          'Dosyaları otomatik silmesi',
        ],
        correctIndex: 1,
        explanation: 'Etkileşimli bulut araçları zaman ve mekândan bağımsız eş zamanlı iş birliği sunar.',
      },
      {
        question: 'Ortak bir belgede yanlışlıkla silinen bir paragrafı geri getirmek için hangi özellikten yararlanılır?',
        options: ['Sürüm Geçmişi', 'Ekran Parlaklığı', 'Ses Ayarı', 'Yazıcı Kuyruğu'],
        correctIndex: 0,
        explanation: 'Sürüm geçmişi, belgenin önceki kayıtlı hâllerine dönmeyi sağlar.',
      },
    ],
    extraAssessment: {
      title: 'İş Birlikli Çalışma Öz ve Akran Değerlendirmesi',
      type: 'Yansıtma Formu',
      taskDescription:
        'Ortak dijital çalışmada üstlendiğiniz rolü, grup arkadaşlarınıza verdiğiniz katkıyı ve paylaşım güvenliği açısından aldığınız önlemi 4-5 cümleyle değerlendiriniz.',
      rubricCriteria: [
        'Grup içi görev paylaşımı dengeli yürütülmüştür.',
        'Paylaşım izinleri bilinçli seçilmiştir.',
        'Akran yorumları nazik ve geliştiricidir.',
      ],
    },
  },
  {
    id: 'g6-w9',
    themeId: 'g6-t4',
    order: 9,
    weekNumber: 9,
    weekLabel: '9. Hafta',
    pageNumber: '92',
    title: 'BİLİŞİM ETİĞİ VE İLKELERİ',
    summary:
      'Dijital ortamlarda etik ikilemleri analiz eder; fikrî emek, mahremiyet, doğruluk ve dijital vatandaşlık sorumluluklarını içselleştirir.',
    alanBecerileri: ['BTYAB6.1 Dijital Güvenlik Önlemlerini Yönetme'],
    kavramsalBeceriler: ['KB2.18 Tartışma', 'KB3.1 Karar Verme', 'KB3.3 Eleştirel Düşünme'],
    egilimler: ['E2.1 Empati', 'E2.2 Sorumluluk', 'E3.4 Gerçeği Arama'],
    sdb: ['SDB2.3 Sosyal Farkındalık', 'SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D1 Adalet', 'D6 Dürüstlük', 'D8 Mahremiyet', 'D14 Saygı'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık', 'OB6 Vatandaşlık Okuryazarlığı'],
    ogrenmeCiktilari: [
      'BTY.6.4.1. Bilişim etiği ilkelerini (fikrî mülkiyet, gizlilik, doğruluk, erişilebilirlik) örnek olaylarla açıklayabilme.',
      'BTY.6.4.2. Dijital ortamda karşılaşılan etik ikilemlere değerler çerçevesinde sorumlu çözümler üretebilme.',
    ],
    temelKabuller: 'Öğrenciler 5. sınıftan temel bilişim etiği ve siber zorbalık farkındalığına sahiptir.',
    onDegerlendirme: '“Kimse görmediğinde bir başkasının ödevini kopyalayıp kendi adımızla vermek doğru mudur?” sorusuyla etik farkındalık yoklanır.',
    kopruKurma: 'Gerçek yaşamda başkasına ait eşyayı izinsiz almamak ile dijital ortamda emeğe ve gizliliğe saygı göstermek ilişkilendirilir.',
    hour1Steps: [
      'Bilişim Etiğinin 4 Temel Boyutu (20 dk): Fikrî Mülkiyet, Gizlilik/Mahremiyet, Bilgi Doğruluğu ve Erişim Eşitliği örneklerle işlenir.',
      'Etik İkilem Kartları (20 dk): 4 gerçekçi öğrenci senaryosu (izinsiz fotoğraf paylaşımı, ödevde kaynak göstermeme, sahte hesapla şaka yapma, oyunda hile yazılımı) sınıfta tartışılır.',
    ],
    hour2Steps: [
      'Rol Oynama ve Çözüm Üretme (25 dk): Gruplar seçtikleri etik ikilemde “Etik Olmayan Davranış -> Zararı -> Etik Çözüm” döngüsünü canlandırır.',
      'Değerlendirme (15 dk): “Yetkin ve Erdemli Dijital Birey” ilkeleri ortak tahtada özetlenir.',
    ],
    zenginlestirme: 'Yapay zekâ ile üretilen bir metni veya görseli kaynak belirtmeden kendi eseri gibi sunmanın etik boyutu üzerine münazara yapılır.',
    destekleme: 'Doğru/Yanlış davranış kartlarıyla somut örnekler üzerinden sınıflandırma yaptırılır.',
    ogretmenYansitmalari: 'Öğrencilerin yalnızca cezadan korktukları için değil, empati ve adalet bilinciyle etik karar vermeleri desteklenir.',
    intro:
      'Bilişim etiği, bilgisayar, telefon ve internet kullanırken başkalarının haklarına, emeğine ve mahremiyetine saygı duymamızı sağlayan ahlaki kurallar bütünüdür.',
    section1Heading: 'Bilişim Etiğinin Temel İlkeleri',
    section1Body: [
      'Dijital dünya görünmez değildir; ekranda yaptığımız her davranış gerçek insanları etkiler. Bu nedenle gerçek hayatta geçerli olan dürüstlük ve saygı, internette de aynen geçerlidir.',
    ],
    section1Points: [
      'Fikrî Emeğe Saygı: Başkalarının yazı, kod, fotoğraf ve müziklerini izinsiz sahiplenmemek, kaynak göstermek.',
      'Gizlilik ve Mahremiyet: Başkalarının kişisel bilgilerini, mesajlarını veya fotoğraflarını izinsiz paylaşmamak.',
      'Doğruluk ve Güvenilirlik: Yalan haber yaymamak, taklit hesap açmamak.',
      'Saygı ve Empati: Siber zorbalık yapmamak, çevrim içi oyun ve sohbetlerde kırıcı dil kullanmamak.',
    ],
    section2Heading: 'Etik İkilemler Karşısında Karar Verme',
    section2Body: [
      'Bir davranışın etik olup olmadığını anlamak için kendimize 3 soru sorabiliriz: Bu davranış başkasına zarar verir mi? Aynı şey bana yapılsa ne hissederdim? Ailem veya öğretmenim görse gurur duyar mıydım?',
    ],
    section2Points: [
      'Akademik dürüstlük: Ödevlerde kopyala-yapıştır yerine kendi cümlelerimizle özetlemek ve kaynakça eklemek.',
      'Siber zorbalığa tanık olunca sessiz kalmayıp güvendiğimiz bir yetişkine bildirmek.',
    ],
    keyTerms: [
      { term: 'Bilişim Etiği', definition: 'Dijital ortamlarda doğru, adil, dürüst ve sorumlu davranmayı düzenleyen ahlaki ilkelerdir.' },
      { term: 'İntihal (Aşırma)', definition: 'Başkasına ait yazı, fikir veya çalışmayı kaynak göstermeden kendi eseri gibi sunmaktır.' },
      { term: 'Dijital Ayak İzi', definition: 'İnternette yaptığımız paylaşım, yorum ve aramaların bıraktığı kalıcı izlerdir.' },
    ],
    realLifeExample:
      'Bir öğrenci, grup fotoğrafını sosyal medyada paylaşmadan önce fotoğraftaki tüm arkadaşlarından izin alarak mahremiyet ilkesine uygun davranır.',
    summaryNote:
      'Gerçek hayatta nasıl dürüst ve saygılıysak dijital dünyada da aynı erdemlerle hareket etmeliyiz.',
    mainActivity: {
      title: 'Etik İkilem Mahkemesi',
      type: 'Örnek Olay ve Tartışma',
      duration: '25 Dakika',
      materials: ['Etik ikilem kartları'],
      steps: [
        'Grubunuza verilen senaryoyu okuyun (ör. “Arkadaşın şifresini açık unuttuğu hesabından şaka mesajı atmak”).',
        'Bu davranışın hangi etik ilkeyi ihlal ettiğini belirleyin.',
        'Olası olumsuz sonuçları ve olması gereken erdemli davranışı 3 maddede yazın.',
        'Sınıfla paylaşıp diğer grupların görüşlerini dinleyin.',
      ],
      expectedOutput: 'Etik ilke ihlali, sonuç analizi ve sorumlu çözüm önerisi raporu.',
    },
    extraActivity: {
      title: '3 Soruluk Etik Pusula Kartı',
      type: 'Bireysel Tasarım',
      duration: '10 Dakika',
      materials: ['Not kartı', 'Kalem'],
      steps: [
        'İnternette bir paylaşım yapmadan önce kendinize soracağınız 3 soruluk “Etik Pusula” kartı hazırlayın.',
      ],
      expectedOutput: 'Çalışma masasına asılabilecek kişisel dijital etik hatırlatma kartı.',
    },
    questions: [
      {
        question: 'İnternetten bulduğu bir makaleyi kaynak göstermeden ve değiştirmeden kendi ödevi gibi teslim eden bir öğrenci hangi etik ihlali yapmış olur?',
        options: ['İntihal (Aşırma)', 'Yedekleme', 'Şifreleme', 'Veri Sıkıştırma'],
        correctIndex: 0,
        explanation: 'Başkasının emeğini kaynak belirtmeden kendi çalışması gibi sunmak intihaldir ve bilişim etiğine aykırıdır.',
      },
      {
        question: 'Bir arkadaşınızın izni olmadan onun komik bir fotoğrafını sınıf grubunda paylaşmak hangi değeri ihlal eder?',
        options: ['Tasarruf', 'Mahremiyet ve Saygı', 'Hız', 'Çalışkanlık'],
        correctIndex: 1,
        explanation: 'Başkalarının görüntüsünü izinsiz paylaşmak kişisel mahremiyet ve saygı ilkelerine aykırıdır.',
      },
      {
        question: 'Aşağıdakilerden hangisi bilişim etiğine uygun bir davranıştır?',
        options: [
          'Başkasının açık kalan bilgisayarından mesaj atmak',
          'Araştırma ödevinin sonuna yararlanılan web sitelerini kaynakça olarak yazmak',
          'Oyunlarda hile yazılımı kullanmak',
          'Doğruluğundan emin olunmayan haberi hemen yaymak',
        ],
        correctIndex: 1,
        explanation: 'Kaynakça göstermek fikrî emeğe saygının ve akademik dürüstlüğün gereğidir.',
      },
    ],
    extraAssessment: {
      title: 'Bilişim Etiği Senaryo Yazımı',
      type: 'Performans Görevi',
      taskDescription:
        'Günlük okul yaşamından özgün bir bilişim etiği ikilemi kurgulayınız; olayın hangi değerlerle ilişkili olduğunu ve erdemli çözüm yolunu açıklayınız.',
      rubricCriteria: [
        'Senaryo gerçekçi ve anlaşılırdır.',
        'İlişkili etik ilke ve değer doğru belirlenmiştir.',
        'Çözüm önerisi yapıcı ve uygulanabilirdir.',
      ],
    },
  },
  {
    id: 'g6-w10',
    themeId: 'g6-t4',
    order: 10,
    weekNumber: 10,
    weekLabel: '10. Hafta',
    pageNumber: '99',
    title: 'TELİF HAKKI',
    summary:
      'Fikrî mülkiyet ve telif hakkı kavramlarını, eser sahipliğini, izin almayı ve yasal/telifsiz medya kaynaklarını kullanmayı kavrar.',
    alanBecerileri: ['BTYAB6.1 Dijital Güvenlik Önlemlerini Yönetme', 'BTYAB1.2 Bilişim Teknolojileri ile Çalışma'],
    kavramsalBeceriler: ['KB2.4 Çözümleme', 'KB2.17 Değerlendirme'],
    egilimler: ['E2.2 Sorumluluk', 'E1.6 Seçicilik'],
    sdb: ['SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D1 Adalet', 'D6 Dürüstlük', 'D14 Saygı'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık (OB2.3 Fikrî Mülkiyet Haklarını Bilerek Davranma)'],
    ogrenmeCiktilari: [
      'BTY.6.4.3. Telif hakkı kavramını ve kapsadığı dijital eser türlerini açıklayabilme.',
      'BTY.6.4.4. Dijital projelerde telif haklarına uygun içerik seçebilme ve doğru atıf (kaynak gösterme) yapabilme.',
    ],
    temelKabuller: 'Öğrenciler önceki haftada bilişim etiği ve fikrî emeğe saygı temelini edinmiştir.',
    onDegerlendirme: '“İnternette gördüğümüz her fotoğraf veya müzik ücretsiz ve sınırsızca kullanılabilir mi?” sorusuyla ön yargılar yoklanır.',
    kopruKurma: '“Kendi çizdiğiniz çok güzel bir resmi başka biri izinsiz kopyalayıp kendi adıyla yarışmaya gönderse ne hissedersiniz?” sorusuyla empati kurulur.',
    hour1Steps: [
      'Telif Hakkı Nedir? (20 dk): Metin, müzik, fotoğraf, video, yazılım, 3B model ve oyun tasarımlarının telif hakkı kapsamında olduğu; © sembolünün anlamı açıklanır.',
      'İzin ve Atıf Kuralları (20 dk): Eser sahibinden izin alma, telifsiz görsel/ses bankaları ve doğru kaynak gösterme biçimi örneklenir.',
    ],
    hour2Steps: [
      'Telif Dedektifi Uygulaması (25 dk): Örnek bir sunum dosyasındaki 5 farklı medya ögesi incelenerek hangilerinin telif ihlali oluşturduğu tespit edilir ve düzeltilir.',
      'Özet (15 dk): Korsan yazılım/içerik kullanmanın hem yasal hem de güvenlik riskleri (zararlı yazılım bulaşması) vurgulanır.',
    ],
    zenginlestirme: 'Kendi ürettiği bir dijital çizim veya Scratch oyunu için eser sahibi bilgilendirme ve kullanım izni metni hazırlanır.',
    destekleme: '© sembolü ve “İzinli / İzinsiz” görsel örnek kartlarıyla kavram somutlaştırılır.',
    ogretmenYansitmalari: 'Arama motorunda çıkan her görselin serbest olmadığı bilincinin yerleştiği kontrol edilir.',
    intro:
      'Telif hakkı, bir kişinin kendi zekâsı ve emeğiyle ürettiği yazı, müzik, resim, video veya bilgisayar yazılımı üzerindeki yasal haklarını koruyan düzenlemedir.',
    section1Heading: 'Hangi Eserler Telif Hakkı Kapsamındadır?',
    section1Body: [
      'Bir eser oluşturulduğu andan itibaren eser sahibinin hakkı doğar. İnternette herkese açık görünmesi, o içeriğin telifsiz olduğu anlamına gelmez.',
    ],
    section1Points: [
      'Kitaplar, makaleler, blog yazıları ve sunumlar.',
      'Fotoğraflar, çizimler, logolar ve videolar.',
      'Müzikler, ses efektleri ve sesli kitaplar.',
      'Bilgisayar yazılımları, mobil uygulamalar ve oyunlar.',
    ],
    section2Heading: 'Projelerimizde Telif Haklarına Nasıl Uyarız?',
    section2Body: [
      'Ödev ve projelerimizde mümkün olduğunca kendi çektiğimiz fotoğraf ve çizimleri kullanmalı; dış kaynak gerekiyorsa telifsiz (kamu malı veya Creative Commons) arşivlerden seçip eser sahibini belirtmeliyiz.',
    ],
    section2Points: [
      'Korsan yazılım ve kaçak film/oyun sitelerinden uzak durun; bunlar hem yasa dışıdır hem de virüs riski taşır.',
      'Alıntı yaptığınızda yazar adı, site adı ve erişim bağlantısını kaynakçada gösterin.',
    ],
    keyTerms: [
      { term: 'Telif Hakkı (©)', definition: 'Eser sahibinin ürettiği fikrî ve sanatsal ürün üzerindeki maddi ve manevi yasal haklarıdır.' },
      { term: 'Fikrî Mülkiyet', definition: 'İnsan zihninin ürünü olan eser, buluş ve tasarımların hukuki mülkiyetidir.' },
      { term: 'Kamu Malı (Public Domain)', definition: 'Telif süresi dolmuş veya eser sahibi tarafından herkesin serbest kullanımına açılmış içeriklerdir.' },
    ],
    realLifeExample:
      'Bir öğrenci okul videosu için popüler bir şarkıyı izinsiz eklemek yerine telifsiz müzik kütüphanesinden uygun bir parça seçer ve kapanışta bestecinin adını yazar.',
    summaryNote:
      'Telif hakkına saygı göstermek, üreten insanların emeğini korur ve yeni eserlerin doğmasına destek olur.',
    mainActivity: {
      title: 'Sunumda Telif Denetimi',
      type: 'Analiz ve Düzeltme',
      duration: '25 Dakika',
      materials: ['Örnek sunum senaryosu', 'Kontrol listesi'],
      steps: [
        'Verilen örnek sunumda kullanılan 4 içeriği (kendi çektiği fotoğraf, izinsiz alınan film karesi, kaynak gösterilen MEB metni, korsan indirilen müzik) inceleyin.',
        'Hangilerinin telif kurallarına uygun, hangilerinin uygun olmadığını işaretleyin.',
        'Uygun olmayan içerikler için yasal ve güvenli alternatif önerin.',
      ],
      expectedOutput: 'Telif ihlallerini belirleyen ve yasal alternatifler sunan denetim tablosu.',
    },
    extraActivity: {
      title: 'Kendi Eserime Telif Etiketi',
      type: 'Yaratıcı Uygulama',
      duration: '10 Dakika',
      materials: ['Defter veya çizim aracı'],
      steps: [
        'Özgün bir slogan veya küçük bir dijital simge tasarlayın.',
        'Altına “© 2025 [Adınız] – Eğitim amaçlı kaynak göstererek kullanılabilir” notunu ekleyin.',
      ],
      expectedOutput: 'Eser sahipliği bilinci kazandıran özgün mini tasarım.',
    },
    questions: [
      {
        question: 'Telif hakkını ifade eden uluslararası sembol hangisidir?',
        options: ['©', '@', '#', '%'],
        correctIndex: 0,
        explanation: '© (Copyright) sembolü eserin telif hakkı ile korunduğunu gösterir.',
      },
      {
        question: 'İnternet arama motorunda bulduğumuz bir fotoğrafı okul videomuzda kullanmadan önce neye dikkat etmeliyiz?',
        options: [
          'Sadece renkli olmasına',
          'Telif/lisans durumunun paylaşıma izin verip vermediğine ve kaynak gösterme şartına',
          'Dosya adının kısa olmasına',
          'Sabah saatinde indirilmiş olmasına',
        ],
        correctIndex: 1,
        explanation: 'Her görselin kullanım lisansı kontrol edilmeli ve gerekiyorsa eser sahibine atıf yapılmalıdır.',
      },
      {
        question: 'Korsan (lisanssız/kırılmış) yazılım indirmenin telif ihlali dışındaki en büyük riski nedir?',
        options: [
          'Ekran parlaklığının artması',
          'Bilgisayara zararlı yazılım (virüs, fidye yazılımı) bulaşma riski',
          'Klavye tuşlarının büyümesi',
          'İnternetin hızlanması',
        ],
        correctIndex: 1,
        explanation: 'Korsan yazılımlar sıklıkla zararlı kodlar içerir ve kişisel verileri tehlikeye atar.',
      },
    ],
    extraAssessment: {
      title: 'Doğru Kaynakça Hazırlama Görevi',
      type: 'Uygulamalı Değerlendirme',
      taskDescription:
        'Bir proje için seçeceğiniz 1 metin, 1 görsel ve 1 ses dosyasının yasal kullanım şartlarını inceleyip standart kaynakça listesi oluşturunuz.',
      rubricCriteria: [
        'Seçilen tüm kaynaklar telif kurallarına uygundur.',
        'Eser sahibi, başlık ve kaynak bilgisi eksiksiz yazılmıştır.',
      ],
    },
  },
  {
    id: 'g6-w11',
    themeId: 'g6-t4',
    order: 11,
    weekNumber: 11,
    weekLabel: '11. Hafta',
    pageNumber: '102',
    title: 'GÜVENLİ SİBER ORTAM',
    summary:
      'Siber tehdit türlerini (oltalama, zararlı yazılım, sosyal mühendislik) tanır; güçlü parola, iki aşamalı doğrulama ve güncelleme stratejileri uygular.',
    alanBecerileri: [
      'BTYAB6.1 Dijital Güvenlik Önlemlerini Yönetme',
      'BTYAB6.2 Dijital Güvenlik Önlemlerini Uygulama',
      'BTYAB6.3 Siber Saldırılara Karşı Savunma Stratejilerini Kullanma',
    ],
    kavramsalBeceriler: ['KB2.8 Sorgulama', 'KB3.2 Problem Çözme'],
    egilimler: ['E3.9 Şüphe Duyma', 'E2.2 Sorumluluk'],
    sdb: ['SDB1.2 Kendini Düzenleme', 'SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D8 Mahremiyet', 'D16 Sorumluluk'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık (OB2.8 E-Güvenlik Önlemleri Alma)'],
    ogrenmeCiktilari: [
      'BTY.6.4.5. Yaygın siber tehditleri (oltalama, zararlı yazılım, sahte bağlantılar) ayırt edebilme.',
      'BTY.6.4.6. Kişisel cihaz ve hesap güvenliği için çok katmanlı dijital savunma önlemleri uygulayabilme.',
    ],
    temelKabuller: 'Öğrenciler 5. sınıftan güçlü şifre ve kişisel bilgi gizliliği kavramlarını bilir.',
    onDegerlendirme: '“Tebrikler! 100.000 TL değerinde tablet kazandınız, hemen tıklayıp şifrenizi girin!” mesajı gösterilerek ilk tepkiler alınır.',
    kopruKurma: 'Evimizin kapısını kilitlemek, alarm kurmak ve tanımadığımız kişilere kapıyı açmamak ile siber güvenlik katmanları karşılaştırılır.',
    hour1Steps: [
      'Siber Tehditleri Tanıyalım (20 dk): Oltalama (Phishing), Zararlı Yazılım (Virüs, Truva Atı, Fidye Yazılımı), Sosyal Mühendislik ve Güvensiz Ortak Wi-Fi riskleri açıklanır.',
      'Savunma Kalkanı (20 dk): Güçlü ve benzersiz parola, İki Aşamalı Doğrulama (2FA), HTTPS kilidi, yazılım güncellemeleri ve düzenli yedekleme anlatılır.',
    ],
    hour2Steps: [
      'Oltalama (Phishing) Avı Atölyesi (25 dk): 4 örnek e-posta/mesaj ekran görüntüsü incelenerek sahte adres, aciliyet baskısı ve yazım hatası ipuçları yakalanır.',
      'Güvenli Siber Ortam Kontrol Listesi (15 dk): Öğrenciler kendi cihaz/hesap alışkanlıklarını değerlendirir.',
    ],
    zenginlestirme: 'Parola yöneticisi mantığı ve fidye yazılımına karşı 3-2-1 yedekleme stratejisi tanıtılır.',
    destekleme: 'Sahte/Gerçek mesaj karşılaştırmasında ipuçları kırmızı çerçevelerle adım adım gösterilir.',
    ogretmenYansitmalari: 'Öğrencilerin gerçek parolalarını asla sınıfta veya örneklerde paylaşmamaları özellikle hatırlatılır.',
    intro:
      'Güvenli bir siber ortam, yalnızca antivirüs programı kurmakla değil; bilinçli, dikkatli ve sorgulayıcı bir kullanıcı olmakla sağlanır.',
    section1Heading: 'Başlıca Siber Tehditler',
    section1Body: [
      'Kötü niyetli kişiler teknik açıkların yanında çoğu zaman insanların aceleciliğini, merakını veya heyecanını hedef alır.',
    ],
    section1Points: [
      'Oltalama (Phishing): Resmî kurum veya oyun şirketi gibi davranarak parola ve kart bilgisi çalmaya çalışan sahte mesaj/siteler.',
      'Zararlı Yazılımlar: Virüs, solucan, Truva atı (Trojan) ve dosyaları kilitleyen fidye yazılımları.',
      'Sosyal Mühendislik: Güven kazanarak veya korkutarak kişiden gizli bilgi alma taktikleri.',
    ],
    section2Heading: 'Siber Savunma Stratejileri',
    section2Body: [
      'Hesaplarımızı tek bir kilit yerine çok katmanlı güvenlik önlemleriyle korumalıyız.',
    ],
    section2Points: [
      'Her hesap için en az 10-12 karakterli, büyük/küçük harf, rakam ve sembol içeren farklı parolalar kullanın.',
      'İki Aşamalı Doğrulamayı (2FA) mutlaka açın.',
      'İşletim sistemi ve uygulamaları güncel tutun; şüpheli bağlantılara tıklamayın.',
      'Önemli ödev ve projelerinizi düzenli yedekleyin.',
    ],
    keyTerms: [
      { term: 'Oltalama (Phishing)', definition: 'Sahte e-posta, SMS veya web siteleriyle kullanıcıların parola ve verilerini çalma girişimidir.' },
      { term: 'İki Aşamalı Doğrulama (2FA)', definition: 'Parolaya ek olarak telefon/uygulama koduyla ikinci bir kimlik doğrulaması istemektir.' },
      { term: 'HTTPS', definition: 'Tarayıcı ile web sitesi arasındaki iletişimin şifreli olduğunu gösteren güvenli protokoldür.' },
    ],
    realLifeExample:
      'Bir oyun hesabına “ücretsiz altın” vaadiyle gelen bağlantının adres çubuğunda harf hatası olduğunu fark eden öğrenci, linke tıklamadan mesajı siler ve ailesine haber verir.',
    summaryNote:
      'Şüpheci olmak, güçlü parola + 2FA kullanmak ve güncel yazılım tercih etmek siber saldırıların büyük çoğunluğunu engeller.',
    mainActivity: {
      title: 'Oltalama (Phishing) Avcısı',
      type: 'Senaryo İnceleme',
      duration: '25 Dakika',
      materials: ['Örnek mesaj kartları', 'İşaretleyici kalem'],
      steps: [
        '4 örnek mesajı (Okul duyurusu, “Hesabın 10 dakika içinde kapanacak!” e-postası, “Bedava oyun puanı” linki, Kargo takip bildirimi) inceleyin.',
        'Her mesajda gönderici adresini, aciliyet baskısını ve bağlantıyı kontrol edin.',
        'Oltalama olanları işaretleyip neden şüpheli olduklarını 2’şer kanıtla yazın.',
      ],
      expectedOutput: 'Oltalama ipuçlarını kanıtlarıyla ortaya koyan siber güvenlik analiz formu.',
    },
    extraActivity: {
      title: 'Güçlü Parola Tarifi (Gerçek Parola Yazmadan)',
      type: 'Bireysel Uygulama',
      duration: '10 Dakika',
      materials: ['Defter'],
      steps: [
        'Sevdiğiniz bir cümlenin baş harfleri, rakam ve sembol kullanarak güçlü parola üretme yöntemini (ör. “Her sabah 7’de 2 bardak su!” -> Hs7’d2bs!) örnekleyin.',
        'Bu yöntemin neden kolay hatırlanıp zor tahmin edildiğini açıklayın.',
      ],
      expectedOutput: 'Güçlü parola oluşturma stratejisini gösteren örnek çalışma.',
    },
    questions: [
      {
        question: '“Hesabınız 5 dakika içinde silinecek, hemen bu bağlantıya tıklayıp şifrenizi girin!” şeklindeki sahte mesaj hangi saldırı türüne örnektir?',
        options: ['Yedekleme', 'Oltalama (Phishing)', 'Güncelleme', 'Şifreleme'],
        correctIndex: 1,
        explanation: 'Aciliyet baskısıyla sahte sayfaya yönlendirip parola çalmaya çalışmak oltalama (phishing) saldırısıdır.',
      },
      {
        question: 'Hesap güvenliğini artırmak için parolaya ek olarak telefonunuza gelen tek kullanımlık kodu girmeyi sağlayan özellik hangisidir?',
        options: ['İki Aşamalı Doğrulama (2FA)', 'Kopyala-Yapıştır', 'Ekran Kaydı', 'Otomatik Doldurma'],
        correctIndex: 0,
        explanation: 'İki aşamalı doğrulama, parolanız çalınsa bile hesabınıza izinsiz girilmesini engeller.',
      },
      {
        question: 'Aşağıdakilerden hangisi güvenli bir siber alışkanlık DEĞİLDİR?',
        options: [
          'Tüm sitelerde aynı kolay parolayı kullanmak',
          'İşletim sistemi güncellemelerini yapmak',
          'Ortak bilgisayarlarda oturumu kapatmak',
          'Bilinmeyen dosya eklerini açmamak',
        ],
        correctIndex: 0,
        explanation: 'Tüm sitelerde aynı parolayı kullanmak bir hesap ele geçirildiğinde tüm hesapların tehlikeye girmesine yol açar.',
      },
    ],
    extraAssessment: {
      title: 'Aile İçi Siber Güvenlik Kontrol Rehberi',
      type: 'Performans Görevi',
      taskDescription:
        'Evdeki cihazlar ve internet hesapları için 6 maddelik bir “Güvenli Siber Ortam Kontrol Listesi” hazırlayınız ve ailenizle değerlendiriniz.',
      rubricCriteria: [
        'Parola, 2FA, güncelleme, yedekleme ve oltalama önlemlerini içerir.',
        'Maddeler anlaşılır ve uygulanabilirdir.',
      ],
    },
  },
  {
    id: 'g6-w12',
    themeId: 'g6-t4',
    order: 12,
    weekNumber: 12,
    weekLabel: '12. Hafta',
    pageNumber: '107',
    title: 'LİSANS TÜRLERİ',
    summary:
      'Yazılım ve içerik lisans türlerini (ücretsiz, açık kaynak, deneme/demo, ücretli/ticari, Creative Commons) ayırt eder ve uygun seçim yapar.',
    alanBecerileri: ['BTYAB1.1 Bilişim Teknolojilerini Sınıflandırma', 'BTYAB6.1 Dijital Güvenlik Önlemlerini Yönetme'],
    kavramsalBeceriler: ['KB2.5 Sınıflandırma', 'KB2.7 Karşılaştırma', 'KB3.1 Karar Verme'],
    egilimler: ['E1.6 Seçicilik', 'E2.2 Sorumluluk'],
    sdb: ['SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D1 Adalet', 'D6 Dürüstlük', 'D17 Tasarruf'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık', 'OB3 Finansal Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.4.7. Yazılım lisans türlerini (ücretli, ücretsiz, deneme/demo, açık kaynak) özelliklerine göre sınıflandırabilme.',
      'BTY.6.4.8. Creative Commons simgelerini yorumlayarak dijital içerikleri lisans şartlarına uygun kullanabilme.',
    ],
    temelKabuller: 'Öğrenciler önceki haftada telif hakkı kavramını öğrenmiştir.',
    onDegerlendirme: '“LibreOffice, Scratch, Pardus ve ücretli bir oyun arasındaki kullanım hakları farkı nedir?” sorusu yöneltilir.',
    kopruKurma: 'Bir kitabı kütüphaneden ödünç almak, satın almak veya fotokopi izni almak ile yazılım lisansları benzetilir.',
    hour1Steps: [
      'Yazılım Lisans Türleri (20 dk): Lisanslı/Ticari, Ücretsiz (Freeware), Deneme/Süreli (Trial/Demo), Beta ve Açık Kaynak Kodlu (Open Source — ör. Pardus, LibreOffice, Scratch, Audacity) yazılımlar karşılaştırılır.',
      'Creative Commons (CC) Simgeleri (20 dk): BY (Atıf), NC (Ticari Olmayan), ND (Türetilemez), SA (Aynı Lisansla Paylaş) simgeleri görsel kartlarla açıklanır.',
    ],
    hour2Steps: [
      'Lisans Seçim Atölyesi (25 dk): Öğrenciler okul laboratuvarı için bütçe dostu, yasal ve açık kaynaklı yazılım paketi listesi oluşturur.',
      'CC Rozet Çözümleme (15 dk): Verilen 4 farklı CC lisans kombinasyonunun neye izin verip vermediği yorumlanır.',
    ],
    zenginlestirme: 'Millî işletim sistemimiz Pardus’un açık kaynak felsefesi ve ülke ekonomisine/tasarrufuna katkısı araştırılır.',
    destekleme: 'Lisans türleri özet tablosu ve simge eşleştirme kartları kullanılır.',
    ogretmenYansitmalari: 'Ücretsiz (Freeware) ile Açık Kaynak (Open Source) arasındaki farkın doğru anlaşıldığı kontrol edilir.',
    intro:
      'Lisans, bir yazılımı veya dijital eseri hangi şartlarda kullanabileceğimizi, kopyalayabileceğimizi veya değiştirebileceğimizi belirleyen kullanım sözleşmesidir.',
    section1Heading: 'Yazılım Lisans Türleri',
    section1Body: [
      'Her yazılım aynı koşullarla sunulmaz. İhtiyacımıza göre yasal ve güvenli lisans türünü seçmek hem hak ihlalini önler hem de bütçeyi korur.',
    ],
    section1Points: [
      'Ticari (Ücretli) Yazılım: Kullanım hakkı satın alınarak edinilen yazılımlardır.',
      'Ücretsiz (Freeware): Para ödemeden kullanılabilir ancak kaynak kodları kapalıdır, değiştirilemez.',
      'Deneme / Demo (Trial): Belirli süre veya kısıtlı özelliklerle denemek için sunulur.',
      'Açık Kaynak Kodlu Yazılım: Kaynak kodları herkese açıktır; incelenebilir, geliştirilebilir ve genellikle ücretsizdir (örn. Pardus, LibreOffice, GIMP, Audacity).',
    ],
    section2Heading: 'Creative Commons (CC) İçerik Lisansları',
    section2Body: [
      'Fotoğraf, müzik ve ders materyali üreten kişiler eserlerinin hangi koşullarla paylaşılabileceğini Creative Commons simgeleriyle belirtir.',
    ],
    section2Points: [
      'BY (Atıf): Eser sahibinin adını belirtmek zorunludur.',
      'NC (Gayriticari): Ticari kazanç amacıyla kullanılamaz.',
      'SA (Aynı Lisansla Paylaş): Değiştirilen yeni eser de aynı lisansla paylaşılmalıdır.',
      'ND (Türetilemez): Eser üzerinde değişiklik yapılamaz, olduğu gibi paylaşılır.',
    ],
    keyTerms: [
      { term: 'Açık Kaynak Kodlu Yazılım', definition: 'Kaynak kodları paylaşılan, kullanıcıların inceleyip geliştirebildiği şeffaf yazılımlardır.' },
      { term: 'Freeware', definition: 'Ücretsiz kullanılabilen fakat kaynak kodu kapalı olan yazılımlardır.' },
      { term: 'Creative Commons (CC)', definition: 'Eser sahiplerinin içeriklerinin hangi koşullarla kullanılabileceğini kolayca belirlemesini sağlayan lisans sistemidir.' },
    ],
    realLifeExample:
      'Bir okul bilişim laboratuvarı, yüksek lisans ücretleri ödemek yerine açık kaynaklı Pardus işletim sistemi, LibreOffice ve GIMP kurarak hem tasarruf sağlar hem yasal yazılım kullanır.',
    summaryNote:
      'Açık kaynaklı ve doğru lisanslı yazılımlar kullanmak yasal, güvenli ve ekonomiktir.',
    mainActivity: {
      title: 'Okul Laboratuvarı İçin Açık Kaynak Paketi',
      type: 'Karar Verme ve Tablo Oluşturma',
      duration: '25 Dakika',
      materials: ['Çalışma kâğıdı'],
      steps: [
        'İşletim sistemi, metin/tablo, görsel düzenleme, ses düzenleme ve kodlama başlıklarını tabloya yazın.',
        'Her kategori için yasal ve ücretsiz/açık kaynak bir yazılım önerin (örn. Pardus, LibreOffice, GIMP, Audacity, Scratch).',
        'Korsan yazılım yerine bu paketi seçmenin 3 faydasını yazın.',
      ],
      expectedOutput: '5 kategorilik yasal/açık kaynak okul yazılım listesi ve gerekçe raporu.',
    },
    extraActivity: {
      title: 'CC Sembolleri Çözümleme',
      type: 'Eşleştirme Oyunu',
      duration: '15 Dakika',
      materials: ['CC sembol kartları'],
      steps: [
        '“CC BY-NC” lisanslı bir fotoğrafı okul ödevinde kaynak göstererek kullanabilir miyiz? Peki satılan bir tişörte basabilir miyiz? Sorularını yanıtlayın.',
      ],
      expectedOutput: 'CC lisans kombinasyonlarını doğru yorumlama becerisi.',
    },
    questions: [
      {
        question: 'Kaynak kodları herkese açık olan, incelenip geliştirilebilen yazılım türü hangisidir?',
        options: ['Açık Kaynak Kodlu Yazılım', 'Deneme (Trial) Yazılım', 'Korsan Yazılım', 'Kilitli Yazılım'],
        correctIndex: 0,
        explanation: 'Açık kaynak kodlu yazılımlar şeffaftır ve kullanıcıların inceleyip geliştirmesine açıktır.',
      },
      {
        question: 'Belirli bir süre (örneğin 30 gün) boyunca yazılımı test etmemize izin veren lisans türü hangisidir?',
        options: ['Kamu Malı', 'Deneme (Trial) Sürümü', 'Açık Kaynak', 'Beta Testi'],
        correctIndex: 1,
        explanation: 'Deneme (Trial) sürümleri satın almadan önce yazılımı belirli süre denemek için sunulur.',
      },
      {
        question: 'Bir fotoğrafın altında “CC BY-NC” yazıyorsa bu görseli nasıl kullanabiliriz?',
        options: [
          'Kaynak göstermeden satabiliriz',
          'Eser sahibine atıf yaparak ve ticari amaç gütmeden kullanabiliriz',
          'Hiçbir şekilde okul ödevinde bile kullanamayız',
          'Kendi adımızı yazıp sahiplenebiliriz',
        ],
        correctIndex: 1,
        explanation: 'BY atıf zorunluluğunu, NC ise ticari amaçla kullanılamayacağını ifade eder.',
      },
    ],
    extraAssessment: {
      title: 'Lisans Karşılaştırma İnfografiği',
      type: 'Performans Görevi',
      taskDescription:
        'Ücretli, Ücretsiz (Freeware), Deneme (Demo) ve Açık Kaynak yazılım lisanslarını 1’er gerçek örnekle karşılaştıran sade bir bilgi kartı hazırlayınız.',
      rubricCriteria: [
        'Dört lisans türü doğru tanımlanmıştır.',
        'Her tür için doğru gerçek yazılım örneği verilmiştir.',
        'Açık kaynak ile freeware farkı net gösterilmiştir.',
      ],
    },
  },
  {
    id: 'g6-w13',
    themeId: 'g6-t5',
    order: 13,
    weekNumber: 13,
    weekLabel: '13. Hafta',
    pageNumber: '114',
    title: 'YAPAY ZEKÂDA VERİNİN ROLÜ',
    summary:
      'Yapay zekâ sistemlerinin verilerden nasıl örüntü öğrendiğini, veri kalitesi, etiketleme ve veri yanlılığı (bias) kavramlarını keşfeder.',
    alanBecerileri: ['BTYAB5.1 Problemi Belirleme', 'BTYAB5.2 Verileri Toplama ve Düzenleme', 'BTYAB5.4 Bulguları Yorumlama'],
    kavramsalBeceriler: ['KB2.5 Sınıflandırma', 'KB2.9 Genelleme', 'KB3.3 Eleştirel Düşünme'],
    egilimler: ['E1.1 Merak', 'E3.6 Analitiklik', 'E3.10 Eleştirel Bakma'],
    sdb: ['SDB2.3 Sosyal Farkındalık', 'SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D1 Adalet', 'D6 Dürüstlük', 'D8 Mahremiyet'],
    okuryazarlik: ['OB7 Veri Okuryazarlığı', 'OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.5.1. Yapay zekâ sistemlerinde eğitim verisi, etiketleme ve test verisi kavramlarını açıklayabilme.',
      'BTY.6.5.2. Eksik veya yanlı verinin yapay zekâ kararlarını nasıl etkilediğini örneklerle yorumlayabilme.',
    ],
    temelKabuller: 'Öğrenciler 5. sınıftan yapay zekânın temel kavramlarını ve kullanım alanlarını tanır.',
    onDegerlendirme: '“Bir bebeğe sadece kırmızı elma gösterip hiç yeşil elma göstermezsek, yeşil elmayı görünce ne der?” sorusuyla veri çeşitliliği sezdirilir.',
    kopruKurma: 'İnsanın deneyimlerle öğrenmesi ile yapay zekânın çok sayıda etiketli veriden örüntü çıkarması benzetilir.',
    hour1Steps: [
      'Veri Yapay Zekânın Yakıtıdır (15 dk): Veri, veri seti, etiketleme (labeling), eğitim verisi ve test verisi kavramları görsel örneklerle anlatılır.',
      'Veri Yanlılığı Deneyi (25 dk): Sadece gündüz çekilmiş kedi fotoğraflarıyla eğitilen bir modelin gece çekilen kediyi tanıyamaması üzerinden veri çeşitliliği ve adalet tartışılır.',
    ],
    hour2Steps: [
      'Bilgisayarsız Etkinlik: Meyve Sınıflandırıcı Veri Seti (25 dk): Öğrenciler kağıt kartlarda meyve özelliklerini (renk, şekil, boyut) tablo hâlinde etiketler ve yeni gelen bir kartı tahmin eder.',
      'Veri Gizliliği Vurgusu (15 dk): Yapay zekâ araçlarına kişisel bilgi, okul numarası veya özel fotoğraf yüklenmemesi gerektiği pekiştirilir.',
    ],
    zenginlestirme: 'Sınıf içi bir geri dönüşüm sınıflandırıcısı (kâğıt, plastik, cam, metal) için kaç farklı açı ve ışık koşulunda veri toplanması gerektiği planlanır.',
    destekleme: 'Renkli özellik kartlarıyla “Etiketle -> Eğit -> Test Et” döngüsü somut olarak uygulanır.',
    ogretmenYansitmalari: 'Öğrencilerin “Yapay zekâ her şeyi bilir” yanılgısı yerine “Yapay zekâ ancak verisi kadar iyidir” bilincine ulaşması gözlemlenir.',
    intro:
      'Yapay zekâ kendi kendine sihirli biçimde akıllı olmaz; tıpkı çok soru çözen bir öğrenci gibi, kendisine verilen düzenli ve doğru verilerdeki örüntüleri inceleyerek öğrenir.',
    section1Heading: 'Eğitim Verisi, Etiketleme ve Test Verisi',
    section1Body: [
      'Bir yapay zekâ modelinin örneğin plastik şişe ile cam şişeyi ayırabilmesi için yüzlerce örnek görselle beslenmesi ve her örneğin doğru şekilde etiketlenmesi gerekir.',
      'Model eğitildikten sonra daha önce hiç görmediği “test verisi” ile sınanır ve başarı oranı ölçülür.',
    ],
    section1Points: [
      'Veri Seti: Benzer amaçla toplanmış düzenli görsel, metin, ses veya sayı koleksiyonu.',
      'Etiketleme: Her verinin hangi sınıfa ait olduğunu işaretleme (örn. “Kâğıt”, “Plastik”).',
      'Test Verisi: Modelin ezberleyip ezberlemediğini ölçmek için ayrılan yeni örnekler.',
    ],
    section2Heading: 'Veri Kalitesi ve Veri Yanlılığı (Bias)',
    section2Body: [
      '“Çöp girerse çöp çıkar” ilkesi yapay zekâda çok önemlidir. Eksik, hatalı veya tek taraflı (yanlı) verilerle eğitilen bir sistem adil olmayan ve hatalı tahminler üretir.',
    ],
    section2Points: [
      'Çeşitlilik: Farklı ışık, açı, renk ve durumları kapsayan dengeli veri toplanmalıdır.',
      'Gizlilik: Veri toplarken kişisel veriler ve izinsiz fotoğraflar asla kullanılmamalıdır.',
    ],
    keyTerms: [
      { term: 'Veri Seti', definition: 'Yapay zekâ modelini eğitmek ve test etmek için düzenlenen örnekler topluluğudur.' },
      { term: 'Etiketleme', definition: 'Verilerin makinenin anlayacağı biçimde doğru kategori adlarıyla işaretlenmesidir.' },
      { term: 'Veri Yanlılığı (Bias)', definition: 'Veri setinin dengesiz veya eksik olması nedeniyle modelin hatalı/adaletsiz sonuçlar üretmesidir.' },
    ],
    realLifeExample:
      'Bir hava durumu tahmin modeli yalnızca yaz aylarının verileriyle eğitilirse kışın kar yağışını tahmin edemez; doğru tahmin için dört mevsimin dengeli verisi gerekir.',
    summaryNote:
      'Yapay zekânın doğruluğu ve adaleti, doğrudan onu eğittiğimiz verinin kalitesine, çeşitliliğine ve temizliğine bağlıdır.',
    mainActivity: {
      title: 'Geri Dönüşüm Veri Seti Tasarlıyoruz',
      type: 'Grup Çalışması (Bilgisayarsız YZ)',
      duration: '25 Dakika',
      materials: ['Veri kartları', 'Tablo kâğıdı'],
      steps: [
        '“Kâğıt”, “Plastik” ve “Metal” olmak üzere 3 etiket belirleyin.',
        'Her sınıf için en az 5 farklı nesne örneği ve özellik (parlaklık, esneklik, ağırlık) yazın.',
        'Farklı bir gruptan 2 yeni “test nesnesi” isteyip yalnızca oluşturduğunuz veri tablosuna bakarak sınıfını tahmin edin.',
        'Yanlış tahmin çıktıysa veri setine hangi özelliğin eklenmesi gerektiğini tartışın.',
      ],
      expectedOutput: 'Özellik-etiket tablosu ve veri kalitesinin tahmine etkisini gösteren test sonucu.',
    },
    extraActivity: {
      title: 'Eksik Veri Dedektifi',
      type: 'Kısa Analiz',
      duration: '10 Dakika',
      materials: ['Akıllı tahta'],
      steps: [
        'Sadece gündüz ve güneşli havalarda eğitilmiş bir otonom aracın yağmurlu gecede karşılaşabileceği 2 riski yazın ve çözüm önerin.',
      ],
      expectedOutput: 'Veri çeşitliliği eksikliğine yönelik risk-çözüm notu.',
    },
    questions: [
      {
        question: 'Yapay zekâ modeline fotoğrafların “kedi” mi yoksa “köpek” mi olduğunu tanıtarak işaretleme işlemine ne denir?',
        options: ['Etiketleme', 'Biçimlendirme', 'Kırpma', 'Sıkıştırma'],
        correctIndex: 0,
        explanation: 'Verilerin ait olduğu sınıfla işaretlenmesine etiketleme denir.',
      },
      {
        question: 'Sadece tek tür ve sınırlı örneklerle eğitilen bir yapay zekâ modelinde hangi sorun ortaya çıkar?',
        options: [
          'Her zaman %100 doğru çalışır',
          'Veri yanlılığı ve yeni durumlarda yüksek hata oranı oluşur',
          'İnternet hızı artar',
          'Dosya uzantısı değişir',
        ],
        correctIndex: 1,
        explanation: 'Dengesiz ve dar veri setleri modelin genelleme yapmasını engeller ve yanlı kararlara yol açar.',
      },
      {
        question: 'Modelin gerçekten öğrenip öğrenmediğini ölçmek için eğitimde kullanılmayan yeni örneklerden oluşan gruba ne ad verilir?',
        options: ['Test Verisi', 'Şifre Verisi', 'E-Atık', 'Arka Plan Müziği'],
        correctIndex: 0,
        explanation: 'Test verisi, modelin daha önce görmediği örneklerdeki başarısını ölçmek için ayrılır.',
      },
    ],
    extraAssessment: {
      title: 'Dengeli Veri Seti Planı',
      type: 'Performans Görevi',
      taskDescription:
        'Okul bahçesindeki yaprak türlerini tanıyan bir yapay zekâ uygulaması için veri toplama planı hazırlayınız (sınıflar, örnek sayısı, ışık/açı çeşitliliği ve gizlilik önlemleri).',
      rubricCriteria: [
        'En az 3 sınıf ve dengeli örnek sayısı planlanmıştır.',
        'Veri yanlılığını önleyecek çeşitlilik ölçütleri yazılmıştır.',
        'Test verisi ayrı tutulmuştur.',
      ],
    },
  },
  {
    id: 'g6-w14',
    themeId: 'g6-t5',
    order: 14,
    weekNumber: 14,
    weekLabel: '14. Hafta',
    pageNumber: '121',
    title: 'YAPAY ZEKÂ ARAÇLARI',
    summary:
      'Görüntü, ses, metin ve eğitim odaklı yapay zekâ araçlarını kategorize eder; etkili istem (prompt) yazma ve çıktıları doğrulama becerisi kazanır.',
    alanBecerileri: ['BTYAB1.1 Bilişim Teknolojilerini Sınıflandırma', 'BTYAB1.2 Bilişim Teknolojileri ile Çalışma'],
    kavramsalBeceriler: ['KB2.5 Sınıflandırma', 'KB2.17 Değerlendirme', 'KB3.3 Eleştirel Düşünme'],
    egilimler: ['E1.6 Seçicilik', 'E3.8 Soru Sorma', 'E3.10 Eleştirel Bakma'],
    sdb: ['SDB1.2 Kendini Düzenleme', 'SDB3.3 Sorumlu Karar Verme'],
    degerler: ['D6 Dürüstlük', 'D8 Mahremiyet', 'D16 Sorumluluk'],
    okuryazarlik: ['OB1 Bilgi Okuryazarlığı', 'OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.5.3. Yapay zekâ araçlarını işlevlerine (metin, görsel, ses, sınıflandırma) göre sınıflandırabilme.',
      'BTY.6.5.4. Yapay zekâ araçlarını güvenli, etik ve eleştirel bir yaklaşımla kullanabilme.',
    ],
    temelKabuller: 'Öğrenciler yapay zekânın verilerle öğrendiğini ve bilişim etiği kurallarını bilir.',
    onDegerlendirme: '“Çeviri uygulamaları, sesli asistanlar veya fotoğraf kategorileme araçları hangi yapay zekâ türünü kullanır?” sorusu sorulur.',
    kopruKurma: 'Bir asistana net tarif vermek ile belirsiz istek söylemek arasındaki fark üzerinden istem (prompt) kavramı açıklanır.',
    hour1Steps: [
      'Yapay Zekâ Araç Kategorileri (20 dk): Metin/dil araçları, görsel tanıma/üretme araçları, ses/çeviri araçları ve eğitim amaçlı makine öğrenmesi araçları (Teachable Machine, Quick Draw vb.) incelenir.',
      'Net İstem (Prompt) Yazma Sanatı (20 dk): Rol + Görev + Sınıf Düzeyi + Sınır/Biçim bileşenleriyle net ve güvenli yönerge yazma örneklenir.',
    ],
    hour2Steps: [
      'YZ Çıktısını Doğrulama Atölyesi (25 dk): Yapay zekânın üretebileceği hatalı bilgiler (halüsinasyon) örneklenerek öğrencilerin ansiklopedi/ders kitabıyla doğrulama yapması sağlanır.',
      'Güvenli Kullanım Kuralları (15 dk): Yaş sınırı/veli rehberliği, kişisel veri paylaşmama ve ödevi kopyalamadan öğrenme desteği olarak kullanma kuralları özetlenir.',
    ],
    zenginlestirme: 'Aynı konu için zayıf bir istem ile yapılandırılmış iyi bir istemin sonuç kalitesi karşılaştırılır.',
    destekleme: '4 kutulu istem şablonu (Kim? Ne? Kimin için? Nasıl?) kullanılarak adım adım istem yazdırılır.',
    ogretmenYansitmalari: 'Yapay zekânın “kopya makinesi” değil, öğrenmeyi destekleyen ve mutlaka doğrulanması gereken bir yardımcı araç olduğu vurgulanır.',
    intro:
      'Günümüzde çeviriden görsel tanımaya, seslendirmeden veri analizine kadar birçok alanda yapay zekâ araçları kullanılmaktadır. Bu araçlardan verim almanın yolu doğru komut vermek ve çıktıları eleştirel gözle kontrol etmektir.',
    section1Heading: 'Yapay Zekâ Araç Türleri',
    section1Body: [
      'Yapay zekâ araçları işledikleri veri türüne göre gruplandırılır. Öğrenciler için en faydalı araçlar, kavramları somutlaştıran ve deneyim sunan eğitsel araçlardır.',
    ],
    section1Points: [
      'Görüntü Tanıma ve Çizim Araçları: Çizimleri, nesneleri veya bitkileri tanıyan sistemler (örn. Quick, Draw!, Teachable Machine).',
      'Dil ve Çeviri Araçları: Metin özetleme, dil çevirisi ve yazım kontrolü yapan araçlar.',
      'Ses ve Konuşma Araçları: Konuşmayı yazıya veya yazıyı sese çeviren erişilebilirlik uygulamaları.',
    ],
    section2Heading: 'Etkili İstem (Prompt) ve Eleştirel Kontrol',
    section2Body: [
      'Yapay zekâ araçları bazen çok ikna edici görünen ancak tamamen uydurma (yanlış) bilgiler üretebilir. Bu duruma yapay zekâ halüsinasyonu denir.',
      'Bu nedenle yapay zekâdan alınan her bilgi ders kitabından veya güvenilir resmî kaynaklardan doğrulanmalıdır.',
    ],
    section2Points: [
      'Açık ve net istem yazın: Konuyu, sınıf düzeyini ve istediğin biçimi belirt.',
      'Asla ad-soyad, TC kimlik, adres, telefon veya özel fotoğraf paylaşmayın.',
      'Ödevleri doğrudan kopyalamayın; konuyu anlamak ve alıştırma üretmek için yararlanın.',
    ],
    keyTerms: [
      { term: 'İstem (Prompt)', definition: 'Bir yapay zekâ aracına ne yapmasını istediğimizi anlatan açık ve düzenli yönergedir.' },
      { term: 'YZ Halüsinasyonu', definition: 'Yapay zekânın gerçekte olmayan bir bilgiyi doğruymuş gibi üretmesidir.' },
      { term: 'Doğal Dil İşleme', definition: 'Bilgisayarların insan dilini anlama, çevirme ve metin üretme teknolojisidir.' },
    ],
    realLifeExample:
      'İngilizce kelimeleri tekrar etmek isteyen bir öğrenci, “6. sınıf düzeyinde hava durumu kelimeleriyle 5 boşluk doldurma sorusu hazırla” şeklinde net bir istem kullanır ve cevapları kitabıyla karşılaştırır.',
    summaryNote:
      'Yapay zekâ araçları bilinçli, güvenli ve doğrulanarak kullanıldığında öğrenmeyi hızlandıran harika bir yardımcıdır.',
    mainActivity: {
      title: 'Zayıf İstemi Güçlü İsteme Dönüştür',
      type: 'Eşli Çalışma',
      duration: '20 Dakika',
      materials: ['İstem çalışma kartı'],
      steps: [
        'Zayıf istemi inceleyin: “Gezegenler anlat.”',
        'Sınıf düzeyi (6. sınıf), kapsam (iç gezegenler), biçim (madde madde 5 bilgi) ve dil (sade Türkçe) ekleyerek güçlü isteme dönüştürün.',
        'Bu istemde kişisel veri olup olmadığını kontrol edin.',
        'Üretilecek bilgiyi hangi güvenilir kaynaktan doğrulayacağınızı yanına yazın.',
      ],
      expectedOutput: '4 bileşenli güçlü istem örnekleri ve doğrulama stratejisi.',
    },
    extraActivity: {
      title: 'YZ Çıktısında Hata Avı',
      type: 'Eleştirel Okuma',
      duration: '15 Dakika',
      materials: ['Öğretmenin hazırladığı 1 hatalı bilgi içeren kısa metin'],
      steps: [
        'Verilen kısa metindeki yanlış bilimsel veya tarihî bilgiyi ders kitabınızla karşılaştırarak bulun.',
        'Neden körü körüne güvenmememiz gerektiğini 2 cümleyle özetleyin.',
      ],
      expectedOutput: 'Hatalı bilgiyi tespit eden eleştirel okuryazarlık notu.',
    },
    questions: [
      {
        question: 'Bir yapay zekâ aracına ne yapması gerektiğini anlatan açık ve anlaşılır komuta ne ad verilir?',
        options: ['İstem (Prompt)', 'Virüs', 'Çözünürlük', 'E-Atık'],
        correctIndex: 0,
        explanation: 'Yapay zekâ sistemlerine verilen yazılı veya sözlü yönergelere istem (prompt) denir.',
      },
      {
        question: 'Yapay zekânın gerçekte doğru olmayan bir bilgiyi emin bir dille üretmesi karşısında ne yapmalıyız?',
        options: [
          'Hemen ödevimize kopyalamalıyız',
          'Ders kitabı veya .gov.tr/.edu.tr gibi güvenilir kaynaklardan doğrulamalıyız',
          'Herkese paylaşmalıyız',
          'Hiç kontrol etmeden ezberlemeliyiz',
        ],
        correctIndex: 1,
        explanation: 'Yapay zekâ hata (halüsinasyon) yapabilir; çıktılar mutlaka güvenilir kaynaklarla teyit edilmelidir.',
      },
      {
        question: 'Aşağıdakilerden hangisi yapay zekâ aracı kullanırken kesinlikle yapılmamalıdır?',
        options: [
          'Açık ve anlaşılır soru sormak',
          'Kendi ad, adres, telefon gibi kişisel verilerini sohbete yazmak',
          'Sınıf düzeyini belirtmek',
          'Verilen yanıtı kontrol etmek',
        ],
        correctIndex: 1,
        explanation: 'Kişisel ve gizli veriler çevrim içi yapay zekâ araçlarına girilmemelidir.',
      },
    ],
    extraAssessment: {
      title: 'Sorumlu Yapay Zekâ Kullanım Sözleşmesi',
      type: 'Performans Görevi',
      taskDescription:
        'Öğrencilerin yapay zekâ araçlarını güvenli, etik ve verimli kullanması için 5 maddelik “Sınıf YZ Kullanım Rehberi” hazırlayınız.',
      rubricCriteria: [
        'Gizlilik, doğrulama, akademik dürüstlük ve veli/öğretmen rehberliği maddeleri yer alır.',
        'Dil öğrenci dostu ve anlaşılırdır.',
      ],
    },
  },
  {
    id: 'g6-w15',
    themeId: 'g6-t5',
    order: 15,
    weekNumber: 15,
    weekLabel: '15. Hafta',
    pageNumber: '136',
    title: 'YAPAY ZEKÂ ARAÇLARI İLE MODEL GELİŞTİRME',
    summary:
      'Kod yazmadan (Teachable Machine vb.) görüntü veya ses sınıflandırma modeli eğitir, test eder, doğruluk oranını yorumlar ve geliştirir.',
    alanBecerileri: ['BTYAB4.4 Simülasyon/Model Geliştirme', 'BTYAB5.3 Bulgulara Ulaşma'],
    kavramsalBeceriler: ['KB2.2 Gözlemleme', 'KB2.17 Değerlendirme', 'KB3.2 Problem Çözme'],
    egilimler: ['E1.1 Merak', 'E1.3 Azim ve Kararlılık', 'E3.7 Sistematiklik'],
    sdb: ['SDB2.2 İş Birliği', 'SDB1.3 Kendine Uyarlama'],
    degerler: ['D3 Çalışkanlık', 'D12 Sabır', 'D8 Mahremiyet'],
    okuryazarlik: ['OB7 Veri Okuryazarlığı', 'OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.5.5. Basit bir sınıflandırma problemi için görüntü veya ses verileriyle makine öğrenmesi modeli eğitebilme.',
      'BTY.6.5.6. Eğitilen modeli yeni örneklerle test ederek doğruluk oranını artıracak iyileştirmeler yapabilme.',
    ],
    temelKabuller: 'Öğrenciler veri seti, etiketleme ve test verisi kavramlarını bilir.',
    onDegerlendirme: '“Bilgisayarın el hareketimizi (taş-kâğıt-makas) veya bir nesneyi kameradan tanıması için kaç adım gerekir?” sorusu sorulur.',
    kopruKurma: '13. haftadaki kâğıt üzerindeki veri seti etkinliğinin bu hafta gerçek bir bilgisayar modeline dönüşeceği açıklanır.',
    hour1Steps: [
      'Model Geliştirme Döngüsü (15 dk): Problem Tanımla -> Sınıfları Oluştur -> Dengeli Veri Topla -> Modeli Eğit -> Test Et ve İyileştir döngüsü çizilir.',
      'Canlı Demo (25 dk): Teachable Machine (Image/Audio Project) üzerinde nesne (ör. kalem / silgi / defter — öğrenci yüzü çekmeden gizlilik ilkesiyle!) sınıfları oluşturulup model eğitilir.',
    ],
    hour2Steps: [
      'Model Eğitme ve Test Atölyesi (25 dk): Gruplar kendi seçtikleri 3 sınıf (ör. Taş-Kâğıt-Makas veya Geri Dönüşüm nesneleri) için örnekler toplayıp modeli eğitir ve farklı açılardan test eder.',
      'Hata Analizi ve İyileştirme (15 dk): Modelin karıştırdığı durumlar tespit edilip yeni açılardan veri eklenerek doğruluk artışı gözlemlenir.',
    ],
    zenginlestirme: 'Eğitilen modelin dışa aktarılıp blok tabanlı yazılımda (Scratch/mBlock YZ eklentisi) nasıl kullanılabileceği incelenir.',
    destekleme: '2 sınıflı (örn. Kalem / Defter) sadeleştirilmiş veri toplama rehberi ile uygulama desteklenir.',
    ogretmenYansitmalari: 'Kamera kullanılırken öğrenci mahremiyeti gereği yüz görüntüsü yerine nesne/el figürü veya hazır telifsiz görseller tercih edilir.',
    intro:
      'Kendi yapay zekâ modelimizi geliştirmek için ileri düzey kodlama bilmek şart değildir. Makine öğrenmesi eğitim araçlarıyla birkaç dakika içinde nesne veya ses tanıyan modeller oluşturabiliriz.',
    section1Heading: '5 Adımda Yapay Zekâ Modeli Geliştirme',
    section1Body: [
      'Başarılı bir yapay zekâ modeli tek seferde mükemmel olmaz; test edip eksikleri görerek adım adım iyileştirilir.',
    ],
    section1Points: [
      '1. Problem ve Sınıfları Belirle: Modelin neleri ayırt edeceğine karar ver (örn. Kâğıt / Plastik / Metal).',
      '2. Dengeli Veri Topla: Her sınıf için yaklaşık aynı sayıda ve farklı açılardan örnek ekle.',
      '3. Modeli Eğit: Sistemin her sınıfa ait ortak görsel/işitsel örüntüleri öğrenmesini sağla.',
      '4. Test Et: Modelin daha önce görmediği örnekleri göster ve güven yüzdesini incele.',
      '5. İyileştir: Karışıklık olan sınıflara daha çeşitli örnekler ekleyerek tekrar eğit.',
    ],
    section2Heading: 'Model Testinde Güven Yüzdesi ve İyileştirme',
    section2Body: [
      'Model bir nesneyi gördüğünde genellikle yüzde (%) cinsinden bir tahmin skoru verir. Örneğin %92 Kalem, %8 Silgi. Skor düşükse ya ışık değişmiştir ya da veri setinde yeterli çeşitlilik yoktur.',
    ],
    section2Points: [
      'Arka planın hep aynı olması modelin nesne yerine arka planı ezberlemesine neden olabilir.',
      'Eğitimde kullanılmayan farklı renk ve boyutlardaki nesnelerle test yapın.',
    ],
    keyTerms: [
      { term: 'Makine Öğrenmesi Modeli', definition: 'Verilerden örüntü öğrenerek yeni girdiler hakkında tahmin üreten yapay zekâ yapısıdır.' },
      { term: 'Güven Skoru (%)', definition: 'Modelin yaptığı sınıflandırma tahminine ne kadar emin olduğunu gösteren yüzdelik değerdir.' },
      { term: 'Model İyileştirme', definition: 'Test sonuçlarına göre yeni veya daha dengeli veriler ekleyerek modelin başarısını artırmaktır.' },
    ],
    realLifeExample:
      'Bir geri dönüşüm kutusu prototipinde kamera, atılan nesnenin plastik mi kâğıt mı olduğunu öğrencilerin eğittiği modelle %95 güvenle ayırt eder.',
    summaryNote:
      'Model geliştirme döngüsünde en kritik aşama, test sonuçlarına bakarak veri setini çeşitlendirip modeli iyileştirmektir.',
    mainActivity: {
      title: 'Kendi Sınıflandırma Modelini Eğit',
      type: 'Laboratuvar / Etkileşimli Uygulama',
      duration: '25 Dakika',
      materials: ['Bilgisayar', 'Teachable Machine veya sınıf içi nesneler (kalem, silgi, cetvel)'],
      steps: [
        '3 sınıf oluşturun: “Kalem”, “Silgi”, “Defter”.',
        'Her sınıf için en az 20 farklı açıdan görsel örneği toplayın (kişisel yüz görüntüsü kullanmayın).',
        '“Modeli Eğit” butonuna basın ve eğitimin tamamlanmasını bekleyin.',
        'Daha önce göstermediğiniz farklı renkte bir kalemle modeli test edin ve yüzdelik sonucu kaydedin.',
        'Hata varsa yeni örnekler ekleyip ikinci testle karşılaştırın.',
      ],
      expectedOutput: 'Eğitilmiş 3 sınıflı görüntü modeli ve öncesi/sonrası test doğruluk tablosu.',
    },
    extraActivity: {
      title: 'Model Neden Yanıldı?',
      type: 'Problem Çözme',
      duration: '15 Dakika',
      materials: ['Test gözlem formu'],
      steps: [
        'Modelin yanlış tahmin yaptığı bir durumu not edin (ör. karanlık ortam, farklı renk).',
        'Bu hatayı gidermek için veri setine hangi ek örneklerin gerektiğini yazın.',
      ],
      expectedOutput: 'Hata nedenini ve veri iyileştirme önerisini içeren kısa analiz.',
    },
    questions: [
      {
        question: 'Bir görüntü sınıflandırma modelini eğitirken “Kalem” sınıfına 80, “Silgi” sınıfına yalnızca 5 fotoğraf eklersek ne olur?',
        options: [
          'Model çok dengeli çalışır',
          'Model silgiyi tanımakta zorlanır ve çoğu nesneyi kalem sanma eğilimi gösterir',
          'Kamera çözünürlüğü artar',
          'Eğitim hiç başlamaz',
        ],
        correctIndex: 1,
        explanation: 'Dengesiz veri dağılımı modelin az örneği olan sınıfı öğrenmesini zorlaştırır.',
      },
      {
        question: 'Modelin eğitim sırasında hep aynı masanın üzerinde çekilen fotoğraflarla eğitilmesi hangi soruna yol açabilir?',
        options: [
          'Farklı bir arka planda nesneyi tanıyamaması',
          'Bilgisayarın kapanması',
          'Ses kaydının silinmesi',
          'Dosyanın PDF olması',
        ],
        correctIndex: 0,
        explanation: 'Model nesne yerine arka planı ipucu olarak öğrenebilir; bu yüzden farklı ortam ve açılardan veri toplanmalıdır.',
      },
      {
        question: 'Model geliştirme döngüsünde “Eğit” adımından hemen sonra hangi adım gelir?',
        options: ['Silme', 'Test Etme ve Değerlendirme', 'Yazdırma', 'Şifreleme'],
        correctIndex: 1,
        explanation: 'Eğitilen modelin başarısını görmek için yeni örneklerle test edilmesi gerekir.',
      },
    ],
    extraAssessment: {
      title: 'Model Test Raporu',
      type: 'Performans Görevi',
      taskDescription:
        'Eğittiğiniz sınıflandırma modelini en az 6 yeni örnekle test edip doğru/yanlış sonuçları bir tabloya kaydediniz ve başarımı artırmak için yaptığınız iyileştirmeyi açıklayınız.',
      rubricCriteria: [
        'Sınıflar ve örnek sayıları dengelidir.',
        'Test sonuçları tablo hâlinde raporlanmıştır.',
        'En az bir somut iyileştirme denemesi yapılmıştır.',
      ],
    },
  },
  {
    id: 'g6-w16',
    themeId: 'g6-t6',
    order: 16,
    weekNumber: 16,
    weekLabel: '16. Hafta',
    pageNumber: '161',
    title: 'BLOK TABANLI PROGRAMLAMA ORTAMINA GİRİŞ',
    summary:
      'Scratch / mBlock arayüzünü (sahne, kukla, dekor, blok kategorileri, koordinat düzlemi) tanır ve ilk etkileşimli animasyonu oluşturur.',
    alanBecerileri: ['BTYAB3.1 Yazılım Geliştirme Ortamını Hazırlama', 'BTYAB2.1 Algoritmik Düşünme'],
    kavramsalBeceriler: ['KB2.4 Çözümleme', 'KB2.13 Yapılandırma'],
    egilimler: ['E1.1 Merak', 'E2.5 Oyunseverlik', 'E3.7 Sistematiklik'],
    sdb: ['SDB1.1 Kendini Tanıma', 'SDB1.2 Kendini Düzenleme'],
    degerler: ['D3 Çalışkanlık', 'D12 Sabır'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık'],
    ogrenmeCiktilari: [
      'BTY.6.6.1. Blok tabanlı programlama ortamının temel bileşenlerini (sahne, kukla, dekor, kod alanı) tanıyabilme.',
      'BTY.6.6.2. Olay, hareket ve görünüm bloklarını kullanarak koordinat düzleminde temel komut dizileri oluşturabilme.',
    ],
    temelKabuller: 'Öğrenciler 5. sınıftan algoritma adımları ve temel blok kodlama deneyimine sahiptir.',
    onDegerlendirme: '“Bir karaktere sahnede sağa gitmesini söylerken x değeri mi artar yoksa y değeri mi?” sorusuyla koordinat bilgisi yoklanır.',
    kopruKurma: 'Bir tiyatro sahnesindeki dekor, oyuncular ve senaryo ile Scratch’teki dekor, kuklalar ve kod blokları eşleştirilir.',
    hour1Steps: [
      'Arayüz Keşfi (15 dk): Sahne, kukla listesi, dekorlar, kostümler, sesler ve renk kodlu blok kategorileri (Hareket, Görünüm, Ses, Olaylar, Kontrol) tanıtılır.',
      'Koordinat Düzlemi (25 dk): Sahnenin merkezi (x:0, y:0), sağ/sol (x: -240..+240) ve yukarı/aşağı (y: -180..+180) eksenleri tahtada canlandırılır.',
    ],
    hour2Steps: [
      'İlk Etkileşimli Sahne (30 dk): Öğrenciler yeşil bayrağa tıklandığında kendini tanıtan, kostüm değiştiren ve belirtilen koordinata kayan bir kukla sahnesi kodlar.',
      'Test ve Paylaşım (10 dk): Projeler kaydedilir ve adlandırma düzeni kontrol edilir.',
    ],
    zenginlestirme: 'İkinci bir kukla eklenip “haber sal / haberini aldığımda” bloklarıyla karşılıklı diyalog kurulur.',
    destekleme: 'Adım adım renkli blok sırası kartı ile temel hareket ve konuşma uygulaması yapılır.',
    ogretmenYansitmalari: 'Öğrencilerin kod yazarken doğru kuklanın seçili olup olmadığını kontrol etme alışkanlığı kazandırılır.',
    intro:
      'Blok tabanlı programlama ortamları (Scratch, mBlock gibi), yazım hatası kaygısı olmadan yapboz parçalarını birleştirir gibi güçlü programlar, animasyonlar ve oyunlar oluşturmamızı sağlar.',
    section1Heading: 'Programlama Ortamının Bileşenleri',
    section1Body: [
      'Bir blok tabanlı ortamı tiyatro sahnesine benzetebiliriz: Arka planımız dekor, sahnedeki karakterlerimiz kukla, onların ne yapacağını söyleyen talimatlar ise kod bloklarıdır.',
    ],
    section1Points: [
      'Sahne: Kodların çalıştığı ve sonucun görüldüğü ekran (-240 ile +240 X ekseni, -180 ile +180 Y ekseni).',
      'Kukla ve Kostüm: Sahnede hareket eden karakterler ve bunların farklı duruş/görünümleri.',
      'Olay Blokları: Programı başlatan tetikleyiciler (Yeşil bayrağa tıklandığında, boşluk tuşuna basıldığında).',
      'Hareket ve Görünüm: Konum değiştirme, dönme, konuşma balonu gösterme ve kostüm değiştirme.',
    ],
    section2Heading: 'Koordinat Sistemi ile Hassas Hareket',
    section2Body: [
      'Kuklanın her zaman aynı noktadan başlaması için programın başına “x: ... y: ... konumuna git” bloğunu koymak iyi bir programcı alışkanlığıdır.',
    ],
    section2Points: [
      'Sağa gitmek X değerini artırır, sola gitmek X değerini azaltır.',
      'Yukarı gitmek Y değerini artırır, aşağı gitmek Y değerini azaltır.',
    ],
    keyTerms: [
      { term: 'Kukla (Sprite)', definition: 'Sahnede kod bloklarıyla yönetilen karakter veya nesnedir.' },
      { term: 'Olay (Event)', definition: 'Kod dizisinin çalışmasını başlatan tetikleyici durumdur (örn. bayrağa tıklama).' },
      { term: 'Koordinat (x, y)', definition: 'Kuklanın sahne üzerindeki yatay (x) ve dikey (y) konumunu belirleyen sayı çiftidir.' },
    ],
    realLifeExample:
      'Bir animasyon tasarımcısı, güneşin doğudan batıya hareketini X değerini değiştirerek, kuşun kanat çırpmasını ise “sonraki kostüm” bloğuyla kodlar.',
    summaryNote:
      'Sahne koordinatlarını ve olay-hareket-görünüm bloklarını kavramak, her türlü etkileşimli projenin temelidir.',
    mainActivity: {
      title: 'Kendini Tanıtan Hareketli Kukla',
      type: 'Kodlama Uygulaması',
      duration: '30 Dakika',
      materials: ['Bilgisayar', 'Scratch / mBlock'],
      steps: [
        'Sınıf veya doğa temalı bir dekor seçin.',
        'Yeşil bayrağa tıklandığında kuklanın x:-150, y:-50 noktasına gitmesini sağlayın.',
        '2 saniye boyunca adınızı ve sevdiğiniz teknoloji alanını söyletin.',
        '1 saniyede x:120, y:-50 noktasına süzülüp sonraki kostüme geçmesini kodlayın.',
        'Yeşil bayrağa iki kez basarak her seferinde aynı noktadan başladığını test edin.',
      ],
      expectedOutput: 'Başlangıç konumu sıfırlanan, konuşan ve kostüm değiştirerek hareket eden animasyon.',
    },
    extraActivity: {
      title: 'Canlı Koordinat Oyunu',
      type: 'Sınıf İçi Oyun',
      duration: '10 Dakika',
      materials: ['Tahtada çizili (x, y) ekseni'],
      steps: [
        'Öğretmen bir koordinat söyler (örn. x:-100, y:100), öğrenciler kuklanın sahnenin hangi köşesinde olacağını işaret eder.',
      ],
      expectedOutput: 'Koordinat düzleminin 4 bölgesini hızlı tanıma.',
    },
    questions: [
      {
        question: 'Scratch sahnesinde tam merkez noktasının koordinatı nedir?',
        options: ['x:100, y:100', 'x:0, y:0', 'x:-240, y:180', 'x:10, y:0'],
        correctIndex: 1,
        explanation: 'Koordinat sisteminin tam ortası (orijin) x:0, y:0 noktasıdır.',
      },
      {
        question: 'Kuklanın sahnede yukarı doğru hareket etmesi için hangi değer artırılmalıdır?',
        options: ['Y konumu', 'X konumu', 'Ses düzeyi', 'Dekor numarası'],
        correctIndex: 0,
        explanation: 'Dikey hareket Y ekseninde gerçekleşir; Y arttıkça kukla yukarı çıkar.',
      },
      {
        question: 'Kod bloklarının yeşil bayrağa basıldığında çalışmaya başlamasını sağlayan blok hangi kategoridedir?',
        options: ['Olaylar', 'Operatörler', 'Ses', 'Algılama'],
        correctIndex: 0,
        explanation: 'Tetikleyici başlangıç blokları Olaylar (Events) kategorisinde bulunur.',
      },
    ],
    extraAssessment: {
      title: 'İki Kuklalı Kısa Diyalog Sahnesi',
      type: 'Kodlama Görevi',
      taskDescription:
        'Güvenli internet hakkında konuşan iki kuklalı bir sahne tasarlayınız; konuşma sürelerinin üst üste binmemesine dikkat ediniz.',
      rubricCriteria: [
        'Her iki kukla da yeşil bayrakla düzenli başlar.',
        'Bekleme veya haber salma bloklarıyla diyalog uyumlu akar.',
        'Dekor ve kostüm seçimi konuya uygundur.',
      ],
    },
  },
  {
    id: 'g6-w17',
    themeId: 'g6-t6',
    order: 17,
    weekNumber: 17,
    weekLabel: '17. Hafta',
    pageNumber: '180',
    title: 'BLOK TABANLI ORTAMDA TASARIM VE PROGRAMLAMA',
    summary:
      'Döngüler, koşul yapıları (eğer-ise-değilse), değişkenler (puan, süre) ve hata ayıklama kullanarak eğitsel bir mini oyun tasarlar.',
    alanBecerileri: [
      'BTYAB3.2 Yazılım Geliştirme Sürecinde Kullanılan Bileşenlerden Yararlanma',
      'BTYAB3.3 Yazılım Geliştirme Sürecini Yönetme',
      'BTYAB3.5 Test Etme-Hata Ayıklama',
    ],
    kavramsalBeceriler: ['KB2.19 Mantıksal Denetleme', 'KB3.2 Problem Çözme'],
    egilimler: ['E1.3 Azim ve Kararlılık', 'E3.3 Yaratıcılık', 'E3.6 Analitiklik'],
    sdb: ['SDB1.2 Kendini Düzenleme', 'SDB2.2 İş Birliği'],
    degerler: ['D3 Çalışkanlık', 'D12 Sabır'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık', 'OB7 Veri Okuryazarlığı'],
    ogrenmeCiktilari: [
      'BTY.6.6.3. Döngü, koşul (eğer-ise) ve değişken yapılarını bir problem çözümünde birlikte kullanabilme.',
      'BTY.6.6.4. Geliştirdiği blok tabanlı programı test ederek mantık hatalarını ayıklayabilme.',
    ],
    temelKabuller: 'Öğrenciler blok tabanlı arayüzü, olayları ve sahne koordinatlarını kullanabilmektedir.',
    onDegerlendirme: '“Bir oyunda elmayı yakaladığında puanın 10 artması için bilgisayar hangi 2 programlama yapısını kullanır?” (Koşul + Değişken) sorulur.',
    kopruKurma: 'Puan değişkeni, içindeki sayı sürekli güncellenen şeffaf bir kumbaraya benzetilir.',
    hour1Steps: [
      'Temel Programlama Yapıları (20 dk): Sürekli tekrarla / X defa tekrarla döngüleri, Eğer-ise-değilse koşulu ve Değişken oluşturma (“Puan”, “Kalan Süre”) canlı örneklenir.',
      'Oyun Tasarım Planı (20 dk): “Geri Dönüşüm Toplama” oyunu için kukla hareketi (ok tuşları), nesne düşmesi, temas algılama ve puan artırma algoritması yazılır.',
    ],
    hour2Steps: [
      'Kodlama ve Test (30 dk): Öğrenciler oyunu bloklarla kodlar; oyun başladığında Puan’ın 0 yapılmasını ve hedef puana ulaşınca “Tebrikler!” mesajı verilmesini ekler.',
      'Hata Ayıklama (Debugging) (10 dk): “Puan sıfırlanmıyor” veya “Kukla ekrandan çıkıyor” gibi yaygın hatalar birlikte ayıklanır.',
    ],
    zenginlestirme: 'Oyuna “Can” veya “30 saniyelik geri sayım” değişkeni ile zorluk seviyesi eklenir.',
    destekleme: 'Yarım bırakılmış başlangıç projesi (hareket blokları hazır) verilerek öğrencinin koşul ve puan değişkenini tamamlaması sağlanır.',
    ogretmenYansitmalari: 'Hata yapmanın yazılım geliştirmenin doğal bir parçası olduğu vurgulanır; sabırlı hata ayıklama davranışı takdir edilir.',
    intro:
      'Gerçek bir yazılım veya oyun, kullanıcının hareketlerine tepki veren, karar alabilen ve verileri hafızasında tutabilen programdır. Bunun sırrı üç temel yapıdadır: Döngü, Koşul ve Değişken.',
    section1Heading: 'Döngü, Koşul ve Değişken Yapıları',
    section1Body: [
      'Aynı komutu 50 kez alt alta yazmak yerine döngü kullanırız. Bir durumun gerçekleşip gerçekleşmediğini kontrol etmek için koşul (eğer-ise), puan veya süre gibi değişen değerleri saklamak için ise değişken kullanırız.',
    ],
    section1Points: [
      'Döngü (Tekrarla / Sürekli): İşlemlerin belirli sayıda veya oyun boyunca devam etmesini sağlar.',
      'Koşul (Eğer ... ise): “Eğer geri dönüşüm kutusuna değiyor mu? -> Puanı 10 artır.”',
      'Değişken: İçindeki değeri program boyunca okuyup değiştirebildiğimiz veri kutusu (Puan, Süre, Can).',
    ],
    section2Heading: 'Test Etme ve Hata Ayıklama (Debugging)',
    section2Body: [
      'Programı yazdıktan sonra mutlaka farklı durumları deneyerek test etmeliyiz. Beklenmeyen bir davranış görürsek kodları adım adım okuyarak hatanın kaynağını bulup düzeltiriz.',
    ],
    section2Points: [
      'Oyun başında tüm değişkenleri başlangıç değerine (örn. Puan = 0) sıfırlamayı unutmayın.',
      'Koşul bloğunu “sürekli tekrarla” içine koymazsanız kontrol sadece bir anlık yapılır ve çalışmaz.',
    ],
    keyTerms: [
      { term: 'Değişken', definition: 'Program çalışırken değeri değişebilen verileri (puan, süre, can) tutan adlandırılmış bellek alanıdır.' },
      { term: 'Koşul Yapısı', definition: 'Belirli bir şart sağlandığında ilgili kod bloğunu çalıştıran karar yapısıdır (Eğer-ise).' },
      { term: 'Hata Ayıklama (Debugging)', definition: 'Yazılımdaki hataları test ederek bulma ve düzeltme sürecidir.' },
    ],
    realLifeExample:
      'Bir adım sayar uygulaması her adımda “Adım” değişkenini 1 artırır; “Eğer Adım >= 10000 ise” koşulu sağlandığında kullanıcıya tebrik bildirimi gönderir.',
    summaryNote:
      'Döngü, koşul ve değişkenleri bir arada kullanmak, basit animasyonlardan gerçek etkileşimli oyun ve uygulamalara geçmemizi sağlar.',
    mainActivity: {
      title: 'Geri Dönüşüm Avcısı Mini Oyunu',
      type: 'Kodlama Projesi',
      duration: '30 Dakika',
      materials: ['Bilgisayar', 'Scratch / mBlock'],
      steps: [
        'Bir sepet/kutu kuklası (sağ-sol ok tuşlarıyla hareket eden) ve yukarıdan düşen bir kâğıt/şişe kuklası ekleyin.',
        '“Puan” adında bir değişken oluşturun ve yeşil bayrakta Puan’ı 0 yapın.',
        'Sürekli tekrarla döngüsü içinde: “Eğer Sepet’e değiyor mu?” ise Puan’ı 10 artırıp nesneyi rastgele üst konuma gönderin.',
        '“Eğer Puan = 100 ise” tebrik mesajı verip oyunu bitirin.',
        'Oyunu en az 2 kez oynayıp hata ayıklayın.',
      ],
      expectedOutput: 'Klavye kontrolü, döngü, koşul ve puan değişkeni çalışan etkileşimli mini oyun.',
    },
    extraActivity: {
      title: 'Bozuk Kodu Tamir Et',
      type: 'Hata Ayıklama',
      duration: '15 Dakika',
      materials: ['2 kasıtlı hata içeren örnek blok görüntüsü'],
      steps: [
        'Tahtadaki blok kodda puanın neden artmadığını (koşul döngü dışında) ve oyuna tekrar başlayınca puanın neden 0 olmadığını tespit edip düzeltin.',
      ],
      expectedOutput: 'Mantık hatasını hızla fark edip düzelten hata ayıklama çözümü.',
    },
    questions: [
      {
        question: 'Bir oyunda oyuncunun topladığı puanı veya kalan saniyeyi saklamak için hangi programlama bileşeni kullanılır?',
        options: ['Değişken', 'Dekor', 'Ses efekti', 'Yazı tipi'],
        correctIndex: 0,
        explanation: 'Değişkenler, program boyunca güncellenen sayısal veya metinsel verileri saklar.',
      },
      {
        question: '“Eğer kukla duvara değiyorsa geri dön” ifadesi hangi programlama yapısına örnektir?',
        options: ['Koşul yapısı', 'Dosya sıkıştırma', 'Veri yedekleme', 'E-posta'],
        correctIndex: 0,
        explanation: 'Bir şartın gerçekleşmesine bağlı olarak karar veren yapılar koşul yapılarıdır.',
      },
      {
        question: 'Oyuna ikinci kez başlandığında puanın 0’dan başlamaması hatasını çözmek için ne yapılmalıdır?',
        options: [
          'Bilgisayarı kapatıp açmak',
          'Yeşil bayrağa tıklandığında “Puan değişkenini 0 yap” bloğunu eklemek',
          'Kuklayı silmek',
          'Dekoru değiştirmek',
        ],
        correctIndex: 1,
        explanation: 'Başlangıç olayında değişkenlerin ilk değerlerine (örn. 0) atanması gerekir.',
      },
    ],
    extraAssessment: {
      title: 'Kendi Eğitsel Oyununu Tasarla',
      type: 'Proje Görevi',
      taskDescription:
        'Matematik çarpım tablosu, İngilizce kelimeler veya siber güvenlik temalı; en az 1 değişken, 1 döngü ve 2 koşul içeren bir mini oyun tasarlayınız.',
      rubricCriteria: [
        'Değişken başlangıçta sıfırlanır ve doğru güncellenir.',
        'Döngü ve koşul blokları hatasız çalışır.',
        'Kullanıcıya açık yönerge ve geri bildirim verilir.',
      ],
    },
  },
  {
    id: 'g6-w18',
    themeId: 'g6-t6',
    order: 18,
    weekNumber: 18,
    weekLabel: '18. Hafta',
    pageNumber: '208',
    title: 'YAPAY ZEKÂ DESTEKLİ ÜRÜN GELİŞTİRME VE SUNUM',
    summary:
      'Yıl boyunca kazanılan yapay zekâ modelleme ve blok tabanlı programlama becerilerini birleştirerek özgün bir ürün geliştirir ve sunar.',
    alanBecerileri: [
      'BTYAB3.3 Yazılım Geliştirme Sürecini Yönetme',
      'BTYAB4.3 Ürün Geliştirme',
      'KB2.20 Sentezleme',
    ],
    kavramsalBeceriler: ['KB2.20 Sentezleme', 'KB2.15 Yansıtma', 'KB3.2 Problem Çözme'],
    egilimler: ['E1.5 Kendine Güvenme', 'E2.3 Girişkenlik', 'E3.3 Yaratıcılık'],
    sdb: ['SDB2.1 İletişim', 'SDB2.2 İş Birliği', 'SDB1.3 Kendine Uyarlama'],
    degerler: ['D3 Çalışkanlık', 'D5 Duyarlılık', 'D16 Sorumluluk', 'D19 Vatanseverlik'],
    okuryazarlik: ['OB2 Dijital Okuryazarlık', 'OB7 Veri Okuryazarlığı', 'OB8 Sürdürülebilirlik Okuryazarlığı'],
    ogrenmeCiktilari: [
      'BTY.6.6.5. Gerçek yaşam problemlerine yönelik yapay zekâ destekli blok tabanlı bir dijital ürün tasarlayabilme.',
      'BTY.6.6.6. Geliştirdiği ürünü tasarım süreci, etik boyut ve öğrenme kanıtlarıyla etkili biçimde sunabilme.',
    ],
    temelKabuller: 'Öğrenciler 5. ve 6. temalardaki YZ model eğitimi ve blok tabanlı yazılım geliştirme becerilerini edinmiştir.',
    onDegerlendirme: '“Eğittiğimiz bir sınıflandırma modelini Scratch/mBlock programına bağlarsak okulumuzda hangi faydalı ürünü yapabiliriz?” sorusu tartışılır.',
    kopruKurma: 'TEKNOFEST ve TÜBİTAK ortaokul projelerinden ilham verici öğrenci ürünleri örnek gösterilerek kendi projesini üretme motivasyonu kazandırılır.',
    hour1Steps: [
      'Proje Kurgusu ve Bütünleştirme (20 dk): Gerçek yaşam problemi seçimi (örn. Akıllı Atık Ayrıştırıcı, Sesli Erişilebilirlik Asistanı, İşaret Dili Kart Tanıyıcı) ve YZ modeli + Blok Kod mimarisi planlanır.',
      'Üretim ve Entegrasyon (20 dk): Gruplar mBlock / Scratch YZ eklentisi veya karar kurallı blok simülasyonu ile çalışan prototiplerini tamamlar ve test eder.',
    ],
    hour2Steps: [
      'Proje Fuarı / Sunumlar (30 dk): Her grup 3 dakikalık sunumla problemini, verisini, kod mantığını ve ürünün topluma faydasını tanıtır.',
      'Akran Geri Bildirimi ve Yıl Sonu Yansıtma (10 dk): Gruplar birbirine “En Güçlü Yön + Bir Geliştirme Önerisi” kartı verir; yılın özeti yapılır.',
    ],
    zenginlestirme: 'Proje için kısa bir tanıtım videosu veya TEKNOFEST/TÜBİTAK başvuru özet formu hazırlanır.',
    destekleme: 'Sunum akış kartı (1. Problemimiz, 2. Çözümümüz, 3. Nasıl Çalışıyor?, 4. Ne Öğrendik?) ile sunum kaygısı azaltılır.',
    ogretmenYansitmalari: 'Öğrencilerin yalnızca teknoloji tüketicisi değil, toplumsal fayda üreten bilinçli geliştiriciler olarak dönem sonuna ulaştığı gözlemlenir.',
    intro:
      'Yıl boyunca öğrendiğimiz tüm bilgi ve becerileri birleştirme zamanı! Bu son konuda gerçek bir problemi seçiyor, yapay zekâ ve blok tabanlı programlamayı birleştirerek özgün bir ürün geliştiriyor ve arkadaşlarımızla paylaşıyoruz.',
    section1Heading: 'Yapay Zekâ Destekli Ürün Geliştirme Aşamaları',
    section1Body: [
      'İyi bir teknoloji projesi, kod yazmadan önce gerçek bir ihtiyacı doğru anlamakla başlar. Ardından veri, model, kodlama, test ve etik denetim aşamaları takip edilir.',
    ],
    section1Points: [
      '1. Problem Belirleme: Okulda, evde veya çevrede çözmek istediğimiz somut ihtiyaç.',
      '2. Tasarım ve Veri: Hangi girdiler (ses, görüntü, metin) kullanılacak ve hangi etik/gizlilik önlemleri alınacak?',
      '3. Kodlama ve Entegrasyon: Blok tabanlı programda model çıktısına göre ekranda/kuklada tepki üretme.',
      '4. Test ve İyileştirme: Farklı kullanıcılarla deneyip hataları giderme.',
    ],
    section2Heading: 'Etkili Proje Sunumu Nasıl Yapılır?',
    section2Body: [
      'Harika bir ürün geliştirmiş olsanız bile onu anlaşılır ve heyecanlı bir dille anlatmak projenizin değerini gösterir.',
    ],
    section2Points: [
      'Kısa ve net konuşun: Önce hangi sorunu çözdüğünüzü söyleyin.',
      'Canlı gösterim yapın: Ürünün çalıştığını ekranda gösterin.',
      'Ekip arkadaşlarınızın emeğine ve yararlandığınız kaynaklara mutlaka teşekkür edin.',
    ],
    keyTerms: [
      { term: 'Prototip', definition: 'Bir ürünün fikrini test etmek ve göstermek için hazırlanan çalışan ilk örneğidir.' },
      { term: 'Entegrasyon', definition: 'Yapay zekâ modeli ile yazılım bileşenlerinin birbiriyle uyumlu çalışacak biçimde birleştirilmesidir.' },
      { term: 'Proje Sunumu', definition: 'Geliştirilen ürünün amacını, sürecini ve sonuçlarını hedef kitleye etkili biçimde aktarmaktır.' },
    ],
    realLifeExample:
      'Bir öğrenci ekibi, mBlock üzerinde eğittiği ses modeliyle “Aç” deyince ışık animasyonunu yakan, “Kapat” deyince kapatan erişilebilir akıllı sınıf simülasyonu geliştirir ve okul bilim şenliğinde sunar.',
    summaryNote:
      'Teknolojiyi topluma faydalı, etik ve yaratıcı ürünlere dönüştürmek Bilişim Teknolojileri ve Yazılım dersinin en büyük hedefidir.',
    mainActivity: {
      title: 'Mini Bilim Şenliği: YZ Destekli Ürün Sunumu',
      type: 'Bitirme Projesi ve Sunum',
      duration: '35 Dakika',
      materials: ['Bilgisayar', 'Scratch / mBlock', 'Proje tanıtım kartı'],
      steps: [
        'Proje konunuzu seçin (ör. Akıllı Atık Kutusu, Sesli Ders Hatırlatıcı, Duygu Dostu Hikâye Anlatıcı).',
        'Blok tabanlı ortamda kullanıcı girdisine veya YZ sınıf çıktısına tepki veren çalışan prototipi hazırlayın.',
        '4 maddelik sunum kartını doldurun: Problem – Çalışma Mantığı – Etik/Gizlilik Önlemi – Gelecek Hedefi.',
        'Sınıf önünde 3 dakikalık canlı demo sunumu gerçekleştirin.',
      ],
      expectedOutput: 'Çalışan yapay zekâ destekli blok tabanlı prototip ve yapılandırılmış sunum.',
    },
    extraActivity: {
      title: 'Akran Yıldız ve Dilek Kartı',
      type: 'Akran Değerlendirmesi',
      duration: '10 Dakika',
      materials: ['Geri bildirim kartları'],
      steps: [
        'İzlediğiniz bir arkadaş grubunun projesine 2 yıldız (en beğendiğiniz iki yön) ve 1 dilek (geliştirme önerisi) yazın.',
      ],
      expectedOutput: 'Yapıcı akran geri bildirimi ve yansıtma kültürünü güçlendiren kartlar.',
    },
    questions: [
      {
        question: 'Bir yazılım fikrini test etmek ve kullanıcılara göstermek için hazırlanan çalışan ilk örneğe ne ad verilir?',
        options: ['Prototip', 'E-Atık', 'Telif İhlali', 'Oltalama'],
        correctIndex: 0,
        explanation: 'Prototip, ürün fikrinin çalışabilirliğini test etmek için geliştirilen ilk modeldir.',
      },
      {
        question: 'Yapay zekâ destekli bir proje geliştirirken sunumda aşağıdakilerden hangisine yer vermek projenin niteliğini artırır?',
        options: [
          'Sadece renkli animasyonlar koymak',
          'Çözülen gerçek yaşam problemini, veri/kod mantığını ve etik önlemleri açıklamak',
          'Çok uzun ve okunaksız paragraflar okumak',
          'Test yapmadan sunuma çıkmak',
        ],
        correctIndex: 1,
        explanation: 'Nitelikli bir sunum problemi, çözüm mimarisini, test sonuçlarını ve etik sorumluluğu net biçimde aktarır.',
      },
      {
        question: 'Yıl sonu projesinde veri gizliliğini korumak için hangisi doğru bir uygulamadır?',
        options: [
          'Öğrencilerin kişisel telefon numaralarını projeye gömmek',
          'Kişisel verileri kullanmadan anonim/nesne verileriyle çalışmak',
          'İzinsiz fotoğraf toplamak',
          'Şifreleri sunum slaytına yazmak',
        ],
        correctIndex: 1,
        explanation: 'Projelerde kişisel verilerin korunması ve anonim/izinli verilerle çalışılması temel etik gerekliliktir.',
      },
    ],
    extraAssessment: {
      title: 'Yıl Sonu BTY Proje Değerlendirme Rubriği',
      type: 'Kapsamlı Performans Görevi',
      taskDescription:
        'Geliştirdiğiniz yapay zekâ destekli blok tabanlı ürünü ve süreç günlüğünüzü aşağıdaki rubrik ölçütlerine göre tamamlayıp sununuz.',
      rubricCriteria: [
        'Gerçek yaşam problemi açık ve özgün biçimde tanımlanmıştır.',
        'Veri/model ve blok tabanlı kodlama uyumlu ve hatasız çalışır.',
        'Telif, mahremiyet ve etik ilkeler gözetilmiştir.',
        'Sunum akıcı, anlaşılır ve ekip iş birliği dengelidir.',
      ],
    },
  },
];

export function buildGrade6Curriculum(): GradeCurriculumBundle {
  const topics: Topic[] = [];
  const lessonPlans: LessonPlan[] = [];
  const studyContents: StudyContent[] = [];
  const lectureNotes: LectureNote[] = [];
  const activities: Activity[] = [];
  const evaluations: Evaluation[] = [];

  for (const raw of RAW_GRADE6_TOPICS) {
    const topic: Topic = {
      id: raw.id,
      gradeId: 'grade-6',
      themeId: raw.themeId,
      order: raw.order,
      weekNumber: raw.weekNumber,
      weekLabel: raw.weekLabel,
      pageNumber: raw.pageNumber,
      title: raw.title,
      summary: raw.summary,
    };
    topics.push(topic);

    const lessonPlan: LessonPlan = {
      id: `lp-${raw.id}`,
      topicId: raw.id,
      duration: '2 Ders Saati (40 + 40 Dakika)',
      alanBecerileri: raw.alanBecerileri,
      kavramsalBeceriler: raw.kavramsalBeceriler,
      egilimler: raw.egilimler,
      sdb: raw.sdb,
      degerler: raw.degerler,
      okuryazarlik: raw.okuryazarlik,
      ogrenmeCiktilari: raw.ogrenmeCiktilari,
      temelKabuller: raw.temelKabuller,
      onDegerlendirme: raw.onDegerlendirme,
      kopruKurma: raw.kopruKurma,
      hour1Steps: raw.hour1Steps,
      hour2Steps: raw.hour2Steps,
      zenginlestirme: raw.zenginlestirme,
      destekleme: raw.destekleme,
      ogretmenYansitmalari: raw.ogretmenYansitmalari,
    };
    lessonPlans.push(lessonPlan);

    const baseStudy: StudyContent = {
      id: `sc-${raw.id}`,
      topicId: raw.id,
      intro: raw.intro,
      sections: [
        {
          heading: raw.section1Heading,
          paragraphs: raw.section1Body,
          keyPoints: raw.section1Points,
        },
        {
          heading: raw.section2Heading,
          paragraphs: raw.section2Body,
          keyPoints: raw.section2Points,
        },
      ],
      keyTerms: raw.keyTerms,
      realLifeExample: raw.realLifeExample,
      summaryNote: raw.summaryNote,
    };
    const studyContent: StudyContent = {
      ...baseStudy,
      slides: buildPresentationSlidesForTopic(topic, lessonPlan, baseStudy),
    };
    studyContents.push(studyContent);

    lectureNotes.push(buildLectureNoteForTopic(topic, lessonPlan, studyContent));

    activities.push({
      id: `act-main-${raw.id}`,
      topicId: raw.id,
      isExtra: false,
      title: raw.mainActivity.title,
      type: raw.mainActivity.type,
      duration: raw.mainActivity.duration,
      materials: raw.mainActivity.materials,
      steps: raw.mainActivity.steps,
      expectedOutput: raw.mainActivity.expectedOutput,
    });

    activities.push({
      id: `act-extra-${raw.id}`,
      topicId: raw.id,
      isExtra: true,
      title: raw.extraActivity.title,
      type: raw.extraActivity.type,
      duration: raw.extraActivity.duration,
      materials: raw.extraActivity.materials,
      steps: raw.extraActivity.steps,
      expectedOutput: raw.extraActivity.expectedOutput,
    });

    const extraEval = buildExtraEvaluationItemsForTopic(
      topic,
      lessonPlan,
      studyContent,
    );

    evaluations.push({
      id: `ev-${raw.id}`,
      topicId: raw.id,
      questions: raw.questions.map((q, idx) => ({
        id: `q-${raw.id}-${idx + 1}`,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      })),
      matchingItems: extraEval.matchingItems,
      fillBlankItems: extraEval.fillBlankItems,
      shortAnswerItems: extraEval.shortAnswerItems,
      extraAssessment: raw.extraAssessment,
    });
  }

  return {
    themes: GRADE6_THEMES,
    topics,
    lessonPlans,
    studyContents,
    lectureNotes,
    activities,
    evaluations,
  };
}
