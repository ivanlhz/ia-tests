# ia-tests: banco de pruebas de modelos IA sobre tareas reales

Misma tarea, mismo prompt congelado, distintos modelos con su agente nativo.
Se mide lo que casi nadie mide: **coste real por tarea (€ de cuota de
suscripción)**, coste API equivalente y fidelidad a la spec, con evidencia y
metodología reproducible.

Artículo con el análisis completo del experimento 1:
[Fable 5 vs GPT-5.6: medí el coste real de la misma tarea](https://ivanlopezdev.es/blog/claude-vs-gpt-coste-real).

## Resultados hasta ahora

**Experimento 1 (2026-07-13)**: landing completa desde spec, Claude Fable 5
(Claude Code) vs GPT-5.6 Sol (Codex).

| | Fable 5 | GPT-5.6 Sol |
|---|---|---|
| Fidelidad a la spec | 24,5 / 25 | 24,5 / 25 |
| Correcciones | 0 | 2 |
| Coste API equivalente | $10,55 | ~$5,84 |
| Coste real de cuota | ~0,25-0,30 € | ~0,11 € |

Hallazgo central: a calidad igualada, el consumo converge. Las tarifas de API
sugieren ~10x de diferencia; medido de punta a punta fue 1,8x. Tabla completa,
reglas y calibración cuota-dólares en [`PROTOCOL.md`](PROTOCOL.md).

## Estructura

```
PROTOCOL.md               Reglas del experimento 1 + checklist + resultados
PROTOCOL-OD.md            Protocolo del experimento 2 (vía Open Design)
PROTOCOL-DULCERIA.md      Protocolo del experimento 3 (Fable 5 vs Sol vs Kimi K3)
measure.py                Medición read-only desde los logs de Claude Code y Codex
tests/landing/prompt.md   La spec congelada del exp. 1 (se pega íntegra, sin editar)
tests/landing/Claude/     Código generado por cada modelo de Anthropic
tests/landing/OpenAI/     Código generado por cada modelo de OpenAI
tests/dulceria/           Exp. 3: brief.md + reference.jpg congelados y un dir por modelo
```

Cada experimento vive en su directorio bajo `tests/`; el del experimento 2
(Open Design) tendrá el suyo con la misma estructura.

El código de cada directorio es EXACTAMENTE lo que entregó el modelo, sin
retoques posteriores: es la evidencia del experimento.

## Cómo se mide

1. Sesión nueva por pasada, directorio vacío, razonamiento en high.
2. Cuota anotada antes y después (`/usage` en Claude Code, `/status` en Codex).
3. `uv run python measure.py`: lee los JSONL de sesión de Claude Code y los
   rollouts de Codex (solo lectura), deduplica por mensaje y aplica tarifas
   públicas de API. Los tokens NO son comparables entre proveedores
   (tokenizers distintos); la unidad honesta es € de cuota por tarea.
4. Fidelidad contra checklist derivada de la spec, con evidencia fichero a
   fichero. Los extras no pedidos no suman.

Conversión de cuota a euros:

```
€/tarea = (Δ% de ventana semanal consumido) × (precio mensual / 4,33)
```

## Límites (leer antes de citar esto)

- Cada experimento es n=1: una tarea, una pasada por modelo, un día concreto.
- Experimento 1: solo frontend. Otras cargas pueden repartir distinto.
- Los logs de Codex no separan cache writes: su coste API equivalente está
  ligeramente subestimado.
- Modelos, precios y límites de cuota cambian; los números tienen fecha.
- "€ de cuota por tarea" solo es la unidad honesta mientras TODOS los lados van
  por suscripción. En el experimento 3 entra Kimi K3, que factura por token: su
  € es real y el de los otros dos es una conversión. No son la misma vara.

## Próximo: experimento 2 (Open Design)

Misma spec lanzada a varios modelos a través de
[Open Design](https://github.com/nexu-io/open-design), que delega en los
CLIs instalados (Claude Code, Codex, Gemini CLI, OpenCode) y compone el mismo
harness de diseño para todos. Protocolo en [`PROTOCOL-OD.md`](PROTOCOL-OD.md);
los resultados se irán añadiendo aquí y al artículo.

## Próximo: experimento 3 (Fable 5 vs GPT-5.6 Sol vs Kimi K3)

Landing de dulcería a partir de **una imagen de referencia + un brief corto**,
no de una spec quirúrgica: el exp. 1 medía seguir instrucciones, este mide
interpretar un encargo. Se evalúa código, SEO, copy y animación con rúbrica
híbrida (bloque cerrado verificable + bloque abierto juzgado a ciegas).

Dos novedades metodológicas:

- **Kimi K3 corre dentro de Claude Code** (endpoint compatible con la Messages
  API de Anthropic), así que Fable vs K3 aísla el modelo con harness idéntico,
  mientras que Codex sigue midiendo harness + modelo. Son dos preguntas
  distintas y la tabla las separa.
- **Kimi factura por token**, así que por primera vez hay un € que no es una
  conversión. Sirve de ancla para contrastar las calibraciones de cuota.

Protocolo en [`PROTOCOL-DULCERIA.md`](PROTOCOL-DULCERIA.md).

## Autor

Iván López Hdez · [ivanlopezdev.es](https://ivanlopezdev.es) ·
[@ivanlopezdev en Threads](https://www.threads.net/@ivanlopezdev)
