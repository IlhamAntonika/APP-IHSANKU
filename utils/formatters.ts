/**
 * Utility Formatters — IHSANKU
 * Menyediakan fungsi pemformatan mata uang Rupiah, penyamaran data sensitif, dan label status.
 */
export const formatRupiah = (amount: number): string => {
  return `Rp${amount.toLocaleString('id-ID')}`;
};

export const maskSensitivePhone = (phone: string): string => {
  if (!phone || phone.length < 8) return phone;
  return `${phone.slice(0, 7)}•••${phone.slice(-2)}`;
};

export const maskVirtualAccount = (vaNumber: string): string => {
  if (!vaNumber || vaNumber.length < 8) return vaNumber;
  return `${vaNumber.slice(0, 6)} •••• ${vaNumber.slice(-4)}`;
};
