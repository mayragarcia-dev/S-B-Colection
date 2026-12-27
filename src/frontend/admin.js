import { api, socialUrl, textElement, whatsappDigits } from "/catalog.js";
import { managementSections, renderManagementMenu, setActiveManagementSection } from "/management-nav.js";

const byId = id => document.getElementById(id);
const login = byId("admin-login");
const account = byId("admin-account");
const logout = byId("admin-logout");
const status = byId("admin-status");
const retry = byId("admin-retry");
const workspace = byId("admin-workspace");
const views = [...workspace.querySelectorAll("[data-view]")];
const managementMenu = byId("management-nav");
const orderForm = byId("order-form");
const paymentForm = byId("payment-form");
const userForm = byId("user-form");
const settingsForm = byId("settings-form");
const settingsFields = byId("settings-fields");
const settingsStatus = byId("settings-status");
const settingsSave = byId("settings-save");
const settingsRetry = byId("settings-retry");
const channels = ["whatsapp", "instagram", "tiktok"];
const contactFields = new Map(channels.map(channel => [channel, byId(`settings-${channel}`)]));
const forms = [orderForm, paymentForm, userForm];
const orderStates = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  listo: "Listo",
  entregado: "Entregado",
  cancelado: "Cancelado",
};
const roleLabels = { admin: "Administrador", operador: "Operador" };
const soles = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" });
const calendarDay = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeZone: "UTC" });
const calendarTime = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Lima" });
const limaDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit",
});
let panel = null;
let busy = false;
let settingsSnapshot = null;
let settingsWorking = false;

function report(element, message, error = false) {
  element.textContent = message;
  element.classList.toggle("error-text", error);
}

function amount(value, empty = "Por confirmar") {
  return Number.isFinite(value) ? soles.format(value) : empty;
}

function dateLabel(value) {
  if (!value) return "Por confirmar";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Fecha no disponible";
  return (value.length === 10 ? calendarDay : calendarTime).format(date);
}

function definition(label, value) {
  const item = textElement("div", "");
  item.append(textElement("dt", label), textElement("dd", value));
  return item;
}

function record(title, entries, { description, action, heading = "h3" } = {}) {
  const item = textElement("li", "", "admin-record");
  item.append(textElement(heading, title));
  if (description) item.append(textElement("p", description));
  const details = textElement("dl", "", "admin-record-details");
  for (const [label, value] of entries) details.append(definition(label, value));
  item.append(details);
  if (action) {
    const button = textElement("button", action.label, "action light");
    button.type = "button";
    button.addEventListener("click", action.open);
    const actions = textElement("div", "", "actions");
    actions.append(button);
    item.append(actions);
  }
  return item;
}

function replaceList(list, empty, values, render) {
  byId(list).replaceChildren(...values.map(render));
  byId(empty).hidden = values.length !== 0;
}

function isActive(order) {
  return order.status === "pendiente" || order.status === "en_proceso" || order.status === "listo";
}

function newestFirst(records, field = "createdAt") {
  return [...records].sort((first, second) => second[field].localeCompare(first[field]));
}

function totalsByOrder() {
  const totals = new Map();
  for (const payment of panel.payments) {
    totals.set(payment.orderId, (totals.get(payment.orderId) ?? 0) + Math.round(payment.amount * 100));
  }
  return totals;
}

function orderBalance(order, received) {
  return Number.isFinite(order.total) ? Math.max(0, Math.round(order.total * 100) - received) : null;
}

function renderDashboard(paidByOrder) {
  const activeOrders = panel.orders.filter(isActive);
  const today = limaDate.format(new Date());
  const upcoming = activeOrders.filter(order => order.dueDate && order.dueDate >= today)
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate));
  const received = [...paidByOrder.values()].reduce((total, paid) => total + paid, 0);
  const outstanding = panel.orders.filter(order => order.status !== "cancelado")
    .reduce((total, order) => total + (orderBalance(order, paidByOrder.get(order.id) ?? 0) ?? 0), 0);
  byId("dashboard-metrics").replaceChildren(
    definition("Pedidos registrados", panel.orders.length),
    definition("Pedidos activos", activeOrders.length),
    definition("Pagos registrados", amount(received / 100)),
    definition("Cobros pendientes", amount(outstanding / 100)),
  );
  replaceList("upcoming-list", "upcoming-empty", upcoming, order => record(order.customer, [
    ["Entrega", dateLabel(order.dueDate)], ["Estado", orderStates[order.status] ?? order.status],
  ], { description: order.description, heading: "h4" }));
}

