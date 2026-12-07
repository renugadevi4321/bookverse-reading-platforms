export function toLocalISODate(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTodayISO() {
  return toLocalISODate(new Date());
}

export function addDaysISO(baseISO, offset) {
  const [y, m, d] = (baseISO || getTodayISO()).split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + offset);
  return toLocalISODate(dt);
}

export function parseLocalDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function formatReadableDate(iso, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  const dt = parseLocalDate(iso);
  if (!dt) return '—';
  return dt.toLocaleDateString('en-US', options);
}

export function getWeekDaysISO(referenceISO = getTodayISO()) {
  const dt = parseLocalDate(referenceISO) || new Date();
  const day = dt.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const start = new Date(dt);
  start.setDate(dt.getDate() + diffToMon);
  const res = [];
  for (let i = 0; i < 7; i += 1) {
    const cur = new Date(start);
    cur.setDate(start.getDate() + i);
    res.push(toLocalISODate(cur));
  }
  return res;
}

export function getDaysDifference(fromISO, toISO) {
  const a = parseLocalDate(fromISO);
  const b = parseLocalDate(toISO);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function timeToMinutes(time24) {
  if (!time24 || !time24.includes(':')) return null;
  const [h, m] = time24.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export function calculateSessionMinutes(startTime, endTime) {
  const s = timeToMinutes(startTime);
  const e = timeToMinutes(endTime);
  if (s === null || e === null || e <= s) return 0;
  return e - s;
}
