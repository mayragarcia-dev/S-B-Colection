# Guía técnica del proyecto

## Resumen

S&B Colection es un sitio web local para presentar prendas, confección bajo pedido y arreglos de ropa. El cliente puede consultar el catálogo y preparar una consulta para WhatsApp. El editor modifica el catálogo y el panel administrativo registra pedidos, pagos, usuarios y ajustes.

## Tecnología y estructura

- **Interfaz:** HTML, CSS y JavaScript en `src/frontend/`.
- **Servidor local y API:** Node.js en `src/backend/`, usando módulos nativos.
- **Contenido gráfico y fuentes:** `src/frontend/assets/` y `assets/`.
- **Datos locales:** `data/local/`, excluidos de Git.
- **Pruebas existentes:** `tests/`.

El proyecto requiere Node.js 22 o posterior y no declara dependencias de npm.

## Arranque

Desde la raíz del proyecto:

```powershell
npm start
```

La dirección local es `http://127.0.0.1:3000/`. Las instrucciones para el editor, la clave inicial, el panel y las copias de seguridad están en [Ejecución local](ejecucion-local.md).

Para detener el servidor, usa `Ctrl+C` en la terminal donde está ejecutándose.

## Rutas principales

| Ruta | Uso |
|---|---|
| `/` | Portada |
| `/catalogo` | Catálogo de prendas |
| `/servicios` | Confección y arreglos |
| `/historia` | Historia de S&B Colection |
| `/contacto` | Canales de contacto y proceso de atención |
| `/preguntas-frecuentes` | Dudas frecuentes |
| `/editor` | Edición local del catálogo |
| `/admin` | Pedidos, pagos, usuarios y ajustes |

## Contacto y canales

La sección principal de Contacto usa el fondo ilustrado `contact-background.png`, con el hilo superior y las ilustraciones en las esquinas. El pie usa un fondo oliva uniforme y distribuye el logo y su descripción junto a tres columnas de navegación, información y redes. La columna de información enlaza a Atención y envíos y a Preguntas frecuentes. La franja inferior muestra el aviso legal, un hilo con corazón, un carrete pequeño y la frase decorativa del diseño. En anchos medianos el logo ocupa una fila propia, y en móvil las columnas y redes se reacomodan. Los iconos del pie usan recortes individuales (`contact-info-icon.png`, `contact-icon-instagram.png`, `contact-icon-tiktok.png` y `contact-icon-spool.png`) para evitar fragmentos de la hoja de origen `contact-icons.png`. Las tarjetas del proceso usan las ilustraciones `contact-illustrations.png`: seis en fila en pantallas amplias, dos filas de tres en pantallas medianas, dos columnas en celular y una columna en pantallas muy estrechas.

El número de WhatsApp y las direcciones oficiales de Instagram y TikTok se leen desde la configuración del catálogo. Sin un número válido, la página indica que WhatsApp estará disponible próximamente y permite consultar el borrador local. Los enlaces a redes se muestran cuando existe una URL válida.

La información confirmada indica que se atienden pedidos en Lima. No se publican horarios ni dirección física porque aún no están confirmados. Los envíos fuera de Lima se consultan con el negocio.

## Datos y credenciales

El servidor guarda claves, sesiones y registros locales bajo `data/local/`. Esa ruta está excluida en `.gitignore` y no debe agregarse al repositorio. No publiques archivos `.env`, claves, datos de acceso ni copias de datos reales.

Los datos de trabajo no se sincronizan a GitHub. Para moverlos entre equipos, sigue las indicaciones de copia de seguridad en [Ejecución local](ejecucion-local.md) y gestiona las credenciales de manera segura.

## Comprobaciones

El comando `npm test` ejecuta la suite existente. El proceso de publicación de este repositorio no implica desplegar el sitio ni ejecutar esa suite.

## Límites de publicación

El repositorio aloja el código y la documentación del proyecto. La web está configurada para escuchar en la dirección de retorno local; no se incluye un despliegue público ni un servicio de alojamiento.
