import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function GET() {
  const bytes = await readFile(resolve('app/icon.png'));
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/png' } });
}
