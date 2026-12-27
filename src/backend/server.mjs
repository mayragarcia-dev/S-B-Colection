import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEditorPassword, MAX_CATALOG_BYTES, openCatalog, PUBLIC_PATH } from './catalog.mjs';
import { publicUser, publicClient } from './operations.mjs';
import { clientSessions } from './client-sessions.mjs';
import { RequestError } from './request-error.mjs';
import { localSessions } from './sessions.mjs';

const HOST = '127.0.0.1';
const FRONTEND = fileURLToPath(new URL('../frontend/', import.meta.url));
const DATA = fileURLToPath(new URL('../../data/local/', import.meta.url));
const PAGES = new Map([
  ['/', 'index.html'],
  ['/catalogo', 'catalogo.html'],
  ['/servicios', 'servicios.html'],
  ['/historia', 'historia.html'],
  ['/contacto', 'contacto.html'],
  ['/preguntas-frecuentes', 'preguntas-frecuentes.html'],
  ['/editor', 'editor.html'],
  ['/admin', 'admin.html'],
  ['/clientes', 'clientes.html'],
]);
const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml'],
  ['.gif', 'image/gif'],
  ['.avif', 'image/avif'],
  ['.ico', 'image/x-icon'],
  ['.woff', 'font/woff'],
  ['.woff2', 'font/woff2'],
]);

function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

function jsonBody(request, limit) {
  const contentType = request.headers['content-type']?.split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    request.resume();
    throw new RequestError(415, 'Envía el contenido como JSON.');
  }
  const declaredLength = Number(request.headers['content-length']);
  if (declaredLength > limit) {
    request.resume();
    throw new RequestError(413, 'El contenido supera el tamaño permitido.');
  }

  return new Promise((resolveBody, reject) => {
    let bytes = 0;
    const chunks = [];
    request.on('data', (chunk) => {
      bytes += chunk.length;
      if (bytes > limit) {
        chunks.length = 0;
        reject(new RequestError(413, 'El contenido supera el tamaño permitido.'));
      } else {
        chunks.push(chunk);
      }
    });
    request.once('error', reject);
    request.once('end', () => {
      if (bytes > limit) return;
      try {
        const source = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks));
        resolveBody(JSON.parse(source));
      } catch {
        reject(new RequestError(400, 'El contenido JSON no es válido.'));
      }
    });
  });
}

function requireMethod(request, response, ...allowed) {
  if (allowed.includes(request.method)) return;
  response.setHeader('Allow', allowed.join(', '));
  throw new RequestError(405, 'Método no permitido.');
}

function validateHost(request, port) {
  const host = request.headers.host?.toLowerCase();
  if (host === `${HOST}:${port}` || host === `localhost:${port}`) return host;
  if (port === 80 && (host === HOST || host === 'localhost')) return host;
  throw new RequestError(403, 'Abre el sitio desde su dirección local.');
}

function requireSameOrigin(request, host) {
  const origin = request.headers.origin;
  const fetchSite = request.headers['sec-fetch-site'];
  if ((origin !== undefined && origin !== `http://${host}`) || (fetchSite !== undefined && fetchSite !== 'same-origin')) {
    throw new RequestError(403, 'Abre el editor desde este sitio para realizar cambios.');
  }
}

async function serveApi(request, response, path, host, catalog, sessions, clients) {
  switch (path) {
    case '/api/catalog':
      requireMethod(request, response, 'GET');
      json(response, 200, catalog.read());
      return;
    case '/api/contact': {
      requireMethod(request, response, 'GET');
      const { whatsapp, instagram, tiktok } = catalog.read();
      json(response, 200, { whatsapp, instagram, tiktok });
      return;
    }
    case '/api/client/register': {
      requireMethod(request, response, 'POST');
      requireSameOrigin(request, host);
      clients.limit();
      const payload = await jsonBody(request, 4096);
      await catalog.updateOperation('clients', payload, () => ({ username: 'registro-cliente' }));
      json(response, 201, { ok: true });
      return;
    }
    case '/api/client/login': {
      requireMethod(request, response, 'POST');
      requireSameOrigin(request, host);
      const client = await clients.login(request, response, await jsonBody(request, 4096));
      json(response, 200, { ok: true, client });
      return;
    }
    case '/api/client/logout':
      requireMethod(request, response, 'POST');
      requireSameOrigin(request, host);
      await jsonBody(request, 4096);
      clients.logout(request, response);
      json(response, 200, { ok: true });
      return;
    case '/api/client/account': {
      requireMethod(request, response, 'GET');
      const client = clients.current(request);
      if (!client) throw new RequestError(401, 'Inicia sesión como cliente.');
      const { orders, payments } = catalog.readOperations();
      const ownOrders = orders.filter(order => order.clientId === client.id).map(order => {
        const paid = payments.filter(payment => payment.orderId === order.id)
          .reduce((sum, payment) => sum + Math.round(payment.amount * 100), 0) / 100;
        return { id: order.id, description: order.description, status: order.status, dueDate: order.dueDate, total: order.total, paid };
      });
      json(response, 200, { client: publicClient(client), orders: ownOrders });
      return;
    }
    case '/api/admin/status':
      requireMethod(request, response, 'GET');
      json(response, 200, sessions.status(request));
      return;
    case '/api/admin/login': {
      requireMethod(request, response, 'POST');
      requireSameOrigin(request, host);
      const credentials = await jsonBody(request, 4096);
      const user = await sessions.login(request, response, credentials);
      json(response, 200, { ok: true, user });
      return;
    }
    case '/api/admin/logout':
      requireMethod(request, response, 'POST');
      requireSameOrigin(request, host);
      await jsonBody(request, 4096);
      sessions.logout(request, response);
      json(response, 200, { ok: true });
      return;
    case '/api/admin/catalog': {
      requireMethod(request, response, 'PUT');
      requireSameOrigin(request, host);
      const authorize = () => sessions.requireUser(request, 'admin');
      authorize();
      const updated = await catalog.replace(await jsonBody(request, MAX_CATALOG_BYTES), authorize);
      json(response, 200, updated);
      return;
    }
    case '/api/admin/panel': {
      requireMethod(request, response, 'GET');
      const user = sessions.requireUser(request);
      const { orders, payments, users, audit, clients = [] } = catalog.readOperations();
      const admin = user.role === 'admin';
      const records = orders.map(order => ({ ...order, revision: order.revision ?? order.createdAt }));
      json(response, 200, { user: publicUser(user), orders: records, payments, clients: clients.map(publicClient), users: admin ? users.map(publicUser) : [], audit: admin ? audit : [] });
      return;
    }
    case '/api/admin/orders':
    case '/api/admin/payments':
    case '/api/admin/users': {
      requireMethod(request, response, 'POST');
      requireSameOrigin(request, host);
      const kind = path.slice('/api/admin/'.length);
      const authorize = () => sessions.requireUser(request, kind === 'users' ? 'admin' : undefined);
      authorize();
      await catalog.updateOperation(kind, await jsonBody(request, 16 * 1024), authorize);
      json(response, 200, { ok: true });
      return;
    }
    default:
      throw new RequestError(404, 'Ruta de la API no encontrada.');
  }
}

