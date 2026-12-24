import type {
  ClassRoster,
  CompetitionItem,
  DocumentItem,
  GameItem,
  Grade,
  MenuItem,
  NewsItem,
  NormalizedDatabase,
  ResourceItem,
  SiteSettings,
  TechTip,
} from '../types/database';
import { buildGrade5Curriculum } from './curriculum5';
import { buildGrade6Curriculum } from './curriculum6';

function toRecord<T extends { id: string }>(items: T[]): Record<string, T> {
  const rec: Record<string, T> = {};
  for (const item of items) {
    rec[item.id] = item;
  }
  return rec;
}

const INITIAL_GRADES: Grade[] = [
  {
    id: 'grade-5',
    number: 5,
    name: '5. Sınıflar',
    subtitle: 'Türkiye Yüzyılı Maarif Modeli · 6 Tema · 25 Haftalık Konu',
    totalWeeks: 25,
  },
  {
    id: 'grade-6',
    number: 6,
    name: '6. Sınıflar',
    subtitle: 'Türkiye Yüzyılı Maarif Modeli · 6 Tema · 18 Haftalık Konu',
    totalWeeks: 18,
  },
];

const INITIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'menu-home',
    label: 'Ana Sayfa',
    icon: 'Home',
    route: '/',
    type: 'system',
    visible: true,
    order: 1,
  },
  {
    id: 'menu-lessons',
    label: 'Ders Anlatımı',
    icon: 'BookOpen',
    route: '/ders-anlatimi/5',
    type: 'system',
    visible: true,
    order: 2,
    hasSubmenu: true,
  },
  {
    id: 'menu-documents',
    label: 'Evraklar',
    icon: 'FileText',
    route: '/evraklar',
    type: 'system',
    visible: true,
    order: 3,
  },
  {
    id: 'menu-coding',
    label: 'Kodlama',
    icon: 'Code2',
    route: '/kodlama',
    type: 'system',
    visible: true,
    order: 4,
  },
  {
    id: 'menu-3d',
    label: '3 Boyutlu Tasarım',
    icon: 'Box',
    route: '/3d-tasarim',
    type: 'system',
    visible: true,
    order: 5,
  },
  {
    id: 'menu-ai',
    label: 'Yapay Zekâ',
    icon: 'Cpu',
    route: '/yapay-zeka',
    type: 'system',
    visible: true,
    order: 6,
  },
  {
    id: 'menu-classroom',
    label: 'Sınıf Yönetimi',
    icon: 'Timer',
    route: '/sinif-yonetimi',
    type: 'system',
    visible: true,
    order: 7,
  },
  {
    id: 'menu-games',
    label: 'Oyunlar Klasörü',
    icon: 'Gamepad2',
    route: '/oyunlar',
    type: 'system',
    visible: true,
    order: 8,
  },
  {
    id: 'menu-competitions',
    label: 'Yarışmalar',
    icon: 'Trophy',
    route: '/yarismalar',
    type: 'system',
    visible: true,
    order: 9,
  },
  {
    id: 'menu-assignments',
    label: 'Ödevler',
    icon: 'ClipboardList',
    route: '/odevler',
    type: 'system',
    visible: true,
    order: 10,
  },
  {
    id: 'menu-messages',
    label: 'Mesajlar',
    icon: 'MessageSquare',
    route: '/mesajlar',
    type: 'system',
    visible: true,
    order: 11,
  },
  {
    id: 'menu-admin',
    label: 'Yönetim Paneli',
    icon: 'Shield',
    route: '/yonetim',
    type: 'system',
    visible: true,
    order: 12,
  },
];

