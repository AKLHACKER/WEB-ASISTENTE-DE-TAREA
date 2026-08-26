import React from 'react';
import {
  Briefcase,
  User,
  FolderKanban,
  HeartPulse,
  GraduationCap,
  Star,
  Flame,
  Sparkles,
  Book,
  Dumbbell,
  Code,
  Music,
  Camera,
  ShoppingBag,
  DollarSign,
  Home,
  Coffee,
  CheckCircle2,
  Calendar,
  Layers,
  LucideProps,
} from 'lucide-react';

export const ICON_MAP: Record<string, React.FC<LucideProps>> = {
  Briefcase,
  User,
  FolderKanban,
  HeartPulse,
  GraduationCap,
  Star,
  Flame,
  Sparkles,
  Book,
  Dumbbell,
  Code,
  Music,
  Camera,
  ShoppingBag,
  DollarSign,
  Home,
  Coffee,
  CheckCircle2,
  Calendar,
  Layers,
};

export const COLOR_CONFIG: Record<
  string,
  {
    bg: string;
    text: string;
    border: string;
    badgeBg: string;
    dot: string;
    ring: string;
  }
> = {
  indigo: {
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-400',
    border: 'border-indigo-500/30',
    badgeBg: 'bg-indigo-950/60',
    dot: 'bg-indigo-500',
    ring: 'focus:ring-indigo-500',
  },
  sky: {
    bg: 'bg-sky-500/10',
    text: 'text-sky-400',
    border: 'border-sky-500/30',
    badgeBg: 'bg-sky-950/60',
    dot: 'bg-blue-500',
    ring: 'focus:ring-sky-500',
  },
  emerald: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/30',
    badgeBg: 'bg-emerald-950/60',
    dot: 'bg-emerald-500',
    ring: 'focus:ring-emerald-500',
  },
  rose: {
    bg: 'bg-rose-500/10',
    text: 'text-rose-400',
    border: 'border-rose-500/30',
    badgeBg: 'bg-rose-950/60',
    dot: 'bg-rose-500',
    ring: 'focus:ring-rose-500',
  },
  amber: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/30',
    badgeBg: 'bg-amber-950/60',
    dot: 'bg-amber-500',
    ring: 'focus:ring-amber-500',
  },
  violet: {
    bg: 'bg-violet-500/10',
    text: 'text-violet-400',
    border: 'border-violet-500/30',
    badgeBg: 'bg-violet-950/60',
    dot: 'bg-violet-500',
    ring: 'focus:ring-violet-500',
  },
  fuchsia: {
    bg: 'bg-fuchsia-500/10',
    text: 'text-fuchsia-400',
    border: 'border-fuchsia-500/30',
    badgeBg: 'bg-fuchsia-950/60',
    dot: 'bg-fuchsia-500',
    ring: 'focus:ring-fuchsia-500',
  },
  teal: {
    bg: 'bg-teal-500/10',
    text: 'text-teal-400',
    border: 'border-teal-500/30',
    badgeBg: 'bg-teal-950/60',
    dot: 'bg-teal-500',
    ring: 'focus:ring-teal-500',
  },
  zinc: {
    bg: 'bg-neutral-800/80',
    text: 'text-neutral-300',
    border: 'border-neutral-700',
    badgeBg: 'bg-neutral-800',
    dot: 'bg-neutral-400',
    ring: 'focus:ring-neutral-400',
  },
};

export const AVAILABLE_COLORS = [
  { id: 'indigo', label: 'Índigo', hex: '#6366f1' },
  { id: 'sky', label: 'Azul', hex: '#3b82f6' },
  { id: 'emerald', label: 'Verde Esmeralda', hex: '#10b981' },
  { id: 'rose', label: 'Coral / Rojo', hex: '#f43f5e' },
  { id: 'amber', label: 'Ámbar', hex: '#f59e0b' },
  { id: 'violet', label: 'Violeta', hex: '#8b5cf6' },
  { id: 'fuchsia', label: 'Fucsia', hex: '#d946ef' },
  { id: 'teal', label: 'Turquesa', hex: '#14b8a6' },
  { id: 'zinc', label: 'Neutro', hex: '#737373' },
];

export const AVAILABLE_ICONS = [
  'Briefcase',
  'User',
  'FolderKanban',
  'HeartPulse',
  'GraduationCap',
  'Star',
  'Flame',
  'Sparkles',
  'Book',
  'Dumbbell',
  'Code',
  'Music',
  'Camera',
  'ShoppingBag',
  'DollarSign',
  'Home',
  'Coffee',
  'Calendar',
  'Layers',
];

export function renderCategoryIcon(iconName: string, className = 'w-4 h-4') {
  const Component = ICON_MAP[iconName] || Layers;
  return <Component className={className} />;
}

export function formatDueDateSpanish(dateStr?: string, timeStr?: string): {
  label: string;
  isOverdue: boolean;
  isToday: boolean;
  isTomorrow: boolean;
} {
  if (!dateStr) {
    return { label: 'Sin fecha', isOverdue: false, isToday: false, isTomorrow: false };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dateStr.split('-').map(Number);
  const taskDate = new Date(parts[0], parts[1] - 1, parts[2]);
  taskDate.setHours(0, 0, 0, 0);

  const diffTime = taskDate.getTime() - today.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  const timeSuffix = timeStr ? ` a las ${timeStr}` : '';

  if (diffDays < 0) {
    return {
      label: `Vencida (${Math.abs(diffDays)}d)${timeSuffix}`,
      isOverdue: true,
      isToday: false,
      isTomorrow: false,
    };
  }

  if (diffDays === 0) {
    return {
      label: `Hoy${timeSuffix}`,
      isOverdue: false,
      isToday: true,
      isTomorrow: false,
    };
  }

  if (diffDays === 1) {
    return {
      label: `Mañana${timeSuffix}`,
      isOverdue: false,
      isToday: false,
      isTomorrow: true,
    };
  }

  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const formatted = `${parts[2]} ${months[parts[1] - 1]}${timeSuffix}`;

  return {
    label: formatted,
    isOverdue: false,
    isToday: false,
    isTomorrow: false,
  };
}
