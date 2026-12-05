import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

const LoginPage = () => (
  <main
    data-surface="dark"
    className="flex min-h-svh flex-col items-center justify-center gap-8 bg-ink px-4 py-12"
  >
    <Image
      src="/brand/leadwisdom-logo-on-dark.png"
      alt="Lead Wisdom Solutions"
      width={310}
      height={145}
      priority
      className="h-auto w-40"
    />
    <div className="w-full max-w-sm rounded-panel bg-white p-6 shadow-md sm:p-8">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  </main>
);

export default LoginPage;
