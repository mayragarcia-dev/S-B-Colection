import { api, placeholderImage, productCard, safeImagePath, socialPlatforms, socialUrl, textElement, whatsappDigits } from "/catalog.js";
import { renderManagementMenu, setActiveManagementSection } from "/management-nav.js";

const loginForm = document.querySelector("#login-form");
const username = document.querySelector("#editor-username");
const password = document.querySelector("#password");
const editorForm = document.querySelector("#editor-form");
const editorFields = document.querySelector("#editor-fields");
const editorStatus = document.querySelector("#editor-status");
const saveStatus = document.querySelector("#save-status");
const retry = document.querySelector("#retry-session");
const logout = document.querySelector("#logout");
const whatsapp = document.querySelector("#whatsapp");
const socialFields = new Map([...socialPlatforms.keys()].map(platform => [platform, document.getElementById(platform)]));
const productFields = document.querySelector("#product-fields");
const emptyModels = document.querySelector("#empty-models");
const addProduct = document.querySelector("#add-product");
const previewButton = document.querySelector("#preview-catalog");
const saveButton = document.querySelector("#save-catalog");
const preview = document.querySelector("#catalog-preview");
const template = document.querySelector("#product-template");
const cardTemplate = document.querySelector("#model-card-template");
const sectionNavigation = document.querySelector(".editor-section-nav");
const managementMenu = document.querySelector("#management-nav");
const sectionLinks = document.querySelectorAll("[data-editor-section]");
const contactSettings = document.querySelector("#ajustes");
const rows = new Map();
const soles = new Intl.NumberFormat("es-PE", {style:"currency", currency:"PEN"});
const maxProducts = 100;
const maxPhotoBytes = 3 * 1024 * 1024;
const maxCatalogBytes = 32 * 1024 * 1024;
const editableFields = ["name", "description", "price", "sizes", "colors", "fabric", "illustrative"];
let busy = false;
let hasDraft = false;

function setBusy(active) {
  busy = active;
  loginForm.querySelector("button").disabled = active;
  username.readOnly = active;
  password.readOnly = active;
  retry.disabled = active;
  logout.disabled = active;
  editorFields.disabled = active;
  updateActions();
}

function updateActions() {
  const loadingPhoto = [...rows.values()].some(row => row.loading);
  previewButton.disabled = busy || loadingPhoto;
  saveButton.disabled = busy || loadingPhoto;
  addProduct.disabled = busy || rows.size >= maxProducts;
  emptyModels.hidden = rows.size > 0;
  for (const row of rows.values()) row.view.disabled = busy || row.loading;
}

function report(target, message, error = false) {
  target.textContent = message;
  target.classList.toggle("error-text", error);
}

function showLogin(message = "") {
  loginForm.hidden = false;
  editorForm.hidden = true;
  sectionNavigation.hidden = true;
  renderManagementMenu(managementMenu, null, "editor");
  logout.hidden = true;
  retry.hidden = true;
  report(editorStatus, message);
}

function showEditor(user) {
  loginForm.hidden = true;
  editorForm.hidden = false;
  sectionNavigation.hidden = false;
  renderManagementMenu(managementMenu, user.role, "editor");
  setActiveManagementSection(managementMenu, "catalogo");
  logout.hidden = false;
  retry.hidden = true;
  report(editorStatus, "");
  syncEditorNavigation();
}

