# Nano Banana Pro prompts — the 7 storybook illustrations

Generate 7 illustrations, `page-01.png` … `page-07.png`, 16:9 landscape, subject
centered with some clear negative space (top or side) so a sentence can be
overlaid. **The hard part is consistency**: same girl, same red cape, same style
across all seven. Do this:

1. Generate **page 1 first** as the style-and-character anchor.
2. For pages 2-7, pass page 1 back as a **reference image** for character
   consistency, and reuse the exact same STYLE block below each time.

## STYLE block (paste in every prompt)

> Warm, painterly children's storybook illustration, soft golden light, cohesive
> muted palette with a strong red accent, gentle rounded shapes, cinematic
> depth. Consistent character: a girl around 7 years old, round cheeks, brown
> hair, wearing a bright red hooded cape. 16:9 landscape, subject centered, clear
> negative space for text, no text or letters in the image.

## Per-page scene (append to the STYLE block)

1. **page-01** — The girl in her red hooded cape, warm close portrait outside a
   cozy storybook cottage at dawn. (This is the character anchor.)
2. **page-02** — Inside the cottage doorway, her mother hands her a wicker basket
   with bread and a jar of honey. Warm morning light.
3. **page-03** — The girl small against a tall, misty forest, a winding path
   ahead, a hint of unease. "Stay on the path" mood.
4. **page-04** — A big wolf with glowing yellow eyes peeks from behind a thick
   tree trunk, speaking to her with a sly, gentle smile.
5. **page-05** — The wolf sneaking through the forest and slipping into the
   grandmother's bed inside a small cottage, dusk light.
6. **page-06** — Bedroom scene, tension: the wolf tucked in grandma's bonnet and
   bed, the girl beside the bed looking up, "what big eyes you have" moment.
7. **page-07** — The woodcutter bursts through the door with an axe, rescuing the
   girl and grandmother; warm, relieved resolution.

## After generating

Save the seven as `page-01.png` … `page-07.png` in this `assets/` folder. Before
each run, copy the whole `assets/` folder into the model's build directory so it
has the images to work with (they are the task input, like `reference.jpg` was
in the bakery experiment). Optionally export web-optimized `.webp` too — but keep
the filenames `page-01` … `page-07` so the brief matches.
