import {
  Users,
  BookOpen,
  Calculator,
  CalendarDays,
  UserRound,
  CandlestickChart,
  FlaskConical,
  GraduationCap,
  Home,
  Landmark,
  Library,
  LineChart,
  NotebookPen,
  PiggyBank,
  ShieldAlert,
  Settings,
  Wallet,
  Globe2,
  ListChecks,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = { href: string; label: string; short: string; icon: LucideIcon; group: 'learn' | 'practice' | 'tools' | 'account' }

export const NAV: NavItem[] = [
  { href: '/app', label: 'Tablo bò', short: 'Lakay', icon: Home, group: 'learn' },
  { href: '/app/academy', label: 'Akademi', short: 'Kou', icon: GraduationCap, group: 'learn' },
  { href: '/app/mentor', label: 'Trading Mentor', short: 'Mentor', icon: BookOpen, group: 'learn' },
  { href: '/app/30-jou', label: 'Defi 30 jou', short: '30 jou', icon: CalendarDays, group: 'learn' },
  { href: '/app/klasman', label: 'Klasman semèn nan', short: 'Klasman', icon: GraduationCap, group: 'learn' },
  { href: '/app/envite', label: 'Envite zanmi', short: 'Envite', icon: Users, group: 'account' },
  { href: '/app/defi', label: 'Defi pratik', short: 'Defi', icon: ListChecks, group: 'learn' },
  { href: '/app/kou-plus', label: 'Bibliyotèk kou', short: 'Kou+', icon: BookOpen, group: 'learn' },
  { href: '/app/konesans', label: 'Kou konplemantè', short: 'Konesans', icon: BookOpen, group: 'learn' },
  { href: '/app/calendar', label: 'Kalandriye aprantisaj', short: 'Kalandriye', icon: CalendarDays, group: 'learn' },
  { href: '/app/finance', label: 'Lekòl finans', short: 'Finans', icon: PiggyBank, group: 'learn' },
  { href: '/app/candles', label: 'Laboratwa chandèl', short: 'Chandèl', icon: CandlestickChart, group: 'learn' },
  { href: '/app/markets', label: 'Eksplore mache yo', short: 'Mache', icon: Globe2, group: 'learn' },
  { href: '/app/security', label: 'Sant sekirite', short: 'Sekirite', icon: ShieldAlert, group: 'learn' },
  { href: '/app/lab', label: 'Trading Lab', short: 'Lab', icon: FlaskConical, group: 'practice' },
  { href: '/app/wallet', label: 'Pòtfèy fiktif', short: 'Pòtfèy', icon: Wallet, group: 'practice' },
  { href: '/app/backtest', label: 'Backtesting', short: 'Backtest', icon: LineChart, group: 'practice' },
  { href: '/app/journal', label: 'Jounal', short: 'Jounal', icon: NotebookPen, group: 'practice' },
  { href: '/app/quiz', label: 'Kesyonè', short: 'Quiz', icon: ListChecks, group: 'practice' },
  { href: '/app/risk', label: 'Kalkilatris risk', short: 'Risk', icon: Calculator, group: 'tools' },
  { href: '/app/kalkilatris', label: 'Kalkilatris pratik', short: 'Kalkile', icon: Calculator, group: 'tools' },
  { href: '/app/market', label: 'Market Watch', short: 'Pri', icon: Landmark, group: 'tools' },
  { href: '/app/dictionary', label: 'Diksyonè', short: 'Mo', icon: BookOpen, group: 'tools' },
  { href: '/app/resources', label: 'Resous', short: 'Resous', icon: Library, group: 'tools' },
  { href: '/app/lms', label: 'Sant aprantisaj & sètifika', short: 'LMS', icon: GraduationCap, group: 'account' },
  { href: '/app/espace-eleve', label: 'Espas elèv', short: 'Elèv', icon: UserRound, group: 'account' },
  { href: '/app/mesaj', label: 'Kesyon prive', short: 'Kesyon', icon: UserRound, group: 'account' },
  { href: '/app/settings', label: 'Pwofil ak paramèt', short: 'Paramèt', icon: Settings, group: 'account' },
]

export const GROUP_LABELS: Record<NavItem['group'], string> = { learn: 'Aprann', practice: 'Pratike', tools: 'Zouti', account: 'Kont' }

/** Bottom navigation on mobile: the four most used destinations plus a "more" sheet. */
export const MOBILE_PRIMARY = ['/app', '/app/academy', '/app/lab', '/app/quiz']

export function isActive(pathname: string, href: string) {
  return href === '/app' ? pathname === '/app' : pathname === href || pathname.startsWith(`${href}/`)
}