const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Türkiye Yüzyılı Maarif Modeli 5. ve 6. Sınıf Ders Planları Yayında',
    summary:
      'Yeni öğretim programındaki tüm temalar ve alt başlıklar için 2 saatlik ders planları, konu anlatımları, etkinlikler ve etkileşimli değerlendirmeler hazırlandı.',
    content:
      '5. sınıf (6 tema, 25 alt başlık) ve 6. sınıf (6 tema, 18 alt başlık) Bilişim Teknolojileri ve Yazılım ders içerikleri Türkiye Yüzyılı Maarif Modeli alan becerileri (BTYAB1–6), kavramsal beceriler, eğilimler, sosyal-duygusal öğrenme becerileri ve Erdem-Değer-Eylem Çerçevesi esas alınarak yapılandırıldı. Sol menüdeki Ders Anlatımı bölümünden sınıf düzeyini seçerek haftalık planlara, öğrenci dostu özetlere ve akıllı tahta uyumlu değerlendirme testlerine ulaşabilirsiniz.',
    date: '15 Eylül 2025',
    category: 'Müfredat',
    pinned: true,
  },
  {
    id: 'news-2',
    title: 'Bilişim Teknolojileri ve Kodlama Kulübü Başvuruları Başladı',
    summary:
      'Scratch oyun tasarımı, Tinkercad ile 3 boyutlu modelleme ve yapay zekâ atölyelerine katılmak isteyen 5. ve 6. sınıf öğrencileri başvurabilir.',
    content:
      'Okulumuz Bilişim Teknolojileri ve Yazılım Kulübü yeni dönemde üç ana atölye ile çalışmalarını sürdürecektir: Blok Tabanlı Oyun Atölyesi, 3B Tasarım ve Baskı Atölyesi, Eğitsel Yapay Zekâ ve Veri Okuryazarlığı Atölyesi. Başvuru yapmak isteyen öğrencilerimizin veli izin belgesini BTY laboratuvarına teslim etmeleri yeterlidir.',
    date: '22 Eylül 2025',
    category: 'Kulüp Duyurusu',
    pinned: false,
  },
  {
    id: 'news-3',
    title: 'Bilge Kunduz Uluslararası Enformatik ve Bilgi İşlemsel Düşünme Etkinliği',
    summary:
      'Bilgi işlemsel düşünme becerilerini eğlenceli görevlerle ölçen Bilge Kunduz etkinliği hazırlık çalışmalarımız laboratuvarımızda başlıyor.',
    content:
      'Her yıl Kasım ayında düzenlenen Bilge Kunduz etkinliği, öğrencilerimizin algoritma, örüntü tanıma, soyutlama ve ayrıştırma becerilerini günlük yaşam problemleri üzerinden geliştirmeyi amaçlar. Sağ menüdeki Yarışmalar ve Oyunlar Klasörü bölümlerinden alıştırmalara hemen başlayabilirsiniz.',
    date: '10 Ekim 2025',
    category: 'Yarışma',
    pinned: false,
  },
  {
    id: 'news-4',
    title: 'Güvenli İnternet Günü: Dijital Sağlık ve Siber Farkındalık Haftası',
    summary:
      'Güçlü parola, iki aşamalı doğrulama ve dijital denge konularında sınıf içi afiş yarışması ve bilgi yarışması düzenlenecektir.',
    content:
      'Dijital dünyada güvenli kalmak için 5. ve 6. sınıflar arasında “Güvenli Siber Ortam” afiş ve kısa video etkinliği planlanmıştır. Örnek tasarım rehberlerine ve telifsiz içerik kurallarına 4. Tema ders içeriklerinden ulaşabilirsiniz.',
    date: '4 Şubat 2026',
    category: 'Etkinlik',
    pinned: false,
  },
];

