export const buildWhatsAppUrl = ({
  phone,
  propertyTitle,
  propertyArea,
  price,
}) => {
  const clean = String(phone).replace(/\D/g, '');
  const intl = clean.startsWith('0') ? `254${clean.slice(1)}` : clean;

  const message = propertyTitle
    ? `Hello, I found your listing *${propertyTitle}* in ${
        propertyArea || 'Meru'
      } on KaaMeru (${
        price ? `KES ${price}/mo` : ''
      }). I am interested. Is it still available?`
    : import.meta.env.VITE_WHATSAPP_DEFAULT_MESSAGE ||
      'Hello, I found your listing on KaaMeru and I am interested.';

  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
};

export const openWhatsApp = (options) => {
  window.open(buildWhatsAppUrl(options), '_blank', 'noopener,noreferrer');
};
