export { usePathname } from 'fumadocs-core/framework';

export function notFound(): never {
  throw new Error('A missing document was included in the static route inventory');
}