function renderRecords(paidByOrder) {
  replaceList("clients-list", "clients-empty", panel.clients ?? [], client => record(client.name, [
    ["Correo", client.email], ["Teléfono", client.phone],
    ["Pedidos vinculados", panel.orders.filter(order => order.clientId === client.id).length],
  ]));
  replaceList("orders-list", "orders-empty", newestFirst(panel.orders), order => {
    const paid = paidByOrder.get(order.id) ?? 0;
    const balance = orderBalance(order, paid);
    return record(order.customer, [
      ["Estado", orderStates[order.status] ?? order.status], ["Entrega", dateLabel(order.dueDate)], ["Total", amount(order.total)],
      ["Pagado", amount(paid / 100)], ["Saldo", amount(balance === null ? null : balance / 100)],
    ], { description: order.description, action: { label: "Editar pedido", open: () => openOrder(order) } });
  });

  const ordersById = new Map(panel.orders.map(order => [order.id, order]));
  replaceList("payments-list", "payments-empty", newestFirst(panel.payments), payment => record(amount(payment.amount), [
    ["Pedido", ordersById.get(payment.orderId)?.customer ?? payment.orderId],
    ["Método", payment.method], ["Referencia", payment.reference || "Sin referencia"], ["Registro", dateLabel(payment.createdAt)],
  ]));
  byId("payments-need-order").hidden = panel.orders.length > 0;
  byId("new-payment").disabled = panel.orders.length === 0;

  replaceList("users-list", "users-empty", panel.users, user => record(user.name, [
    ["Usuario", user.username], ["Rol", roleLabels[user.role]], ["Estado", user.active ? "Activo" : "Inactivo"],
  ], { action: { label: "Editar usuario", open: () => openUser(user) } }));

  replaceList("audit-list", "audit-empty", newestFirst(panel.audit, "at"), event => record(event.action, [
    ["Usuario", event.actor], ["Registro", dateLabel(event.at)], ["Identificador", event.target || "Sin identificador"],
  ]));
}

function renderView(moveFocus = false) {
  if (!panel) return;
  const requested = window.location.hash.slice(1);
  const allowed = managementSections(panel.user.role);
  const activeView = views.find(view => view.id === requested && allowed.includes(view.id)) ?? views[0];
  for (const view of views) view.hidden = view !== activeView;
  setActiveManagementSection(managementMenu, activeView.id);
  if (moveFocus) activeView.querySelector("h2").focus();
  if (activeView.id === "ajustes" && !settingsSnapshot && settingsRetry.hidden) loadSettings();
}

function renderPanel(previousRole) {
  login.hidden = true;
  retry.hidden = true;
  account.hidden = false;
  workspace.hidden = false;
  byId("admin-user").textContent = `${panel.user.name} · ${roleLabels[panel.user.role]}`;
  if (panel.user.role !== previousRole) renderManagementMenu(managementMenu, panel.user.role, "admin");
  const paidByOrder = totalsByOrder();
  renderDashboard(paidByOrder);
  renderRecords(paidByOrder);
  renderView();
}

function showLogin(message = "") {
  panel = null;
  settingsSnapshot = null;
  settingsForm.reset();
  for (const field of contactFields.values()) field.setCustomValidity("");
  settingsRetry.hidden = true;
  report(settingsStatus, "");
  for (const form of forms) {
    const dialog = form.closest("dialog");
    if (dialog.open) dialog.close();
    form.reset();
  }
  for (const node of workspace.querySelectorAll(".admin-list, #dashboard-metrics")) node.replaceChildren();
  byId("payment-order").replaceChildren();
  byId("admin-user").textContent = "";
  account.hidden = true;
  renderManagementMenu(managementMenu, null, "admin");
  workspace.hidden = true;
  retry.hidden = true;
  login.hidden = false;
  report(status, message);
}

async function refreshPanel(success = "") {
  try {
    const nextPanel = await api("/api/admin/panel");
    if (!managementSections(nextPanel.user?.role).length) {
      showLogin("No se pudo confirmar el rol de la sesión.");
      return;
    }
    const previousRole = panel?.user.role;
    panel = nextPanel;
    renderPanel(previousRole);
    report(status, success);
  } catch (error) {
    if (error.status === 401) {
      showLogin(success ? `${success} Vuelve a iniciar sesión para ver el panel.` : "");
      return;
    }
    report(status, success ? `${success} No se pudo actualizar la vista. Vuelve a intentar.` : error.message, true);
    retry.hidden = false;
  }
}

function setBusy(active) {
  busy = active;
  logout.disabled = active;
  retry.disabled = active;
  login.querySelector("button").disabled = active;
  byId("admin-username").readOnly = active;
  byId("admin-password").readOnly = active;
}

function contactValues(source) {
  return Object.fromEntries(channels.map(channel => [channel, source[channel] ?? ""]));
}

