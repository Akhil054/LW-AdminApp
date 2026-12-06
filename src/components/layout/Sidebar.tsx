'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CUSTOMERS_NAV, JOB_OPENINGS_NAV, SUBMISSION_NAV } from '@/constants/navigationConstants';
import { ROUTES } from '@/constants/routeConstants';
import { useAdminZustand } from '@/zustand/useAdminZustand';
import { Icon, type IconName } from '@/components/ui/Icon';
import { cn } from '@/utils/cn';

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  unread?: number;
}

export const Sidebar = ({ open, onNavigate }: { open: boolean; onNavigate: () => void }) => {
  const pathname = usePathname();
  const summary = useAdminZustand((state) => state.summary);
  const items: NavItem[] = [
    { href: ROUTES.DASHBOARD, label: 'Dashboard', icon: 'layoutDashboard' },
    ...SUBMISSION_NAV.map(({ path, label, icon }) => ({
      href: ROUTES.list(path),
      label,
      icon,
      unread: summary?.find((type) => type.path === path)?.unread,
    })),
    { href: ROUTES.JOB_OPENINGS, ...JOB_OPENINGS_NAV },
    { href: ROUTES.CUSTOMERS, ...CUSTOMERS_NAV },
  ];
  const isActive = (href: string) =>
    href === ROUTES.DASHBOARD ? pathname === href : pathname.startsWith(href);

  return (
    <nav
      id="admin-nav"
      aria-label="Admin"
      data-surface="dark"
      className={cn('bg-ink px-3 py-4 lg:block lg:min-h-svh', open ? 'block' : 'hidden')}
    >
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={cn(
                'flex min-h-11 items-center gap-3 rounded-full px-4 text-small font-semibold transition-colors',
                isActive(item.href)
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-text-on-dark-muted hover:bg-primary/20 hover:text-white'
              )}
            >
              <Icon name={item.icon} size={18} />
              <span className="flex-1">{item.label}</span>
              {Boolean(item.unread) && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-bold',
                    isActive(item.href) ? 'bg-white text-primary' : 'bg-primary text-white'
                  )}
                >
                  {item.unread}
                  <span className="sr-only"> unread</span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
