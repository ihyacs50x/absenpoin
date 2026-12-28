import { ArrowLeft, HelpCircle, LogOut } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AbsensiFormRow, AbsensiRecord, AbsensiStatus, ToastType } from '../types';
import {
  calculateEffectiveDays,
  formatDateDisplay,
  getLocalToday,
  normalizeAbsensiStatus,
  normalizeClassKey,
  parseToYMD,
} from '../utils/dates';
import { exportAbsensiPDF } from '../utils/pdf';

interface AbsensiViewProps {
  loggedClass: string;
  students: string[];
  absensi: AbsensiRecord[];
  onBackMenu: () => void;
  onLogout: () => void;
  onRefresh: () => void;
  onSaveAbsensi: (params: { tanggal: string; rows: AbsensiFormRow[] }) => Promise<boolean>;
  onStartTour: (triggerEl: HTMLElement | null) => void;
  onToast: (message: string, type: ToastType) => void;
}

const ABSENSI_STATUS_OPTIONS: AbsensiStatus[] = ['Izin', 'Sakit', 'Alpa'];

export function AbsensiView({
  loggedClass,
  students,
  absensi,
  onBackMenu,
  onLogout,
  onRefresh,
  onSaveAbsensi,
  onStartTour,
  onToast,
}: AbsensiViewProps) {
  const today = useMemo(() => getLocalToday(), []);
  const [tanggal, setTanggal] = useState(today);
  const [pdfStart, setPdfStart] = useState(`${today.slice(0, 8)}01`);
  const [pdfEnd, setPdfEnd] = useState(today);
  const [formRows, setFormRows] = useState<AbsensiFormRow[]>([
    { nama: '', status: 'Izin', keterangan: '' },
  ]);
  const [saving, setSaving] = useState(false);

  const effectiveSummary = useMemo(() => {
    if (!pdfStart || !pdfEnd) {
      return 'Pilih Dari Tanggal dan Sampai Tanggal untuk menghitung hari efektif belajar (Senin–Jumat).';
    }
    if (pdfStart > pdfEnd) {
      return 'Rentang tanggal tidak valid: Dari Tanggal lebih besar dari Sampai Tanggal.';
    }
    const eff = calculateEffectiveDays(pdfStart, pdfEnd);
    const suffix = eff.excludedNational.length
      ? ` — dikurangi ${eff.excludedNational.length} libur nasional (${eff.excludedNational.map((h) => formatDateDisplay(h.date)).join(', ')})`
      : ' — tidak ada libur nasional pada hari kerja';
    return `Hari efektif belajar (Senin–Jumat): ${eff.count} hari${suffix}.`;
  }, [pdfStart, pdfEnd]);

  const { filteredHistory, hadirCount } = useMemo(() => {
    const key = normalizeClassKey(loggedClass);
    const classRows = absensi.filter((r) => normalizeClassKey(r.kelas) === key);
    let hiddenHadir = 0;
    const rows = classRows
      .filter((r) => {
        const st = normalizeAbsensiStatus(r.status);
        if (st === 'Hadir') {
          hiddenHadir += 1;
          return false;
        }
        return st === 'Izin' || st === 'Sakit' || st === 'Alpa';
      })
      .sort((a, b) => parseToYMD(b.tanggal).localeCompare(parseToYMD(a.tanggal)));
    return { filteredHistory: rows, hadirCount: hiddenHadir };
  }, [absensi, loggedClass]);

  function updateRow(idx: number, patch: Partial<AbsensiFormRow>) {
    setFormRows((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  }

  function removeRow(idx: number) {
    setFormRows((prev) => {
      if (prev.length === 1) return [{ nama: '', status: 'Izin', keterangan: '' }];
      return prev.filter((_, i) => i !== idx);
    });
  }

  async function handleSave() {
    const valid = formRows.filter(
      (r) => r.nama && ABSENSI_STATUS_OPTIONS.includes(r.status)
    );
    if (!valid.length) {
      onToast('Pilih minimal 1 siswa untuk disimpan.', 'error');
      return;
    }
    setSaving(true);
    try {
      const ok = await onSaveAbsensi({
        tanggal: tanggal || getLocalToday(),
        rows: valid,
      });
      if (ok) {
        setFormRows([{ nama: '', status: 'Izin', keterangan: '' }]);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex items-center justify-between gap-2 border-b border-borderline pb-3.5 sm:gap-3 sm:pb-4">
          <div id="absensi-header-info" className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onBackMenu}
              aria-label="Kembali ke Menu"
              title="Menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-borderline bg-surface text-xs font-semibold text-ink transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:h-auto sm:w-auto sm:px-3 sm:py-1.5"
            >
              <ArrowLeft className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Menu</span>
            </button>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold leading-tight text-ink sm:text-lg">
                Absensi Siswa
              </h2>
              <p className="truncate text-[11px] font-medium leading-snug text-muted sm:text-xs">
                Kelas Aktif: <span className="font-semibold text-primary">{loggedClass}</span>
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              id="btn-absensi-tour"
              type="button"
              onClick={(e) => onStartTour(e.currentTarget)}
              aria-label="Panduan"
              title="Panduan"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-primary/35 bg-primary/5 text-xs font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:h-auto sm:w-auto sm:px-3 sm:py-1.5"
            >
              <HelpCircle className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Panduan</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Keluar"
              title="Keluar"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-borderline bg-surface text-xs font-semibold text-ink transition hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:h-auto sm:w-auto sm:px-3.5 sm:py-1.5"
            >
              <LogOut className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        {/* Form Input Absensi */}
        <div className="rounded-xl border border-borderline bg-surface p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div id="absensi-date-wrap">
              <label
                htmlFor="absensi-date"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Tanggal
              </label>
              <input
                id="absensi-date"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="rounded-lg border border-borderline bg-white px-3 py-2 text-sm tabular-nums text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="btn-absensi-add-row"
                type="button"
                onClick={() =>
                  setFormRows((prev) => [...prev, { nama: '', status: 'Izin', keterangan: '' }])
                }
                className="whitespace-nowrap shrink-0 rounded-lg border border-primary/40 bg-white px-3.5 py-2 text-xs font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                + Tambah Baris
              </button>
              <button
                id="btn-absensi-save"
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="whitespace-nowrap shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                {saving ? 'Menyimpan...' : 'Simpan Absen'}
              </button>
            </div>
          </div>

          <p className="mb-3 text-xs text-muted">
            Catatan: Hanya siswa yang <strong>Izin</strong>, <strong>Sakit</strong>, atau{' '}
            <strong>Alpa</strong> yang diinput dan disimpan.
          </p>

          <div id="absensi-rows" className="space-y-2.5">
            {formRows.map((row, idx) => {
              const chosenElsewhere = new Set(
                formRows
                  .filter((_, i) => i !== idx)
                  .map((r) => r.nama)
                  .filter(Boolean)
              );
              const availableStudents = students.filter(
                (nm) => !chosenElsewhere.has(nm) || nm === row.nama
              );

              return (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-lg border border-borderline bg-canvas p-3 sm:grid-cols-12 sm:items-center"
                >
                  <div className="sm:col-span-5">
                    <select
                      aria-label={`Nama siswa baris ${idx + 1}`}
                      value={row.nama}
                      onChange={(e) => updateRow(idx, { nama: e.target.value })}
                      className="w-full rounded-lg border border-borderline bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                    >
                      <option value="">-- Pilih Nama Siswa --</option>
                      {availableStudents.map((nm) => (
                        <option key={nm} value={nm}>
                          {nm}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <select
                      aria-label={`Status siswa baris ${idx + 1}`}
                      value={row.status}
                      onChange={(e) =>
                        updateRow(idx, { status: e.target.value as AbsensiStatus })
                      }
                      className="w-full rounded-lg border border-borderline bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                    >
                      {ABSENSI_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <input
                      type="text"
                      placeholder="Keterangan (opsional)"
                      value={row.keterangan}
                      onChange={(e) => updateRow(idx, { keterangan: e.target.value })}
                      className="w-full rounded-lg border border-borderline bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-end sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Riwayat Daftar Absensi */}
        <div className="rounded-xl border border-borderline bg-surface p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-ink">Riwayat Daftar Absensi</h3>
              <p className="text-xs text-muted">
                Tabel layar khusus menampilkan Izin, Sakit, dan Alpa. Gunakan durasi tanggal untuk mengunduh PDF.
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <div id="absensi-date-range-wrap" className="flex flex-wrap items-end gap-2">
                <div>
                  <label
                    htmlFor="absensi-pdf-start"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted"
                  >
                    Dari Tanggal
                  </label>
                  <input
                    id="absensi-pdf-start"
                    type="date"
                    value={pdfStart}
                    onChange={(e) => setPdfStart(e.target.value)}
                    className="rounded-lg border border-borderline bg-white px-2.5 py-1.5 text-xs tabular-nums text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label
                    htmlFor="absensi-pdf-end"
                    className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted"
                  >
                    Sampai Tanggal
                  </label>
                  <input
                    id="absensi-pdf-end"
                    type="date"
                    value={pdfEnd}
                    onChange={(e) => setPdfEnd(e.target.value)}
                    className="rounded-lg border border-borderline bg-white px-2.5 py-1.5 text-xs tabular-nums text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
              <div id="absensi-toolbar-actions" className="flex flex-wrap items-center gap-2">
                <button
                  id="btn-absensi-refresh"
                  type="button"
                  onClick={onRefresh}
                  className="whitespace-nowrap shrink-0 rounded-lg border border-borderline bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Segarkan
                </button>
                <button
                  id="btn-absensi-pdf-lengkap"
                  type="button"
                  onClick={() =>
                    exportAbsensiPDF({
                      mode: 'lengkap',
                      loggedClass,
                      students,
                      absensi,
                      start: pdfStart,
                      end: pdfEnd,
                      onToast,
                    })
                  }
                  className="whitespace-nowrap shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Rekap Lengkap (PDF)
                </button>
                <button
                  id="btn-absensi-pdf-isa"
                  type="button"
                  onClick={() =>
                    exportAbsensiPDF({
                      mode: 'isa',
                      loggedClass,
                      students,
                      absensi,
                      start: pdfStart,
                      end: pdfEnd,
                      onToast,
                    })
                  }
                  className="whitespace-nowrap shrink-0 rounded-lg border border-borderline bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                >
                  Rekap I/S/A (PDF)
                </button>
              </div>
            </div>
          </div>

          <div
            id="absensi-effective-summary"
            className="mb-3 rounded-lg border border-borderline bg-canvas px-3.5 py-2 text-xs text-muted"
          >
            {effectiveSummary}
          </div>

          {!filteredHistory.length && hadirCount > 0 && (
            <div className="mb-3 rounded-lg border border-borderline bg-canvas px-3.5 py-2.5 text-xs text-muted">
              Belum ada data Izin, Sakit, atau Alpa untuk kelas ini ({hadirCount} baris berstatus Hadir di Google Sheet disembunyikan).
            </div>
          )}

          <div id="absensi-history-wrap" className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-borderline bg-canvas text-xs font-semibold uppercase tracking-wider text-muted">
                  <th className="px-3 py-2.5">No</th>
                  <th className="px-3 py-2.5">Tanggal</th>
                  <th className="px-3 py-2.5">Nama Siswa</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-3 py-2.5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {!filteredHistory.length ? (
                  <tr>
                    <td colSpan={5} className="px-3 py-8 text-center text-sm text-muted">
                      Belum ada riwayat ketidakhadiran (Izin/Sakit/Alpa).
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((r, idx) => {
                    const st = normalizeAbsensiStatus(r.status);
                    const statusColor =
                      st === 'Izin'
                        ? 'text-blue-700'
                        : st === 'Sakit'
                          ? 'text-amber-700'
                          : 'text-red-700';
                    return (
                      <tr key={`${r.tanggal}-${r.nama}-${r.waktuInput}-${idx}`} className="hover:bg-canvas/70">
                        <td className="px-3 py-2.5 tabular-nums text-muted">{idx + 1}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap font-mono text-xs tabular-nums text-ink">
                          {formatDateDisplay(r.tanggal)}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-ink">{r.nama}</td>
                        <td className={`px-3 py-2.5 font-semibold ${statusColor}`}>{st}</td>
                        <td className="px-3 py-2.5 text-muted">{r.keterangan || '-'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
