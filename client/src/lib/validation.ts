export function validateTRC20Address(address: string): boolean {
  // TRC20 addresses start with 'T' and are 34 characters long
  return /^T[A-Za-z1-9]{33}$/.test(address);
}

export function validateBkashPhone(phone: string): boolean {
  // Bangladesh mobile numbers: 01 + 9 digits (01XXXXXXXXX)
  return /^01[3-9]\d{8}$/.test(phone);
}

export function formatDollarAmount(amount: number | undefined | null, decimals: number = 4): string {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return '$0.00';
  }
  return `$${amount.toFixed(decimals)}`;
}

export function calculateProgress(current: number, target: number = 10): number {
  return Math.min((current % target) / target * 100, 100);
}
