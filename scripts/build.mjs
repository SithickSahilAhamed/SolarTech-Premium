import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const sourcePath = new URL('../src/app/site-origin.ts', import.meta.url);
const dist = new URL('../dist/hitech-solar/browser/', import.meta.url);
const previous = await readFile(sourcePath, 'utf8');
const contextsAllowIndex = !process.env.CONTEXT || process.env.CONTEXT === 'production';
const raw = (process.env.SITE_URL || '').trim();
let origin = '';
if (raw && contextsAllowIndex) {
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.username || url.password || url.search || url.hash) {
    throw new Error('SITE_URL must be an HTTPS origin, without credentials, a path, query or fragment.');
  }
  origin = url.origin;
}

try {
  await writeFile(sourcePath, 'export const canonicalOrigin: string = ' + JSON.stringify(origin) + ';\n');
  const result = spawnSync(process.execPath, ['node_modules/@angular/cli/bin/ng.js', 'build', ...process.argv.slice(2)], { stdio: 'inherit' });
  if (result.status !== 0) process.exitCode = result.status || 1;
  else {
    const routes = await readFile(new URL('../dist/hitech-solar/prerendered-routes.json', import.meta.url), 'utf8');
    const paths = Object.keys(JSON.parse(routes).routes)
      .filter((path) => !path.includes('*') && !path.includes(':') && path !== '/admin');
    const entry = await readFile(new URL('index.csr.html', dist), 'utf8');
    await writeFile(new URL('404.html', dist), entry.replace('</head>', '<meta name="robots" content="noindex"></head>'));
    const urls = origin ? paths.map((path) => '<url><loc>' + new URL(path, origin).href + '</loc></url>').join('\n') : '';
    await writeFile(new URL('sitemap.xml', dist), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');
    await writeFile(new URL('robots.txt', dist), origin
      ? 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ' + origin + '/sitemap.xml\n'
      : 'User-agent: *\nDisallow: /\n');
  }
} finally {
  await writeFile(sourcePath, previous);
}
