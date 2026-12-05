import { NextResponse, type NextRequest } from 'next/server';
import { ROUTES, SESSION_COOKIE } from '@/constants/routeConstants';

export const proxy = (request: NextRequest) => {
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const url = new URL(ROUTES.LOGIN, request.url);
  url.searchParams.set('next', `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.redirect(url);
};

export const config = {
  matcher: ['/admin', '/admin/((?!login).*)'],
};