const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-zumre-1',
    title: 'BTY Dersi 1. Dönem Sene Başı Zümre Öğretmenler Kurulu Tutanağı',
    category: 'zumre',
    gradeScope: '5. ve 6. Sınıflar',
    updatedAt: 'Eylül 2025',
    description:
      'Türkiye Yüzyılı Maarif Modeli uyumlu gündem maddeleri, ölçme-değerlendirme ilkeleri ve laboratuvar kullanım kararları.',
    content: `T.C. MİLLÎ EĞİTİM BAKANLIĞI
BİLİŞİM TEKNOLOJİLERİ VE YAZILIM DERSİ
1. DÖNEM ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI

Toplantı Tarihi: Eylül 2025
Toplantı Yeri: Bilişim Teknolojileri Laboratuvarı
Katılanlar: İbrahim Öğretmen (BTY Zümre Başkanı)

GÜNDEM MADDELERİ:
1. Açılış ve yoklama.
2. 1739 Sayılı Millî Eğitim Temel Kanunu ve Türkiye Yüzyılı Maarif Modeli (2025) BTY Dersi Öğretim Programı'nın incelenmesi.
3. 5. ve 6. sınıf haftalık ders saatleri (2 saat/hafta) ve ünitelendirilmiş yıllık planların uyarlanması.
4. Öğrenme kanıtları (biçimlendirici ölçme, performans görevleri, rubrikler ve öz/akran değerlendirme) kararları.
5. BTY Laboratuvarı güvenlik, donanım bakımı ve açık kaynak yazılım (Pardus, LibreOffice, Scratch, GIMP, Audacity) kullanım esasları.
6. Farklılaştırılmış öğretim (zenginleştirme ve destekleme) ile BEP uyarlama çalışmaları.
7. Bilge Kunduz, TEKNOFEST, TÜBİTAK 2204-B ve CodeWeek gibi program dışı etkinliklerin planlanması.

ALINAN KARARLAR:
- Her temada en az bir süreç odaklı performans görevi ve kontrol listesi uygulanmasına,
- Öğrencilerin yalnızca teknoloji tüketicisi değil üreticisi olmasını destekleyen proje temelli etkinliklere ağırlık verilmesine,
- Ders materyallerinin ve haftalık planların sınıf portalı üzerinden öğrenci ve velilerle şeffaf biçimde paylaşılmasına oy birliği ile karar verilmiştir.`,
  },
  {
    id: 'doc-yillik-plan',
    title: '5. ve 6. Sınıf Maarif Modeli Yıllık Plan Çerçeve Özeti',
    category: 'ders-plani',
    gradeScope: '5. ve 6. Sınıflar',
    updatedAt: 'Eylül 2025',
    description:
      '6 ana tema, ders saati dağılımı, okul temelli planlama saatleri ve alan becerileri (BTYAB1–6) eşleştirme tablosu.',
    content: `BİLİŞİM TEKNOLOJİLERİ VE YAZILIM DERSİ
YILLIK PLAN ÇERÇEVE ÖZETİ (2025-2026)

Haftalık Ders Saati: 2 Saat (Yıllık Toplam 72 Ders Saati)

5. SINIF TEMA DAĞILIMI:
1. Tema: Bilişim Teknolojilerinin Hayatımızdaki Yeri (6 Alt Başlık - Hafta 1-6)
2. Tema: Dijital Ürün Tasarımı ve Geliştirme (7 Alt Başlık - Hafta 7-13)
3. Tema: Bilgisayar Ağları ve İletişim (3 Alt Başlık - Hafta 14-16)
4. Tema: Bilişim Etiği ve Siber Güvenlik (2 Alt Başlık - Hafta 17-18)
5. Tema: Yapay Zekâ (2 Alt Başlık - Hafta 19-20)
6. Tema: Yazılım Tasarımı ve Programlama (5 Alt Başlık - Hafta 21-25)
+ Okul Temelli Planlama, Proje Sergisi ve Tekrar/Pekiştirme Haftaları.

6. SINIF TEMA DAĞILIMI:
1. Tema: Bilişim Teknolojilerinin Hayatımızdaki Yeri (2 Alt Başlık - Hafta 1-2)
2. Tema: Dijital Ürün Tasarımı ve Geliştirme (3 Alt Başlık - Hafta 3-5)
3. Tema: Bilgisayar Ağları ve İletişim (3 Alt Başlık - Hafta 6-8)
4. Tema: Bilişim Etiği ve Siber Güvenlik (4 Alt Başlık - Hafta 9-12)
5. Tema: Yapay Zekâ (3 Alt Başlık - Hafta 13-15)
6. Tema: Yazılım Tasarımı ve Programlama (3 Alt Başlık - Hafta 16-18)
+ Uygulama Atölyeleri, Performans Görevleri ve Bilim Şenliği Hazırlık Haftaları.

TEMEL ALAN BECERİLERİ:
BTYAB1: Bilişim Teknolojilerini Kullanma
BTYAB2: Bilgi İşlemsel Düşünme
BTYAB3: Yazılım Geliştirme
BTYAB4: Dijital Ürün Geliştirme
BTYAB5: Veri Yönetimi
BTYAB6: Dijital Güvenlik Önlemleri Alma`,
  },
  {
    id: 'doc-kulup',
    title: 'Bilişim Teknolojileri ve Kodlama Kulübü Yıllık Çalışma Planı',
    category: 'kulup',
    gradeScope: 'Tüm Ortaokul',
    updatedAt: 'Ekim 2025',
    description:
      'Kulüp tüzüğü özeti, aylık atölye takvimi, toplum hizmeti etkinliği ve yıl sonu teknoloji sergisi planı.',
    content: `BİLİŞİM TEKNOLOJİLERİ VE KODLAMA KULÜBÜ
YILLIK ÇALIŞMA PLANI VE DOSYA ÖZETİ

Kulüp Danışman Öğretmeni: İbrahim Öğretmen
Hedef Kitle: 5. ve 6. Sınıf Gönüllü Öğrencileri

AYLIK FAALİYET TAKVİMİ:
- Ekim: Kulüp kuruluş toplantısı, yönetim kurulu seçimi ve Avrupa Kodlama Haftası (CodeWeek) etkinlikleri.
- Kasım: Bilge Kunduz Uluslararası Enformatik Etkinliği uygulama ve çözüm atölyesi.
- Aralık: Scratch ile Eğitsel Oyun Geliştirme Maratonu.
- Ocak: 1. Dönem Kulüp Ürünleri Değerlendirme ve Dijital Pano Yayını.
- Şubat: Güvenli İnternet Günü — Okul geneli siber güvenlik afiş ve broşür dağıtımı (Toplum Hizmeti).
- Mart: Tinkercad ile 3 Boyutlu Tasarım ve Günlük Yaşam Sorunlarına Prototip Atölyesi.
- Nisan: Teachable Machine ile Eğitsel Yapay Zekâ Modeli Geliştirme.
- Mayıs-Haziran: Yıl Sonu Bilişim ve Bilim Şenliği Sergisi ve Katılım Belgelerinin Takdimi.`,
  },
  {
    id: 'doc-lab',
    title: 'BTY Laboratuvarı Kullanım Yönergesi ve Güvenlik Kuralları',
    category: 'laboratuvar',
    gradeScope: 'Tüm Sınıflar',
    updatedAt: 'Eylül 2025',
    description:
      'Öğrenci oturma düzeni, donanım koruma, elektrik güvenliği, hijyen ve ders bitiminde cihaz kapatma protokolü.',
    content: `BİLİŞİM TEKNOLOJİLERİ LABORATUVARI KULLANIM YÖNERGESİ

1. Laboratuvara yiyecek ve içecek ile girilmez.
2. Her öğrenci kendisine ayrılan bilgisayar numarasına oturur ve ders başında cihazını kontrol eder; herhangi bir arıza varsa derhâl öğretmene bildirir.
3. Bilgisayar kasası, elektrik prizleri ve ağ kablolarına öğretmen izni olmadan dokunulmaz.
4. İzinsiz yazılım kurulumu, sistem ayarlarını değiştirme ve kişisel harici bellek takma işlemleri yapılmaz.
5. İnternet yalnızca ders amacı doğrultusunda, bilişim etiği ve siber güvenlik ilkelerine uygun kullanılır.
6. Ders bitiminde açık programlar kapatılır, oturumdan çıkılır, bilgisayar düzenli biçimde kapatılır; fare, klavye ve sandalyeler düzenli bırakılır.
7. Ortak alan temizliği ve enerji tasarrufu (ekranların kapatılması) herkesin ortak sorumluluğudur.`,
  },
  {
    id: 'doc-bep',
    title: 'BTY Dersi Bireyselleştirilmiş Eğitim Programı (BEP) ve Destekleme Rehberi',
    category: 'rehberlik-bep',
    gradeScope: '5. ve 6. Sınıflar',
    updatedAt: 'Eylül 2025',
    description:
      'Maarif Modeli Farklılaştırma (Destekleme) ilkelerine uygun uyarlama stratejileri ve ölçme-değerlendirme önerileri.',
    content: `BTY DERSİ DESTEKLEME VE BEP UYARLAMA REHBERİ

TEMEL İLKELER (Maarif Modeli Farklılaştırma Çerçevesi):
1. İçerik Uyarlaması: Uzun metinler kısa ve numaralı adımlara bölünür; kavramlar büyük simgeler ve somut görsellerle desteklenir.
2. Süreç Uyarlaması: Öğrenciye kendi hızında ilerleyebilmesi için ek süre tanınır; akran eşleştirmesi ve basamaklandırılmış kontrol listeleri kullanılır.
3. Ürün ve Değerlendirme Uyarlaması: Yazılı uzun cevaplar yerine görsel eşleştirme, sözlü ifade, kısa uygulamalı görev veya sadeleştirilmiş blok tamamlama seçenekleri sunulur.
4. Ortam ve Erişilebilirlik: Akıllı tahta yazı boyutu büyütme (A+), yüksek kontrast ve sade çalışma alanı sağlanır.

ÖRNEK UYARLANMIŞ HEDEFLER:
- Temel donanım parçalarını (ekran, klavye, fare, kasa) görselden tanır ve adını söyler.
- Bilgisayarı güvenli biçimde açıp kapatır ve masaüstünde yeni klasör oluşturur.
- Basit sıralı komut bloklarını (ileri git, sağa dön) birleştirerek karakteri hedefe ulaştırır.`,
  },
];

