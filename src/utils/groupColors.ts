export interface GroupTheme {
  name: string;
  bg: string;
  border: string;
  badge: string;
  badgeText: string;
  chipBg: string;
  accent: string;
}

export const GROUP_THEMES: GroupTheme[] = [
  {
    name: '湛藍組',
    bg: 'bg-blue-50/70',
    border: 'border-blue-200',
    badge: 'bg-blue-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-blue-100 text-blue-900 hover:border-blue-300',
    accent: '#2563eb',
  },
  {
    name: '翡翠綠組',
    bg: 'bg-emerald-50/70',
    border: 'border-emerald-200',
    badge: 'bg-emerald-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-emerald-100 text-emerald-900 hover:border-emerald-300',
    accent: '#059669',
  },
  {
    name: '琥珀橘組',
    bg: 'bg-amber-50/70',
    border: 'border-amber-200',
    badge: 'bg-amber-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-amber-100 text-amber-900 hover:border-amber-300',
    accent: '#d97706',
  },
  {
    name: '紫羅蘭組',
    bg: 'bg-purple-50/70',
    border: 'border-purple-200',
    badge: 'bg-purple-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-purple-100 text-purple-900 hover:border-purple-300',
    accent: '#9333ea',
  },
  {
    name: '玫瑰紅組',
    bg: 'bg-rose-50/70',
    border: 'border-rose-200',
    badge: 'bg-rose-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-rose-100 text-rose-900 hover:border-rose-300',
    accent: '#e11d48',
  },
  {
    name: '青空青組',
    bg: 'bg-cyan-50/70',
    border: 'border-cyan-200',
    badge: 'bg-cyan-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-cyan-100 text-cyan-900 hover:border-cyan-300',
    accent: '#0891b2',
  },
  {
    name: '暖金黃組',
    bg: 'bg-yellow-50/70',
    border: 'border-yellow-200',
    badge: 'bg-yellow-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-yellow-100 text-yellow-900 hover:border-yellow-300',
    accent: '#ca8a04',
  },
  {
    name: '青草綠組',
    bg: 'bg-teal-50/70',
    border: 'border-teal-200',
    badge: 'bg-teal-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-teal-100 text-teal-900 hover:border-teal-300',
    accent: '#0d9488',
  },
  {
    name: '薰衣草組',
    bg: 'bg-indigo-50/70',
    border: 'border-indigo-200',
    badge: 'bg-indigo-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-indigo-100 text-indigo-900 hover:border-indigo-300',
    accent: '#4f46e5',
  },
  {
    name: '洋紅粉組',
    bg: 'bg-pink-50/70',
    border: 'border-pink-200',
    badge: 'bg-pink-600',
    badgeText: 'text-white',
    chipBg: 'bg-white border-pink-100 text-pink-900 hover:border-pink-300',
    accent: '#db2777',
  },
];

export function getGroupTheme(index: number): GroupTheme {
  return GROUP_THEMES[index % GROUP_THEMES.length];
}
