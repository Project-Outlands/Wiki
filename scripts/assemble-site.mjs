import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const siteOutput = resolve(root, 'dist');
const wikiOutput = resolve(root, 'wiki', 'dist');
const wikiTarget = resolve(siteOutput, 'wiki');

await rm(wikiTarget, { recursive: true, force: true });
await mkdir(wikiTarget, { recursive: true });
await cp(wikiOutput, wikiTarget, { recursive: true });

console.log('Merged Wiki output into dist/wiki/');
