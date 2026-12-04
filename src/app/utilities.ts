const CARD_NETWORK_PATTERNS = {
  /* Matches a number beginning with 4 */
  visa: /^4/,
  /* Matches a number beginning with 51 through 55 or 2221 through 2720 */
  mastercard: /^(5[1-5]|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)/,
  /* Matches a number beginning with 34 or 37 */
  amex: /^3[47]/,
  /* Matches a number beginning with 6011, 65, or 644 through 649 */
  discover: /^(6011|65|64[4-9])/
} as const;

type CardNetwork = keyof typeof CARD_NETWORK_PATTERNS;

export const getDigitsOnly = (value: string): string => value.replace(/\D/g, '');

export const getCardNetwork = (value: string): CardNetwork | 'unknown' => {
  const sanitized = getDigitsOnly(value);
  for (const key in CARD_NETWORK_PATTERNS) {
    const network = key as CardNetwork;
    if (CARD_NETWORK_PATTERNS[network].test(sanitized)) {
      return network;
    }
  }

  return 'unknown';
};

export const countDigitsBeforeCaret = (value: string, caretIndex: number): number =>
  getDigitsOnly(value.slice(0, caretIndex)).length;

export const getCaretIndex = (value: string, digitsBeforeCaret: number): number => {
  if (!digitsBeforeCaret) {
    return 0;
  }

  let digitCount = 0;
  for (let index = 0; index < value.length; index++) {
    if (/\d/.test(value[index])) {
      digitCount++;
      if (digitCount === digitsBeforeCaret) {
        return index + 1;
      }
    }
  }

  return value.length;
};

export const formatNumber = (value: string): string => {
  const sanitized = getDigitsOnly(value);
  switch (getCardNetwork(sanitized)) {
    case 'amex':
      return sanitized
        .replace(/^(\d{4})/, '$1 ')
        .replace(/^(\d{4}\s\d{6})/, '$1 ')
        .slice(0, 17);
    case 'visa':
    case 'mastercard':
    case 'discover':
    default:
      return sanitized.replace(/(\d{4})/g, '$1 ').slice(0, 19);
  }
};