function showSettings(contact) {
  settingsSnapshot = contactValues(contact);
  for (const [channel, field] of contactFields) {
    field.value = settingsSnapshot[channel];
    field.setCustomValidity("");
    const tag = byId(`settings-${channel}-state`);
    tag.textContent = field.value ? "Configurado" : "Por configurar";
    tag.dataset.configured = String(Boolean(field.value));
  }
}

function lockSettings(active) {
  settingsWorking = active;
  settingsFields.disabled = active || !settingsSnapshot;
  settingsSave.disabled = active || !settingsSnapshot;
  settingsRetry.disabled = active;
}

async function loadSettings() {
  if (settingsWorking || panel?.user.role !== "admin") return;
  lockSettings(true);
  settingsRetry.hidden = true;
  report(settingsStatus, "Cargando datos de contacto…");
  const userId = panel.user.id;
  try {
    const contact = await api("/api/contact");
    if (panel?.user.id === userId) {
      showSettings(contact);
      report(settingsStatus, "");
    }
  } catch (error) {
    report(settingsStatus, error.message, true);
    settingsRetry.hidden = false;
  } finally {
    lockSettings(false);
  }
}

settingsRetry.addEventListener("click", () => {
  const hasChanges = settingsSnapshot && channels.some(channel =>
    contactFields.get(channel).value !== settingsSnapshot[channel]);
  if (!hasChanges || window.confirm("¿Cargar los datos guardados y descartar tus cambios sin guardar?")) loadSettings();
});

settingsForm.addEventListener("input", event => {
  event.target.setCustomValidity?.("");
  report(settingsStatus, "");
});

settingsForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (settingsWorking || busy || !settingsSnapshot || panel?.user.role !== "admin") return;
  const values = {};
  for (const [channel, field] of contactFields) {
    const value = field.value.trim();
    const clean = channel === "whatsapp" ? value : value.split(/[?#]/, 1)[0];
    const valid = channel === "whatsapp" ? whatsappDigits(clean) : socialUrl(clean, channel);
    field.setCustomValidity(value && !valid
      ? channel === "whatsapp" ? "Ingresa un número con código de país." : "Ingresa el enlace HTTPS directo a tu perfil."
      : "");
    values[channel] = clean;
  }
  if (!settingsForm.reportValidity()) return;
  lockSettings(true);
  setBusy(true);
  report(settingsStatus, "Guardando los cambios…");
  try {
    const latest = await api("/api/catalog");
    if (channels.some(channel => latest[channel] !== settingsSnapshot[channel])) {
      const conflict = new Error("Los datos de contacto cambiaron en otra pestaña. Carga los valores guardados antes de volver a editar.");
      conflict.status = 409;
      throw conflict;
    }
    const saved = await api("/api/admin/catalog", { method: "PUT", body: { ...latest, ...values } });
    showSettings(saved);
    settingsRetry.hidden = true;
    report(settingsStatus, "Datos de contacto guardados.");
  } catch (error) {
    if (error.status === 401) showLogin("La sesión venció. Vuelve a iniciar sesión.");
    else {
      report(settingsStatus, error.message, true);
      if (error.status === 409) settingsRetry.hidden = false;
    }
  } finally {
    lockSettings(false);
    setBusy(false);
  }
});

function openForm(form, title, { id, revision } = {}) {
  form.reset();
  form.querySelector("h2").textContent = title;
  report(form.querySelector("[role=status]"), "");
  form.dataset.recordId = id ?? "";
  form.dataset.revision = revision ?? "";
}

function openOrder(order) {
  openForm(orderForm, order ? "Editar pedido" : "Registrar pedido", order);
  const manual = textElement("option", "Sin cuenta registrada");
  manual.value = "";
  const options = (panel.clients ?? []).map(client => {
    const option = textElement("option", `${client.name} · ${client.email}`);
    option.value = client.id;
    return option;
  });
  byId("order-client").replaceChildren(manual, ...options);
  byId("order-client").value = order?.clientId ?? "";
  byId("order-customer").readOnly = Boolean(byId("order-client").value);
  byId("order-customer").value = order?.customer ?? "";
  byId("order-description").value = order?.description ?? "";
  byId("order-status").value = order?.status ?? "pendiente";
  byId("order-date").value = order?.dueDate ?? "";
  byId("order-total").value = order?.total ?? "";
  byId("order-dialog").showModal();
}

byId("order-client").addEventListener("change", () => {
  const client = (panel?.clients ?? []).find(item => item.id === byId("order-client").value);
  const name = byId("order-customer");
  name.readOnly = Boolean(client);
  if (client) name.value = client.name;
});

