# Equipo y autoridad

Directora general → chat principal en función de orchestrator → especialistas por encargo. Reviewer responde con un dictamen independiente que se entrega íntegro a la directora. Tester verifica sin corregir producción. Los perfiles no son procesos permanentes.

| Perfil | Objetivo | Modelo | Esfuerzo |
|---|---|---|---|
| orchestrator | Coordinar el proyecto y solicitar aprobaciones | gpt-6.2-astra | high |
| business-analyst | Definir el negocio y requisitos verificables | gpt-6.2-sol | medium |
| brand-designer | Proponer una identidad visual y preparar recursos autorizados | gpt-6.1-terra | medium |
| ux-ui-designer | Diseñar recorridos accesibles y prototipos para cotizaciones | gpt-6.1-terra | high |
| frontend | Implementar la interfaz web aprobada | gpt-6.2-sol | medium |
| backend | Evaluar y construir servicios solo cuando estén justificados | gpt-6.2-sol | high |
| marketing-seo | Preparar contenidos comerciales y posicionamiento | gpt-6.2-sol | medium |
| tester | Verificar resultados y registrar incidencias reproducibles | gpt-6-luna | medium |
| reviewer | Auditar de forma independiente y emitir dictamen | gpt-6.2-astra | high |

El modelo del chat principal no cambia por existir un perfil orchestrator. Verificar disponibilidad antes de delegar y comunicar cualquier sustitución propuesta. Backend queda inactivo hasta justificar su necesidad.
