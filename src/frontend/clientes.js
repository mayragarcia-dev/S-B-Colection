import { api, textElement } from "/catalog.js";

const el = id => document.getElementById(id);
const status = message => { el("client-status").textContent = message; };
const money = value => value == null ? "Por confirmar" : new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(value);
const states = { pendiente: "Pendiente", en_proceso: "En proceso", listo: "Listo", entregado: "Entregado", cancelado: "Cancelado" };

async function loadAccount() {
  const { client, orders } = await api("/api/client/account");
  el("client-access").hidden = true;
  el("client-account").hidden = false;
  el("client-name").textContent = client.name;
  el("client-contact").textContent = client.email + " · " + client.phone;
  const rows = orders.map(order => {
    const row = textElement("li", "", "editor-panel");
    row.append(textElement("h3", order.description), textElement("p", "Estado: " + (states[order.status] ?? order.status)),
      textElement("p", "Entrega: " + (order.dueDate || "Por confirmar")),
      textElement("p", "Total: " + money(order.total) + " · Abonado: " + money(order.paid)));
    return row;
  });
  el("client-orders").replaceChildren(...(rows.length ? rows : [textElement("li", "Todavía no tienes pedidos vinculados.")]));
}

for (const [id, endpoint] of [["client-register", "register"], ["client-login", "login"]]) {
  el(id).addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      await api("/api/client/" + endpoint, { method: "POST", body: Object.fromEntries(new FormData(form)) });
      form.reset();
      if (endpoint === "register") status("Cuenta creada. Inicia sesión con tu correo y contraseña.");
      else { await loadAccount(); status("Sesión iniciada."); }
    } catch (error) { status(error.message); }
    finally { button.disabled = false; }
  });
}
el("client-logout").addEventListener("click", async () => {
  try {
    await api("/api/client/logout", { method: "POST", body: {} });
    el("client-account").hidden = true;
    el("client-access").hidden = false;
    el("client-orders").replaceChildren();
    status("Sesión cerrada.");
  } catch (error) { status(error.message); }
});
loadAccount().catch(() => {});