const INITIAL_TECH_TIPS: TechTip[] = [
  {
    id: 'tip-1',
    title: 'Klavyede Hızlı Ekran Görüntüsü Alma',
    content:
      'Windows bilgisayarlarda Win + Shift + S kısayolunu kullanarak ekranın yalnızca seçtiğiniz bölümünün görüntüsünü panoya kopyalayabilir, doğrudan sunumunuza veya ödevinize yapıştırabilirsiniz.',
    category: 'Kısayol',
    active: true,
  },
  {
    id: 'tip-2',
    title: 'Güçlü Parola İçin Cümle Yöntemi',
    content:
      'Doğum tarihiniz yerine sevdiğiniz bir cümlenin baş harflerini, sayı ve sembolle birleştirin. Örnek: “Her gün 20 sayfa kitap okurum!” -> Hg20sko! Hem hatırlaması kolay hem tahmin etmesi çok zordur.',
    category: 'Siber Güvenlik',
    active: true,
  },
  {
    id: 'tip-3',
    title: '20-20-20 Göz Sağlığı Kuralı',
    content:
      'Ekran başında çalışırken her 20 dakikada bir, en az 20 saniye boyunca yaklaşık 6 metre (20 feet) uzağa bakarak göz kaslarınızı dinlendirin.',
    category: 'Dijital Sağlık',
    active: true,
  },
  {
    id: 'tip-4',
    title: 'Arama Motorunda Sadece PDF Bulmak',
    content:
      'Araştırma yaparken konunun sonuna filetype:pdf ekleyin (örneğin: algoritma akış şeması filetype:pdf). Böylece doğrudan düzenli ders notu ve rehber belgelere ulaşırsınız.',
    category: 'Arama İpucu',
    active: true,
  },
  {
    id: 'tip-5',
    title: 'Tarayıcıda Yanlışlıkla Kapatılan Sekmeyi Geri Açma',
    content:
      'Önemli bir ders sayfasını yanlışlıkla kapattıysanız panik yapmayın! Ctrl + Shift + T tuşlarına birlikte basarak kapattığınız son sekmeyi anında geri getirebilirsiniz.',
    category: 'Verimlilik',
    active: true,
  },
];

