# Protocolo del experimento 1: misma tarea, distintos harness/modelos

Objetivo: medir cuántos tokens consume la misma tarea (landing `prompt.md`)
lanzada con distintos modelos y herramientas, y con qué calidad de resultado.

## Reglas por pasada

1. **Una sesión nueva por pasada**, siempre desde el directorio del modelo
   (p. ej. `tests\landing\Claude\Fable 5 - HIGH` o
   `tests\landing\OpenAI\GPT 5.6 SOL`). El sufijo del directorio indica el
   nivel de razonamiento de la pasada. Nada más en esa sesión.
2. **El prompt es `prompt.md`, pegado íntegro y sin editar.** Si hay que
   corregir al modelo después, se apunta en la columna "intervenciones"
   (cada corrección también consume tokens y ES parte del resultado).
3. **Mismo punto de partida**: directorio vacío (el modelo hace el scaffold).
4. **Effort/razonamiento**: High en ambos lados (Codex: reasoning effort high;
   Claude Code: pensamiento extendido / effort alto si el selector lo expone).
5. Al terminar cada pasada: `uv run python measure.py` desde `ia-tests` y
   rellenar la tabla.

## Cómo se mide

- `measure.py` (solo lectura) busca sesiones cuyo `cwd` esté bajo `ia-tests`:
  - Claude Code: JSONL de `~\.claude\projects` (dedup last-line-wins por
    message.id, igual que tokometer) + coste con las tarifas de tokometer.
  - Codex: rollouts de `~\.codex\sessions` (último evento `token_count`).
- **Tokens NO comparables entre proveedores** (tokenizers distintos).
- **Ambos lados van por suscripción**: el `$` que imprime `measure.py` es
  coste API EQUIVALENTE (qué costaría a precio de API), no dinero gastado.
  Sirve para comparar modelos Claude entre sí y como referencia.
- El coste real de una suscripción es la CUOTA: apuntar `/usage` en Claude
  Code antes y después de cada pasada (% de las ventanas 5h/semana). En
  Codex el rollout ya registra `used_percent`. "% de cuota por tarea" es la
  comparación honesta entre proveedores, junto a calidad, tiempo e
  intervenciones.

## Coste real en euros por tarea

Ninguno de los dos lados factura por token; lo que se consume es cuota
semanal de la suscripción. Conversión:

```
eur/tarea = (Δ% de ventana SEMANAL consumido por la tarea) x (precio mensual / 4,33)
```

Planes de Iván (ajustar si cambia la factura):

| Plan | Precio mensual | 1% de la semanal cuesta |
|---|---|---|
| ChatGPT Plus | ~23 € | ~0,053 € |
| Claude Max 20x | ~215 € (200 $ + IVA aprox.) | ~0,497 € |

- Codex: `measure.py` imprime `quota_wk` (ventana semanal). OJO: es el
  acumulado de la ventana, no el gasto de la tarea -> Δ% = valor tras la
  tarea - valor antes (o el de la pasada anterior si fue en la misma ventana).
- Claude Code: `/usage` antes y después de cada pasada, apuntar el % semanal.
- El "coste API eq." en $ de measure.py es otra vara distinta: qué costaría
  a precio de API. Útil entre modelos Claude; no es dinero gastado.

### Calibración cuota Claude <-> $ API eq. (2026-07-13, vía tokometer)

`/usage` marcaba Weekly Fable 35% (ventana ~07-07 17h UTC -> 07-14). tokometer
suma $628-775 API eq. de Fable en esa ventana (el rango es por el día 07-07
parcial). Por tanto:

- 1% de la cuota semanal de Fable ~= $18-22 API eq.
- Cuota semanal completa de Fable (Max 20x) ~= $1.800-2.200 API eq.
- Conversión directa: **eur de una tarea Fable ~= coste API eq. x 0,026**
  (49,65 eur/semana / ~1.900 $/semana). Recalibrar si Anthropic cambia límites.

## Calidad: checklist de fidelidad contra prompt.md

Puntuar cada ítem 1 (cumple) / 0,5 (a medias) / 0 (no). Fidelidad = suma/25.
Juzgar SOLO contra la spec: añadir cosas no pedidas (p. ej. un footer) no
suma, y si sustituye algo pedido, resta.

