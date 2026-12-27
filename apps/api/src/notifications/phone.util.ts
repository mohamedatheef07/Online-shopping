/**
 * Normalizes Sri Lankan phone numbers into international digit format (e.g. 94771234567)
 * suitable for Meta WhatsApp Cloud API and Sri Lankan SMS gateways (Notify.lk / Twilio).
 */
export function normalizeSriLankaPhone(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[\s\-()]/g, '');

  if (/^\+94[1-9][0-9]{8}$/.test(cleaned)) {
    return cleaned.slice(1); // 94771234567
  }
  if (/^94[1-9][0-9]{8}$/.test(cleaned)) {
    return cleaned;
  }
  if (/^0[1-9][0-9]{8}$/.test(cleaned)) {
    return `94${cleaned.slice(1)}`;
  }
  if (/^[1-9][0-9]{8}$/.test(cleaned)) {
    return `94${cleaned}`;
  }

  return null;
}
