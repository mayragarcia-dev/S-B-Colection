import { randomBytes, timingSafeEqual } from 'node:crypto';
import { createCredential, deriveCredential, normalizeUsername, PRIMARY_USERNAME, publicUser } from './operations.mjs';
import { RequestError } from './request-error.mjs';

const COOKIE = 'sb_editor';
const SESSION_SECONDS = 12 * 60 * 60;
const LOGIN_WINDOW_MS = 60_000;
const MAX_LOGIN_ATTEMPTS = 10;

function cookieValue(request) {
  const cookie = request.headers.cookie?.split(';').map((entry) => entry.trim());
  return cookie?.find((entry) => entry.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
}

function setSessionCookie(response, value, seconds) {
  response.setHeader('Set-Cookie', `${COOKIE}=${value}; Max-Age=${seconds}; Path=/; HttpOnly; SameSite=Strict`);
}

export async function localSessions(initialPassword, readOperations) {
  const initialCredential = await createCredential(initialPassword);
  const sessions = new Map();
  let attempts = 0;
  let windowEnds = 0;

  function checkRateLimit() {
    const now = Date.now();
    if (now >= windowEnds) {
      attempts = 0;
      windowEnds = now + LOGIN_WINDOW_MS;
    }
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      throw new RequestError(429, 'Espera un minuto antes de volver a intentar el acceso.');
    }
    attempts += 1;
  }

  function getUser(request) {
    const token = cookieValue(request);
    const session = sessions.get(token);
    if (!session) return null;
    const user = readOperations().users.find(({ id }) => id === session.id);
    if (user?.active && user.version === session.version && session.expiration > Date.now()) return user;
    sessions.delete(token);
    return null;
  }

  return {
    async login(request, response, credentials) {
      const { username = PRIMARY_USERNAME, password } = credentials ?? {};
      if (typeof username !== 'string' || username.length > 32 || typeof password !== 'string' || !password || password.length > 256) {
        throw new RequestError(400, 'Ingresa un usuario y una clave válidos.');
      }
      checkRateLimit();
      const user = readOperations().users.find((account) => account.username === normalizeUsername(username));
      const assignedCredential = user?.credential ?? (user?.username === PRIMARY_USERNAME ? initialCredential : undefined);
      const credential = assignedCredential ?? initialCredential;
      const hash = await deriveCredential(password, credential.salt);
      const matched = timingSafeEqual(hash, Buffer.from(credential.hash, 'hex'));
      const current = readOperations().users.find(({ id }) => id === user?.id);
      if (!assignedCredential || !matched || !current?.active || current.version !== user.version) {
        throw new RequestError(401, 'El usuario o la clave son incorrectos.');
      }

      const now = Date.now();
      for (const [token, session] of sessions) {
        if (session.expiration <= now) sessions.delete(token);
      }
      sessions.delete(cookieValue(request));
      if (sessions.size >= 100) sessions.delete(sessions.keys().next().value);
      const token = randomBytes(32).toString('base64url');
      sessions.set(token, { id: current.id, version: current.version, expiration: now + SESSION_SECONDS * 1000 });
      setSessionCookie(response, token, SESSION_SECONDS);
      return publicUser(current);
    },
    logout(request, response) {
      sessions.delete(cookieValue(request));
      setSessionCookie(response, '', 0);
    },
    status(request) {
      const user = getUser(request);
      return { authenticated: Boolean(user), user: user ? publicUser(user) : null };
    },
    requireUser(request, role) {
      const user = getUser(request);
      if (!user) throw new RequestError(401, 'Inicia sesión para continuar.');
      if (role && user.role !== role) throw new RequestError(403, 'Tu cuenta no tiene permiso para realizar esta acción.');
      return user;
    },
  };
}