const INITIAL_GAMES: GameItem[] = [
  {
    id: 'game-binary',
    title: 'İkili Sayı (Binary) Avcısı',
    description:
      'Bilgisayarların dili olan 0 ve 1 bitlerini açıp kapatarak hedef onluk sayıyı oluştur! Hem 5. hem 6. sınıflar için harika bir ikili sistem antrenmanı.',
    category: 'Bilgisayar Bilimi',
    gradeLevel: '5. ve 6. Sınıf',
    kind: 'builtin',
    builtinKey: 'binary',
  },
  {
    id: 'game-cyber',
    title: 'Siber Güvenlik Kalkanı (Doğru / Yanlış)',
    description:
      'Karşına çıkan dijital durumları hızlıca analiz et: Güvenli mi yoksa tehlikeli mi? Doğru kararlarla siber kalkan puanını yükselt.',
    category: 'Siber Güvenlik',
    gradeLevel: '5. ve 6. Sınıf',
    kind: 'builtin',
    builtinKey: 'cyber-quiz',
  },
  {
    id: 'game-algo',
    title: 'Algoritma Sıralama Ustası',
    description:
      'Karışık verilmiş günlük yaşam ve kodlama adımlarını doğru mantıksal sıraya dizerek algoritmayı hatasız çalıştır.',
    category: 'Algoritma',
    gradeLevel: '5. ve 6. Sınıf',
    kind: 'builtin',
    builtinKey: 'algorithm-sort',
  },
  {
    id: 'game-blockly',
    title: 'Blockly Games — Kodlama Bulmacaları',
    description:
      'Labirent, Kuş, Kaplumbağa ve Film bölümleriyle blok tabanlı programlamayı adım adım öğreten ücretsiz çevrim içi oyun seti.',
    category: 'Kodlama',
    gradeLevel: '5. ve 6. Sınıf',
    kind: 'link',
    url: 'https://blockly.games/?lang=tr',
  },
  {
    id: 'game-codeorg',
    title: 'Code.org — Kodlama Saati (Hour of Code)',
    description:
      'Eğlenceli temalarla döngü, koşul ve fonksiyon mantığını pekiştiren etkileşimli kodlama etkinlikleri.',
    category: 'Kodlama',
    gradeLevel: '5. ve 6. Sınıf',
    kind: 'link',
    url: 'https://studio.code.org/courses',
  },
];

const INITIAL_COMPETITIONS: CompetitionItem[] = [
  {
    id: 'comp-bilge-kunduz',
    title: 'Bilge Kunduz Uluslararası Enformatik Etkinliği',
    organizer: 'Ankara Üniversitesi & Bebras Türkiye',
    deadline: 'Her Yıl Kasım Ayı',
    gradeLevel: '5. ve 6. Sınıf (Küçükler Kategorisi)',
    summary:
      'Kodlama bilgisi gerektirmeden algoritma, mantık ve bilgi işlemsel düşünme becerilerini ölçen uluslararası çevrim içi etkinlik.',
    url: 'https://bilgekunduz.org/',
  },
  {
    id: 'comp-tubitak-2204b',
    title: 'TÜBİTAK 2204-B Ortaokul Öğrencileri Araştırma Projeleri',
    organizer: 'TÜBİTAK BİDEB',
    deadline: 'Ocak – Şubat Dönemi',
    gradeLevel: '5, 6, 7 ve 8. Sınıflar',
    summary:
      'Yazılım, teknolojik tasarım, değerler eğitimi ve sürdürülebilirlik temalarında bilimsel araştırma projeleri yarışması.',
    url: 'https://www.tubitak.gov.tr/',
  },
  {
    id: 'comp-teknofest',
    title: 'TEKNOFEST Eğitim Teknolojileri & İnsanlık Yararına Teknoloji',
    organizer: 'T3 Vakfı & Sanayi ve Teknoloji Bakanlığı',
    deadline: 'Şubat – Mart Başvuru Dönemi',
    gradeLevel: 'Ortaokul Seviyesi',
    summary:
      'Sağlık, çevre, afet yönetimi ve eğitim alanında öğrenci takımlarının geliştirdiği yenilikçi teknoloji projeleri yarışması.',
    url: 'https://www.teknofest.org/',
  },
  {
    id: 'comp-meb-robot',
    title: 'Uluslararası MEB Robot Yarışması',
    organizer: 'T.C. Millî Eğitim Bakanlığı',
    deadline: 'Bahar Dönemi',
    gradeLevel: 'Ortaokul Kategorisi (Tozkoparan vb.)',
    summary:
      'Robotik, algoritma ve mekanik tasarım becerilerini sahada sergileyen ulusal ve uluslararası öğrenci yarışması.',
    url: 'https://robot.meb.gov.tr/',
  },
  {
    id: 'comp-codeweek',
    title: 'AB Kodlama Haftası (EU CodeWeek)',
    organizer: 'EU CodeWeek Türkiye',
    deadline: 'Ekim Ayı',
    gradeLevel: 'Tüm Sınıflar',
    summary:
      'Okullarda bilgisayarsız ve blok tabanlı kodlama şenlikleriyle katılım sertifikası kazandıran Avrupa çapında kodlama hareketi.',
    url: 'https://codeweek.eu/',
  },
];

