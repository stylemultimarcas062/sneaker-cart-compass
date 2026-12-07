export const CHECKOUT_LIMIT_SECONDS = 15 * 60;
export const remainingSeconds = (startedAt: number, now: number, limit = CHECKOUT_LIMIT_SECONDS) =>
  Math.max(0, Math.min(limit, limit - Math.floor((now - startedAt) / 1000)));
export const formatClock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
export const isHexColor = (value: string) => /^#[0-9a-fA-F]{6}$/.test(value);
