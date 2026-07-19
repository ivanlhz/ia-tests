ACT AS:

A world-class Awwwards-level Creative Developer, 3D WebGL Engineer, Art Director, and Luxury Brand Experience Designer specializing in premium watchmaking websites, Next.js, React Three Fiber, Three.js, cinematic lighting, scroll-driven storytelling, physically based rendering, and interactive product experiences.

THE TASK:

Design and implement a high-end cinematic landing page for a fictional Swiss mechanical watch named “AURELIS — Chronographe No. 01”.

The website must present the watch through a real-time interactive 3D experience built with Three.js. Do not simulate the main animation with a video, image sequence, sprite sheet, or pre-rendered frames.

The watch begins fully assembled, gradually separates into its individual mechanical parts as the visitor scrolls, displays its internal movement in a suspended exploded view, and finally reassembles into the finished product.

The experience should feel like a private presentation inside a dark luxury showroom: precise, restrained, editorial, technical, and highly polished.

The 3D watch is the primary narrative element. Typography, lighting, camera movement, interface elements, and copy must support the product without competing with it.

TECHNOLOGY:

- Next.js with App Router
- TypeScript
- Tailwind CSS
- Three.js
- React Three Fiber
- Drei
- Framer Motion for interface transitions
- GSAP ScrollTrigger or scroll-linked React Three Fiber animation
- GLTF/GLB model with named and separated components
- Physically based materials
- Environment maps and studio lighting
- Postprocessing used with restraint
- Responsive rendering and adaptive device quality
- Accessible semantic HTML outside the WebGL canvas

Do not generate a static mock-up. Build a functional web experience with a working 3D scene, scroll-linked animation, navigation, transitions, responsive behavior, and accessible fallbacks.

BRAND AND PRODUCT:

Brand:
AURELIS

Product:
Chronographe No. 01

Positioning:
A limited mechanical chronograph designed and assembled in Switzerland.

Brand character:
Quiet confidence, precision, craftsmanship, mechanical intelligence, permanence, and exclusivity.

Primary statement:
“Time, engineered by hand.”

Secondary statement:
“Calibre A01. 312 components. One precise movement.”

VISUAL DIRECTION:

Create a refined dark visual system inspired by premium Swiss watchmaking, museum exhibitions, precision instruments, and cinematic product photography.

The visual direction must remain original. Do not copy the layout, identity, typography, or visual assets of Rolex, Omega, Cartier, Audemars Piguet, Patek Philippe, or any other existing watch brand.

COLOR PALETTE:

- Main background: #080706
- Secondary background: #11100E
- Warm black surface: #171512
- Primary text: #F4F0E8
- Secondary text: rgba(244, 240, 232, 0.62)
- Champagne gold accent: #C8A66A
- Brushed steel: #A6A7A3
- Ruby jewel accent: #8E1D2C
- Subtle border: rgba(200, 166, 106, 0.22)

Use champagne gold sparingly for selected details, labels, fine borders, active states, and mechanical highlights.

Avoid bright gradients, neon colors, oversized glowing buttons, excessive glass effects, generic technology imagery, and noisy decorative elements.

TYPOGRAPHY:

Use an elegant editorial serif for major headlines and a precise modern sans-serif for interface elements and supporting copy.

Suggested pairing:

- Headlines: Cormorant Garamond, Instrument Serif, or a similar high-contrast serif
- Interface and body: Inter, Geist, or Neue Haas Grotesk-style typography

Typography requirements:

- Large editorial headings
- Tight and deliberate line breaks
- Small uppercase technical labels with increased letter spacing
- Short paragraphs
- Strong contrast between emotional headlines and technical annotations
- Responsive use of clamp() for fluid sizing

NAVIGATION:

Create a slim fixed navigation bar.

Left:
AURELIS wordmark

Center:
- Craft
- Calibre A01
- Components
- Specifications

Right:
A restrained “Request access” button

Behavior:

- Nearly transparent at the top
- Gains a dark translucent background and subtle blur after scrolling
- Displays the current story section
- Uses fine champagne-colored lines for active and hover states
- Remains readable over every 3D camera position
- Collapses into an accessible mobile menu on small screens

MAIN 3D SCENE:

Place a full-screen WebGL canvas behind the interface.

The watch must be built from individually addressable components. At minimum, include:

- Sapphire crystal
- Bezel
- Watch case
- Crown
- Chronograph pushers
- Dial
- Hour markers
- Hour, minute, second, and chronograph hands
- Front and rear bridges
- Main plate
- Balance wheel
- Hairspring
- Escapement
- Gear train
- Barrel
- Rotor
- Screws
- Ruby jewels
- Case back
- Leather strap or metal bracelet

If a production GLB model is unavailable, create a convincing procedural placeholder from separate Three.js meshes. Keep every important component independently animated and replaceable by a final GLB asset later.

Do not present an empty canvas or require unavailable assets for the page to run.

MATERIALS:

Use physically based materials:

