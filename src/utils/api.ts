import { GAS_URL } from '../data/constants';
import type { AbsensiRecord, AbsensiStatus, AkunRecord, PoinRecord, SheetDataBundle, SiswaRecord } from '../types';

interface RawGasResponse {
  akun?: unknown[][];
  siswa?: unknown[][];
  absensi?: unknown[][];
  poin?: unknown[][];
}

export async function fetchSheetData(): Promise<SheetDataBundle> {
  const res = await fetch(`${GAS_URL}?t=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as RawGasResponse;

  const rawAkun = Array.isArray(data.akun) ? data.akun : [];
  const seenClasses = new Set<string>();
  const akun: AkunRecord[] = rawAkun
    .slice(1)
    .map((r) => ({
      kelas: String(r && r[0] !== undefined ? r[0] : '').trim(),
      password: String(r && r[1] !== undefined ? r[1] : '').trim(),
    }))
    .filter((a) => {
      if (!a.kelas || a.kelas.toUpperCase() === 'PILIH KELAS') return false;
      const key = a.kelas.toLowerCase();
      if (seenClasses.has(key)) return false;
      seenClasses.add(key);
      return true;
    });

  const rawSiswa = Array.isArray(data.siswa) ? data.siswa : [];
  const siswa: SiswaRecord[] = rawSiswa
    .slice(1)
    .map((r) => ({
      kelas: String(r && r[0] !== undefined ? r[0] : '').trim(),
      nama: String(r && r[1] !== undefined ? r[1] : '').trim(),
    }))
    .filter((s) => s.kelas && s.nama);

  const rawAbsensi = Array.isArray(data.absensi) ? data.absensi : [];
  const absensi: AbsensiRecord[] = rawAbsensi
    .slice(1)
    .filter((r) => Array.isArray(r) && Boolean(r[0] || r[1] || r[2]))
    .map((r) => ({
      kelas: String(r[0] || '').trim(),
      tanggal: String(r[1] || '').trim(),
      nama: String(r[2] || '').trim(),
      status: String(r[3] || '').trim(),
      keterangan: String(r[4] || '').trim(),
      waktuInput: String(r[5] || '').trim(),
    }));

  const rawPoin = Array.isArray(data.poin) ? data.poin : [];
  const poin: PoinRecord[] = [];
  for (let i = 1; i < rawPoin.length; i += 1) {
    const r = rawPoin[i];
    if (!Array.isArray(r)) continue;
    const kelas = String(r[0] || '').trim();
    const tanggal = String(r[1] || '').trim();
    const nama = String(r[2] || '').trim();
    const pelanggaran = String(r[3] || '').trim();
    if (!kelas && !nama && !pelanggaran) continue;
    poin.push({
      sheetRow: i + 1,
      kelas,
      tanggal,
      nama,
      pelanggaran,
      kategoriSanksi: String(r[4] || '').trim(),
      poin: Number(r[5]) || 0,
      keterangan: String(r[6] || '').trim(),
      statusSanksi: String(r[7] || '').trim() || 'Belum',
      respon: String(r[8] || '').trim(),
    });
  }

  return { akun, siswa, absensi, poin };
}

export async function postAbsensi(params: {
  kelas: string;
  tanggal: string;
  data: Array<{ nama: string; status: AbsensiStatus; keterangan: string }>;
}): Promise<void> {
  await fetch(GAS_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      tipe: 'absensi',
      kelas: params.kelas,
      tanggal: params.tanggal,
      data: params.data,
    }),
  });
}

export interface PoinPostItem {
  kelas: string;
  tanggal: string;
  nama: string;
  pelanggaran: string;
  kategoriSanksi: string;
  poin: number;
  keterangan: string;
  statusSanksi: string;
  respon: string;
}

export async function postPoin(params: {
  kelas: string;
  tanggal: string;
  items: PoinPostItem[];
}): Promise<void> {
  await fetch(GAS_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      tipe: 'poin',
      kelas: params.kelas,
      tanggal: params.tanggal,
      statusSanksi: 'Belum',
      respon: '',
      items: params.items,
    }),
  });
}

export async function postUpdateSanksi(params: {
  sheetRow: number;
  kelas: string;
  tanggal: string;
  nama: string;
  pelanggaran: string;
  poinSebelum: number;
  respon: string;
}): Promise<void> {
  await fetch(GAS_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      tipe: 'update_sanksi',
      sheetRow: params.sheetRow,
      kelas: params.kelas,
      tanggal: params.tanggal,
      nama: params.nama,
      pelanggaran: params.pelanggaran,
      poin: 0,
      poinBaru: 0,
      poinSebelum: params.poinSebelum,
      statusSanksi: 'Sudah Diberi Sanksi',
      respon: params.respon,
    }),
  });
}
