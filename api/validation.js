const MAX_AMOUNT = 1_000_000_000;

export const isValidAmount = (amount) =>
  typeof amount === 'number' && Number.isFinite(amount) && amount > 0 && amount <= MAX_AMOUNT;

export const isCurrencyCode = (code) => typeof code === 'string' && /^[A-Z]{3}$/.test(code);

export const toInteger = (value, fallback, min, max) => {
  const number = Number.parseInt(value, 10);
  return Number.isNaN(number) ? fallback : Math.min(Math.max(number, min), max);
};
