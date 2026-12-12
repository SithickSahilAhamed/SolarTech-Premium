import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import config from '../netlify/functions/config.mjs';
import content from '../netlify/functions/content.mjs';
import enquiry from '../netlify/functions/enquiries.mjs';
import places from '../netlify/functions/places.mjs';
import visit from '../netlify/functions/visit.mjs';

const port = Number(process.env.SOLAR_PREVIEW_PORT || 4173);
const origin = 'http://127.0.0.1:' + port;
const root = resolve('dist/hitech-solar/browser');
const handlers = { '/api/config': config, '/api/content': content, '/api/enquiries': enquiry, '/api/places': places, '/api/visit': visit };
const mime = { html: 'text/html', js: 'application/javascript', css: 'text/css', webp: 'image/webp', mp4: 'video/mp4', svg: 'image/svg+xml', woff2: 'font/woff2', txt: 'text/plain', xml: 'application/xml' };
const settings = await readFile('netlify.toml', 'utf8');
const policy = settings.match(/Content-Security-Policy = "([^"]+)"/)[1].replace('; upgrade-insecure-requests', '');

createServer(async (request, response) => {
  const url = new URL(request.url || '/', origin);
  const handler = handlers[url.pathname];
  if (handler) {
    const body = [];
    for await (const chunk of request) body.push(chunk);
    const result = await handler(new Request(url, { method: request.method, headers: request.headers, body: body.length ? Buffer.concat(body) : undefined }), { ip: request.socket.remoteAddress });
    response.writeHead(result.status, Object.fromEntries(result.headers)).end(Buffer.from(await result.arrayBuffer()));
    return;
  }
  let path = resolve(root, '.' + decodeURIComponent(url.pathname));
  if (path !== root && !path.startsWith(root + sep)) { response.writeHead(404).end(); return; }
  let code = 200;
  try { if ((await stat(path)).isDirectory()) path = resolve(path,'index.html'); }
  catch {
    if (/^\/(admin|projects\/[^/]+|services\/[^/]+)\/?$/.test(url.pathname)) path = resolve(root,'index.csr.html');
    else { path = resolve(root,'404.html'); code = 404; }
  }
  const fileType = path.split('.').pop();
  try {
    response.writeHead(code, { 'Content-Type': mime[fileType] || 'application/octet-stream', 'Content-Security-Policy': policy }).end(await readFile(path));
  } catch { if (!response.headersSent) response.writeHead(404); response.end(); }
}).listen(port, '127.0.0.1', () => console.log('Preview running at ' + origin));
