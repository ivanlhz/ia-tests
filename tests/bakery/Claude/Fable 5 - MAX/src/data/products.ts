import { IMG, type RemoteImage } from './images';

export type Category = 'tartas' | 'galletas' | 'cajas';

export const CATEGORIES: { id: Category | 'todo'; label: string }[] = [
  { id: 'todo', label: 'Todo' },
  { id: 'tartas', label: 'Tartas' },
  { id: 'galletas', label: 'Galletas' },
  { id: 'cajas', label: 'Cajas' },
];

export interface Product {
  id: string;
  name: string;
  category: Category;
  description: string;
  price: number;
  /** cómo se muestra el precio: tal cual, "desde" o por unidad */
  priceMode: 'flat' | 'desde' | 'unidad';
  image: RemoteImage;
  badge?: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'la-coqueta',
    name: 'La Coqueta',
    category: 'tartas',
    description:
      'Bizcocho de vainilla, chantilly de fresa y un cucurucho de sorpresa. La tarta que sale en todas las fotos.',
    price: 34,
    priceMode: 'desde',
    image: IMG.coqueta,
    badge: 'La más pedida',
  },
  {
    id: 'la-canalla',
    name: 'La Canalla',
    category: 'tartas',
    description:
      'Mousse de tres chocolates, cobertura brillante y perlas crujientes. Para gente intensa.',
    price: 38,
    priceMode: 'desde',
    image: IMG.canalla,
  },
  {
    id: 'la-divina',
    name: 'La Divina',
    category: 'tartas',
    description:
      'Crema de limón, base de mantequilla y merengue tostado al momento. Ligera como un piropo.',
    price: 32,
    priceMode: 'desde',
    image: IMG.divina,
  },
  {
    id: 'la-bohemia',
    name: 'La Bohemia',
    category: 'tartas',
    description:
      'Capas de bizcocho empapado, nata fresca, frambuesas y pistacho. Poesía por raciones.',
    price: 36,
    priceMode: 'desde',
    image: IMG.bohemia,
  },
  {
    id: 'el-goloso',
    name: 'El Goloso',
    category: 'galletas',
    description:
      'XXL de chocolate en trozos y sal en escamas. Cruje por fuera, funde por dentro.',
    price: 3.5,
    priceMode: 'unidad',
    image: IMG.goloso,
    badge: 'Superventas',
  },
  {
    id: 'el-avellano',
    name: 'El Avellano',
    category: 'galletas',
    description:
      'Doble chocolate con avellana tostada y corazón tierno. Peligrosamente repetible.',
    price: 3.2,
    priceMode: 'unidad',
    image: IMG.avellano,
  },
  {
    id: 'el-de-siempre',
    name: 'El de Siempre',
    category: 'galletas',
    description:
      'La clásica de pepitas con mantequilla avellanada y azúcar moreno. Como debe ser.',
    price: 2.8,
    priceMode: 'unidad',
    image: IMG.desiempre,
  },
  {
    id: 'caja-confeti',
    name: 'Caja Confeti',
    category: 'cajas',
    description:
      'Doce minicupcakes de vainilla con confeti de azúcar. Alegría en formato caja.',
    price: 24,
    priceMode: 'flat',
    image: IMG.confeti,
    badge: 'Nueva',
  },
  {
    id: 'caja-fiesta',
    name: 'Caja Fiesta',
    category: 'cajas',
    description:
      'Tarta confeti de tres pisos, velas y banderines. El kit de cumpleaños completo.',
    price: 52,
    priceMode: 'flat',
    image: IMG.fiesta,
    badge: 'Para regalar',
  },
];