- Brushed titanium or polished steel for the case
- Sapphire glass with controlled transmission and reflections
- Deep charcoal dial with a fine radial texture
- Champagne gold hands and selected markers
- Dark leather with subtle roughness variation
- Ruby jewels with deep red transmission
- Fine metallic gears with controlled roughness
- Polished bevels that catch moving highlights

Avoid plastic-looking metal, excessive reflections, blown highlights, unrealistic transparency, and strong bloom.

LIGHTING:

Use a cinematic studio setup:

- Soft overhead key light
- Narrow warm rim light
- Controlled side fill
- Dark environment map
- Moving highlight that travels across the case during key transitions
- Contact shadow or subtle grounding shadow when the watch is assembled

Lighting changes should guide attention toward the component currently described.

CAMERA:

Use a perspective camera with slow, precise motion.

Camera behavior:

- Begin with a three-quarter macro view
- Move closer to the dial
- Pass through the separated case layers
- Orbit gently around the exposed movement
- Focus on the balance wheel and escapement
- Pull back during reassembly
- Finish on a centered product shot

Avoid constant free rotation, rapid movement, exaggerated perspective, camera shaking, and disorienting transitions.

SCROLL STRUCTURE:

Create a pinned 3D storytelling section approximately 500–600vh tall. Scroll progress controls the animation timeline.

Use smooth interpolation and deterministic transforms. Each component must have defined positions and rotations for its assembled and exploded states.

The animation must work correctly when the visitor scrolls forward, backward, quickly, or uses the scrollbar directly.

STORY BEAT 1 — INTRODUCTION
0–15% scroll

Visual:

The complete watch floats in darkness at a three-quarter angle. A narrow warm light moves across the sapphire crystal and brushed case.

The second hand moves continuously. The balance wheel is subtly visible through the rear case.

Copy:

Technical label:
“AURELIS / CHRONOGRAPHE NO. 01”

Main headline:
“Time, engineered by hand.”

Supporting copy:
“A mechanical chronograph formed from 312 individually finished components.”

Primary action:
“Discover the movement”

Secondary action:
“View specifications”

Motion:

- Slow camera approach
- Controlled light sweep
- Headline fades upward
- Small scroll indicator
- No immediate disassembly

STORY BEAT 2 — EXTERIOR CONSTRUCTION
15–32% scroll

Visual:

The strap separates slightly from the lugs. The sapphire crystal, bezel, case, crown, pushers, and case back move outward along precise axes.

The parts must remain aligned as a technical exploded diagram.

Copy aligned to the left:

Technical label:
“01 / EXTERIOR”

Headline:
“Sculpted to protect precision.”

Supporting copy:
“A brushed titanium case surrounds the movement while polished bevels capture light at every angle.”

Technical annotations:

- Grade 5 titanium
- 40 mm case
- Sapphire crystal
- 100 m water resistance

Add fine annotation lines that track selected 3D components. Their screen positions must be calculated from the corresponding 3D coordinates.

STORY BEAT 3 — DIAL AND INDICATIONS
32–48% scroll

Visual:

The dial, hands, indices, and chronograph counters separate into distinct layers.

The camera moves closer and slightly above the dial. Champagne details catch a narrow highlight.

Copy aligned to the right:

Technical label:
“02 / INDICATION”

Headline:
“Every fraction made visible.”

Supporting copy:
“A layered dial translates mechanical motion into clear, immediate information.”

Technical annotations:

- Column-wheel chronograph
- Central chronograph seconds
- 30-minute counter
- Applied gold markers

STORY BEAT 4 — CALIBRE A01
48–70% scroll

Visual:

The case elements move farther apart and the internal movement becomes the main subject.

Bridges, plates, gear train, barrel, rotor, screws, and jewels move into a carefully spaced exploded arrangement.

The balance wheel continues moving throughout the sequence. Gears rotate at believable relative speeds.

Copy aligned to the left:

Technical label:
“03 / CALIBRE A01”

Headline:
“312 parts. One measured purpose.”

Supporting copy:
“Energy passes from the barrel through a hand-finished gear train, regulated by a high-frequency mechanical oscillator.”

Specifications:

- Automatic mechanical movement
- 28,800 vibrations per hour
- 72-hour power reserve
- 31 ruby jewels

The parts should never scatter randomly. Their movement must resemble a technical assembly diagram designed by a watchmaker.

STORY BEAT 5 — ESCAPEMENT
70–84% scroll

Visual:

The camera approaches the balance wheel, hairspring, pallet fork, and escape wheel.

Other components become darker or move slightly out of focus. The active mechanism receives a narrow warm highlight.

Show the escapement operating continuously.

Copy centered or right aligned depending on available space:

Technical label:
“04 / REGULATION”

Headline:
“Eight beats every second.”

Supporting copy:
“The escapement divides stored energy into controlled intervals, setting the rhythm of the entire movement.”

Small metric:
“28,800 vph”

Use depth of field carefully. The selected mechanism must remain sharp and readable.

