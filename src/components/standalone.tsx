import Home from '@/app/page';
import Download from '@/app/download/page';
import ReleaseDownload from '@/app/download/2.0.0/page';
import ReleaseNotes from '@/app/releases/2.0.0/page';
import Migration from '@/app/releases/2.0.0/migration/page';
import { PatchDownload, PatchMigration, PatchNotes } from './release-2.1.2';
import { Patch221Download, Patch221Migration, Patch221Notes } from './release-2.2.1';
import { Providers } from './providers';

const pages = {
  home: Home,
  download: Download,
  releaseDownload: ReleaseDownload,
  releaseNotes: ReleaseNotes,
  migration: Migration,
  patchDownload: PatchDownload,
  patchNotes: PatchNotes,
  patchMigration: PatchMigration,
  patch221Download: Patch221Download,
  patch221Notes: Patch221Notes,
  patch221Migration: Patch221Migration,
};

export function Standalone({ page, pathname }: { page: keyof typeof pages; pathname: string }) {
  const Page = pages[page];
  return <Providers pathname={pathname}><Page /></Providers>;
}
