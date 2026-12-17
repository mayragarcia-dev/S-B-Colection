# Servidor local de S&B Colection

Desde la carpeta `SB-Colection`, ejecuta `node src/backend/server.mjs` con Node.js 22. La web está en `http://127.0.0.1:3000` y el editor en `/editor`. El proceso escucha en `127.0.0.1`. `localhost` también se acepta si resuelve a esa dirección.

El primer arranque crea `data/local/catalog.json` con los dos modelos iniciales y genera la clave del editor en `data/local/editor-key.txt`. Consulta ese archivo localmente para ingresar al editor. `SB_EDITOR_PASSWORD` permite usar una clave definida para ese proceso. `SB_DATA_DIR` y `PORT` permiten probar con otra carpeta y otro puerto. Usa un único proceso por carpeta de datos.

El catálogo público `GET /api/catalog` devuelve `products`, `whatsapp`, `instagram`, `tiktok` y la revisión actual. `GET /api/contact` devuelve los tres datos de contacto para las demás páginas, incluida `/preguntas-frecuentes`. El editor inicia sesión con `POST /api/admin/login`, consulta el estado con `GET /api/admin/status`, guarda con `PUT /api/admin/catalog` y cierra sesión con `POST /api/admin/logout`. El guardado incluye la revisión que se cargó, de modo que el servidor detecte cambios guardados desde otra pestaña. Las peticiones que modifican estado usan JSON y el servidor comprueba el origen cuando llega desde un navegador. La cookie es `HttpOnly`, `SameSite=Strict` y expira a las 12 horas. Cerrar sesión o reiniciar el servidor invalida la sesión correspondiente.

Instagram y TikTok aceptan enlaces HTTPS directos al perfil, con `www` opcional. Los archivos anteriores cargan con ambos valores vacíos si no se habían configurado. Si una versión anterior del editor guarda sin estos campos, conserva los enlaces actuales. Una cadena vacía elimina el enlace correspondiente.

El catálogo admite 100 prendas, fotos locales JPG, PNG y WebP de hasta 3 MiB cada una y un máximo de 32 MiB de JSON en total. El guardado valida todos los campos y encola el reemplazo del catálogo. Escribe el contenido nuevo en la misma carpeta y lo mueve al nombre definitivo después de completar la escritura. Los archivos privados quedan fuera del directorio público. Las fotos que se incorporan al catálogo quedan disponibles en la API pública del sitio local.

## Administración

`/admin` es el panel local. En el primer acceso usa el usuario `administradora` y la clave del editor de `data/local/editor-key.txt` o la de `SB_EDITOR_PASSWORD`. El editor existente conserva el acceso con solo la clave al usar la cuenta inicial. Si cambias su clave desde el panel, usa en adelante la nueva. La cuenta inicial conserva su nombre de usuario, rol de administración y estado activo.

Una cuenta `admin` puede usar todas las secciones del panel. Una cuenta `operador` puede registrar y editar pedidos y registrar pagos. El servidor limita la lectura y las escrituras con la sesión vigente. Las claves nuevas se almacenan con scrypt y sal aleatoria. Cambiar el usuario, el rol, la clave o el estado invalida las sesiones anteriores de esa cuenta.

`GET /api/admin/panel` devuelve la cuenta de la sesión, los pedidos y los pagos. Para administradores también incluye cuentas sin credenciales y el registro de actividad. `POST /api/admin/orders`, `POST /api/admin/payments` y `POST /api/admin/users` guardan los formularios de cada sección. Los cambios de pedidos, pagos, usuarios, catálogo y datos de contacto se registran con fecha, cuenta, acción y recurso. El catálogo, la operación y su auditoría se guardan juntos de forma atómica en el archivo privado `data/local/catalog.json`.

El taller incorpora manualmente los pedidos recibidos por WhatsApp y anota los pagos ya recibidos en soles. Se admiten anticipos con el total aún pendiente. Con un total definido, los pagos acumulados deben quedar dentro del total del pedido. Los importes se registran con hasta dos decimales.
