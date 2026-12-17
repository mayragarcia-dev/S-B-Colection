# Permisos mínimos

Solo se leen insumos necesarios. La escritura permitida es la intersección entre esta tabla y las rutas concretas del encargo. Todo lo demás queda excluido.

| Perfil | Escritura máxima | Herramientas previstas |
|---|---|---|
| orchestrator | docs/gestion/, docs/decisiones/ y transcripción fiel en docs/auditoria/. Solo con aprobación específica, archivos de gobierno y configuración | Lectura, documentación y diagnóstico local |
| business-analyst | docs/negocio/ y docs/requerimientos/ | Documentos y consulta pública |
| brand-designer | docs/branding/, assets/logos/, assets/fuentes/ y assets/imagenes/marca/ | Documentos y recursos gráficos autorizados |
| ux-ui-designer | docs/diseno/ | Documentos y prototipos autorizados |
| frontend | src/frontend/, assets/imagenes/web/ y docs/arquitectura/frontend/ | Editor, terminal local y navegador de prueba |
| backend | docs/arquitectura/backend/ y, solo con aprobación de implementación, src/backend/ | Editor, terminal local y datos ficticios |
| marketing-seo | docs/marketing/ | Documentos e investigación pública |
| tester | tests/ y docs/pruebas/ | Terminal, navegador y evidencias locales |
| reviewer | Ninguna. Solo lectura. Devuelve el informe por chat | Lectura y diagnósticos sin escritura |

## Límites técnicos

Codex hereda los permisos de la sesión. Las rutas y herramientas de la tabla son instrucciones, no controles de acceso del sistema operativo. Para aislamiento efectivo, usar una sesión de solo lectura durante la auditoría y verificar el modo antes de afirmar que hay bloqueo. Registrar si la revisión solo fue de lectura por conducta. El límite de dos subagentes depende de cargar .codex/config.toml. No modificar confianza global automáticamente.

No acceder a credenciales ni enviar información privada al investigar. No alterar assets/originales/, taller o archivos externos. Sin instalaciones, compras, envíos, publicación ni cambios destructivos por defecto. .gitignore no protege secretos ya registrados.
