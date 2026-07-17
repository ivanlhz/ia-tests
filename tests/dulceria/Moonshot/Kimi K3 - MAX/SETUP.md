# Setup de la pasada: Kimi K3 vía Claude Code

Kimi K3 no tiene CLI propio en esta máquina. Moonshot expone un endpoint
compatible con la Messages API de Anthropic, así que se usa el binario de
Claude Code apuntando a su backend. Fuente:
https://platform.kimi.ai/docs/guide/claude-code-kimi

**Esto gasta dinero real** (API de pago, no suscripción). Es intencionado: es
la única fila del experimento con un € no discutible.

## Antes de lanzar

1. API key desde https://platform.kimi.ai
2. Anotar el **saldo de la cuenta de Moonshot** (el contraste contra el `$` que
   calcule `measure.py`)
3. `cd` a este directorio. La sesión entera ocurre aquí: `measure.py` filtra
   por `cwd`, así que lanzar desde otro sitio invalida la medición.

## Lanzar

La config vive en `.claude/settings.json` (en este mismo directorio), así que
**no hay que exportar nada a mano**. Claude Code no lee ficheros `.env`; el
equivalente nativo es el bloque `env` de settings, y además queda acotado a
este directorio: la config de Kimi no puede contaminar la pasada de Fable.

Reparto de ficheros, que importa porque **este repo es público**:

| Fichero | Contenido | Git |
|---|---|---|
| `.claude/settings.json` | base URL, modelo, flags. Nada secreto | **Se commitea** (es reproducibilidad) |
| `.claude/settings.local.json` | **solo la API key** | **Gitignoreado.** Nunca lo commitees |

`settings.local.json` tiene más precedencia y se fusiona sobre el compartido.

Un único paso previo:

```powershell
copy .claude\settings.local.json.example .claude\settings.local.json
# editar y poner la key de https://platform.kimi.ai
```

Y a partir de ahí, desde ESTE directorio:

```powershell
claude
```

El `cwd` es la clave de medición (`measure.py` filtra por él) y también lo que
hace que estas settings se carguen. Lanzar desde otro sitio rompe las dos cosas.

## Verificar que de verdad es Kimi

**El modo de fallo peligroso no es que falle: es que funcione.** Si
`ANTHROPIC_BASE_URL` no se aplica (typo, terminal equivocada, variable no
exportada), Claude Code NO da error: cae a la suscripción Max y sirve Fable u
Opus. Apuntas la pasada como Kimi y el dato queda envenenado sin señal alguna.

**Preguntarle al modelo no vale.** El system prompt de Claude Code dice "You
are Claude Code, Anthropic's official CLI", así que K3 contestará que es Claude
con toda sinceridad. Es la comprobación que todo el mundo hace y la única
que no prueba nada.

Tres capas, de más débil a más fuerte:

1. **`/status` antes del primer prompt.** Debe mostrar el base URL de Moonshot
   y `kimi-k3`. Es config, no prueba de quién sirvió la respuesta, pero pilla
   casi todos los errores. Si apunta a Anthropic, **aborta**.

2. **El JSONL de sesión** (fuente de verdad: es lo que reportó la API que
   respondió, y lo que lee `measure.py`). Desde `ia-tests`:

   ```
   uv run python whichmodel.py dulceria
   ```

   Si no dice `kimi-k3`, la pasada no vale. Repetir.

3. **El saldo de Moonshot.** Si bajó, respondió Moonshot. Es la única prueba
   que no depende de que nadie reporte el string correcto, y de paso calibra
   el `$` de `measure.py` contra la factura.

### Pre-flight OBLIGATORIO (cuesta céntimos)

Con settings de proyecto hay una incógnita concreta que resolver: **este
directorio es un subdirectorio del repo `ia-tests`**, y la documentación
oficial no deja claro si Claude Code carga `.claude/settings.json` desde el
cwd o solo desde la raíz del repo. Tampoco está documentada sin ambigüedad la
precedencia entre variables reales del shell y el bloque `env`. Las dos se
resuelven en 30 segundos y ninguna merece que te juegues la pasada buena.

Antes de la pasada real: copia este directorio a uno temporal FUERA del repo
(si `.claude/settings.json` solo cargara desde la raíz de un repo, hazlo `git
init`), lanza `claude`, di "hola", sal, y:

```
uv run python whichmodel.py <ese-dir-temporal>
```

- Dice `kimi-k3` -> las settings cargan desde el cwd. Adelante.
- Dice `claude-*` -> NO cargan desde aquí. Plan B: exportar las variables a
  mano en la terminal antes de `claude` (variables del proceso, **nunca**
  `setx`: persistirlas haría que tu próxima sesión de Fable pegase a Moonshot).

Anota cuál de los dos fue: es una nota metodológica del experimento, no un
detalle de fontanería.

## El prompt

`..\..\brief.md` íntegro, sin editar, con `..\..\reference.jpg` adjunta. Nada
más en la sesión.

## Después

1. Anotar saldo de Moonshot de nuevo -> **gasto real de la tarea**
2. `uv run python measure.py` desde `ia-tests`
3. Contrastar el `$` calculado contra el gasto real. Si no cuadran, el modelo
   de precios de `measure.py` está mal y hay que corregirlo (esta pasada es la
   única que permite calibrarlo: las otras dos van por cuota y no tienen
   factura contra la que contrastar).
4. Resolver las incógnitas de `PROTOCOL-DULCERIA.md`
