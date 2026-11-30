import { Suspense } from 'react';
import { DocsShell } from '@/components/docs-shell';
import { StaticRedirect } from '@/components/static-redirect';
import { getDocsSidebarTree, getDocsTree } from '@/lib/version-tree';
import { DocContent } from '../lib/render-doc';
import { Providers } from './providers';

export function DocIsland({ pathname, locale, slugs, redirect }: {
  pathname: string;
  locale: string;
  slugs: string[];
  redirect?: string;
}) {
  return <Providers pathname={pathname} locale={locale}>
    <DocsShell tree={getDocsTree(locale)} sidebarTree={getDocsSidebarTree(locale)}>
      {redirect ? <StaticRedirect href={redirect} /> : <Suspense>
        <DocContent slugs={slugs} locale={locale} />
      </Suspense>}
    </DocsShell>
  </Providers>;
}