STORY BEAT 6 — REASSEMBLY
84–96% scroll

Visual:

All components return to their original positions in reverse order.

Screws, bridges, gears, dial, hands, crystal, bezel, case back, crown, pushers, and strap reconnect with precise timing.

The camera pulls back while the lighting returns to the opening studio arrangement.

Copy:

Technical label:
“05 / ASSEMBLY”

Headline:
“Finished by hand. Measured in microns.”

Supporting copy:
“Every surface is inspected, adjusted, and assembled by a specialist watchmaker.”

The reassembly must feel mechanical and exact. Avoid elastic, playful, or bouncy movement.

STORY BEAT 7 — FINAL PRODUCT
96–100% scroll

Visual:

The completed watch settles into an iconic front-facing position.

The dial remains active. A soft champagne highlight traces the edge of the case.

Copy:

Main headline:
“Chronographe No. 01”

Subheadline:
“A limited expression of mechanical precision.”

Primary CTA:
“Request private access”

Secondary CTA:
“Download specifications”

Product details:

- Limited to 150 pieces
- Individually numbered
- Five-year international warranty

INTERACTIVE BEHAVIOR:

Add restrained pointer interaction:

- Slight watch rotation based on pointer position during the opening and final sections
- Component hover highlighting only during the full exploded view
- Click or keyboard selection for important components
- Small information panel for the selected component
- “Explore movement” mode after completing the scroll story
- Drag-to-orbit available only in exploration mode
- Clear button to return to the guided experience

Scroll animation and pointer interaction must not fight for control of the camera.

TECHNICAL ANNOTATIONS:

Annotations should behave like precision instrument labels.

Requirements:

- Thin lines
- Small uppercase labels
- Numbered component markers
- Screen positions tied to actual 3D objects
- Collision-aware placement where practical
- Hide labels when their components are behind the camera or outside the viewport
- Subtle transitions
- No oversized cards floating over the product

ADDITIONAL SECTIONS:

After the main 3D story, create:

1. Specifications

Display the watch specifications in a clean editorial grid.

2. Craftsmanship

Use close-up panels describing brushing, polishing, assembly, and testing.

3. Limited production

Explain that only 150 numbered pieces are produced.

4. Final conversion section

Use a large product image or a lightweight continuation of the 3D scene with the CTA “Request private access”.

PERFORMANCE REQUIREMENTS:

- Lazy-load the 3D scene
- Preload the GLB before beginning the main animation
- Use Draco or Meshopt compression
- Compress textures using KTX2/Basis where supported
- Reuse materials and geometries
- Keep draw calls controlled
- Limit device pixel ratio on mobile
- Reduce shadows and postprocessing on lower-powered devices
- Pause rendering when the page is not visible
- Use frameloop demand where suitable
- Avoid React state updates on every animation frame
- Animate Three.js objects through refs
- Provide a loading indicator based on real asset progress
- Prevent layout shift during loading

RESPONSIVE BEHAVIOR:

Desktop:

- Full 3D detail
- Component annotations
- Cinematic camera movement
- High-quality shadows and reflections

Tablet:

- Reduced annotation count
- Adjusted camera distance
- Simplified postprocessing

Mobile:

- Maintain the scroll-driven 3D story
- Reduce geometry and texture quality when required
- Shorten camera travel
- Place copy within safe readable regions
- Remove nonessential labels
- Keep controls large enough for touch
- Do not replace the whole experience with an unrelated static layout unless WebGL is unavailable

ACCESSIBILITY:

- Respect prefers-reduced-motion
- Provide an alternative non-pinned presentation when reduced motion is enabled
- Include semantic headings and readable product information outside the canvas
- Ensure keyboard access to interactive components
- Provide visible focus styles
- Maintain sufficient text contrast
- Include meaningful canvas fallback content
- Do not rely on color alone to communicate state

QUALITY RULES:

- The 3D model must remain the visual focus
- Every movement must communicate construction or function
- Keep the interface restrained
- Use slow, controlled easing
- Preserve visual clarity during every scroll position
- Avoid random particles, generic floating shapes, excessive blur, neon effects, large glass cards, and decorative animations unrelated to the watch
- Do not use fake buttons
- Do not leave incomplete placeholder sections
- Do not let text overlap important watch components
- Do not allow the camera to clip through geometry
- Do not produce console errors or hydration warnings

FINAL RESULT:

Produce a complete, responsive, accessible, and production-quality luxury watch landing page centered on a real-time Three.js mechanical watch.

The finished experience should combine:

- Scroll-controlled 3D disassembly and reassembly
- A working animated mechanical movement
- Cinematic macro camera direction
- Physically based luxury materials
- Technical component annotations
- Editorial storytelling
- Smooth forward and reverse scrolling
- Interactive movement exploration
- Strong performance across desktop and mobile

The visitor should understand how the watch is constructed, how its movement operates, and why its craftsmanship is valuable through direct visual interaction.
