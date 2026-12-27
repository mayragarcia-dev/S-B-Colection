import { randomBytes, timingSafeEqual } from 'node:crypto';
import { deriveCredential, publicClient } from './operations.mjs';
import { RequestError } from './request-error.mjs';

const COOKIE = 'sb_client';
const lifetime = 12 * 60 * 60 * 1000;

export function clientSessions(readOperations) {
  const sessions = new Map();
  let attempts = 0;
  let until = 0;
  function token(request) {
    return request.headers.cookie?.split(';').map(part => part.trim())
      .find(part => part.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
  }
  function cookie(response, value, seconds) {
    response.setHeader('Set-Cookie', `${COOKIE}=${value}; Max-Age=${seconds}; Path=/api/client; HttpOnly; SameSite=Strict`);
  }
  function current(request) {
    const key = token(request);
    const session = sessions.get(key);
    if (!session || session.expires <= Date.now()) {
      sessions.delete(key);
      return null;
    }
    return (readOperations().clients ?? []).find(client => client.id === session.id) ?? null;
  }
  return {
    limit() {
      if (Date.now() >= until) { attempts = 0; until = Date.now() + 60000; }
      if (++attempts > 20) throw new RequestError(429, 'Espera un minuto antes de volver a intentar.');
    },
    async login(request, response, payload) {
      this.limit();
      const email = typeof payload?.email === 'string' ? payload.email.trim().toLowerCase() : '';
      const password = payload?.password;
      if (typeof password !== 'string' || !password || password.length > 256) {
        throw new RequestError(400, 'Ingresa correo y contraseña válidos.');
      }
      const client = (readOperations().clients ?? []).find(entry => entry.email === email);
      const salt = client?.credential?.salt ?? '00000000000000000000000000000000';
      const hash = await deriveCredential(password, salt);
      if (!client?.credential || !timingSafeEqual(hash, Buffer.from(client.credential.hash, 'hex'))) {
        throw new RequestError(401, 'Correo o contraseña incorrectos.');
      }
      sessions.delete(token(request));
      for (const [key, session] of sessions) if (session.expires <= Date.now()) sessions.delete(key);
      if (sessions.size >= 100) sessions.delete(sessions.keys().next().value);
      const key = randomBytes(32).toString('base64url');
      sessions.set(key, { id: client.id, expires: Date.now() + lifetime });
      cookie(response, key, lifetime / 1000);
      return publicClient(client);
    },
    logout(request, response) {
      sessions.delete(token(request));
      cookie(response, '', 0);
    },
    current,
  };
}
