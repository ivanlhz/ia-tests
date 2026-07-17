/**
 * Imágenes de Unsplash (CDN estable de fotos concretas, no aleatorias).
 * Cada URL fue verificada durante el desarrollo y su texto alternativo
 * describe el contenido real de la foto. Si una imagen fallara en el
 * futuro, <SmartImage> muestra un placeholder de marca sin romper el layout.
 */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

export interface RemoteImage {
  src: string;
  alt: string;
}

export const IMG = {
  /** Hero y tarta destacada: tarta rosa con drip y cucurucho invertido */
  coqueta: {
    src: unsplash('1621303837174-89787a7d4729'),
    alt: 'Tarta rosa con glaseado que gotea, confeti de azúcar y un cucurucho de helado invertido en lo alto, sobre un soporte blanco',
  },
  canalla: {
    src: unsplash('1602351447937-745cb720612f'),
    alt: 'Tarta mousse de tres chocolates con cobertura brillante que gotea y perlas de chocolate',
  },
  divina: {
    src: unsplash('1519915028121-7d3463d20b13'),
    alt: 'Tarta de limón con merengue tostado a soplete y una porción recién cortada',
  },
  bohemia: {
    src: unsplash('1565958011703-44f9829ba187'),
    alt: 'Porción de tarta de capas con nata, frambuesas frescas y pistacho sobre un plato oscuro',
  },
  goloso: {
    src: unsplash('1499636136210-6f4ee915583e'),
    alt: 'Galletas con trozos de chocolate fundido y escamas de sal sobre papel de horno',
  },
  avellano: {
    src: unsplash('1590080874088-eec64895b423'),
    alt: 'Galletas dobles de chocolate con avellana apiladas en un plato turquesa',
  },
  desiempre: {
    src: unsplash('1558961363-fa8fdf82db35'),
    alt: 'Cesta con galletas clásicas de pepitas de chocolate envueltas en papel de horno',
  },
  confeti: {
    src: unsplash('1486427944299-d1955d23e34d'),
    alt: 'Fila de minicupcakes con frosting de colores pastel y confeti de azúcar',
  },
  fiesta: {
    src: unsplash('1464349095431-e9a21285b5f3'),
    alt: 'Tarta confeti de capas de colores decorada con estrellas de azúcar sobre un soporte azul',
  },
  /** Pieza central de la sección de ingredientes */
  secreto: {
    src: unsplash('1562440499-64c9a111f713'),
    alt: 'Tarta de rayas rosas coronada con macarons de colores y glaseado blanco cayendo por los bordes',
  },
} as const satisfies Record<string, RemoteImage>;

/** Construye la URL final con los parámetros de recorte del CDN */
export function imgUrl(image: RemoteImage, w: number, h: number, q = 78): string {
  return `${image.src}?auto=format&fit=crop&w=${w}&h=${h}&q=${q}`;
}
