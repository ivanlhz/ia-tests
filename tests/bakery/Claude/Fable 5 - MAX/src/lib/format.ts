/** Formatea un precio en euros al estilo español: "34 €", "3,50 €" */
export const formatPrice = (value: number): string => {
  const decimals = Number.isInteger(value) ? 0 : 2;
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};
