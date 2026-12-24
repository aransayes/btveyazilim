import React from 'react';
import {
  Home,
  BookOpen,
  FileText,
  Code2,
  Box,
  Cpu,
  Timer,
  Gamepad2,
  Trophy,
  Shield,
  Sparkles,
  FolderOpen,
  Layers,
  Compass,
  Star,
  ClipboardList,
  MessageSquare,
  Link as LinkIcon,
} from 'lucide-react';

export interface IconOption {
  value: string;
  label: string;
}

export const AVAILABLE_ICONS: IconOption[] = [
  { value: 'Home', label: 'Ana Sayfa' },
  { value: 'BookOpen', label: 'Ders Kitabı' },
  { value: 'FileText', label: 'Evrak / Belge' },
  { value: 'Code2', label: 'Kodlama' },
  { value: 'Box', label: '3B Tasarım' },
  { value: 'Cpu', label: 'Yapay Zekâ' },
  { value: 'Timer', label: 'Sınıf Yönetimi' },
  { value: 'Gamepad2', label: 'Oyunlar' },
  { value: 'Trophy', label: 'Yarışmalar' },
  { value: 'Shield', label: 'Yönetim / Güvenlik' },
  { value: 'Sparkles', label: 'Öne Çıkan' },
  { value: 'FolderOpen', label: 'Klasör' },
  { value: 'Layers', label: 'Katmanlar' },
  { value: 'Compass', label: 'Keşfet' },
  { value: 'Star', label: 'Yıldız' },
  { value: 'ClipboardList', label: 'Ödevler' },
  { value: 'MessageSquare', label: 'Mesajlar' },
  { value: 'Link', label: 'Bağlantı' },
];

interface IconMapperProps {
  name: string;
  className?: string;
}

export const IconMapper: React.FC<IconMapperProps> = ({ name, className = 'w-4 h-4' }) => {
  switch (name) {
    case 'Home':
      return <Home className={className} aria-hidden="true" />;
    case 'BookOpen':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'FileText':
      return <FileText className={className} aria-hidden="true" />;
    case 'Code2':
      return <Code2 className={className} aria-hidden="true" />;
    case 'Box':
      return <Box className={className} aria-hidden="true" />;
    case 'Cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'Timer':
      return <Timer className={className} aria-hidden="true" />;
    case 'Gamepad2':
      return <Gamepad2 className={className} aria-hidden="true" />;
    case 'Trophy':
      return <Trophy className={className} aria-hidden="true" />;
    case 'Shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'FolderOpen':
      return <FolderOpen className={className} aria-hidden="true" />;
    case 'Layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'Compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'Star':
      return <Star className={className} aria-hidden="true" />;
    case 'ClipboardList':
      return <ClipboardList className={className} aria-hidden="true" />;
    case 'MessageSquare':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'Link':
      return <LinkIcon className={className} aria-hidden="true" />;
    default:
      return <BookOpen className={className} aria-hidden="true" />;
  }
};
