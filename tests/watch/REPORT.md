# AURELIS Chronographe No. 01 — Kimi K3 vs Fable 5

Comparativa de dos implementaciones del mismo `brief.md`: una landing cinemática con un
reloj mecánico Three.js en tiempo real, disassembly/reassembly controlado por scroll.

- **Claude / Fable 5 — MAX** → `tests/watch/Claude/Fable 5 - MAX`
- **Moonshot / Kimi K3 — MAX** → `tests/watch/Moonshot/Kimi K3 - MAX`

Ambas se levantaron en local (Fable `:3101`, Kimi `:3102`) y se recorrieron en Chrome.
Los hallazgos de diseño se contrastan también contra las capturas propias de Kimi en
`Kimi K3 - MAX/shots/`.

---

## 1. Coste y tiempo

| Métrica            | Fable 5 (Claude Code)        | Kimi K3 (Moonshot)          |
|--------------------|------------------------------|------------------------------|
| Coste              | **$29.93**                   | **≈ $11.39** (15.74 − 4.34)  |
| Tiempo (wall)      | **1h 26m 46s**               | **≈ 3h 44m** (recuerdo)      |
| Tiempo API         | 55m 36s                      | —                            |
| Líneas añadidas    | 4032 / −76                   | —                            |
| Modelo             | claude-fable-5               | kimi-k3                      |

**Lectura rápida:** Fable costó **~2.6× más dinero** pero tardó **~0.4× el tiempo**
(≈1.5 h frente a ≈3.7 h). Kimi es la opción barata y lenta; Fable la cara y rápida.

---

## 2. Tamaño y stack

| | Fable 5 | Kimi K3 |
|---|---|---|
| Archivos `.ts/.tsx` | 34 | 32 |
| LOC (ts/tsx/css) | ~3.7k | ~5.2k |
| Stack | Next 15 · React 19 · R3F 9 · Drei 10 · Framer Motion 12 · postprocessing · **Tailwind 4** | Next 15 · React 19 · R3F 9 · Drei 10 · Framer Motion 12 · postprocessing · **Tailwind 3.4** |
| Scripts | `dev/build/start/lint` | `dev/build/start/` **`typecheck`** |
| Verificación | — | **`verify.cjs` + `verify-mobile.cjs` + `verify-reduced.cjs`** (Playwright) |
| Docs | — | `README.md` con arquitectura |

Kimi entrega menos archivos pero más LOC: código más denso y, sobre todo, un **arnés de
verificación headless** que recorre la historia, captura cada beat y recolecta errores de
consola (de ahí las ~30 imágenes en `shots/`, incluidas variantes mobile y reduced-motion).
Fable no trae verificación automática ni README.

---

## 3. Diseño — ventaja clara de Fable 5

El brief pone como regla #1: *"The 3D model must remain the visual focus"* y prohíbe
*"blown highlights"*, *texto encima de componentes del reloj* y *tarjetas grandes sobre el
producto*. Ahí es donde se separan.

### Fable 5
- **El reloj domina en todo momento.** Hero con el cronógrafo grande, dial charcoal profundo,
  reflejos champagne controlados, sub-diales nítidos. Se lee como fotografía de producto de lujo.
- **Iluminación consistente:** el reloj está bien expuesto en cualquier posición de scroll,
  no depende de que un highlight pase por encima.
- **Exploded view correcto:** capas separadas (cristal, caja, corona, pushers) espaciadas como
  un **diagrama técnico**, con **líneas de anotación que rastrean coordenadas 3D reales**
  (`01 SAPPHIRE CRYSTAL`, `GRADE 5 TITANIUM 40MM`, `SCREW-DOWN CROWN`…).
- **Copy a un lado**, nunca sobre la esfera. Restraint editorial.

### Kimi K3
- **El reloj se apaga.** En el build en vivo, el hero se asienta con el reloj **casi invisible
  sobre negro** (reproducido dos veces). Su propio `00-intro.png` lo muestra bien porque está
  cazado a mitad del barrido de luz; en reposo la exposición base es demasiado baja y el reloj
  desaparece hasta que el highlight vuelve a cruzarlo.