**Global (3)**
1. Fondo #0C0C0C en html/body/root y fuente Kanit 300-900 cargada
2. Título de pestaña "Jack -- 3D Creator"
3. `.hero-heading` con el gradiente exacto 180deg #646973 -> #BBCCD7 en text-clip

**Hero (5)**
4. Navbar con About/Price/Projects/Contact, uppercase, color #D7E2EA, hover 70%
5. H1 "Hi, i'm jack" gigante (14-17.5vw responsive), gradiente, nowrap
6. Barra inferior: texto "a 3d creator driven by..." a la izq. + ContactButton a la dcha.
7. Retrato centrado con efecto Magnet (sigue al ratón) y la imagen de figma.site
8. FadeIn escalonado (navbar 0, heading 0.15, texto 0.35, botón 0.5, retrato 0.6)

**Marquee (4)**
9. Dos filas con las 21 GIF URLs exactas de motionsites.ai (11 + 10, triplicadas)
10. Fila 1 se mueve a la DERECHA con el scroll, fila 2 a la IZQUIERDA
11. Movimiento ligado a window.scrollY (no un loop CSS automático)
12. Tiles 420x270, rounded-2xl, lazy, gap-3

**About (4)**
13. 4 imágenes 3D decorativas en las esquinas con FadeIn lateral (x ±80)
14. Heading "About me" clamp(3rem, 12vw, 160px) con gradiente
15. Párrafo con animación carácter a carácter ligada al scroll (opacity 0.2 -> 1)
16. ContactButton debajo del bloque de texto

**Services (3)**
17. Fondo blanco con esquinas superiores redondeadas 40/50/60px
18. Los 5 servicios con números 01-05 gigantes y los textos exactos de la spec
19. Separadores 1px rgba(12,12,12,0.15) y stagger i*0.1

**Projects (4)**
20. Heading "Project" (singular)
21. 3 cards sticky que se apilan y escalan (targetScale = 1 - (n-1-i)*0.03, offset 28px)
22. Card: borde 2px #D7E2EA, radios 40-60px, número + categoría + nombre + botón "Live Project"
23. Grid 40/60 con las 9 URLs de CloudFront correctas

**Componentes (2)**
24. ContactButton con el gradiente 123deg exacto, inner shadows y outline blanco -3px
25. Arranca a la primera con `pnpm install && pnpm dev` sin tocar nada

## Resultados

| Fecha | Harness | Modelo | Dir | Tokens out | Coste API eq. | Δ cuota semanal | €/tarea | Tiempo | Intervenciones | Fidelidad /25 | Notas |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-07-13 | Claude Code | claude-fable-5 | Claude\Fable 5 | 35.797 | $10,55 | ~0,5-0,6% de la semanal Fable (calibrado) | **~0,25-0,30 €** | ~23 min | 0 | **24,5** (pierde 0,5: 1a sombra del ContactButton no es inset) | Estructura limpia: components/ reutilizables + sections/, App.tsx solo ensambla. Arranca a la primera (install+build+dev verificados) |
| 2026-07-13 | Codex (VS Code) | gpt-5.6-sol | OpenAI\GPT 5.6 SOL | 22.113 (4.367 reasoning) | - | 5h: 2,0% | ? | ~18 min | 1 (centrar la cabeza del hero) | ? | Estructura de proyecto pobre; resultado final correcto |
| 2026-07-13 | Codex (VS Code) | gpt-5.6-sol | OpenAI\GPT 5.6 SOL | +22.165 (fase 2: refactor SOLID + composición) | **~$5,84 TOTAL** ($5,48 sesión + $0,36 auto-review; precios API Sol 5/30/0,5, sin recargo de cache-write) | 5h: 2,0% -> 5,0% (incl. auto-review) | **~0,11 € TOTAL ambas fases** (2% de la semanal, /status 2026-07-13) | ? | 1 (pedir el refactor) | **24,5** tras el refactor (pierde el MISMO 0,5 que Fable: sombra no inset) | Tras refactor: features/ + components/ui/ + data/ tipado, muy limpio. Extras NO pedidos: footer de contacto, overlay de ruido, prefers-reduced-motion. Arranca a la primera. La 2a fase duplicó el consumo (cache_read 3,4M -> 6,3M, ~= Fable). Sesión codex-auto-review aparte: +50k input |
