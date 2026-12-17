# Guía visual · S&B Colection

Guía aprobada el 12 de diciembre de 2026 (A-006). La dirección elegida es Esencial cercano, con una apariencia cálida y despejada que deja protagonismo a las prendas.

## Logo

El logo principal es el [dibujo elegido por la dueña](../../assets/logos/propuesta-favorita.png). La imagen conserva su composición en escala de grises, con el nombre S&B Colection, el maniquí, la máquina de coser y el hilo con aguja. Respeta las proporciones y deja margen alrededor. En el prototipo se comprobará que el nombre pueda leerse en el encabezado del celular.

## Colores oficiales de la web

La directora estableció esta paleta para la web pública, el panel administrativo y el editor de catálogo (D-18).

| Color | HEX | Uso en la web |
|---|---|---|
| Verde oliva | `#46503B` | Navegación destacada, secciones de contacto y acciones principales |
| Marfil | `#F7F3EC` | Fondo principal y texto sobre oliva |
| Arena | `#E7DAC7` | Fondos secundarios, opción de navegación activa y acciones secundarias |
| Grafito | `#282825` | Títulos, textos y precios |
| Rojo vino | `#963F44` | Acciones de eliminación y avisos de error |

Las relaciones medidas son 13,37 a 1 para grafito sobre marfil, 7,68 a 1 para marfil sobre oliva, 10,74 a 1 para grafito sobre arena y 6,79 a 1 para blanco sobre rojo vino. Las acciones y los estados conservan etiquetas visibles.

### Acabado del área de gestión

El rediseño del panel usa oliva `#4D5B45` y arena `#D8C8B4`, los valores de la referencia para la interfaz administrativa. Conserva marfil `#F7F3EC`, grafito `#282825` y el rojo discreto de Eliminar. El elemento activo del menú se destaca con fondo marfil. El editor combina Playfair Display en el título principal, DM Sans en controles y textos, y una cursiva en la frase superior.

## Botones reutilizables

La web pública, el panel y el editor usan el mismo componente en [styles.css](../../src/frontend/styles.css). Usa DM Sans, esquinas de 8 píxeles, una altura mínima de 44 píxeles y un foco visible al navegar con teclado.

| Variante | Clase | Uso |
|---|---|---|
| Principal | `action` | Continuar, editar o guardar. Oliva con texto marfil. |
| Secundaria | `action light` | Visualizar, cancelar o consultar una opción adicional. Arena con texto grafito. |
| Eliminar | `action danger` | Retirar una prenda o confirmar una acción destructiva. Rojo vino con texto blanco. |
| Sobre fondo oliva | `action inverse` | Acción en una sección oscura de contacto o confección. Marfil con texto oliva. |

Usa un botón para ejecutar una acción y un enlace cuando el control abre otra pantalla. Los controles mantienen el texto de la acción visible en celular y tienen estados de foco, pulsación y deshabilitado.

## Tipografía

DM Sans se aprobó como referencia para títulos, fichas y botones. La familia, sus pesos disponibles y su licencia se verificarán antes de incorporarla al prototipo.

## Fotografías del catálogo

Usar fotos propias del polo de cuello redondo y el buzo deportivo sencillo. Para cada ficha, elegir una vista completa sobre un fondo sencillo y, si está disponible, una segunda vista que muestre la tela. Mantener luz y encuadre similares para ayudar a comparar ambas prendas.

La versión de revisión usa referencias a color marcadas como ilustrativas. La portada y los arreglos muestran tonos naturales de taller. El polo ilustrativo se presenta en oliva y el buzo en azul oscuro. Esas imágenes se editaron con ImageGen conservando encuadres y prendas y no anuncian colores disponibles.


## Pie de página compartido

Todas las páginas públicas usan el mismo pie de página ilustrado: marca y descripción, navegación en columnas, redes sociales con iconos artesanales y franja inferior con copyright, hilo decorativo, corazón y firma. El fondo es oliva sólido para separar con claridad esta zona del contenido de cada página. En pantallas pequeñas las columnas se reorganizan y la franja decorativa se apila para conservar legibilidad. Instagram y TikTok solo se convierten en enlaces cuando sus direcciones oficiales están configuradas.

### Página Historia

La página Historia usa la composición artesanal aprobada: título y relato a la izquierda, maniquí y máquina de coser a la derecha, con hilo punteado y ondas oliva al pie. En tablet y celular el texto y la ilustración se apilan sobre el fondo marfil ilustrado. Las imágenes de composición están en `src/frontend/assets/history-story-*`.

### Portada

El inicio usa el fondo crema ilustrado con hojas, ondas y costura punteada como base de la portada, junto con la fotografía del taller en el lado derecho. En pantallas pequeñas el texto y las acciones aparecen antes de la fotografía. Los recursos se guardan en `src/frontend/assets/home-hero-*` y `home-atelier-photo.png`.

### Bloque de oferta e historia en Inicio

Las tarjetas de catálogo, confección y arreglos comparten el fondo crema ilustrado, con iconos específicos para cada tema. Debajo, la fotografía del taller y el resumen de la historia forman una segunda fila dentro de la misma composición. En celular las tarjetas y el bloque de historia se apilan. Sus recursos están en `src/frontend/assets/home-feature-*`, `home-icon-*` y `home-story-workshop.png`.
