# S&B Colection

Sitio web para un emprendimiento de confección y arreglos de ropa en Lima, Perú. Incluye catálogo, servicios, consultas por WhatsApp, editor de catálogo y un panel local para gestionar pedidos y pagos.

## Inicio rápido

Requiere Node.js 22 o posterior. No necesita instalar dependencias externas.

```powershell
npm start
```

Abre <http://127.0.0.1:3000/> en el mismo equipo donde corre el servidor. Para detenerlo, usa `Ctrl+C` en la terminal.

El primer inicio crea la clave local del editor y el panel en `data/local/editor-key.txt`. Mantén esa carpeta fuera del control de versiones; está excluida en `.gitignore`.

## Páginas

- `/` · Inicio
- `/catalogo` · Prendas disponibles
- `/servicios` · Confección y arreglos
- `/historia` · Historia del negocio
- `/contacto` · Contacto y pasos de atención
- `/preguntas-frecuentes` · Preguntas frecuentes
- `/editor` · Edición local del catálogo
- `/admin` · Panel local de pedidos, pagos, usuarios y ajustes

## Comprobaciones

La suite automatizada existente se ejecuta con:

```powershell
npm test
```

## Documentación

- [Guía técnica del proyecto](docs/arquitectura/guia-del-proyecto.md)
- [Ejecución local y acceso al editor](docs/arquitectura/ejecucion-local.md)
- [Servidor y almacenamiento local](docs/arquitectura/backend/servidor-local.md)
- [Requisitos iniciales](docs/requerimientos/alcance-inicial.md)
- [Panel administrativo](docs/requerimientos/panel-administrativo.md)
- [Guía visual](docs/branding/guia-visual.md)
- [Seguimiento del proyecto](docs/gestion/seguimiento.md)

## Publicación

Este repositorio contiene el código fuente. El sitio se sirve localmente; no se configura aquí un despliegue público automático. Publicar el sitio requiere configurar y aprobar por separado el alojamiento y la gestión segura de datos y accesos.
