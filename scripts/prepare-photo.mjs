import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const categories = ['hero','business','products','services','projects','reviews','branding'];
const [category, ...originals] = process.argv.slice(2);
if (!categories.includes(category) || !originals.length) {
  throw new Error('Usage: npm run photo:prepare -- <category> <approved-original> [approved-original…]');
}
const folder = join('public','assets','images',category);
await mkdir(folder, { recursive: true });
for (const filename of originals) {
  const source = await readFile(filename);
  const optimized = await sharp(source, { limitInputPixels: 60e6 }).autoOrient()
    .resize({ width: 1900, height: 1400, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 92 }).toBuffer();
  const id = createHash('sha256').update(optimized).digest('hex').slice(0,24);
  const output = join(folder, id + '.webp');
  try {
    await writeFile(output, optimized, { flag: 'wx' });
    console.log('Prepared ' + output);
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    console.log('Matching WebP already exists at ' + output);
  }
}
