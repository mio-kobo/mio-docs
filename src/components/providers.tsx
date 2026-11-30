import type { ReactNode } from 'react';
import NativeLink from '../lib/native-link';
import { RootProvider } from 'fumadocs-ui/provider/astro';
import { i18n } from '@/lib/i18n';
import { VersionSearchDialog } from '@/components/search-dialog';

export function Providers({ pathname, locale = 'zh-CN', children }: {
  pathname: string;
  locale?: string;
  children: ReactNode;
}) {
  // Fumadocs page-tree URLs use the version contract's slashless form.
  const route = pathname.replace(/\/$/u, '') || '/';
  return <RootProvider pathname={route} components={{ Link: NativeLink }} i18n={i18n.provider(locale)} search={{ SearchDialog: VersionSearchDialog }}>
    {children}
  </RootProvider>;
}
