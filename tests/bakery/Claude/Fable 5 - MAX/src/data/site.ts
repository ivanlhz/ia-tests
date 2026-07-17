/**
 * Identidad y datos de contacto de la marca.
 * Migaja es un obrador ficticio: dominio, teléfono y dirección son de ejemplo.
 */
export const SITE = {
  name: 'Migaja',
  legalName: 'Migaja · Obrador Artesano',
  url: 'https://migaja.es',
  title: 'Migaja — Tartas y galletas artesanas en Madrid',
  description:
    'Obrador artesano en La Latina, Madrid. Tartas creativas y galletas horneadas cada mañana con ingredientes de verdad. Encarga la tuya por WhatsApp.',
  phoneDisplay: '+34 612 345 678',
  phoneHref: 'tel:+34612345678',
  whatsappNumber: '34612345678',
  email: 'hola@migaja.es',
  instagram: '@migaja.obrador',
  address: {
    street: 'Calle del Almendro, 12',
    locality: 'Madrid',
    postalCode: '28005',
    country: 'ES',
  },
  mapsUrl: 'https://maps.google.com/?q=Calle+del+Almendro+12,+28005+Madrid',
  hours: [
    { days: 'Martes a sábado', time: '9:00 – 20:00' },
    { days: 'Domingo', time: '9:00 – 15:00' },
    { days: 'Lunes', time: 'el horno descansa' },
  ],
  rating: { value: '4,9', count: 214 },
} as const;

/**
 * Flujo de pedido sin backend: enlace profundo a WhatsApp con el mensaje
 * preparado, como encargan de verdad los obradores de barrio.
 */
export function orderUrl(productName?: string): string {
  const msg = productName
    ? `¡Hola, Migaja! Me gustaría encargar «${productName}» 🎂`
    : '¡Hola, Migaja! Me gustaría hacer un encargo 🎂';
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}
