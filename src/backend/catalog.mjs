import { randomBytes, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { newOperations, operationChange, withAudit } from './operations.mjs';
import { RequestError } from './request-error.mjs';

export const MAX_CATALOG_BYTES = 32 * 1024 * 1024;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const MAX_PHOTO_BASE64_LENGTH = 4 * Math.ceil(MAX_PHOTO_BYTES / 3);
const IMAGE_PREFIX = /^data:image\/(jpeg|png|webp);base64,/;
const INSTAGRAM_PROFILE = /^https:\/\/(?:www\.)?instagram\.com\/([a-z0-9_][a-z0-9_.]{0,63})\/?$/i;
const TIKTOK_PROFILE = /^https:\/\/(?:www\.)?tiktok\.com\/@[a-z0-9_][a-z0-9_.]{0,63}\/?$/i;
const INSTAGRAM_SECTIONS = new Set([
  'about', 'accounts', 'api', 'developer', 'direct', 'emails', 'explore', 'legal', 'p',
  'privacy', 'reel', 'reels', 'stories', 'terms', 'tv', 'web',
]);
export const PUBLIC_PATH = /^\/(?:[a-z0-9_-][a-z0-9_.-]*\/)*[a-z0-9_-][a-z0-9_.-]*$/i;

function initialProduct(id, name, description, image) {
  return {
    id,
    name,
    description,
    price: null,
    sizes: '',
    colors: '',
    fabric: '',
    image,
    illustrative: true,
  };
}

const initialCatalog = {
  products: [
    initialProduct('polo-basico', 'Polo básico de cuello redondo', 'Un básico para el día a día, con cuello redondo.', '/assets/polo.jpg'),
    initialProduct('buzo-deportivo', 'Buzo deportivo sencillo', 'Una opción para quienes buscan un estilo deportivo.', '/assets/buzo.jpg'),
  ],
  whatsapp: '',
  instagram: '',
  tiktok: '',
};

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateText(value, field, limit, required = false) {
  if (typeof value !== 'string' || value.length > limit || (required && !value.trim())) {
    throw new RequestError(400, `Revisa el campo ${field}. Máximo: ${limit} caracteres.`);
  }
  return value;
}

function validateSocialProfile(value, name, profilePattern, reservedPaths) {
  const link = validateText(value, name, 256).trim();
  if (!link) return '';

  const match = profilePattern.exec(link);
  if (!match || reservedPaths?.has(match[1].toLowerCase())) {
    throw new RequestError(400, `Ingresa un enlace HTTPS directo al perfil de ${name} o deja el campo vacío.`);
  }
  return link;
}

function hasImageSignature(format, bytes) {
  switch (format) {
    case 'jpeg':
      return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    case 'png':
      return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case 'webp':
      return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
    default:
      return false;
  }
}

function validImage(value) {
  if (typeof value !== 'string') return false;
  if (value.startsWith('/assets/')) {
    return value.length <= 256 && PUBLIC_PATH.test(value) && /\.(?:jpe?g|png|webp|svg|gif|avif)$/i.test(value);
  }
  const prefix = IMAGE_PREFIX.exec(value);
  if (!prefix) return false;

  const base64 = value.slice(prefix[0].length);
  if (!base64.length || base64.length > MAX_PHOTO_BASE64_LENGTH || base64.length % 4 !== 0) return false;
  const bytes = Buffer.from(base64, 'base64');
  return bytes.length <= MAX_PHOTO_BYTES && bytes.toString('base64') === base64 && hasImageSignature(prefix[1], bytes);
}

export function validateCatalog(value, previous = initialCatalog) {
  if (!isRecord(value) || !Array.isArray(value.products) || value.products.length > 100) {
    throw new RequestError(400, 'El catálogo admite hasta 100 prendas.');
  }
  const whatsapp = validateText(value.whatsapp, 'WhatsApp', 40);
  const phone = whatsapp.trim();
  if (phone && (!/^\+?[\d() -]+$/.test(phone) || !/^[1-9]\d{7,14}$/.test(phone.replace(/\D/g, '')))) {
    throw new RequestError(400, 'Ingresa el número de WhatsApp con código de país y entre 8 y 15 dígitos.');
  }
  const { instagram: instagramLink = previous.instagram, tiktok: tiktokLink = previous.tiktok } = value;
  const instagram = validateSocialProfile(instagramLink, 'Instagram', INSTAGRAM_PROFILE, INSTAGRAM_SECTIONS);
  const tiktok = validateSocialProfile(tiktokLink, 'TikTok', TIKTOK_PROFILE);

  const ids = new Set();
  const products = value.products.map((product) => {
    if (!isRecord(product)) throw new RequestError(400, 'Revisa las fichas de las prendas.');
    const { id, price, image, illustrative } = product;
    if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(id) || ids.has(id)) {
      throw new RequestError(400, 'Cada prenda debe tener un identificador válido y único.');
    }
    ids.add(id);
    if (price !== null && (!Number.isFinite(price) || price < 0 || Number(price.toFixed(2)) !== price)) {
      throw new RequestError(400, 'Ingresa un precio con hasta dos decimales o déjalo vacío.');
    }
    if (!validImage(image)) throw new RequestError(400, 'Usa una imagen del sitio o una foto JPG, PNG o WebP de hasta 3 MiB.');
    if (typeof illustrative !== 'boolean') throw new RequestError(400, 'Indica si la foto es ilustrativa.');
    return {
      id,
      name: validateText(product.name, 'nombre', 120, true),
      description: validateText(product.description, 'descripción', 1200),
      price,
      sizes: validateText(product.sizes, 'tallas', 160),
      colors: validateText(product.colors, 'colores', 160),
      fabric: validateText(product.fabric, 'tela', 160),
      image,
      illustrative,
    };
  });
  return { products, whatsapp, instagram, tiktok };
}

