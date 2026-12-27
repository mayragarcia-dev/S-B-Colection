const sections = [
  { id: "dashboard", label: "Dashboard", roles: ["admin", "operador"] },
  { id: "catalogo", label: "Catálogo", roles: ["admin"] },
  { id: "pedidos", label: "Pedidos", roles: ["admin", "operador"] },
  { id: "clientes", label: "Clientes", roles: ["admin", "operador"] },
  { id: "pagos", label: "Pagos", roles: ["admin", "operador"] },
  { id: "usuarios", label: "Usuarios", roles: ["admin"] },
  { id: "auditoria", label: "Auditoría", roles: ["admin"] },
  { id: "ajustes", label: "Ajustes", roles: ["admin"] },
];

function allowedSections(role) {
  return sections.filter(section => section.roles.includes(role));
}

export function managementSections(role) {
  return allowedSections(role).map(section => section.id);
}

export function renderManagementMenu(menu, role, page) {
  const links = allowedSections(role).map(section => {
    const anchor = menu.ownerDocument.createElement("a");
    anchor.dataset.panel = section.id;
    anchor.textContent = section.label;
    if (section.id === "catalogo") anchor.href = page === "editor" ? "#contenido" : "/editor";
    else anchor.href = `${page === "admin" ? "" : "/admin"}#${section.id}`;
    return anchor;
  });
  menu.replaceChildren(...links);
  menu.hidden = links.length === 0;
}

export function setActiveManagementSection(menu, active) {
  for (const link of menu.querySelectorAll("[data-panel]")) {
    if (link.dataset.panel === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}
