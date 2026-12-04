/** Shared strict numeric input: decimal comma/dot, real minus, valid thousands grouping. */
export function parseNumericAnswer(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const s=String(raw).trim().replace(/\u2212/g,'-').replace(/[\u00a0\u202f]/g,' ');
  if (!/^[+-]?(?:(?:\d+|\d{1,3}(?: \d{3})+)(?:[.,]\d*)?|[.,]\d+)$/.test(s)) return null;
  const value=Number(s.replace(/ /g,'').replace(',','.'));
  return Number.isFinite(value)?value:null;
}
export function matchesNumericAnswer(raw,expected,tolerance) {
  const value=parseNumericAnswer(raw);
  return value!==null && Number.isFinite(expected) && Number.isFinite(tolerance) &&
    tolerance>=0 && Math.abs(value-expected)<=tolerance+1e-9;
}
