export const placeholderImage = "/assets/modelo-pendiente.jpg";

export function textElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

export async function api(path, { method = "GET", body } = {}) {
  const response = await fetch(path, {
    method,
    cache: "no-store",
    credentials: "same-origin",
    ...(body === undefined ? {} : {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) {
    const error = new Error(typeof data?.error === "string" ? data.error : "El servidor no pudo completar la solicitud.");
    error.status = response.status;
    throw error;
  }
  return data;
}

export function whatsappDigits(number) {
  if (typeof number !== "string" || !/^\+?[0-9 ()-]+$/.test(number.trim())) return "";
  const digits = number.replace(/\D/g, "");
  return /^[1-9][0-9]{7,14}$/.test(digits) ? digits : "";
}

export const socialPlatforms = new Map([
  ["instagram", { label: "Instagram", profile: /^https:\/\/(?:www\.)?instagram\.com\/([a-z0-9_][a-z0-9_.]{0,63})\/?$/i }],
  ["tiktok", { label: "TikTok", profile: /^https:\/\/(?:www\.)?tiktok\.com\/@[a-z0-9_][a-z0-9_.]{0,63}\/?$/i }],
]);
const instagramSections = new Set([
  "about", "accounts", "api", "developer", "direct", "emails", "explore", "legal", "p",
  "privacy", "reel", "reels", "stories", "terms", "tv", "web",
]);

export function socialUrl(value, platform) {
  if (typeof value !== "string" || value.length > 256) return "";
  const link = value.trim();
  const match = socialPlatforms.get(platform)?.profile.exec(link);
  if (!match || (platform === "instagram" && instagramSections.has(match[1].toLowerCase()))) return "";
  return link;
}

export function safeImagePath(image) {
  if (typeof image !== "string") return "";
  if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) return image;
  if (/^\/assets\/(?:[\w.-]+\/)*[\w.-]+$/.test(image) && !image.split("/").some(part => part === "." || part === "..")) {
    return image;
  }
  return "";
}

function productPhoto(product, name) {
  const photo = document.createElement("figure");
  photo.className = "product-photo";
  const path = safeImagePath(product.image);
  if (!path || path === placeholderImage) {
    photo.classList.add("photo-pending");
    photo.append(textElement("figcaption", "Foto por seleccionar"));
    return photo;
  }

  const image = document.createElement("img");
  image.src = path;
  image.alt = product.illustrative ? `Referencia ilustrativa de ${name}` : name;
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener("error", () => {
    photo.classList.add("photo-pending");
    photo.replaceChildren(textElement("figcaption", "Foto no disponible"));
  });
  photo.append(image);
  if (product.illustrative) photo.append(textElement("figcaption", "Imagen ilustrativa"));
  return photo;
}

const soles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });

export function productCard(product, makeAction) {
  const name = typeof product.name === "string" && product.name.trim() ? product.name : "Producto sin nombre";
  const article = textElement("article", "", "product");
  const body = textElement("div", "", "product-body");
  body.append(textElement("h3", name));
  if (typeof product.description === "string" && product.description.trim()) {
    body.append(textElement("p", product.description));
  }

  const price = Number.isFinite(product.price) && product.price >= 0 ? soles.format(product.price) : "Por confirmar";
  const details = [
    ["Precio", price],
    ["Tallas", product.sizes],
    ["Colores", product.colors],
    ["Tela", product.fabric],
  ];
  const metadata = textElement("dl", "", "item-meta");
  for (const [label, value] of details) {
    const detail = textElement("div", "");
    detail.append(textElement("dt", label), textElement("dd", typeof value === "string" && value.trim() ? value : "Por confirmar"));
    metadata.append(detail);
  }
  body.append(metadata);
  if (makeAction) {
    const actions = textElement("div", "", "actions");
    actions.append(makeAction(name, product.id));
    body.append(actions);
  }
  article.append(productPhoto(product, name), body);
  return article;
}