function syncEditorNavigation() {
  if (editorForm.hidden) return;
  const active = location.hash === "#ajustes" ? "#ajustes" : "#modelos";
  for (const link of sectionLinks) {
    if (link.hash === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  if (active === "#ajustes") {
    contactSettings.open = true;
    contactSettings.scrollIntoView({block:"start"});
  }
}

function canEdit(user) {
  if (user?.role === "admin") return true;
  if (user?.role === "operador") window.location.replace("/admin");
  else showLogin("No se pudo confirmar el rol de la sesión.");
  return false;
}

function renderEditorPhoto(row) {
  const path = safeImagePath(row.image);
  const target = row.element.querySelector(".editor-photo-display");
  const noPhoto = !path || path === placeholderImage;
  row.removePhoto.disabled = noPhoto || row.loading;
  row.fields.illustrative.disabled = noPhoto;
  renderModelSummary(row);
  if (noPhoto) {
    target.replaceChildren(textElement("p", "Foto por seleccionar"));
    return;
  }
  const image = document.createElement("img");
  image.src = path;
  image.alt = "Foto actual del modelo";
  image.addEventListener("error", () => target.replaceChildren(textElement("p", "Foto no disponible")));
  target.replaceChildren(image);
}

function renderModelSummary(row) {
  const {card, fields} = row;
  const name = fields.name.value.trim() || "Modelo nuevo";
  card.querySelector(".model-title").textContent = name;
  const price = fields.price.valueAsNumber;
  const info = [Number.isFinite(price) ? soles.format(price) : "Precio por confirmar"];
  if (fields.sizes.value.trim()) info.push(`Tallas: ${fields.sizes.value.trim()}`);
  if (fields.illustrative.checked && row.image !== placeholderImage) info.push("Imagen ilustrativa");
  card.querySelector(".model-summary").textContent = info.join(" · ");
  row.edit.setAttribute("aria-label", `Editar ${name}`);
  row.view.setAttribute("aria-label", `Visualizar ${name}`);
  row.remove.setAttribute("aria-label", `Eliminar ${name}`);
  const thumb = card.querySelector(".model-thumb");
  const path = safeImagePath(row.image);
  if (thumb.dataset.path === path) return;
  thumb.dataset.path = path;
  if (!path || path === placeholderImage) {
    thumb.replaceChildren(textElement("span", "Foto por seleccionar"));
    return;
  }
  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  image.addEventListener("error", () => {
    if (thumb.contains(image)) thumb.replaceChildren(textElement("span", "Foto no disponible"));
  });
  image.src = path;
  thumb.replaceChildren(image);
}

function setEditing(active) {
  for (const row of rows.values()) {
    const expanded = row === active;
    row.element.hidden = !expanded;
    row.card.classList.toggle("is-editing", expanded);
    row.edit.setAttribute("aria-expanded", String(expanded));
  }
}

function validatePhoto(file, data) {
  if (!safeImagePath(data) || !data.startsWith(`data:${file.type};base64,`)) {
    throw new Error("El archivo debe ser una imagen JPEG, PNG o WebP.");
  }
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = resolve;
    image.onerror = () => reject(new Error("No se pudo abrir la imagen. Selecciona otro archivo."));
    image.src = data;
  });
}

function readDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result), { once: true });
    reader.addEventListener("error", () => reject(new Error("No se pudo leer el archivo.")), { once: true });
    reader.addEventListener("abort", () => reject(new Error("Se canceló la lectura del archivo.")), { once: true });
    reader.readAsDataURL(file);
  });
}

async function loadPhoto(row) {
  const file = row.photoInput.files[0];
  if (!file) return;
  row.photoInput.value = "";
  if (!/^image\/(?:jpeg|png|webp)$/.test(file.type)) {
    report(row.photoStatus, "Selecciona una imagen JPEG, PNG o WebP.", true);
    return;
  }
  if (file.size > maxPhotoBytes) {
    report(row.photoStatus, "La foto supera el límite de 3 MiB.", true);
    return;
  }

  row.loading = true;
  row.photoInput.disabled = true;
  row.removePhoto.disabled = true;
  updateActions();
  report(row.photoStatus, "Preparando la foto…");
  try {
    const data = await readDataUrl(file);
    await validatePhoto(file, data);
    if (!rows.has(row.id)) return;
    row.image = data;
    row.fields.illustrative.checked = false;
    report(row.photoStatus, "Foto lista para guardar.");
    hasDraft = true;
  } catch (error) {
    report(row.photoStatus, error.message, true);
  } finally {
    row.loading = false;
    row.photoInput.disabled = false;
    renderEditorPhoto(row);
    updateActions();
  }
}

