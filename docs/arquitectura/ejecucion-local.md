# Ejecución local de la primera versión

La autorización A-010 cubre la construcción y ejecución local. Para esta entrega se usa HTML, CSS y JavaScript para las páginas y Node.js para el servidor local. El editor necesita guardar cambios, mientras que las páginas públicas leen el catálogo y preparan enlaces de WhatsApp. Esta base funciona con la versión de Node.js disponible y sin instalar paquetes. Next.js y NestJS quedan como opciones para necesidades futuras.

## Ejecutar

Desde la raíz de SB-Colection, ejecuta `npm start`. Abre `http://127.0.0.1:3000/` en el navegador del mismo equipo. `Ctrl+C` detiene la ejecución.

Las pantallas públicas tienen rutas independientes. El editor local está en `/editor`. En el primer arranque se genera una clave local en `data/local/editor-key.txt`. Ábrela en tu equipo e introdúcela en el editor. La clave y los datos de trabajo se guardan fuera de las rutas públicas.

Desde el editor también puedes guardar las URL completas de los perfiles oficiales de Instagram y TikTok. Una vez guardadas aparecerán como enlaces en el pie de página. Las preguntas frecuentes están en `/preguntas-frecuentes`.

## Panel del negocio

Abre `http://127.0.0.1:3000/admin`. La cuenta inicial es `administradora` y usa la clave que ya se generó para el editor local. Desde **Usuarios** puedes crear un acceso individual para tu mamá o para otra persona. El rol de operadora da acceso al tablero, los pedidos y los pagos. El rol de administradora también permite gestionar catálogo, ajustes y usuarios, y consultar la auditoría. En **Ajustes** puedes editar directamente el teléfono de WhatsApp y las direcciones de Instagram y TikTok, ver qué canales están configurados y guardar los cambios desde la misma pantalla.

Cuando tu mamá confirme un trabajo por WhatsApp, puede registrarlo en **Pedidos** con la descripción, el estado, el total acordado y la fecha de entrega si ya la conoce. En **Pagos** registra cada abono recibido. El tablero calcula los pendientes con esos registros. Los pagos se anotan en soles y se reciben por los medios acordados entre el negocio y el cliente.

La auditoría muestra las acciones administrativas que se registren desde esta versión. El catálogo ya guardado se conserva. Los pedidos, pagos y usuarios se respaldan junto con los demás archivos de `data/local/`.

El editor abre una lista de prendas. Cada ficha ofrece **Editar** para cambiar datos y foto, **Visualizar** para ver cómo se mostrará en el catálogo y **Eliminar** para retirar la prenda del borrador previa confirmación. **Guardar catálogo** aplica los cambios al sitio público. Al configurar el número internacional, el botón prepara un mensaje en WhatsApp para que el cliente decida si lo envía. Mientras falte ese dato, la interfaz muestra el borrador y el aviso de contacto pendiente.

Los dos modelos iniciales conservan sus datos pendientes. Las imágenes de referencia se identifican como ilustrativas. Respalda la carpeta `data/local/` para conservar tus cambios entre equipos.

El servidor escucha solo en la dirección de retorno local. Una futura publicación y un editor accesible desde Internet requieren una decisión sobre alojamiento, acceso administrativo y almacenamiento.

## Cuentas de clientes

Desde **Mi cuenta** (`/clientes`), el cliente registra nombre completo, correo, teléfono y contraseña. La contraseña se almacena mediante una función de derivación y no aparece en el panel.

En **Admin → Clientes** aparecen el nombre, correo, teléfono y la cantidad de pedidos vinculados. Al registrar o editar un pedido, selecciona la cuenta en **Cuenta de cliente**. El nombre se toma de esa cuenta. Los pedidos antiguos sin cuenta siguen disponibles y se pueden vincular al editarlos.

El cliente inicia sesión en **Mi cuenta** para consultar únicamente sus pedidos vinculados, estados, fechas y abonos. Las cuentas de clientes y las del personal son independientes.

Esta versión local aún no verifica el correo ni ofrece recuperación de contraseña para clientes. Antes de publicar, se deben definir esos procesos y las medidas de protección de datos.