function openPayment() {
  openForm(paymentForm, "Registrar pago");
  paymentForm.dataset.requestId = crypto.randomUUID();
  const placeholder = textElement("option", "Selecciona un pedido");
  placeholder.value = "";
  const options = newestFirst(panel.orders).map(order => {
    const option = textElement("option", `${order.customer} · ${order.description.slice(0, 60)}`);
    option.value = order.id;
    return option;
  });
  byId("payment-order").replaceChildren(placeholder, ...options);
  byId("payment-dialog").showModal();
}

function openUser(user) {
  openForm(userForm, user ? "Editar usuario" : "Agregar usuario", user);
  byId("user-name").value = user?.name ?? "";
  byId("user-username").value = user?.username ?? "";
  byId("user-role").value = user?.role ?? "operador";
  byId("user-active").checked = user?.active ?? true;
  byId("user-password").required = !user;
  byId("user-password-help").textContent = user
    ? "Déjala vacía para conservar la contraseña actual."
    : "Usa entre 8 y 256 caracteres.";
  byId("user-dialog").showModal();
}

function orderPayload(form) {
  const values = new FormData(form);
  const total = byId("order-total");
  return {
    customer: values.get("customer").trim(),
    clientId: values.get("clientId") ?? "",
    description: values.get("description").trim(),
    status: values.get("status"),
    dueDate: values.get("dueDate"),
    total: total.value === "" ? null : total.valueAsNumber,
  };
}

function paymentPayload(form) {
  const values = new FormData(form);
  return {
    orderId: values.get("orderId"),
    amount: byId("payment-amount").valueAsNumber,
    method: values.get("method").trim(),
    reference: values.get("reference").trim(),
    requestId: form.dataset.requestId,
  };
}

function userPayload(form) {
  const values = new FormData(form);
  const password = values.get("password");
  return {
    username: values.get("username").trim(),
    name: values.get("name").trim(),
    role: values.get("role"),
    active: byId("user-active").checked,
    ...(password ? { password } : {}),
  };
}

function bindRecordForm(form, endpoint, makePayload, success) {
  const dialog = form.closest("dialog");
  const fields = form.querySelector("fieldset");
  const feedback = form.querySelector("[role=status]");
  form.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("cancel", event => { if (busy) event.preventDefault(); });
  dialog.addEventListener("close", () => form.reset());
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    const body = makePayload(form);
    if (form.dataset.recordId) {
      body.id = form.dataset.recordId;
      body.revision = form.dataset.revision;
    }
    setBusy(true);
    fields.disabled = true;
    report(feedback, "Guardando…");
    try {
      await api(`/api/admin/${endpoint}`, { method: "POST", body });
      dialog.close();
      await refreshPanel(success);
      if (panel && document.activeElement === document.body) renderView(true);
    } catch (error) {
      if (error.status === 401) showLogin("La sesión venció. Vuelve a iniciar sesión.");
      else {
        if (error.status === 409 && form.dataset.recordId) await refreshPanel();
        report(feedback, error.message, true);
      }
    } finally {
      fields.disabled = false;
      setBusy(false);
    }
  });
}

login.addEventListener("submit", async event => {
  event.preventDefault();
  if (busy) return;
  const values = new FormData(login);
  setBusy(true);
  report(status, "Iniciando sesión…");
  try {
    await api("/api/admin/login", {
      method: "POST", body: { username: values.get("username").trim(), password: values.get("password") },
    });
    await refreshPanel();
    if (panel) renderView(true);
  } catch (error) {
    report(status, error.message, true);
    byId("admin-password").focus();
  } finally {
    byId("admin-password").value = "";
    setBusy(false);
  }
});

logout.addEventListener("click", async () => {
  if (busy) return;
  setBusy(true);
  try {
    await api("/api/admin/logout", { method: "POST", body: {} });
    showLogin("Sesión cerrada.");
    byId("admin-password").focus();
  } catch (error) {
    report(status, error.message, true);
  } finally {
    setBusy(false);
  }
});

retry.addEventListener("click", async () => {
  setBusy(true);
  report(status, "Actualizando…");
  try {
    await refreshPanel();
  } finally {
    setBusy(false);
  }
});

byId("new-order").addEventListener("click", () => openOrder());
byId("new-payment").addEventListener("click", openPayment);
byId("new-user").addEventListener("click", () => openUser());
window.addEventListener("hashchange", () => {
  report(status, "");
  renderView(true);
});
bindRecordForm(orderForm, "orders", orderPayload, "Pedido guardado.");
bindRecordForm(paymentForm, "payments", paymentPayload, "Pago registrado.");
bindRecordForm(userForm, "users", userPayload, "Usuario guardado.");
refreshPanel();