function isInside(directory, target) {
  const fromDirectory = relative(directory, target);
  return fromDirectory && !isAbsolute(fromDirectory) && fromDirectory !== '..' && !fromDirectory.startsWith(`..${sep}`);
}

async function serveStatic(request, response, path) {
  const pagePath = path !== '/' && path.endsWith('/') ? path.slice(0, -1) : path;
  const page = PAGES.get(pagePath);
  const extension = extname(page ?? path).toLowerCase();
  const mime = MIME_TYPES.get(extension);
  const publicAsset = path.startsWith('/assets/') && (mime?.startsWith('image/') || mime?.startsWith('font/'));
  const publicCode = extension === '.css' || extension === '.js' || extension === '.mjs';
  if (!page && (!PUBLIC_PATH.test(path) || (!publicAsset && !publicCode))) {
    throw new RequestError(404, 'Página o archivo no encontrado.');
  }
  requireMethod(request, response, 'GET', 'HEAD');

  let source;
  try {
    const frontend = await realpath(FRONTEND);
    const target = await realpath(resolve(frontend, page ?? path.slice(1)));
    const allowedDirectory = publicAsset ? resolve(frontend, 'assets') : frontend;
    if (!isInside(allowedDirectory, target)) throw new RequestError(404, 'Página o archivo no encontrado.');
    source = await readFile(target);
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) {
      throw new RequestError(404, 'Página o archivo no encontrado.');
    }
    throw error;
  }

  response.writeHead(200, {
    'Content-Type': mime,
    'Content-Length': source.length,
    'Cache-Control': page === 'editor.html' || page === 'admin.html' ? 'no-store' : 'no-cache',
  });
  response.end(request.method === 'HEAD' ? undefined : source);
}

async function run() {
  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT debe ser un puerto válido.');
  const data = resolve(process.env.SB_DATA_DIR || DATA);
  const catalog = await openCatalog(data);
  const sessions = await localSessions(await loadEditorPassword(data, process.env.SB_EDITOR_PASSWORD), catalog.readOperations);
  const clients = clientSessions(catalog.readOperations);

  const server = createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Content-Security-Policy', "frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
    response.setHeader('Referrer-Policy', 'no-referrer');
    try {
      const host = validateHost(request, server.address().port);
      const path = request.url.split('?')[0];
      if (path.startsWith('/api/')) {
        await serveApi(request, response, path, host, catalog, sessions, clients);
      } else {
        await serveStatic(request, response, path);
      }
    } catch (error) {
      if (response.destroyed) return;
      const status = error instanceof RequestError ? error.status : 500;
      if (!request.complete) response.setHeader('Connection', 'close');
      if (status === 500) console.error(`Error en la solicitud local (${error.code ?? error.name}).`);
      json(response, status, { error: status === 500 ? 'Ocurrió un error en el servidor local.' : error.message });
    }
  });
  server.requestTimeout = 30_000;
  server.headersTimeout = 10_000;
  server.once('error', (error) => {
    console.error(`No se pudo iniciar el servidor local (${error.code ?? error.name}).`);
    process.exitCode = 1;
  });
  server.listen(port, HOST, () => {
    console.log(`S&B Colection disponible en http://${HOST}:${server.address().port}`);
  });
}

run().catch((error) => {
  console.error(`No se pudo preparar el servidor local (${error.code ?? error.name}).`);
  process.exitCode = 1;
});
