# Seguimiento

Fase 0 · Cierre aprobado por la directora el 11 de diciembre de 2026 (A-003).

Fase 1 · [Cierre aprobado](cierre-fase-1.md) el 12 de diciembre de 2026 (A-004). El [alcance de la primera versión](../requerimientos/alcance-inicial.md) incluye un polo básico de cuello redondo, un buzo deportivo sencillo, confección bajo pedido, atención por WhatsApp y un editor de catálogo sin código. Quedan pendientes los datos y fotos de las fichas iniciales y el número de WhatsApp de atención.

Fase 2 · [Cierre aprobado](cierre-fase-2.md) el 12 de diciembre de 2026 (A-006). Se aprobó la [guía visual Esencial cercano](../branding/guia-visual.md) y el logo ilustrado en gris elegido por la dueña.

Fase 3 · [Cierre aprobado](cierre-fase-3.md) el 12 de diciembre de 2026 (A-008). Los [textos de la web](../marketing/textos-web.md) incluyen la historia de la dueña, el catálogo, la confección bajo pedido, arreglos, envíos y mensajes de WhatsApp. Quedan pendientes las fichas, fotos y el número de atención.

Fase 4 · Cerrada el 12 de diciembre de 2026 (A-010). La directora aprobó el diseño en tonos plomo y las cinco pantallas del prototipo. El [mapa y recorridos](../diseno/mapa-y-recorridos.md) conserva el diseño aprobado.

Fase 5 · Entrega local en revisión (A-010). La web está disponible en `http://127.0.0.1:3000/` y el editor en `http://127.0.0.1:3000/editor` mientras el servidor esté en ejecución. La [guía de ejecución local](../arquitectura/ejecucion-local.md) explica el arranque y el acceso al editor. D-15 agrega Instagram y TikTok en el pie de página y una pantalla de Preguntas frecuentes. Quedan pendientes los datos y fotos propias de las fichas, el WhatsApp de atención, las URL oficiales de redes y la publicación.

D-16 · Disponible localmente en `http://127.0.0.1:3000/admin`. El [panel administrativo](../requerimientos/panel-administrativo.md) amplía la gestión a dashboard, catálogo, pedidos, abonos, usuarios, auditoría y ajustes. El negocio sigue coordinando los pedidos por WhatsApp y registra manualmente lo recibido. Se verificaron autenticación, roles, guardado y revocación de acceso con datos temporales. En Chrome se comprobaron el pedido, el abono, el saldo y la auditoría.

15 de diciembre de 2026 · Se repitió `npm test` con datos temporales y pasó la prueba de integración. Las seis páginas públicas, el panel y el editor respondieron con HTTP 200 en la vista previa local. Las dos prendas iniciales siguen pendientes de precio, tallas, colores, tela y fotos propias. WhatsApp, Instagram y TikTok figuran sin configurar. La validación con datos definitivos y el cierre de la fase 5 quedan pendientes.

Confianza registrada por A-002. Desde la raíz SB-Colection, Codex cargó los nueve perfiles y aplicó el límite de dos subagentes en el diagnóstico habitual.

Se completaron nueve pruebas de rol y la revisión independiente. Consulta el [informe de fase 0](cierre-fase-0.md) para conocer la evidencia y el riesgo medio de permisos heredados.
