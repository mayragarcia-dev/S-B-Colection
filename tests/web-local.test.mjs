import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import test from 'node:test';

async function availablePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('rutas, sesión privada y persistencia del catálogo', {timeout: 18000}, async t => {
  const data = await mkdtemp(join(tmpdir(), 'sb-colection-test-'));
  const port = await availablePort();
  const url = 'http://127.0.0.1:' + port;
  const child = spawn(process.execPath, ['src/backend/server.mjs'], {
    env: {...process.env, PORT: String(port), SB_DATA_DIR: data},
    stdio: ['ignore', 'ignore', 'ignore'],
    windowsHide: true
  });
  const exited = new Promise(resolve => child.once('close', resolve));
  t.after(async () => {
    child.kill();
    await exited;
    await rm(data, {recursive: true, force: true});
  });
  let catalog;
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const response = await fetch(url + '/api/catalog');
      if (response.ok) {
        catalog = await response.json();
        break;
      }
    } catch {
      if (child.exitCode !== null) break;
      await delay(100);
    }
  }
  assert.ok(catalog, 'el servidor debe responder en el puerto de prueba');
  assert.equal(catalog.products.length, 2);
  assert.equal(catalog.whatsapp, '');
  assert.deepEqual(await (await fetch(url + '/api/contact')).json(), {whatsapp: '', instagram: '', tiktok: ''});
  assert.ok(catalog.products.every(product => product.price === null && product.illustrative));
  for (const route of ['/', '/catalogo', '/servicios', '/historia', '/contacto', '/preguntas-frecuentes', '/editor', '/admin']) {
    const response = await fetch(url + route);
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get('content-type'), /text\/html/);
    assert.match(await response.text(), /S&B Colection|S&amp;B Colection/);
  }
  for (const product of catalog.products) {
    const response = await fetch(url + product.image);
    assert.equal(response.status, 200, product.image);
    assert.match(response.headers.get('content-type'), /image\//);
    await response.arrayBuffer();
  }
  async function mutate(path, method, value, cookie) {
    const headers = {origin: url, 'content-type': 'application/json'};
    if (cookie) headers.cookie = cookie;
    return fetch(url + path, {method, headers, body: JSON.stringify(value)});
  }
  const anonymous = await mutate('/api/admin/catalog', 'PUT', catalog);
  assert.equal(anonymous.status, 401);
  assert.equal((await fetch(url + '/data/local/editor-key.txt')).status, 404);
  assert.equal((await fetch(url + '/api/admin/panel')).status, 401);
  const password = (await readFile(join(data, 'editor-key.txt'), 'utf8')).trim();
  const login = await mutate('/api/admin/login', 'POST', {password});
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Strict/i);
  const cookie = setCookie.split(';')[0];
  const status = await fetch(url + '/api/admin/status', {headers: {cookie}});
  assert.equal((await status.json()).authenticated, true);
  const updated = structuredClone(catalog);
  updated.products[0].description = 'Descripción temporal para la prueba.';
  updated.instagram = 'https://www.instagram.com/catalogo_prueba/';
  updated.tiktok = 'https://www.tiktok.com/@catalogo_prueba';
  const saved = await mutate('/api/admin/catalog', 'PUT', updated, cookie);
  assert.equal(saved.status, 200);
  assert.equal((await (await fetch(url + '/api/catalog')).json()).products[0].description, updated.products[0].description);
  assert.equal(JSON.parse(await readFile(join(data, 'catalog.json'), 'utf8')).products[0].description, updated.products[0].description);
  const contact = await (await fetch(url + '/api/contact')).json();
  assert.equal(contact.instagram, updated.instagram);
  assert.equal(contact.tiktok, updated.tiktok);
  assert.equal((await mutate('/api/admin/catalog', 'PUT', catalog, cookie)).status, 409);
  const panel = async session => {
    const response = await fetch(url + '/api/admin/panel', {headers: {cookie: session}});
    assert.equal(response.status, 200);
    return response.json();
  };
  assert.equal((await panel(cookie)).user.role, 'admin');
  const clientData = { name: 'Cliente de prueba', email: 'cliente@example.test', phone: '+51987654321', password: 'ClaveDePrueba123' };
  assert.equal((await mutate('/api/client/register', 'POST', clientData)).status, 201);
  assert.equal((await mutate('/api/client/register', 'POST', clientData)).status, 409);
  const registered = (await panel(cookie)).clients.find(client => client.email === clientData.email);
  assert.ok(registered);
  assert.equal(registered.credential, undefined);
  assert.equal((await mutate('/api/admin/orders', 'POST', {
    clientId: registered.id, customer: 'Nombre distinto', description: 'Polo de prueba',
    status: 'pendiente', dueDate: '', total: 30,
  }, cookie)).status, 200);
  const clientLogin = await mutate('/api/client/login', 'POST', { email: clientData.email, password: clientData.password });
  assert.equal(clientLogin.status, 200);
  const clientCookie = clientLogin.headers.get('set-cookie').split(';')[0];
  const account = await (await fetch(url + '/api/client/account', { headers: { cookie: clientCookie } })).json();
  assert.equal(account.client.id, registered.id);
  assert.equal(account.orders.length, 1);
  assert.equal(account.orders[0].description, 'Polo de prueba');
  assert.equal((await fetch(url + '/api/admin/panel', { headers: { cookie: clientCookie } })).status, 401);
  assert.equal((await fetch(url + '/api/client/account')).status, 401);
  const orderPayload = {
    customer: 'Cliente temporal',
    description: 'Basta de prueba',
    status: 'pendiente',
    dueDate: '',
    total: 40,
  };
  assert.ok((await mutate('/api/admin/orders', 'POST', orderPayload, cookie)).ok);
  const currentOrder = (await panel(cookie)).orders.find(order => order.customer === orderPayload.customer);
  assert.ok(currentOrder);
  const paymentPayload = {
    orderId: currentOrder.id, amount: 15, method: 'Efectivo', reference: 'Prueba',
    requestId: '23e743fd-89c0-4eec-b6a3-3318896e4191',
  };
  assert.ok((await mutate('/api/admin/payments', 'POST', paymentPayload, cookie)).ok);
  assert.ok((await mutate('/api/admin/payments', 'POST', paymentPayload, cookie)).ok);
  assert.equal((await mutate('/api/admin/payments', 'POST', {...paymentPayload, amount: 5}, cookie)).status, 409);
  const edit = {...orderPayload, id: currentOrder.id, revision: currentOrder.revision, status: 'en_proceso'};
  assert.ok((await mutate('/api/admin/orders', 'POST', edit, cookie)).ok);
  assert.equal((await mutate('/api/admin/orders', 'POST', {...edit, status: 'listo'}, cookie)).status, 409);
  const userPayload = {username: 'prueba_operadora', name: 'Operadora temporal', role: 'operador', password: 'Clave-local-de-prueba-2026', active: true};
  assert.ok((await mutate('/api/admin/users', 'POST', userPayload, cookie)).ok);
  const savedPanel = await panel(cookie);
  assert.ok(savedPanel.audit.length >= 3);
  assert.equal(savedPanel.payments.find(payment => payment.orderId === currentOrder.id).amount, 15);
  assert.equal(savedPanel.payments.filter(payment => payment.orderId === currentOrder.id).length, 1);
  assert.ok(savedPanel.users.every(user => !Object.keys(user).some(key => /hash|password|salt/i.test(key))));
  const operatorLogin = await mutate('/api/admin/login', 'POST', {username: userPayload.username, password: userPayload.password});
  assert.equal(operatorLogin.status, 200);
  const operatorCookie = operatorLogin.headers.get('set-cookie').split(';')[0];
  const operator = await panel(operatorCookie);
  assert.equal(operator.user.role, 'operador');
  assert.equal(operator.audit.length, 0);
  assert.equal(operator.users.length, 0);
  assert.equal((await mutate('/api/admin/catalog', 'PUT', catalog, operatorCookie)).status, 403);
  assert.equal((await mutate('/api/admin/users', 'POST', userPayload, operatorCookie)).status, 403);
  const savedUser = savedPanel.users.find(user => user.username === userPayload.username);
  assert.ok(savedUser);
  assert.ok((await mutate('/api/admin/users', 'POST', {...savedUser, active: false}, cookie)).ok);
  assert.equal((await fetch(url + '/api/admin/panel', {headers: {cookie: operatorCookie}})).status, 401);
  const logout = await mutate('/api/admin/logout', 'POST', {}, cookie);
  assert.ok(logout.ok);
  assert.equal((await mutate('/api/admin/catalog', 'PUT', catalog, cookie)).status, 401);
});
