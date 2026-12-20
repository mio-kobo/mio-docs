import Home from '@/app/page';
import Download from '@/app/download/page';
import ReleaseDownload from '@/app/download/2.0.0/page';
import ReleaseNotes from '@/app/releases/2.0.0/page';
import Migration from '@/app/releases/2.0.0/migration/page';
import { SeriesRelease, type SeriesVersion } from './series-release';
import { Providers } from './providers';

const pages = { home: Home, download: Download, releaseDownload: ReleaseDownload, releaseNotes: ReleaseNotes, migration: Migration };

export function Standalone({ page, pathname, version }: {
  page: keyof typeof pages | 'seriesDownload' | 'seriesNotes' | 'seriesMigration';
  pathname: string;
  version?: SeriesVersion;
}) {
  if (page === 'seriesDownload' || page === 'seriesNotes' || page === 'seriesMigration') {
    if (!version) throw new Error('Missing series release version');
    return <Providers pathname={pathname}><SeriesRelease page={page} version={version} /></Providers>;
  }
  const Page = pages[page];
  return <Providers pathname={pathname}><Page /></Providers>;
}