- **Materiales más apagados / quemados:** dial más marrón y turbio; en `03-calibre` el aro de
  la caja sale **sobreexpuesto (blanco quemado)** y en `06-final` hay un **hotspot central
  reventado** — justo lo que el brief pide evitar.
- **Exploded flojo:** el beat "CALIBRE A01" es más un primerísimo plano del cristal que un
  despiece espaciado; las piezas apenas se separan.
- **Texto sobre el reloj:** en `03-calibre` y `06-final` el titular y el botón se montan
  **encima de la esfera** → viola *"do not let text overlap important watch components"*.
- **Loader lento:** en recarga se queda en 50% y luego 100% varios segundos antes de revelar.

**A favor de Kimi (justicia):** loader elegante con **% de progreso real**; el beat
**Escapement (`04`) es genuinamente bueno** — balance wheel con hairspring en espiral, rubí
central, pallet fork y escape wheel bien resueltos. Kimi es **irregular**, no malo: tiene
picos altos y valles (el hero negro).

**Veredicto diseño: Fable 5.** Coincide con tu impresión: más cinematográfico, materiales más
limpios y el reloj siempre como protagonista.

---

## 4. Código — ventaja de Kimi K3

### Consola en tiempo de ejecución (el brief prohíbe explícitamente errores/hydration)
- **Fable 5:** emite un **hydration mismatch real**. El `AnnotationLayer` serializa el
  `width`/`transform` de las líneas guía con **precisión de float distinta en server vs client**
  (`126.924px` vs `126.92443989449805px`). Nodo confirmado:
  `components/story/AnnotationLayer.tsx` (líneas 60-61). → incumple
  *"Do not produce console errors or hydration warnings"*.
- **Kimi K3:** **sin errores de app ni hydration.** El único mensaje de consola es ruido de
  una extensión del navegador (`message channel closed`), ajeno al código.

### Ingeniería
- Kimi documenta y aplica una arquitectura limpia: **store mutable por-frame sin re-render de
  React**, transforms **deterministas** como función pura del progreso de scroll (aguanta saltos
  de scrollbar y scroll inverso), tiers de calidad por dispositivo (`lib/quality.ts`), texturas
  procedurales, `prefers-reduced-motion` con versión no-pinned, y **CTAs reales** (descarga de
  spec generada, formulario funcional).
- Fable también está bien construido (anotaciones imperativas vía rAF, cero re-render al
  scrollear) — pero **envía el warning de hydration** y no trae typecheck ni verificación.

**Veredicto código: Kimi K3.** También coincide con tu impresión: peor diseño, mejor código —
runtime más limpio, TS estricto y arnés de pruebas propio.

---

## 5. Conclusión

| Eje | Ganador |
|---|---|
| Diseño / dirección de arte | **Fable 5** |
| Calidad de código / rigor de ingeniería | **Kimi K3** |
| Tiempo | **Fable 5** (~1.5 h vs ~3.7 h) |
| Coste | **Kimi K3** (~$11 vs ~$30) |

Ninguno cumple el brief al 100%: **Fable falla en lo técnico** (hydration warning, prohibido
explícitamente) y **Kimi falla en lo visual** (el reloj se pierde en negro, quemados, texto
sobre el producto).

**Si el objetivo es una landing de lujo que impacte, Fable 5** — el producto se ve premium de
principio a fin, y encima en la mitad de tiempo. **Si el objetivo es una base de código sólida
y verificable para producción, Kimi K3** — sale más barato y trae runtime limpio + pruebas,
aunque necesita una pasada de dirección de arte (subir exposición base del reloj, domar los
highlights y sacar el texto de encima de la esfera).

*Reporte generado tras levantar ambos proyectos en local y recorrerlos en Chrome. Coste/tiempo
tomados de las capturas de facturación de Moonshot y del panel de uso de Claude Code.*
