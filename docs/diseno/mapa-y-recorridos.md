# Mapa y recorridos · S&B Colection

Propuesta de diseño para la fase 4, basada en el alcance, la guía visual y los textos aprobados. Por solicitud de la directora, el menú abre cinco pantallas separadas. Al cambiar de pantalla se muestra su contenido desde arriba y el menú indica la opción activa. El diseño deja para la fase técnica la implementación de las rutas definitivas.

## Evolución del diseño editorial

El prototipo se aprobó en tonos plomo. En la revisión de la web funcional, la directora adoptó la [paleta oficial](../branding/guia-visual.md) en oliva, marfil, arena, grafito y rojo vino. Se conservan el logo, los recorridos y las imágenes. Las imágenes de ambiente están rotuladas como ilustrativas y las fichas reservan espacio para las fotos propias.

La propuesta usa Playfair Display para títulos y nombres de producto. Sus remates y el contraste de sus trazos acompañan las letras del logo ilustrado. DM Sans se usa para descripciones, precios, navegación y botones. Georgia y Arial sirven como fuentes de respaldo si las principales no cargan.

## Pantalla de Inicio

La portada presenta las confecciones personalizadas y los arreglos en Lima. Incluye accesos al catálogo y a la cotización. Debajo, tres bloques presentan catálogo, confección y arreglos, con enlaces a sus pantallas. Un resumen de la historia enlaza al relato completo y un bloque de atención enlaza a Contacto, donde se explica la coordinación de envíos por Shalom. Las imágenes ilustrativas de Inicio se distinguen de las fotos propias del negocio.

## Pantalla de catálogo

La cabecera combina una breve presentación y una imagen de ambiente. «Ver modelos» desplaza la vista hasta las dos fichas dentro de la pantalla de Catálogo. Cada ficha tiene una imagen de buen tamaño, nombre, descripción, datos pendientes y un botón de consulta por WhatsApp que identifica el modelo. La prueba muestra referencias generadas marcadas como ilustrativas. Las fotos propias y las características confirmadas se incorporarán antes de publicar. Al final, el enlace «Ver confecciones» abre la pantalla de Servicios.

## Mapa y navegación

- **Inicio:** presentación, acceso a catálogo y cotización.
- **Catálogo:** polo básico de cuello redondo y buzo deportivo sencillo, cada uno con su ficha y consulta.
- **Servicios:** confecciones personalizadas con ejemplos, condiciones y cotización, y arreglos y composturas con consulta propia.
- **Historia:** relato aprobado de la dueña.
- **Contacto:** atención en Lima y consulta de envíos fuera de Lima.
- **Editor privado:** gestión del catálogo por la hija; fuera de la navegación pública.

En computadora, encabezado con logo legible y enlaces a las secciones, tarjetas de catálogo en dos columnas y llamadas a la acción cercanas a cada contenido. En el prototipo, celular conserva los enlaces visibles junto al logo y apila las fichas. El contenido debe ajustarse desde 360 px sin desplazamiento horizontal.

## Recorridos públicos

1. **Catálogo:** Inicio → «Ver catálogo» → comparar fichas → «Consultar por el polo» o «Consultar por el buzo» → simulación del borrador con el nombre exacto del modelo. Cada ficha reserva foto propia, precio, tallas, colores y tela; en el prototipo los datos ausentes se identifican como «Por confirmar» y la foto como pendiente. Antes de publicar, completar todos los campos con datos confirmados y fotos propias.
2. **Confección:** Inicio o menú → confección → leer ejemplos de blusas, pantalones, jeans, polos y camisas; el mínimo depende de la prenda y la dueña confirma la fecha al cotizar → «Cotizar por WhatsApp» → simulación del mensaje con campos por completar directamente en WhatsApp en la versión final.
3. **Arreglos:** menú → arreglos y composturas → leer bastas, cambios de cierre y ajustes de talla → «Consultar por un arreglo» → simulación del mensaje con prenda y arreglo.
4. **Envíos:** menú → atención y envíos → leer que se atienden pedidos en Lima y que fuera de Lima debe confirmarse por WhatsApp la posibilidad de envío por Shalom → «Escribir por WhatsApp» → simulación de consulta. No se promete cobertura ni plazo.
5. **Historia:** menú → nuestra historia → leer el relato aprobado → volver al catálogo o a atención mediante navegación visible.

## Simulación de WhatsApp

El número de atención aún no está confirmado. En el prototipo, los botones muestran un diálogo de prueba con el borrador, un aviso de que el número está pendiente y una opción para cerrar. Al contar con el número autorizado, la experiencia prevista abre WhatsApp con un borrador editable para que la persona decida cuándo enviarlo.

**Catálogo**
> Hola, quisiera consultar por el modelo [nombre exacto del modelo].

**Confección bajo pedido**
> Hola, quisiera cotizar un pedido personalizado.  
> Tipo de prenda:  
> Cantidad:  
> Tallas:  
> Fecha de entrega solicitada:

**Arreglos**
> Hola, quisiera consultar por un arreglo.  
> Prenda:  
> Arreglo que necesito:

**Atención y envíos:** la simulación indica que la persona podrá escribir su consulta en WhatsApp.

## Bosquejo del editor privado

Acceso privado para la hija, separado de los recorridos públicos. Pantalla de lista de modelos con opciones **Agregar modelo** y **Editar**. El formulario presenta nombre, foto propia, precio, tallas, colores y tipo de tela, con etiquetas claras y ayuda junto al campo cuando sea necesaria. Al agregar o editar: completar los datos → revisar campos y señalar los faltantes o errores con texto junto al campo → previsualizar la ficha tal como se verá en catálogo → volver a editar o guardar. La vista previa debe distinguirse del catálogo público. El diseño no determina todavía la herramienta, autenticación ni costos; se definirán en la fase técnica. Las fichas iniciales requieren confirmación antes de su publicación.

## Componentes y accesibilidad

- Encabezado, menú adaptable, enlaces de sección, botones descriptivos, tarjetas de producto, bloques de servicio, pie, diálogo de simulación y formulario de editor con revisión y vista previa.
- Aplicar la [paleta oficial y sus combinaciones de contraste](../branding/guia-visual.md). Mantener la proporción y el margen del logo gris aprobado.
- Estructurar con encabezados en orden, regiones identificables y enlaces comprensibles; ofrecer acceso al contenido principal. Las imágenes informativas requieren texto alternativo descriptivo y las decorativas se omiten para lectores de pantalla.
- Todos los controles deben funcionar con teclado y tacto, mostrar foco visible y tener objetivos táctiles cómodos; no depender solo del color para transmitir estados o errores. El menú comunica su estado y el diálogo recibe foco, permite cerrarse y devuelve el foco al control que lo abrió.
- Respetar ampliación de texto y adaptación a pantallas pequeñas, sin recortar contenido ni requerir desplazamiento horizontal. Comprobar contraste, lectura del logo, navegación por teclado, lector de pantalla y uso a 360 px en la revisión del prototipo.

## Insumos pendientes

Confirmar precio, tallas, colores y tipo de tela de ambos modelos, seleccionar fotos propias y confirmar el número de WhatsApp autorizado. El diseño y la simulación no sustituyen la revisión ni la aprobación de la directora.
