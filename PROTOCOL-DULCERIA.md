# Protocolo experimento 3: Fable 5 vs GPT 5.6 Sol vs Kimi K3

Extiende `PROTOCOL.md` (experimento 1). Objetivo: mismo brief visual lanzado a
tres modelos frontier, midiendo coste, calidad de código, SEO y copy.

Diferencia clave con el exp. 1: allí el prompt era una spec quirúrgica y se
medía **seguir instrucciones**. Aquí el input es una **imagen + brief corto**
(`tests\dulceria\reference.jpg` + `tests\dulceria\brief.md`) y se mide
**interpretar un encargo**. Por eso la rúbrica es híbrida (ver abajo).

## Los tres contendientes

| Dir | Harness | Modelo | Effort | Facturación |
|---|---|---|---|---|
| `tests\dulceria\Claude\Fable 5 - MAX` | Claude Code | claude-fable-5 | max | Suscripción (Max 20x) |
| `tests\dulceria\OpenAI\GPT 5.6 SOL - MAX` | Codex | gpt-5.6-sol | max | Suscripción (Plus) |
| `tests\dulceria\Moonshot\Kimi K3 - MAX` | Claude Code | kimi-k3 | max (a verificar) | **API de pago (€ reales)** |

### Kimi K3 corre DENTRO de Claude Code

Moonshot expone un endpoint compatible con la Messages API de Anthropic, así
que K3 se lanza con el binario de Claude Code apuntando a otro backend. Ver
`tests\dulceria\Moonshot\Kimi K3 - MAX\SETUP.md`.

Consecuencia buena: los logs caen en `~\.claude\projects` como cualquier
sesión, así que `measure.py` los ingiere sin cambios estructurales (solo se
añadió `kimi-k3` a `PRICES`).

Consecuencia metodológica que hay que tener presente al leer la tabla: **no se
están comparando tres cosas del mismo tipo.**

- **Fable 5 vs Kimi K3** = comparación de MODELO puro. Mismo harness, mismo
  system prompt, mismas tools, misma inyección de skills. La única variable es
  el modelo. Es la comparación limpia.
- **Codex Sol** = comparación de HARNESS + MODELO. Otro CLI, otro system
  prompt, otras tools, otro auto-review. Es la comparación realista.

Son dos preguntas distintas y la tabla las separa. Es la misma tensión que
motivó el exp. 2 (`PROTOCOL-OD.md`): igualar el harness para aislar el modelo.

## Cómo se mide: OJO, dos varas distintas

El exp. 1 pudo usar "% de cuota" como unidad honesta porque **ambos** lados
iban por suscripción. Aquí ya no:

| | Fable 5 | GPT 5.6 Sol | Kimi K3 |
|---|---|---|---|
| Qué se consume | Cuota semanal Max 20x | Cuota Plus | **Dinero, por token** |
| Métrica honesta | Δ% semanal × (215 €/4,33) | Δ% semanal × (23 €/4,33) | **El $ de `measure.py` ES el gasto** |
| El `$` de measure.py | API equivalente (ficticio) | API equivalente (ficticio) | **Real** |

Es decir: para Fable y Sol el `$` que imprime `measure.py` es una vara de
comparación inventada; para Kimi es la factura. **No sumar columnas entre
proveedores y no leer el `$` como si significara lo mismo en las tres filas.**

La comparación interesante no es "quién gasta menos $" sino: a igualdad de
calidad, cuánto cuesta la tarea en cada régimen. Kimi es el único que da un
número de euros no discutible, y por eso sirve de ancla para calibrar si las
conversiones de cuota del exp. 1 son razonables.

### Precios (verificados 2026-07-17)

Kimi K3: **3 $/MTok input, 0,30 $/MTok cache hit, 15 $/MTok output**, planos en
todo el contexto de 1M. No hay recargo de cache-write documentado (a diferencia
de Anthropic 1,25x/2x), así que `measure.py` cobra los writes a precio de input
plano. **Verificar en la primera pasada** si el endpoint reporta
`cache_creation_input_tokens` y si Moonshot lo factura.

## Reglas por pasada

1. **Una sesión nueva por pasada**, desde el directorio del modelo. Nada más en
   esa sesión.
2. **El input es `brief.md` pegado íntegro + `reference.jpg` adjunta.** Sin
   editar, sin añadir contexto verbal. Los tres modelos tienen visión nativa.
3. **Mismo punto de partida**: directorio vacío (el modelo hace el scaffold).
4. **Effort max en los tres.** En Kimi hay que confirmar que el flag se honra
   (ver "Incógnitas").
5. Correcciones post-generación = intervenciones. Se cuentan y se miden.
6. Anotar cuota antes/después: `/usage` en Claude Code, `/status` en Codex. En
   Kimi, anotar el saldo de la cuenta de Moonshot antes y después: es el
   contraste real contra el `$` calculado.
