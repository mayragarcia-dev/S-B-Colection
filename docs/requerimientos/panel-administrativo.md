# Ampliación del panel administrativo · S&B Colection

La directora solicitó implementar catálogo, auditoría, dashboard, usuarios, ajustes, pedidos y pagos. La primera implementación mantiene el flujo de cotizaciones por WhatsApp y permite registrar manualmente los pedidos y los pagos que el negocio reciba.

| Módulo | Función propuesta |
|---|---|
| Dashboard | Mostrar pedidos por atender, entregas próximas y cobros pendientes a partir de los registros del negocio. |
| Catálogo | Gestionar modelos, fotos, precios, tallas, colores y telas. Mantener la vista previa y permitir retirar fichas de la vista pública. |
| Pedidos | Registrar, consultar y actualizar pedidos de prendas, confecciones y arreglos. Mostrar el estado y la fecha de entrega acordada. |
| Pagos | Registrar abonos, método y referencia opcional. Cada abono se asocia a un pedido para calcular el saldo. |
| Usuarios | Crear accesos individuales y definir qué puede consultar o modificar cada persona. |
| Auditoría | Mostrar un historial de acciones administrativas con fecha, persona y cambio realizado. |
| Ajustes | Administrar WhatsApp, redes y otras preferencias del negocio desde un solo lugar. |

## Permisos y recorridos

- **Administradora:** puede gestionar catálogo, ajustes, usuarios, pedidos y pagos, y consultar la auditoría.
- **Operadora:** puede consultar el tablero y gestionar pedidos y pagos. Cada persona puede tener un acceso individual.
- El menú lateral comparte el mismo diseño en el panel y el editor. Muestra los módulos según el rol y señala la pantalla activa. Desde Catálogo, la administradora vuelve al resto de módulos mediante ese menú.
- **Registro comercial:** el negocio acuerda el pedido por WhatsApp, lo registra en el panel, actualiza el estado y registra los abonos recibidos. El panel muestra confirmaciones, entregas y saldos a partir de esos registros. La compra con carrito y el cobro directo por Internet siguen como parte de la futura tienda virtual.

El panel y sus datos operan en el mismo equipo que ejecuta el servidor. Los usuarios individuales permiten atribuir acciones en la auditoría.