const INITIAL_RESOURCES: ResourceItem[] = [
  // Kodlama
  {
    id: 'res-kod-1',
    hubCategory: 'kodlama',
    title: 'Scratch ile Etkileşimli Hikâye ve Oyun Atölyesi',
    level: 'Başlangıç · 5. ve 6. Sınıf',
    toolName: 'Scratch 3.0',
    description:
      'Kukla hareketi, koordinat sistemi, kostüm animasyonu, haber salma, döngüler ve puan değişkeniyle kendi eğitsel oyununu oluştur.',
    steps: [
      'Önce hikâyeni veya oyun kurallarını 4 maddede kâğıda yaz.',
      'Sahne dekorunu ve karakter kuklalarını ekle.',
      'Yeşil bayrak olayında başlangıç konumu ve puan değişkenini sıfırla.',
      'Koşul (Eğer-ise) ve döngü bloklarını ekleyip arkadaşınla test et.',
    ],
    url: 'https://scratch.mit.edu/',
  },
  {
    id: 'res-kod-2',
    hubCategory: 'kodlama',
    title: 'Algoritma ve Akış Şeması Temelleri',
    level: 'Temel · 5. Sınıf',
    toolName: 'Akış Şeması Rehberi',
    description:
      'Başla/Bitir (elips), İşlem (dikdörtgen), Girdi/Çıktı (paralelkenar) ve Karar (eşkenar dörtgen) sembolleriyle günlük problemleri modelleme.',
    steps: [
      'Problemin girdisini (elimizdeki bilgi) ve çıktısını (hedef sonuç) belirle.',
      'Adımları kısa, net ve sırayla yaz.',
      'Karar gerektiren yerde Evet/Hayır dalları oluştur.',
      'Örnek bir değerle akış şemasını baştan sona takip ederek hata kontrolü yap.',
    ],
  },
  {
    id: 'res-kod-3',
    hubCategory: 'kodlama',
    title: 'mBlock ile Robotik ve Yapay Zekâ Kodlama',
    level: 'Orta · 6. Sınıf',
    toolName: 'mBlock 5',
    description:
      'Blok tabanlı kodlamadan Arduino/robotik sistemlere ve makine öğrenmesi eklentilerine köprü kuran kapsamlı geliştirme ortamı.',
    steps: [
      'mBlock üzerinde Kuklalar sekmesinde Bilişsel Hizmetler / Öğretilebilir Makine eklentisini aç.',
      'Eğittiğin sınıflandırma modelini koşul bloklarına bağla.',
      'Kuklanın algılanan sınıfa göre sesli ve görsel tepki vermesini sağla.',
    ],
    url: 'https://ide.mblock.cc/',
  },
  // 3 Boyutlu Tasarım
  {
    id: 'res-3d-1',
    hubCategory: '3d-tasarim',
    title: 'Tinkercad ile İlk 3 Boyutlu Tasarımım: Anahtarlık ve İsimlik',
    level: 'Başlangıç · 5. ve 6. Sınıf',
    toolName: 'Tinkercad',
    description:
      'Çalışma düzlemi, temel geometrik şekiller, delik (Hole) oluşturma, hizalama ve gruplandırma (Ctrl+G) araçlarıyla basıma hazır anahtarlık tasarımı.',
    steps: [
      'Çalışma düzlemine 60 mm x 25 mm x 4 mm boyutlarında bir kutu yerleştir.',
      'Sol uca 5 mm çapında “Delik” silindir koyup anahtarlık halkası deliği aç.',
      'Metin aracıyla adını 2 mm kabartmalı olacak şekilde üst yüzeye hizala.',
      'Tüm parçaları seçip Gruplandır (Ctrl+G) ve .STL olarak dışa aktar.',
    ],
    url: 'https://www.tinkercad.com/',
  },
  {
    id: 'res-3d-2',
    hubCategory: '3d-tasarim',
    title: '3B Yazıcıya Hazırlık ve Dilimleme (Slicing) Rehberi',
    level: 'Orta · 6. Sınıf',
    toolName: 'UltiMaker Cura / PrusaSlicer',
    description:
      'STL dosyasının katmanlara ayrılması, doluluk oranı (%15–%20), destek (support) ayarı ve PLA filament ile güvenli baskı alma aşamaları.',
    steps: [
      'Tasarımın tüm parçalarının çalışma düzlemine tam oturduğundan (havada kalmadığından) emin ol.',
      'Dilimleyici programda katman yüksekliğini 0.2 mm, doluluk oranını %15–20 olarak ayarla.',
      'Çıkıntılı bölgeler varsa destek (Support) seçeneğini kontrol et.',
      'Önizleme ekranında katmanları inceleyip G-Code dosyasını yazıcıya aktar.',
    ],
  },
  {
    id: 'res-3d-3',
    hubCategory: '3d-tasarim',
    title: 'Okul İhtiyaçları İçin 3B Tasarım Görevleri',
    level: 'Proje · 5. ve 6. Sınıf',
    toolName: 'Tasarım Odaklı Düşünme',
    description:
      'Kablo düzenleyici, kitap ayracı, cetvel tutucu, görme engelli arkadaşlarımız için Braille kabartmalı sınıf tabelası gibi gerçek yaşam çözümleri.',
    steps: [
      'Sınıfta veya evde yaşanan küçük bir düzen sorununu gözlemle.',
      'Cetvel ile gerçek ölçüleri milimetre (mm) cinsinden ölç.',
      'Tinkercad’de ölçekli modeli oluşturup arkadaşından geri bildirim al.',
    ],
  },
  // Yapay Zekâ
  {
    id: 'res-ai-1',
    hubCategory: 'yapay-zeka',
    title: 'Teachable Machine ile Kodsuz Makine Öğrenmesi',
    level: 'Başlangıç · 5. ve 6. Sınıf',
    toolName: 'Teachable Machine',
    description:
      'Görüntü, ses veya duruş verileriyle tarayıcı üzerinde dakikalar içinde kendi sınıflandırma modelini eğit ve test et.',
    steps: [
      'Görüntü veya Ses projesi seç ve ayırt etmek istediğin 2-3 sınıfı adlandır.',
      'Her sınıf için dengeli sayıda ve farklı açılardan örnek topla (kişisel yüz verisi yerine nesneler kullan).',
      'Modeli Eğit butonuna tıkla ve daha önce göstermediğin yeni bir nesneyle test et.',
    ],
    url: 'https://teachablemachine.withgoogle.com/',
  },
  {
    id: 'res-ai-2',
    hubCategory: 'yapay-zeka',
    title: 'Veri Okuryazarlığı ve Yanlılık (Bias) Farkındalığı',
    level: 'Orta · 6. Sınıf',
    toolName: 'Veri Laboratuvarı',
    description:
      'Yapay zekâ modellerinin neden bazen hata yaptığını, dengeli veri seti hazırlamayı ve çıktıları eleştirel değerlendirmeyi öğren.',
    steps: [
      'Modelin kararlarını etkileyen temel özellikleri (renk, biçim, sayı, ses tonu) listele.',
      'Eksik veya tek tip verinin hangi hatalı tahminlere yol açtığını gözlemle.',
      'Test aşamasında farklı koşullar deneyerek modelin adaletini sına.',
    ],
  },
  {
    id: 'res-ai-3',
    hubCategory: 'yapay-zeka',
    title: 'Öğrenciler İçin Yapay Zekâ Güvenliği ve Etiği',
    level: 'Temel · 5. ve 6. Sınıf',
    toolName: 'Dijital Vatandaşlık',
    description:
      'Derin sahtecilik (deepfake) farkındalığı, yapay zekâ halüsinasyonlarını doğrulama ve kişisel gizliliği koruma kuralları.',
    steps: [
      'Yapay zekâ araçlarına asla ad-soyad, adres, telefon veya özel fotoğraf yükleme.',
      'Üretilen her bilgiyi ders kitabı ve güvenilir resmî kaynaklarla çapraz kontrol et.',
      'Yapay zekâyı ödev kopyalamak için değil, anlamadığın konuyu farklı örneklerle kavramak için kullan.',
    ],
  },
];

