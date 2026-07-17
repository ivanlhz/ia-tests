# Jack 3D Creator portfolio — design note

The landing page follows the supplied five-section narrative: bold introduction, moving work reel, personal statement, service offering, and sticky project case studies. The visual system is intentionally sparse and tactile: charcoal surrounds, cool metallic typography, soft oversized radii, and one vivid contact treatment.

React components isolate each scroll-linked behavior. Framer Motion handles entrance, character-reveal, and sticky-card transforms; the marquee uses a passive scroll listener with `requestAnimationFrame` scheduling. Responsive layouts collapse all asymmetry to a single, readable mobile column. Reduced-motion preferences disable decorative motion through CSS and Motion's accessible defaults.

External media is treated as progressive enhancement: every image has a descriptive alt, lazy loading outside the hero, and a dark backing surface so failed or delayed assets do not expose a blank page.
