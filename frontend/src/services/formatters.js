export function formatMoney(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(Number(value || 0));
}

export function formatDate(value) {
  if (!value) return 'Sin fecha';
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: value.includes?.(':') ? 'short' : undefined,
  }).format(new Date(value.replace(' ', 'T')));
}

export function buildWhatsappUrl({ number, libro, user }) {
  const message = [
    `Hola, quiero comprar el libro: ${libro.titulo}.`,
    `Mi nombre es: ${user?.nombre_completo || 'Cliente registrado'}.`,
    `Mi correo registrado es: ${user?.correo || 'correo registrado'}.`,
    `Precio del libro: $${libro.precio} MXN.`,
    'Por favor indicame los datos para realizar el pago.',
  ].join('\n');

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
