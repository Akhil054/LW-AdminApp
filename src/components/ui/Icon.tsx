import {
  ArrowLeft,
  Bot,
  Boxes,
  Briefcase,
  Building2,
  CalendarCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  ClipboardList,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Gauge,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  Menu,
  Plus,
  Receipt,
  RotateCw,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Trash2,
  TrendingUp,
  Upload,
  Users,
  Workflow,
  Wrench,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/utils/cn';

const ICON_REGISTRY = {
  arrowLeft: ArrowLeft,
  bot: Bot,
  boxes: Boxes,
  briefcase: Briefcase,
  building: Building2,
  calendarCheck: CalendarCheck,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  circleAlert: CircleAlert,
  circleCheck: CircleCheck,
  clipboardList: ClipboardList,
  clock: Clock,
  download: Download,
  eye: Eye,
  eyeOff: EyeOff,
  fileText: FileText,
  gauge: Gauge,
  inbox: Inbox,
  layoutDashboard: LayoutDashboard,
  loader: LoaderCircle,
  logOut: LogOut,
  mail: Mail,
  menu: Menu,
  plus: Plus,
  receipt: Receipt,
  retry: RotateCw,
  search: Search,
  send: Send,
  shieldCheck: ShieldCheck,
  smartphone: Smartphone,
  trash: Trash2,
  trendingUp: TrendingUp,
  upload: Upload,
  users: Users,
  workflow: Workflow,
  wrench: Wrench,
  x: X,
  zap: Zap,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICON_REGISTRY;

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export const Icon = ({ name, size = 20, className }: IconProps) => {
  const Component = ICON_REGISTRY[name];
  return (
    <Component
      size={size}
      strokeWidth={2}
      aria-hidden="true"
      className={cn('shrink-0', className)}
    />
  );
};
