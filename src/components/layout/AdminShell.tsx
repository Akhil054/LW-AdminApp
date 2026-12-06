'use client';

import Image from 'next/image';
import { useEffect, useState, type ReactNode } from 'react';
import { ROUTES } from '@/constants/routeConstants';
import { authService } from '@/services';
import { useAdminZustand } from '@/zustand/useAdminZustand';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TableSkeleton } from '@/components/ui/States';
import { Sidebar } from './Sidebar';

const signOut = async () => {
  await authService.logoutAdmin().catch(() => undefined);
  window.location.assign(ROUTES.LOGIN);
};

export const AdminShell = ({ children }: { children: ReactNode }) => {
  const { admin, setAdmin, refreshSummary } = useAdminZustand();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    authService
      .getCurrentAdmin()
      .then(({ admin: signedIn }) => setAdmin(signedIn))
      .catch(() => undefined);
    refreshSummary().catch(() => undefined);
  }, [setAdmin, refreshSummary]);

  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-input focus:bg-white focus:p-3"
      >
        Skip to main content
      </a>
      <div className="bg-ink">
        <div data-surface="dark" className="flex items-center justify-between px-4 py-4">
          <Image
            src="/brand/leadwisdom-logo-on-dark.png"
            alt="Lead Wisdom Solutions admin"
            width={310}
            height={145}
            className="h-auto w-28"
          />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="admin-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex size-11 items-center justify-center rounded-full text-white hover:bg-primary/20 lg:hidden"
          >
            <Icon name={menuOpen ? 'x' : 'menu'} />
          </button>
        </div>
        <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      </div>
      <div className="min-w-0">
        <header className="flex items-center justify-end gap-4 border-b border-border bg-white px-4 py-3 sm:px-6">
          {admin && (
            <p className="text-small text-text-secondary">
              <span className="font-semibold text-text">{admin.name}</span> · {admin.role}
            </p>
          )}
          <Button variant="secondary" size="sm" icon="logOut" onClick={signOut}>
            Sign out
          </Button>
        </header>
        <main id="main" tabIndex={-1} className="px-4 py-6 focus:outline-none sm:px-6 lg:px-8">
          {admin ? children : <TableSkeleton />}
        </main>
      </div>
    </div>
  );
};