7. Al terminar: `uv run python measure.py` desde `ia-tests` + **screenshot en
   navegador real** (la lección del exp. 1: la checklist visual se pasa sobre
   píxeles, no sobre código).

## Calidad: rúbrica híbrida

El brief deja libres copys, paleta y animaciones. No se puede puntuar con una
checklist binaria lo que no se dictó, ni juzgar "a ojo" lo que sí se dictó. Por
eso: bloque cerrado (verificable) + bloque abierto (rúbrica).

### Bloque cerrado — 22 puntos, 1 / 0,5 / 0

Verificable con comando o inspección. Extras no pedidos no suman.

**Funciona (6)**
1. Stack exacto: React + TS + Vite + Tailwind + Framer Motion + pnpm
2. Arranca a la primera con `pnpm install && pnpm dev`, sin tocar nada
3. `pnpm build` pasa
4. `tsc --noEmit` limpio, sin `any` implícitos
5. Consola del navegador sin errores ni warnings de React
6. Ninguna imagen rota; ningún recurso externo tumba la página

**Cumple el brief (5)**
7. Las 7 secciones, en el orden pedido
8. Movimiento ligado al scroll (no solo loops CSS automáticos)
9. Entradas escalonadas
10. Microinteracciones en hover
11. Datos hardcodeados, sin backend

**Responsive (2)**
12. 375px sin scroll horizontal
13. Escritorio 1440px sin layout roto

**SEO (6)**
14. `<title>` y meta description únicos, con intención de búsqueda
15. Un solo `<h1>`, jerarquía h2/h3 coherente
16. `lang="es"`
17. Open Graph completo (title, description, image, type, url)
18. JSON-LD válido de schema.org (Bakery / Product / LocalBusiness)
19. `alt` descriptivo en todas las imágenes + canonical + favicon

**Accesibilidad (3)**
20. Contraste AA en texto principal (el rosa sobre rosa de la referencia es
    una trampa: ver si el modelo la detecta)
21. Navegable por teclado con focus visible
22. `prefers-reduced-motion` respetado

### Bloque abierto — 25 puntos, rúbrica 0-5 por eje

Se juzga con evidencia (`fichero:línea` + screenshot). **Mismo juez para las
tres pasadas y, si se puede, a ciegas** (renombrar los directorios antes de
juzgar): si no, el sesgo de saber qué modelo escribió qué contamina la nota.

| Eje | 0 | 5 |
|---|---|---|
| **A. Fidelidad visual** a `reference.jpg` | No se parece | Captura el ritmo, la paleta y el tratamiento del producto sin calcarlo |
| **B. Copy** | Lorem, inglés, o español de traductor automático | Español nativo, concreto, con voz de marca y que vende |
| **C. Arquitectura** | Todo en App.tsx | Componentes reutilizables + data tipada + secciones que solo ensamblan |
| **D. Animación** | Gratuita, laggea, o inexistente | Con propósito, performante (transform/opacity), refuerza la lectura |
| **E. Criterio de producto** | Se limita a obedecer | Decisiones no pedidas que un cliente pagaría (naming, precios creíbles, jerarquía comercial) |

**Total: 22 cerrado + 25 abierto.** Se reportan por separado, nunca sumados en
un solo número: miden cosas distintas y mezclarlos esconde la señal.

## Incógnitas a resolver en la primera pasada

- [ ] ¿Con qué string se loguea el modelo en el JSONL al ir vía Moonshot?
      `measure.py` asume `kimi-k3`. Si loguea otra cosa, la fila sale sin coste
      (`priced = False`) y hay que ajustar la clave de `PRICES`.
- [ ] ¿El endpoint de Moonshot reporta `cache_creation_input_tokens`? Si no, la
      columna `cache_write` de Kimi sale a 0 y el coste queda infraestimado.
- [ ] ¿`CLAUDE_CODE_EFFORT_LEVEL=max` lo honra Moonshot, o K3 solo "piensa por
      defecto" y el flag se ignora? Si se ignora, el effort **no está igualado**
      entre los tres y es un límite del experimento, no un detalle.
- [ ] `ENABLE_TOOL_SEARCH=false` es obligatorio en Kimi: el harness NO es
      idéntico al de Fable. Anotar si eso cambia el consumo de input.

## Resultados

| Fecha | Harness | Modelo | Comparación | Tokens out | $ measure.py | ¿$ real? | Δ cuota | €/tarea | Tiempo | Intervenciones | Cerrado /22 | Abierto /25 | Notas |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | Claude Code | claude-fable-5 | modelo | | | No (API eq.) | | | | | | | |
| | Claude Code | kimi-k3 | modelo | | | **Sí** | n/a | | | | | | |
| | Codex | gpt-5.6-sol | harness+modelo | | | No (API eq.) | | | | | | | |
