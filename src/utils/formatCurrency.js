export const formatKES = (amount) => {
  if (!amount && amount !== 0) return '—';
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatKESShort = (amount) => {
  if (!amount) return '—';
  if (amount >= 1_000_000) return `KES ${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `KES ${(amount / 1_000).toFixed(0)}K`;
  return `KES ${amount}`;
};

export const parseKES = (str) => {
  return parseInt(String(str).replace(/[^0-9]/g, ''), 10) || 0;
};
