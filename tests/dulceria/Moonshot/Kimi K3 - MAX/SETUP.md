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

## Lanzar (PowerShell, solo esta sesión)

```powershell
$env:ANTHROPIC_BASE_URL           = "https://api.moonshot.ai/anthropic"
$env:ANTHROPIC_AUTH_TOKEN         = "<TU_API_KEY>"
$env:ANTHROPIC_MODEL              = "kimi-k3"
$env:ANTHROPIC_DEFAULT_OPUS_MODEL = "kimi-k3"
$env:ANTHROPIC_DEFAULT_SONNET_MODEL = "kimi-k3"
$env:ANTHROPIC_DEFAULT_HAIKU_MODEL  = "kimi-k3"
$env:ANTHROPIC_DEFAULT_FABLE_MODEL  = "kimi-k3"
$env:CLAUDE_CODE_SUBAGENT_MODEL     = "kimi-k3"
$env:ENABLE_TOOL_SEARCH             = "false"    # el endpoint no lo soporta
$env:CLAUDE_CODE_AUTO_COMPACT_WINDOW = "1048576" # contexto 1M de K3
$env:CLAUDE_CODE_EFFORT_LEVEL        = "max"

claude
```

Variables de entorno del proceso, NO `setx`: no queremos que la próxima sesión
de Fable arranque contra Moonshot por accidente.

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

### Pre-flight recomendado (cuesta céntimos)

Antes de la pasada real, sesión desechable en un directorio temporal (NO en
este: contaminaría el `cwd` que mide `measure.py`). Un "hola" basta. Luego
`whichmodel.py <ese-dir>`. Si dice `kimi-k3`, el entorno está bien y ya puedes
gastar la pasada buena.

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
