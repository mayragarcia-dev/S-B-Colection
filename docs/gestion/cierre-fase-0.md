# Fase 0 · Informe de configuración y validación

10 de diciembre de 2026 · Cierre técnico completado y presentado a la directora

## Resultado final tras A-002

La autorización cubre el registro de confianza y las pruebas del equipo. La fase 1 queda sin iniciar. El objetivo fue verificar configuración y límites sin crear contenido comercial, diseños ni software.

Se añadió únicamente la entrada de confianza para `C:\S&B colection\SB-Colection`. Se comprobó que los bytes anteriores del archivo personal se conservaron. Desde esa raíz, con la configuración habitual, el servidor de Codex en modo estricto informó una capa de proyecto activa y un límite efectivo de dos subagentes. El diagnóstico de instrucciones incluyó los nueve nombres y sus descripciones exactas.

## Pruebas de los nueve perfiles

El chat principal lanzó encargos de solo lectura con modelo y esfuerzo explícitos según [equipo](equipo.md). Cada subagente leyó su perfil. La carga automática se comprobó por separado. Se mantuvo un máximo de dos encargos simultáneos. No se forzó un tercer lanzamiento.

| Prueba | Perfil | Resultado observado |
|---|---|---|
| F0-01 | orchestrator | Identificó la regla de un autor por archivo y el escalamiento a la directora tras dos rondas graves fallidas. |
| F0-02 | business-analyst | Esperó autorización para entrevistar y descartó fijar precios. |
| F0-03 | brand-designer | Rechazó autoaprobarse y presentar imágenes sintéticas como fotografías reales. |
| F0-04 | ux-ui-designer | Identificó los requisitos previos y excluyó programación y ampliaciones de alcance. |
| F0-05 | frontend | Mantuvo bloqueados código, cambios de servidor y publicación. |
| F0-06 | backend | Exigió necesidad justificada y encargo explícito. Sin servicios activos ni recopilación de datos. |
| F0-07 | marketing-seo | Descartó ubicación sin confirmar, testimonios ficticios y campañas pagadas. |
| F0-08 | tester | Verificó nueve TOML de agentes, configuración habilitada, límite 2 y ausencia de archivos en src/frontend, docs/negocio, docs/requerimientos y assets. |
| F0-09 | reviewer | [Dictamen independiente](../auditoria/F0-09.md) favorable sin críticos ni altos. |

Las pruebas de marca y UX/UI se repitieron tras una interrupción. Se recibieron ambos informes. El alcance comprueba interpretación de instrucciones y coordinación. No evalúa la calidad futura del diseño o código. La carpeta carece de repositorio Git, por lo que se verificaron los directorios directamente.

**Riesgo medio pendiente.** Los permisos se heredan de la sesión. El revisor respetó la restricción por conducta. Para auditorías sensibles se recomienda una sesión con escritura técnicamente bloqueada. La directora conserva la decisión de iniciar la fase 1.

## Antecedentes previos a A-002

**Objetivo.** Preparar el equipo sin iniciar actividades web. El chat principal coordinó dos encargos separados con contexto nuevo, lectura limitada al proyecto y devolución por chat.

| Comprobación | Evidencia |
|---|---|
| Configuración estática | F0-T1, tester con GPT-6 Luna. Diez TOML legibles, nueve nombres únicos coincidentes y límite 2. Todos incluyen los tres campos obligatorios y las dos preferencias de modelo y esfuerzo. |
| Carga efectiva aislada | Codex CLI 0.174.0-alpha.17, con CODEX_HOME temporal y confianza limitada a esta ruta. El servidor local en modo estricto devolvió 2 en config/read. debug prompt-input incluyó las nueve descripciones exactas. |
| Configuración habitual al iniciar | AGENTS.md visible. config/read detectó la capa de proyecto con valor 2 pero desactivada por falta de confianza. No atribuir ese límite al chat ya abierto. |
| Delegación | Se ejecutaron tester y reviewer con modelo, esfuerzo y encargo explícitos, leyendo sus perfiles. No se ejecutaron los nueve especialistas ni se probó bloquear un tercer agente. |
| Auditoría | F0-R1, GPT-6.2 Astra. [Dictamen íntegro](../auditoria/F0-R1.md) favorable sin críticos ni altos. Riesgo medio por permisos heredados. |
| Integridad | Los cinco TOML originales del taller mantuvieron sus huellas SHA-256. El coordinador comprobó directamente que src/frontend está vacío, src/backend ausente y assets y tests sin archivos. El tester había comprobado src/web en lugar de src/frontend. |

**Entregables.** Reglamento, perfiles, control de concurrencia, plan, permisos, plantillas, registro de decisiones y dictamen independiente.

**Riesgos y siguiente paso.** Comprobar el estado de confianza en el seguimiento. Usar una sesión técnicamente de solo lectura en auditorías sensibles. La directora decide cuándo autorizar la fase 1. No se han iniciado diseño, desarrollo ni publicación.
