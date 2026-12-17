import { api, productCard, socialPlatforms, socialUrl, textElement, whatsappDigits } from "/catalog.js";

const productsContainer = document.querySelector("#products");
const catalogRequest = productsContainer ? api("/api/catalog").catch(() => null) : null;
const contactRequest = catalogRequest ?? api("/api/contact").catch(() => null);
const messages = {
  confeccion: ["Hola, quisiera cotizar un pedido personalizado.", "Tipo de prenda:", "Cantidad:", "Tallas:", "Fecha de entrega solicitada:"].join("\n"),
  arreglos: ["Hola, quisiera consultar por un arreglo.", "Prenda:", "Arreglo que necesito:"].join("\n"),
  contacto: "Hola, quisiera hacer una consulta sobre atención o envíos.",
};

async function openWhatsApp(message) {
  const contact = await contactRequest;
  const number = whatsappDigits(contact?.whatsapp);
  if (number) {
    window.location.assign(`https://wa.me/${number}?text=${encodeURIComponent(message)}`);
    return;
  }

  const dialog = document.querySelector("#whatsapp-dialog");
  document.querySelector("#whatsapp-notice").textContent = contact
    ? "El número de atención está pendiente. Puedes copiar tu borrador."
    : "El número de atención no está disponible en este momento. Puedes copiar tu borrador.";
  document.querySelector("#whatsapp-message").textContent = message;
  if (!dialog.open) dialog.showModal();
}

for (const button of document.querySelectorAll("[data-chat]")) {
  const message = messages[button.dataset.chat];
  if (message) button.addEventListener("click", () => openWhatsApp(message));
}

function productAction(name) {
  const button = textElement("button", "Consultar por WhatsApp", "action");
  button.type = "button";
  button.setAttribute("aria-label", `Consultar por WhatsApp sobre ${name}`);
  button.addEventListener("click", () => openWhatsApp(`Hola, quisiera consultar por el modelo ${name}.`));
  return button;
}

async function renderCatalog() {
  const products = productsContainer;
  if (!products) return;
  const status = document.querySelector("#catalog-status");
  const catalog = await catalogRequest;
  if (!Array.isArray(catalog?.products)) {
    status.textContent = "El catálogo no está disponible en este momento. Vuelve a cargar la página para intentarlo de nuevo.";
    return;
  }
  const cards = catalog.products.filter(product => product && typeof product.name === "string");
  if (cards.length === 0) {
    status.textContent = "Por ahora no hay modelos en el catálogo.";
    return;
  }
  products.replaceChildren(...cards.map(product => productCard(product, productAction)));
  status.hidden = true;
}

async function renderSocialLinks() {
  const contact = await contactRequest;
  const whatsappNumber = whatsappDigits(contact?.whatsapp);
  for (const button of document.querySelectorAll("[data-contact-whatsapp]")) {
    if (whatsappNumber) button.textContent = "Escribir por WhatsApp";
  }
  for (const [platform, { label }] of socialPlatforms) {
    const href = socialUrl(contact?.[platform], platform);
    for (const item of document.querySelectorAll(`[data-social="${platform}"]`)) {
      if (!href) continue;
      const link = textElement("a", "");
      const icon = document.createElement("img");
      icon.className = "social-icon";
      icon.src = `/assets/contact-icon-${platform}.png`;
      icon.alt = "";
      const linkLabel = textElement("span", label, "social-link-label");
      link.append(icon, linkLabel);
      link.href = href;
      if (item.closest(".contact-social")) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", `Visitar S&B Colection en ${label} (se abre en una pestaña nueva)`);
      }
      item.replaceChildren(link);
      item.hidden = false;
    }
  }
}

renderCatalog();
renderSocialLinks();
