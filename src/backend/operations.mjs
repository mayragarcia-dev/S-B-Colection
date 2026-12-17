import { randomBytes, randomUUID, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { RequestError } from './request-error.mjs';

const derive = promisify(scrypt);
const ORDER_STATES = new Set(['pendiente', 'en_proceso', 'listo', 'entregado', 'cancelado']);
const ROLES = new Set(['admin', 'operador']);
export const PRIMARY_USERNAME = 'administradora';
const PRIMARY_ID = 'administradora';

export function newOperations() {
  return {
    orders: [],
    payments: [],
    users: [{ id: PRIMARY_ID, username: PRIMARY_USERNAME, name: 'Administradora', role: 'admin', active: true, version: PRIMARY_ID }],
    audit: [],
  };
}

export function publicUser({ id, username, name, role, active, revision, version }) {
  return { id, username, name, role, active, revision: revision ?? version };
}

export async function createCredential(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = (await derive(password, salt, 64)).toString('hex');
  return { salt, hash };
}

export function deriveCredential(password, salt) {
  return derive(password, salt, 64);
}

export function normalizeUsername(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function text(value, label, max, required = true) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) {
    throw new RequestError(400, `Revisa ${label}. Máximo ${max} caracteres.`);
  }
  return value.trim();
}

function date(value) {
  if (value === '') return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !value.startsWith('0000')) {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    if (!Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)) return value;
  }
  throw new RequestError(400, 'Ingresa una fecha de entrega válida.');
}

function money(value, label, optional = false) {
  if (optional && value === null) return value;
  if (!Number.isFinite(value) || value < 0 || (!optional && value === 0)
      || !Number.isSafeInteger(Math.round(value * 100)) || Number(value.toFixed(2)) !== value) {
    throw new RequestError(400, `Ingresa ${label} en soles con hasta dos decimales.`);
  }
  return value;
}

function existingRecord(collection, id, label) {
  if (id === undefined) return undefined;
  if (typeof id !== 'string' || !id) throw new RequestError(400, 'Identificador inválido.');
  const record = collection.find((item) => item.id === id);
  if (!record) throw new RequestError(404, `${label} no existe.`);
  return record;
}

function changeRecord(collection, value) {
  return collection.some((item) => item.id === value.id)
    ? collection.map((item) => item.id === value.id ? value : item)
    : [...collection, value];
}

function cents(value) {
  return Math.round(value * 100);
}

function receivedFor(state, orderId) {
  return state.payments.reduce((total, payment) => total + (payment.orderId === orderId ? cents(payment.amount) : 0), 0);
}

function orderChange(payload, state) {
  const previous = existingRecord(state.orders, payload.id, 'El pedido');
  if (previous && payload.revision !== (previous.revision ?? previous.createdAt)) {
    throw new RequestError(409, 'El pedido cambió. Cierra este formulario y vuelve a abrir el pedido antes de editarlo.');
  }
  if (!ORDER_STATES.has(payload.status)) throw new RequestError(400, 'Selecciona un estado de pedido válido.');
  const order = {
    id: previous?.id ?? randomUUID(),
    customer: text(payload.customer, 'el nombre del cliente', 120),
    description: text(payload.description, 'la descripción del pedido', 1200),
    status: payload.status,
    dueDate: date(payload.dueDate),
    total: money(payload.total, 'un total válido', true),
    createdAt: previous?.createdAt ?? new Date().toISOString(),
    revision: randomUUID(),
  };
  if (order.total !== null && cents(order.total) < receivedFor(state, order.id)) {
    throw new RequestError(409, 'El total del pedido no puede ser menor que los pagos registrados.');
  }
  return {
    state: { ...state, orders: changeRecord(state.orders, order) },
    action: previous ? 'pedido.editado' : 'pedido.creado',
    target: order.id,
  };
}

function paymentChange(payload, state) {
  if (payload.orderId === undefined) throw new RequestError(400, 'Selecciona un pedido para el pago.');
  const order = existingRecord(state.orders, payload.orderId, 'El pedido');
  const { reference = '' } = payload;
  const { requestId = randomUUID() } = payload;
  if (typeof requestId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) {
    throw new RequestError(400, 'El identificador de este registro de pago no es válido.');
  }
  const payment = {
    id: requestId,
    orderId: order.id,
    amount: money(payload.amount, 'un importe mayor que cero'),
    method: text(payload.method, 'el método de pago', 60),
    reference: text(reference, 'la referencia', 120, false),
    createdAt: new Date().toISOString(),
  };
  const prior = state.payments.find(entry => entry.id === payment.id);
  if (prior) {
    if (['orderId', 'amount', 'method', 'reference'].every(key => prior[key] === payment[key])) return null;
    throw new RequestError(409, 'Ya se guardó un pago con este formulario. Abre uno nuevo para registrar otro abono.');
  }
  const received = receivedFor(state, order.id) + cents(payment.amount);
  if (!Number.isSafeInteger(received) || (order.total !== null && received > cents(order.total))) {
    throw new RequestError(409, 'El pago supera el saldo pendiente del pedido.');
  }
  return { state: { ...state, payments: [...state.payments, payment] }, action: 'pago.registrado', target: payment.id };
}

async function userChange(payload, state) {
  const previous = existingRecord(state.users, payload.id, 'La cuenta');
  if (previous && payload.revision !== (previous.revision ?? previous.version)) {
    throw new RequestError(409, 'La cuenta cambió. Cierra este formulario y vuelve a abrir la cuenta antes de editarla.');
  }
  const username = normalizeUsername(payload.username);
  const name = text(payload.name, 'el nombre', 120);
  const { role, active, password = '' } = payload;
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) {
    throw new RequestError(400, 'Usa de 3 a 32 caracteres en el usuario. Se aceptan letras sin tilde, números, puntos y guiones.');
  }
  if (state.users.some((user) => user.id !== previous?.id && user.username === username)) {
    throw new RequestError(409, 'Ya existe una cuenta con ese nombre de usuario.');
  }
  if (!ROLES.has(role) || typeof active !== 'boolean') {
    throw new RequestError(400, 'Selecciona un rol y un estado válidos para la cuenta.');
  }
  if (previous?.id === PRIMARY_ID && (username !== PRIMARY_USERNAME || role !== 'admin' || !active)) {
    throw new RequestError(403, 'La administradora inicial debe conservar su usuario, acceso y rol.');
  }
  if (typeof password !== 'string' || ((!previous || password) && (password.length < 8 || password.length > 256 || !password.trim()))) {
    throw new RequestError(400, 'Usa una clave de 8 a 256 caracteres.');
  }

  const rotate = !previous || username !== previous.username || role !== previous.role || active !== previous.active || Boolean(password);
  const user = {
    id: previous?.id ?? randomUUID(), username, name, role, active,
    version: rotate ? randomUUID() : previous.version,
    revision: randomUUID(),
    credential: password ? await createCredential(password) : previous?.credential,
  };
  const action = !previous ? 'usuario.creado' : previous.active && !active ? 'usuario.desactivado' : 'usuario.editado';
  return { state: { ...state, users: changeRecord(state.users, user) }, action, target: user.id };
}

export function operationChange(kind, payload, state) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new RequestError(400, 'Envía los datos del formulario.');
  }
  if (kind === 'orders') return orderChange(payload, state);
  if (kind === 'payments') return paymentChange(payload, state);
  return userChange(payload, state);
}

export function withAudit(state, actor, action, target) {
  const entry = { id: randomUUID(), at: new Date().toISOString(), actor: actor.username, action, target };
  return { ...state, audit: [...state.audit, entry] };
}
