export type ViewId = 'cover' | 'login' | 'menu' | 'absensi' | 'poin';

export type AbsensiStatus = 'Izin' | 'Sakit' | 'Alpa';
export type NormalizedAbsensiStatus = AbsensiStatus | 'Hadir' | '';

export type RuleCategory = 'Ringan' | 'Sedang' | 'Berat';

export type ToastType = 'success' | 'info' | 'error';

export type TourKey = 'absensi' | 'poin';

export interface AkunRecord {
  kelas: string;
  password: string;
}

export interface SiswaRecord {
  kelas: string;
  nama: string;
}

export interface AbsensiRecord {
  kelas: string;
  tanggal: string;
  nama: string;
  status: string;
  keterangan: string;
  waktuInput: string;
}

export interface AbsensiFormRow {
  nama: string;
  status: AbsensiStatus;
  keterangan: string;
}

export interface PoinRecord {
  sheetRow: number;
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

export interface PoinFormRow {
  nama: string;
  ruleNo: string;
  keterangan: string;
}

export interface RuleItem {
  no: number;
  kategori: RuleCategory;
  sanksi: string;
  poin: number;
  nama: string;
}

export interface SheetDataBundle {
  akun: AkunRecord[];
  siswa: SiswaRecord[];
  absensi: AbsensiRecord[];
  poin: PoinRecord[];
}

export interface ToastState {
  message: string;
  type: ToastType;
}

export interface TourStep {
  target: string | (() => HTMLElement | null);
  title: string;
  desc: string;
  tip?: string;
}

export interface TourDefinition {
  label: string;
  steps: TourStep[];
}

export interface EffectiveDaysResult {
  count: number;
  excludedNational: Array<{ date: string; label: string }>;
}
