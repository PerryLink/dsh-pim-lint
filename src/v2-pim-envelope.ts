export function normalizePimNumericV2(raw: string | number): {
  schema: 'DomainResult/v1';
  valid: boolean;
  value: number | null;
} {
  const cleaned = String(raw ?? '').trim().replace(/,/g, '');
  const n = Number(cleaned);
  return { schema: 'DomainResult/v1', valid: Number.isFinite(n), value: Number.isFinite(n) ? n : null };
}
