export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  unit: string;
  image: string;
  imageAlt: string;
  badge?: string;
  featured?: boolean;
}

const img = (id: string, w = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const products: Product[] = [
  {
    id: 'frambuesa-nube',
    name: 'Frambuesa y Nube',
    tagline: 'La que nos hizo famosos',
    description:
      'Bizcocho de almendra, crema de vainilla de Tahití y frambuesas enteras de Huelva. Ligera como su nombre.',
    price: 38,
    unit: 'tarta entera · 8 raciones',
    image: img('photo-1565958011703-44f9829ba187'),
    imageAlt: 'Tarta de frambuesa con crema y bayas frescas',
    badge: 'Bestseller',
    featured: true,
  },
  {
    id: 'pistacho-bruto',
    name: 'Pistacho Bruto',
    tagline: 'Para los que piden "poco dulce"',
    description:
      'Crema de pistacho de Sicilia al 42 %, praliné crujiente y un punto de sal marina. Seria por fuera, escandalosa por dentro.',
    price: 42,
    unit: 'tarta entera · 10 raciones',
    image: img('photo-1606890737304-57a1ca8a5b62'),
    imageAlt: 'Tarta de pistacho con glaseado verde',
  },
  {
    id: 'limon-quemado',
    name: 'Limón Quemado',
    tagline: 'Nuestra respuesta al verano',
    description:
      'Curd de limón asado, merengue italiano tostado a soplete y base de galleta de mantequilla noisette.',
    price: 36,
    unit: 'tarta entera · 8 raciones',
    image: img('photo-1519915028121-7d3463d20b13'),
    imageAlt: 'Tarta de limón con merengue tostado',
    badge: 'De temporada',
  },
  {
    id: 'selva-negra',
    name: 'Selva Negra 2.0',
    tagline: 'La clásica, sin dormirse',
    description:
      'Chocolate 70 % de origen único, cerezas al kirsch que maceramos nosotros y nata montada de verdad.',
    price: 40,
    unit: 'tarta entera · 10 raciones',
    image: img('photo-1578985545062-69928b1d9587'),
    imageAlt: 'Tarta de chocolate con capas y cerezas',
  },
  {
    id: 'chips-domingo',
    name: 'Cookies de Domingo',
    tagline: 'La caja que no llega al lunes',
    description:
      'Chips de chocolate negro, masa fermentada 24 horas y flor de sal. Seis unidades de pura nostalgia.',
    price: 12,
    unit: 'caja de 6',
    image: img('photo-1499636136210-6f4ee915583e'),
    imageAlt: 'Cookies de chocolate apiladas',
  },
  {
    id: 'tahini-cacao',
    name: 'Tahini y Cacao',
    tagline: 'La rara de la casa',
    description:
      'Cookie oscura de cacao crudo con corazón de tahini y sésamo tostado. Vegana, sin anunciarlo a gritos.',
    price: 14,
    unit: 'caja de 6',
    image: img('photo-1590846406792-0adc7f938f1d'),
    imageAlt: 'Cookies oscuras de cacao con sésamo',
    badge: 'Vegana',
  },
];

export const featuredProduct = products.find((p) => p.featured) ?? products[0];

export interface ValueProp {
  title: string;
  text: string;
  icon: 'wheat' | 'clock' | 'leaf' | 'hand';
}

export const valueProps: ValueProp[] = [
  {
    title: 'Masa madre viva',
    text: 'Nuestra masa madre tiene 9 años, nombre propio y más paciencia que nosotros.',
    icon: 'wheat',
  },
  {
    title: 'Horneado el mismo día',
    text: 'Nada de congelar. Tu encargo sale del horno horas antes de que lo recojas.',
    icon: 'clock',
  },
  {
    title: 'Ingredientes de aquí',
    text: 'Fruta de temporada, huevos camperos y mantequilla de Asturias. Lo demás, no entra.',
    icon: 'leaf',
  },
  {
    title: 'Hecho a mano, en serio',
    text: 'Cada tarta la monta una persona, no una línea de producción. Se nota.',
    icon: 'hand',
  },
];

export interface Ingredient {
  name: string;
  note: string;
}

export const ingredients: Ingredient[] = [
  { name: 'Mantequilla asturiana', note: '84 % MG, batida despacio' },
  { name: 'Vainilla de Tahití', note: 'vaina entera, nunca esencia' },
  { name: 'Fruta de temporada', note: 'la que toca, cuando toca' },
  { name: 'Chocolate 70 %', note: 'origen único, comercio directo' },
  { name: 'Huevos camperos', note: 'de gallinas que ven el sol' },
  { name: 'Harina de rosca', note: 'molida a piedra en La Mancha' },
];

export interface Testimonial {
  quote: string;
  name: string;
  context: string;
}

export const testimonials: Testimonial[] = [
  {
    quote:
      'Pedí la de pistacho para el cumpleaños de mi madre y mi padre, que "no come dulce", repitió dos veces. No tengo más pruebas, pero tampoco me hacen falta.',
    name: 'Carmen R.',
    context: 'Encargo de cumpleaños · Chamberí',
  },
  {
    quote:
      'Llevamos un año encargando las cookies de tahini para la oficina cada viernes. La productividad de los jueves ha mejorado notablemente.',
    name: 'Andrés M.',
    context: 'Cliente de oficina · Malasaña',
  },
  {
    quote:
      'Les dije "quiero una tarta que sepa a mi infancia pero bonita" y me clavaron una Selva Negra que hizo llorar a mi tía. Y mi tía no llora.',
    name: 'Lucía G.',
    context: 'Tarta de boda · La Latina',
  },
];

export const contact = {
  name: 'Miga · Obrador Creativo',
  street: 'Calle del Horno 12, bajo',
  city: '28004 Madrid',
  phone: '+34 910 123 456',
  phoneHref: '+34910123456',
  email: 'hola@miga-obrador.es',
  hours: [
    'Ma – Vi · 8:30 – 19:30',
    'Sábado · 9:00 – 14:30',
    'Domingo · cerrado (descansan las masas)',
  ],
  instagram: 'https://instagram.com',
  instagramUser: '@miga.obrador',
};