function addModel(product) {
  const element = template.content.firstElementChild.cloneNode(true);
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  const fields = Object.fromEntries(editableFields.map(field => [field, element.querySelector(`[data-field="${field}"]`)]));
  const row = {
    element, card,
    fields,
    id: product.id,
    image: safeImagePath(product.image) || placeholderImage,
    photoInput: element.querySelector(".photo-input"),
    photoStatus: element.querySelector(".photo-status"),
    removePhoto: element.querySelector(".remove-photo"),
    loading: false,
    edit: card.querySelector(".model-edit"),
    view: card.querySelector(".model-view"),
    remove: card.querySelector(".model-delete"),
  };

  for (const field of editableFields) {
    if (field === "illustrative") fields[field].checked = product[field] === true;
    else fields[field].value = product[field] ?? "";
  }
  const legend = element.querySelector("legend");
  const updateLegend = () => { legend.textContent = fields.name.value.trim() || "Modelo nuevo"; };
  updateLegend();
  fields.name.addEventListener("input", updateLegend);
  element.addEventListener("input", () => renderModelSummary(row));
  row.photoInput.addEventListener("change", () => loadPhoto(row));
  row.removePhoto.addEventListener("click", () => {
    row.image = placeholderImage;
    fields.illustrative.checked = false;
    hasDraft = true;
    report(row.photoStatus, "Foto retirada del borrador.");
    renderEditorPhoto(row);
    row.photoInput.focus();
  });
  element.id = `edit-${row.id}`;
  element.hidden = true;
  row.edit.setAttribute("aria-controls", element.id);
  row.edit.setAttribute("aria-expanded", "false");
  row.edit.addEventListener("click", () => {
    setEditing(row);
    fields.name.focus();
  });
  element.querySelector(".model-done").addEventListener("click", () => {
    setEditing(null);
    row.edit.focus();
  });
  row.view.addEventListener("click", () => {
    openPreview([productValues(row)], "Vista previa de la prenda", true);
  });
  row.remove.addEventListener("click", () => {
    const name = fields.name.value.trim() || "este modelo";
    if (!window.confirm(`¿Eliminar ${name} del catálogo? El cambio se aplicará al guardar.`)) return;
    const nextModel = card.nextElementSibling || card.previousElementSibling;
    rows.delete(row.id);
    card.remove();
    hasDraft = true;
    updateActions();
    (nextModel?.querySelector(".model-edit") || addProduct).focus();
    report(saveStatus, "Modelo retirado del borrador. Guarda para aplicar el cambio.");
  });

  rows.set(row.id, row);
  card.querySelector(".model-form-slot").append(element);
  productFields.append(card);
  renderEditorPhoto(row);
  updateActions();
  return row;
}

let catalogRevision = null;

async function loadCatalog() {
  const catalog = await api("/api/catalog");
  if (!Array.isArray(catalog.products) || typeof catalog.whatsapp !== "string" || typeof catalog.revision !== "string") {
    throw new Error("El servidor devolvió un catálogo que no se puede abrir.");
  }
  whatsapp.value = catalog.whatsapp;
  for (const [platform, field] of socialFields) field.value = catalog[platform] ?? "";
  rows.clear();
  productFields.replaceChildren();
  for (const product of catalog.products) addModel(product);
  catalogRevision = catalog.revision;
  hasDraft = false;
  updateActions();
}

async function startSession() {
  setBusy(true);
  report(editorStatus, "Comprobando la sesión…");
  try {
    const status = await api("/api/admin/status");
    if (!status.authenticated) {
      showLogin();
      return;
    }
    if (!canEdit(status.user)) return;
    if (!hasDraft) await loadCatalog();
    showEditor(status.user);
  } catch (error) {
    report(editorStatus, error.message, true);
    retry.hidden = false;
  } finally {
    setBusy(false);
  }
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy) return;
  setBusy(true);
  report(editorStatus, "Iniciando sesión…");
  try {
    const signedIn = await api("/api/admin/login", {
      method: "POST", body: { username: username.value.trim(), password: password.value },
    });
    password.value = "";
    if (!canEdit(signedIn.user)) return;
    if (!hasDraft) await loadCatalog();
    showEditor(signedIn.user);
  } catch (error) {
    password.value = "";
    report(editorStatus, error.message, true);
    password.focus();
  } finally {
    setBusy(false);
    if (!editorForm.hidden) addProduct.focus();
  }
});

logout.addEventListener("click", async () => {
  if (busy || (hasDraft && !window.confirm("¿Cerrar la sesión y descartar los cambios sin guardar?"))) return;
  setBusy(true);
  try {
    await api("/api/admin/logout", { method: "POST", body: {} });
    whatsapp.value = "";
    for (const field of socialFields.values()) {
      field.value = "";
      field.setCustomValidity("");
    }
    catalogRevision = null;
    rows.clear();
    productFields.replaceChildren();
    document.querySelector("#preview-products").replaceChildren();
    hasDraft = false;
    report(saveStatus, "");
    showLogin("Sesión cerrada.");
    password.focus();
  } catch (error) {
    report(editorStatus, error.message, true);
  } finally {
    setBusy(false);
  }
});

