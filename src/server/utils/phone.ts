export function formatPhoneNumber(phoneNumber: string): string {
  // Remove all non-digit characters
  const cleaned = phoneNumber.replace(/\D/g, '');
  
  // If it's a US number (10 digits), add +1
  if (cleaned.length === 10) {
    return `+1${cleaned}`;
  }
  
  // If it already has a country code, add + if missing
  if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+${cleaned}`;
  }
  
  // If it's already in E.164 format, return as is
  if (cleaned.startsWith('+')) {
    return cleaned;
  }
  
  // For other cases, assume it's a US number and add +1
  return `+1${cleaned}`;
}

export function isValidPhoneNumber(phoneNumber: string): boolean {
  const formatted = formatPhoneNumber(phoneNumber);
  
  // Basic validation - should be at least 10 digits and start with +
  if (!formatted.startsWith('+') || formatted.length < 12) {
    return false;
  }
  
  // Remove + and check if it's all digits
  const digits = formatted.substring(1);
  return /^\d+$/.test(digits);
} 