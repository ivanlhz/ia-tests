# Protocolo experimento 2: varios modelos vía Open Design

Extiende `PROTOCOL.md` (experimento 1). Objetivo: misma spec de diseño lanzada
a varios modelos a través de Open Design (`2026\tools\open-design`), midiendo
coste real (€ de cuota), coste API equivalente y calidad del artefacto.

## Por qué Open Design iguala la vara

OD no llama a ninguna API: delega el loop entero en el CLI instalado (Claude
Code, Codex, Gemini CLI, OpenCode...). Compone el prompt (skill + design system
+ prompt del usuario) y lanza el CLI con cwd en `.od\projects\<id>`. Eso
significa dos cosas:

1. **Todos los modelos reciben el mismo harness de diseño** (misma skill, mismo
   design system, mismo prompt compuesto). Menos variables que en el exp. 1.
2. **La medición ya existe**: cada CLI escribe sus logs de siempre, así que la
   infra del experimento 1 sirve casi tal cual.

CLIs detectados en esta máquina (2026-07-14): `claude`, `codex`, `gemini`,
`opencode`. No instalados: cursor-agent, qwen, copilot.

## Cómo se mide cada lado

| CLI | Tokens / API eq | Cuota (€ reales) |
|---|---|---|
| Claude Code (Fable 5, Opus, Sonnet 5) | JSONL en `~\.claude\projects` con cwd bajo `.od\projects\<id>`; tokometer ya los ingiere (source claudecode). `measure.py` necesita un flag `--cwd-prefix` (hoy filtra solo cwd bajo `ia-tests`) | `/usage` antes y después de cada pasada (Δ% semanal × 215 €/4,33) |
| Codex (Sol, Terra, Luna) | Rollouts en `~\.codex\sessions` (último `token_count`), igual que exp. 1 | `/status` antes/después (los rollouts no siempre traen `quota_wk`) |
| OpenCode | SQLite `opencode.db`, tabla `message` (tokens, cost, modelID). Lector pendiente (idea ya validada en tokometer) | Según el proveedor que tenga configurado; anotar |
| Gemini CLI | A INVESTIGAR: formato de logs sin confirmar | Si va por free tier el € es 0, pero hay cuota diaria: anotar límites alcanzados |

OJO comparabilidad:
- Tokens NUNCA comparables entre proveedores (tokenizers distintos). La unidad
  honesta sigue siendo € de cuota por tarea + calidad + tiempo + intervenciones.
- La estrategia de inyección de skill difiere por adapter (nativa en Claude
  Code, prompt-injection en Gemini/OpenCode): el coste de esa inyección es
  parte del harness, no del modelo. Anotar tokens de entrada por separado.
- El auto-review de Codex corre como sesión aparte y también consume (exp. 1).

Los artefactos y evidencias de este experimento viven en `tests\open-design\`
(un subdirectorio por agente/modelo, como en `tests\landing\`).

## Reglas por pasada

1. **Un proyecto OD nuevo por pasada** (nada de reusar proyectos: el cwd es la
   clave de medición y una sesión previa contamina contexto y coste).
2. **Misma terna en todas las pasadas**: skill + design system + prompt,
   congelados antes de empezar. Cambiar solo el agente/modelo en Settings.
3. Anotar cuota antes y después de CADA pasada (`/usage`, `/status`).
4. Correcciones post-generación cuentan como intervenciones y se miden.
5. Al terminar: guardar el artefacto (`Save to disk` → `.od\artifacts\...`) y
   capturar screenshot en navegador real (la checklist visual se pasa sobre
   píxeles, no solo sobre código; lección del exp. 1).

## Calidad

Checklist de N puntos derivada del prompt congelado, igual que el exp. 1:
extras no pedidos no suman; evaluación con evidencia (fichero:línea +
screenshot). Definir la checklist ANTES de la primera pasada.

## Pendiente antes de la primera pasada

- [ ] Congelar prompt + skill + design system (propuesta: `saas-landing` +
      un design system fijo, p. ej. Neutral Modern).
- [ ] Derivar checklist de fidelidad del prompt.
- [ ] `measure.py`: añadir `--cwd-prefix` para filtrar sesiones bajo
      `tools\open-design\.od\projects`.
- [ ] Investigar logs de Gemini CLI y lector de `opencode.db`.
- [ ] Verificar en Settings de OD qué modelos expone cada adapter
      (Claude Code y Codex listan modelos dinámicamente).

## Resultados

| Fecha | Agente CLI | Modelo | Proyecto OD | Coste API eq. | Δ cuota | €/tarea | Tiempo | Intervenciones | Fidelidad | Notas |
|---|---|---|---|---|---|---|---|---|---|---|
