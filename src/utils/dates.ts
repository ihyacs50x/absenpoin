import { NATIONAL_HOLIDAYS } from '../data/constants';
import type { EffectiveDaysResult, NormalizedAbsensiStatus } from '../types';

export function normalizeClassKey(value: string | undefined | null): string {
  return String(value || '').trim().toLowerCase();
}

export function getLocalToday(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatLocalTimestamp(): string {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
}

export function parseToYMD(val: string | undefined | null): string {
  if (!val) return '';
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (m) {
    return `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
  }
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const mo = String(parsed.getMonth() + 1).padStart(2, '0');
    const da = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${mo}-${da}`;
  }
  return '';
}

export function formatDateDisplay(val: string | undefined | null): string {
  const ymd = parseToYMD(val);
  if (!ymd) return String(val || '-');
  const parts = ymd.split('-');
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getCurrentWeekRange(): { start: string; end: string } {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { start: fmt(mon), end: fmt(sun) };
}

export function getCurrentMonthRange(): { start: string; end: string } {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return { start: fmt(first), end: fmt(last) };
}

export function normalizeAbsensiStatus(st: string | undefined | null): NormalizedAbsensiStatus {
  const s = String(st || '').trim().toLowerCase();
  if (s === 'izin') return 'Izin';
  if (s === 'sakit') return 'Sakit';
  if (s === 'alpa' || s === 'alfa') return 'Alpa';
  if (s === 'hadir') return 'Hadir';
  return '';
}

export function calculateEffectiveDays(startStr: string, endStr: string): EffectiveDaysResult {
  if (!startStr || !endStr || startStr > endStr) {
    return { count: 0, excludedNational: [] };
  }
  const sp = startStr.split('-').map(Number);
  const ep = endStr.split('-').map(Number);
  const cur = new Date(sp[0], sp[1] - 1, sp[2]);
  const endDate = new Date(ep[0], ep[1] - 1, ep[2]);

  let count = 0;
  const excludedNational: Array<{ date: string; label: string }> = [];

  while (cur <= endDate) {
    const dow = cur.getDay(); // 0=Min, 6=Sab
    if (dow >= 1 && dow <= 5) {
      const ymd = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
      if (NATIONAL_HOLIDAYS[ymd]) {
        excludedNational.push({ date: ymd, label: NATIONAL_HOLIDAYS[ymd] });
      } else {
        count += 1;
      }
    }
    cur.setDate(cur.getDate() + 1);
  }
  return { count, excludedNational };
}
