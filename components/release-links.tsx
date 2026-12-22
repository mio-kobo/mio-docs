import Link from '@/src/lib/native-link';
import { ArrowUpRight } from 'lucide-react';
export function ReleaseLinks({ version = '2.2.1', docsVersion = 'v2.2' }: { version?: string; docsVersion?: string }) {
  const root = `/releases/${version}`;
  const links = [
    ['Docs', `v${version} 文档`, `/docs/${docsVersion}`],
    ['Download', '下载与校验', `/download/${version}`],
    ['Release Notes', '更新记录', root],
    ['Migration Guide', '迁移指南', `${root}/migration`],
  ];
  return <nav className="release-links" aria-label={`V${version} 版本入口`}>{links.map(([label, description, url]) => <Link key={url} href={url}><span><strong>{label}</strong><small>{description}</small></span><ArrowUpRight size={17} aria-hidden="true" /></Link>)}</nav>;
}
