/**
 * Normalleştirilmiş (3NF) İlişkisel Veritabanı Şeması
 * Her varlık benzersiz bir birincil anahtara (id) ve açık yabancı anahtarlara (gradeId, themeId, topicId) sahiptir.
 */

export type HubCategory = 'kodlama' | '3d-tasarim' | 'yapay-zeka';

export type DocumentCategory =
  | 'zumre'
  | 'ders-plani'
  | 'kulup'
  | 'laboratuvar'
  | 'rehberlik-bep';

export interface Grade {
  id: 'grade-5' | 'grade-6';
  number: 5 | 6;
  name: string;
  subtitle: string;
  totalWeeks: number;
}

export interface Theme {
  id: string;
  gradeId: 'grade-5' | 'grade-6';
  order: number;
  title: string;
  pageNumber: string;
  accentColor: string;
  description: string;
}

export interface Topic {
  id: string;
  gradeId: 'grade-5' | 'grade-6';
  themeId: string;
  order: number;
  weekNumber: number;
  weekLabel: string;
  pageNumber: string;
  title: string;
  summary: string;
}

export interface LessonPlan {
  id: string;
  topicId: string;
  duration: string;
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
}

export interface StudySection {
  heading: string;
  paragraphs: string[];
  keyPoints?: string[];
}

export interface StudyTerm {
  term: string;
  definition: string;
}

export interface StudyContent {
  id: string;
  topicId: string;
  intro: string;
  sections: StudySection[];
  keyTerms: StudyTerm[];
  realLifeExample: string;
  summaryNote: string;
}

export interface Activity {
  id: string;
  topicId: string;
  isExtra: boolean;
  title: string;
  type: string;
  duration: string;
  materials: string[];
  steps: string[];
  expectedOutput: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ExtraAssessment {
  title: string;
  type: string;
  taskDescription: string;
  rubricCriteria: string[];
}

export interface Evaluation {
  id: string;
  topicId: string;
  questions: QuizQuestion[];
  extraAssessment: ExtraAssessment;
}

export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  type: 'system' | 'custom';
  visible: boolean;
  order: number;
  hasSubmenu?: boolean;
  customContent?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  date: string;
  category: string;
  pinned?: boolean;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: DocumentCategory;
  gradeScope: string;
  updatedAt: string;
  description: string;
  content: string;
}

export interface TechTip {
  id: string;
  title: string;
  content: string;
  category: string;
  active: boolean;
}

export interface GameItem {
  id: string;
  title: string;
  description: string;
  category: string;
  gradeLevel: string;
  kind: 'builtin' | 'link';
  builtinKey?: 'binary' | 'cyber-quiz' | 'algorithm-sort';
  url?: string;
}

export interface CompetitionItem {
  id: string;
  title: string;
  organizer: string;
  deadline: string;
  gradeLevel: string;
  summary: string;
  url: string;
}

export interface ResourceItem {
  id: string;
  hubCategory: HubCategory;
  title: string;
  level: string;
  description: string;
  steps: string[];
  url?: string;
  toolName: string;
}

export interface ClassRoster {
  id: string;
  className: string;
  students: string[];
}

export interface SiteSettings {
  bannerTitle: string;
  bannerSubtitle: string;
  teacherName: string;
  schoolName: string;
  academicYear: string;
  welcomeTitle: string;
  welcomeText: string;
  footerNote: string;
  showTechTipWidget: boolean;
  showGamesWidget: boolean;
  showCompetitionsWidget: boolean;
}

export interface NormalizedDatabase {
  version: number;
  grades: Record<string, Grade>;
  themes: Record<string, Theme>;
  topics: Record<string, Topic>;
  lessonPlans: Record<string, LessonPlan>;
  studyContents: Record<string, StudyContent>;
  activities: Record<string, Activity>;
  evaluations: Record<string, Evaluation>;
  menuItems: MenuItem[];
  news: NewsItem[];
  documents: DocumentItem[];
  techTips: TechTip[];
  games: GameItem[];
  competitions: CompetitionItem[];
  resources: ResourceItem[];
  classRosters: ClassRoster[];
  siteSettings: SiteSettings;
}