async function persistCatalog(path, value, operations) {
  const json = JSON.stringify(value);
  if (Buffer.byteLength(json) > MAX_CATALOG_BYTES) {
    throw new RequestError(413, 'El catálogo completo supera el límite de 32 MiB.');
  }
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    const snapshot = `${json.slice(0, -1)},"operations":${JSON.stringify(operations)}}`;
    await writeFile(temporary, snapshot, { mode: 0o600, flag: 'wx', flush: true });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function openCatalog(directory) {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, 'catalog.json');
  let catalog;
  let operations = newOperations();
  try {
    const stored = JSON.parse(await readFile(path, 'utf8'));
    catalog = validateCatalog(stored);
    if (stored.operations !== undefined) {
      if (!isRecord(stored.operations) || !['orders', 'payments', 'users', 'audit'].every((key) => Array.isArray(stored.operations[key]))) {
        throw new Error('Los datos locales de operación no tienen el formato esperado.');
      }
      operations = stored.operations;
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await persistCatalog(path, initialCatalog, operations);
    catalog = initialCatalog;
  }

  let pending = Promise.resolve();
  let revision = randomUUID();
  function enqueue(task) {
    const operation = pending.then(task);
    pending = operation.catch(() => {});
    return operation;
  }
  return {
    read: () => ({ ...catalog, revision }),
    readOperations: () => operations,
    replace(value, authorize) {
      return enqueue(async () => {
        const actor = authorize();
        const updated = validateCatalog(value, catalog);
        if (value.revision !== revision) {
          throw new RequestError(409, 'El catálogo cambió desde que abriste esta pestaña. Conserva tus cambios, abre el editor en otra pestaña y revisa la versión actual antes de volver a editar.');
        }
        let updatedOperations = operations;
        if (!isDeepStrictEqual(updated.products, catalog.products)) {
          updatedOperations = withAudit(updatedOperations, actor, 'catalogo.editado', 'catalogo');
        }
        if (['whatsapp', 'instagram', 'tiktok'].some((key) => updated[key] !== catalog[key])) {
          updatedOperations = withAudit(updatedOperations, actor, 'ajustes.editados', 'contacto');
        }
        await persistCatalog(path, updated, updatedOperations);
        catalog = updated;
        operations = updatedOperations;
        revision = randomUUID();
        return { ...updated, revision };
      });
    },
    updateOperation(kind, value, authorize) {
      return enqueue(async () => {
        authorize();
        const change = await operationChange(kind, value, operations);
        if (!change) return;
        const updated = withAudit(change.state, authorize(), change.action, change.target);
        await persistCatalog(path, catalog, updated);
        operations = updated;
      });
    },
  };
}

export async function loadEditorPassword(directory, configuredPassword) {
  if (configuredPassword !== undefined) {
    if (!configuredPassword || configuredPassword.length > 256) {
      throw new Error('SB_EDITOR_PASSWORD debe tener entre 1 y 256 caracteres.');
    }
    return configuredPassword;
  }

  const path = join(directory, 'editor-key.txt');
  const generated = randomBytes(24).toString('base64url');
  try {
    await writeFile(path, `${generated}\n`, { flag: 'wx', mode: 0o600, flush: true });
    return generated;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const stored = (await readFile(path, 'utf8')).trim();
    if (!stored || stored.length > 256) throw new Error('La clave local del editor no es válida.');
    return stored;
  }
}
