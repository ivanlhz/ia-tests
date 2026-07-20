/** Editorial data for selectable components — feeds the exploration panel
 *  and keyboard selection list. Order defines keyboard cycling. */

export interface PartInfo {
  id: string;
  name: string;
  finish: string;
  description: string;
}

export const PARTS_INFO: PartInfo[] = [
  {
    id: "crystal",
    name: "Sapphire crystal",
    finish: "Box-domed, double anti-reflective",
    description: "A 1.8 mm sapphire crystal, polished to optical clarity and treated on both faces to remove reflections between the eye and the dial.",
  },
  {
    id: "bezel",
    name: "Bezel",
    finish: "Polished, hand-bevelled",
    description: "A slim polished bezel frames the dial opening. Its inner chamfer is cut at 45 degrees and finished by hand.",
  },
  {
    id: "caseBand",
    name: "Case band",
    finish: "Brushed grade 5 titanium",
    description: "The 40 mm case middle is machined from a single titanium blank, then linearly brushed with polished bevels along both flanks.",
  },
  {
    id: "crown",
    name: "Crown",
    finish: "Fluted, signed",
    description: "A screw-down fluted crown engraved with the AURELIS mark. Three turns seal the case to 100 metres.",
  },
  {
    id: "dial",
    name: "Dial",
    finish: "Charcoal, radial-brushed",
    description: "A brass dial plate finished with a fine radial brush, carrying two recessed counters and eighteen applied elements.",
  },
  {
    id: "handHour",
    name: "Hour & minute hands",
    finish: "Champagne gold, dauphine",
    description: "Faceted dauphine hands in champagne gold. Each facet is polished separately so the pair reads at any angle of light.",
  },
  {
    id: "rotor",
    name: "Rotor",
    finish: "Openworked, gold-plated",
    description: "A 22-carat-plated openworked rotor winds the barrel in both directions through a ceramic ball bearing.",
  },
  {
    id: "bridgeBack",
    name: "Bridges",
    finish: "Rhodium, Côtes de Genève",
    description: "Skeletonized bridges locate the gear train under nine screwed jewels. Edges are chamfered and polished by hand.",
  },
  {
    id: "barrel",
    name: "Barrel",
    finish: "Circular-grained",
    description: "The mainspring barrel stores 72 hours of energy, delivered at near-constant torque across the reserve.",
  },
  {
    id: "gearCenter",
    name: "Gear train",
    finish: "Gilded brass, bevelled",
    description: "Four wheels carry energy from barrel to escapement, each tooth profile cut to a tolerance of three microns.",
  },
  {
    id: "escapeWheel",
    name: "Escape wheel",
    finish: "Light-alloy, skeletonized",
    description: "Fifteen asymmetric teeth release the gear train eight times each second against the pallet jewels.",
  },
  {
    id: "balance",
    name: "Balance wheel",
    finish: "Glucydur, gold screws",
    description: "A variable-inertia balance oscillating at 28,800 vibrations per hour, adjusted in five positions.",
  },
  {
    id: "caseBack",
    name: "Case back",
    finish: "Sapphire exhibition",
    description: "A screwed titanium ring holds a sapphire pane over the movement, engraved with the individual number of 150.",
  },
  {
    id: "strapTop",
    name: "Strap",
    finish: "Hand-stitched calf leather",
    description: "Vegetable-tanned calf leather, edge-painted and closed with a titanium pin buckle.",
  },
];

export const PART_IDS = PARTS_INFO.map((p) => p.id);

export function partInfo(id: string): PartInfo | undefined {
  return PARTS_INFO.find((p) => p.id === id);
}