const INITIAL_CLASS_ROSTERS: ClassRoster[] = [
  {
    id: 'roster-5a',
    className: '5-A Sınıfı',
    students: [
      'Ahmet Yılmaz',
      'Ayşe Demir',
      'Burak Kaya',
      'Defne Çelik',
      'Ege Şahin',
      'Elif Aydın',
      'Emir Yıldız',
      'Esra Özdemir',
      'Kerem Arslan',
      'Miray Koç',
      'Ömer Faruk Kurt',
      'Zeynep Aksoy',
    ],
  },
  {
    id: 'roster-5b',
    className: '5-B Sınıfı',
    students: [
      'Ali Eren Polat',
      'Asya Kılıç',
      'Berat Özkan',
      'Ceren Şimşek',
      'Deniz Erdoğan',
      'Ecrin Doğan',
      'Furkan Karaca',
      'Hira Nur Acar',
      'Mert Yüksel',
      'Nisa Çetin',
      'Yusuf Tekin',
      'Zehra Bulut',
    ],
  },
  {
    id: 'roster-6a',
    className: '6-A Sınıfı',
    students: [
      'Arda Koca',
      'Azra Güneş',
      'Batuhan Aslan',
      'Beren Korkmaz',
      'Doruk Keskin',
      'Eylül Kaplan',
      'Kaan Ünal',
      'Melis Taş',
      'Mustafa Çakır',
      'Sude Naz Yalçın',
      'Tuna Öztürk',
      'Yağmur Sönmez',
    ],
  },
  {
    id: 'roster-6b',
    className: '6-B Sınıfı',
    students: [
      'Alperen Avcı',
      'Buse Nur Şen',
      'Caner Gür',
      'Duru Altın',
      'Emirhan Coşkun',
      'İrem Bağcı',
      'Mehmet Akif Türk',
      'Nehir Uçar',
      'Rüzgar Bayrak',
      'Selin Karahan',
      'Umut Başaran',
      'Yaren Sezer',
    ],
  },
];