retry.addEventListener("click", startSession);
window.addEventListener("hashchange", syncEditorNavigation);
managementMenu.addEventListener("click", event => {
  const link = event.target.closest("[data-panel]");
  if (!link || link.pathname === location.pathname || !hasDraft || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!window.confirm("¿Salir del editor y descartar los cambios sin guardar?")) event.preventDefault();
});
for (const link of sectionLinks) {
  link.addEventListener("click", () => {
    if (!editorForm.hidden && link.hash === "#ajustes") contactSettings.open = true;
  });
}
editorForm.addEventListener("input", event => {
  if (event.target.type === "file") return;
  event.target.setCustomValidity?.("");
  report(saveStatus, "");
  hasDraft = true;
});

addProduct.addEventListener("click", () => {
  const row = addModel({ id: `modelo-${crypto.randomUUID()}`, image: placeholderImage });
  hasDraft = true;
  report(saveStatus, "");
  setEditing(row);
  row.fields.name.focus();
});

function productValues({ id, image, fields }) {
  return {
    id,
    name: fields.name.value.trim(),
    description: fields.description.value.trim(),
    price: fields.price.value === "" ? null : fields.price.valueAsNumber,
    sizes: fields.sizes.value.trim(),
    colors: fields.colors.value.trim(),
    fabric: fields.fabric.value.trim(),
    image,
    illustrative: image !== placeholderImage && fields.illustrative.checked,
  };
}

function draft() {
  const number = whatsapp.value.trim();
  whatsapp.setCustomValidity(number && !whatsappDigits(number) ? "Introduce entre 8 y 15 dígitos con el código de país." : "");
  const profiles = {};
  for (const [platform, field] of socialFields) {
    const value = field.value.trim();
    const link = value.split(/[?#]/, 1)[0];
    const error = value && !socialUrl(link, platform)
      ? `Introduce la URL HTTPS directa al perfil de ${socialPlatforms.get(platform).label}.`
      : "";
    field.setCustomValidity(error);
    profiles[platform] = link;
  }
  for (const { fields } of rows.values()) {
    fields.name.setCustomValidity(fields.name.value.trim() ? "" : "Introduce el nombre del modelo.");
  }
  const invalid = Array.from(editorForm.elements).find(field => field.willValidate && !field.validity.valid);
  if (invalid) {
    const model = [...rows.values()].find(row => row.element.contains(invalid));
    if (model) setEditing(model);
    const details = invalid.closest("details");
    if (details) details.open = true;
  }
  if (!editorForm.reportValidity()) return null;

  const products = [...rows.values()].map(productValues);
  return { whatsapp: number, ...profiles, products, revision: catalogRevision };
}

function openPreview(products, title, single = false) {
  const cards = products.map(product => productCard(product));
  preview.classList.toggle("single-product", single);
  document.querySelector("#preview-title").textContent = title;
  const content = document.querySelector("#preview-products");
  content.replaceChildren(...(cards.length ? cards : [textElement("p", "Por ahora no hay modelos en el catálogo.")]));
  preview.showModal();
}

previewButton.addEventListener("click", () => {
  const current = draft();
  if (current) openPreview(current.products, "Vista previa del catálogo");
});

editorForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy || [...rows.values()].some(row => row.loading)) return;
  const current = draft();
  if (!current) return;
  if (new Blob([JSON.stringify(current)]).size > maxCatalogBytes) {
    report(saveStatus, "El catálogo supera el límite de 32 MiB. Reduce el tamaño de algunas fotos.", true);
    return;
  }

  setBusy(true);
  report(saveStatus, "Guardando el catálogo…");
  try {
    const saved = await api("/api/admin/catalog", { method: "PUT", body: current });
    catalogRevision = saved.revision;
    for (const [platform, field] of socialFields) field.value = saved[platform] ?? current[platform];
    hasDraft = false;
    report(saveStatus, "Catálogo guardado.");
  } catch (error) {
    if (error.status === 401) {
      showLogin("La sesión venció. Vuelve a ingresar para guardar tus cambios.");
      password.focus();
    }
    report(saveStatus, error.message, true);
  } finally {
    setBusy(false);
  }
});

startSession();
