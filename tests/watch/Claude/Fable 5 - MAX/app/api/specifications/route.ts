const SHEET = `AURELIS — CHRONOGRAPHE NO. 01
Technical specifications
================================================================

MOVEMENT
  Calibre .................. A01, automatic mechanical
  Components ............... 312, individually finished
  Jewels ................... 31 rubies
  Frequency ................ 28,800 vibrations per hour (4 Hz)
  Power reserve ............ 72 hours
  Chronograph .............. Column wheel, vertical clutch
  Winding .................. Bi-directional openworked rotor
  Regulation ............... Variable-inertia balance,
                             adjusted in five positions
  Rate tolerance ........... -1 / +4 seconds per day

CASE
  Diameter ................. 40 mm
  Height ................... 11.9 mm
  Material ................. Grade 5 titanium, linear brushed,
                             polished bevels
  Crystal .................. Box sapphire, anti-reflective on
                             both faces
  Case back ................ Sapphire exhibition, screwed
  Water resistance ......... 100 m

DIAL AND INDICATIONS
  Dial ..................... Charcoal, radial-brushed brass
  Markers .................. Applied champagne gold
  Hands .................... Dauphine, champagne gold
  Indications .............. Hours, minutes, small seconds,
                             central chronograph seconds,
                             30-minute counter

STRAP
  Strap .................... Hand-stitched calf leather
  Buckle ................... Titanium pin buckle

EDITION
  Production ............... Limited to 150 numbered pieces
  Warranty ................. Five-year international warranty

AURELIS — Geneva. Time, engineered by hand.
(A fictional maison, presented as a design study.)
`;

export function GET() {
  return new Response(SHEET, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="AURELIS-Chronographe-No-01-Specifications.txt"',
      "Cache-Control": "public, max-age=86400",
    },
  });
}