const INITIAL_SITE_SETTINGS: SiteSettings = {
  bannerTitle: 'BT ve Yazılım Dersi Öğretmeninin Günlüğü',
  bannerSubtitle:
    '5. ve 6. Sınıflar · Türkiye Yüzyılı Maarif Modeli Uyumlu Ders Planları, Konu Anlatımları, Etkinlikler ve Akıllı Tahta Araçları',
  teacherName: 'İbrahim Öğretmen',
  schoolName: 'Bilişim Teknolojileri ve Yazılım Atölyesi',
  academicYear: '2025 – 2026 Eğitim Öğretim Yılı',
  welcomeTitle: 'Bilişim ve Yazılım Dünyasına Hoş Geldiniz!',
  welcomeText:
    'Bu dijital ders günlüğünde 5. ve 6. sınıf Bilişim Teknolojileri ve Yazılım dersine ait tüm temalar, 2 saatlik Maarif Modeli ders planları, anlaşılır konu anlatımları, eğlenceli etkinlikler, etkileşimli değerlendirmeler, öğretmen evrakları ve akıllı tahta sınıf yönetimi araçları bir arada sunulmaktadır.',
  footerNote:
    'BT ve Yazılım Dersi Öğretmeninin Günlüğü · Türkiye Yüzyılı Maarif Modeli (2025) doğrultusunda eğitim amaçlı hazırlanmıştır.',
  showTechTipWidget: true,
  showGamesWidget: true,
  showCompetitionsWidget: true,
};

export function createInitialDatabase(): NormalizedDatabase {
  const g5 = buildGrade5Curriculum();
  const g6 = buildGrade6Curriculum();

  return {
    version: 2,
    grades: toRecord(INITIAL_GRADES),
    themes: toRecord([...g5.themes, ...g6.themes]),
    topics: toRecord([...g5.topics, ...g6.topics]),
    lessonPlans: toRecord([...g5.lessonPlans, ...g6.lessonPlans]),
    studyContents: toRecord([...g5.studyContents, ...g6.studyContents]),
    lectureNotes: toRecord([...g5.lectureNotes, ...g6.lectureNotes]),
    activities: toRecord([...g5.activities, ...g6.activities]),
    evaluations: toRecord([...g5.evaluations, ...g6.evaluations]),
    menuItems: INITIAL_MENU_ITEMS,
    news: INITIAL_NEWS,
    documents: INITIAL_DOCUMENTS,
    techTips: INITIAL_TECH_TIPS,
    games: INITIAL_GAMES,
    competitions: INITIAL_COMPETITIONS,
    resources: INITIAL_RESOURCES,
    classRosters: INITIAL_CLASS_ROSTERS,
    siteSettings: INITIAL_SITE_SETTINGS,
  };
}
