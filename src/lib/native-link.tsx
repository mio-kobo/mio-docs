import type { ComponentProps } from 'react';

const pageRoute = /^\/(?:(?:[^/]+\/)?docs|download|releases)(?:\/|$)/u;

export default function NativeLink({ href, prefetch: _prefetch, ...props }: ComponentProps<'a'> & { prefetch?: boolean }) {
  const pathname = href?.split(/[?#]/u, 1)[0];
  if (href && pathname && pageRoute.test(pathname) && !pathname.endsWith('/')) {
    href = pathname + '/' + href.slice(pathname.length);
  }
  return <a {...props} href={href} />;
}
