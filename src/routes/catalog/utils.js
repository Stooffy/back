export const parsePositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return parsed;
};

export const parseNonNegativeNumber = (value, fallback) => {
  const parsed = Number.parseFloat(String(value ?? ''));
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return parsed;
};

export const DEFAULT_PAGE = 1;
export const DEFAULT_PER_PAGE = 12;
export const MAX_PER_PAGE = 50;
