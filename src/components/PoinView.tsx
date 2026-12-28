import { ArrowLeft, HelpCircle, LogOut } from 'lucide-react';
import { useMemo, useState } from 'react';
import { RULES, findRuleByNo } from '../data/constants';
import type { PoinFormRow, PoinRecord, ToastType } from '../types';
import { formatDateDisplay, getLocalToday, normalizeClassKey, parseToYMD } from '../utils/dates';
import { exportPoinPDF } from '../utils/pdf';

interface PoinViewProps {
  loggedClass: string;
  students: string[];
  poin: PoinRecord[];
  onBackMenu: () => void;
  onLogout: () => void;
  onRefresh: () => void;
  onSavePoin: (params: { tanggal: string; rows: PoinFormRow[] }) => Promise<boolean>;
  onMarkSanction: (record: PoinRecord) => Promise<void>;
  onStartTour: (triggerEl: HTMLElement | null) => void;
  onToast: (message: string, type: ToastType) => void;
}

const RULE_GROUPS = [
  { label: 'Ringan (Pasal 1–18)', items: RULES.filter((r) => r.kategori === 'Ringan') },
  { label: 'Sedang (Pasal 19–24)', items: RULES.filter((r) => r.kategori === 'Sedang') },
  { label: 'Berat (Pasal 25–44)', items: RULES.filter((r) => r.kategori === 'Berat') },
];

export function PoinView({
  loggedClass,
  students,
  poin,
  onBackMenu,
  onLogout,
  onRefresh,
  onSavePoin,
  onMarkSanction,
  onStartTour,
  onToast,
}: PoinViewProps) {
  const [tanggal, setTanggal] = useState(() => getLocalToday());
  const [formRows, setFormRows] = useState<PoinFormRow[]>([
    { nama: '', ruleNo: '', keterangan: '' },
  ]);
  const [saving, setSaving] = useState(false);
  const [updatingSheetRow, setUpdatingSheetRow] = useState<number | null>(null);

  const filteredHistory = useMemo(() => {
    const key = normalizeClassKey(loggedClass);
    return poin
      .filter((r) => normalizeClassKey(r.kelas) === key)
      .sort(
        (a, b) =>
          parseToYMD(b.tanggal).localeCompare(parseToYMD(a.tanggal)) || b.sheetRow - a.sheetRow
      );
  }, [poin, loggedClass]);

  function updateRow(idx: number, patch: Partial<PoinFormRow>) {
    setFormRows((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  }

  function removeRow(idx: number) {
    setFormRows((prev) => {
      if (prev.length === 1) return [{ nama: '', ruleNo: '', keterangan: '' }];
      return prev.filter((_, i) => i !== idx);
    });
  }

  async function handleSave() {
    const valid = formRows.filter((r) => r.nama && findRuleByNo(r.ruleNo));
    if (!valid.length) {
      onToast('Pilih minimal 1 siswa dan jenis pelanggaran.', 'error');
      return;
    }
    setSaving(true);
    try {
      const ok = await onSavePoin({
        tanggal: tanggal || getLocalToday(),
        rows: valid,
      });
      if (ok) {
        setFormRows([{ nama: '', ruleNo: '', keterangan: '' }]);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSanction(record: PoinRecord) {
    setUpdatingSheetRow(record.sheetRow);
    try {
      await onMarkSanction(record);
    } finally {
      setUpdatingSheetRow(null);
    }
  }

  return (
    <section className="min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-[1400px] space-y-6">
        <header className="flex items-center justify-between gap-2 border-b border-borderline pb-3.5 sm:gap-3 sm:pb-4">
          <div id="poin-header-info" className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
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
                <span className="sm:hidden">Poin Pelanggaran</span>
                <span className="hidden sm:inline">Poin Pelanggaran Tata Tertib</span>
              </h2>
              <p className="truncate text-[11px] font-medium leading-snug text-muted sm:text-xs">
                Kelas Aktif: <span className="font-semibold text-primary">{loggedClass}</span>
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              id="btn-poin-tour"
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

        {/* Form Input Poin */}
        <div className="rounded-xl border border-borderline bg-surface p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div id="poin-date-wrap">
              <label
                htmlFor="poin-date"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted"
              >
                Tanggal
              </label>
              <input
                id="poin-date"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className="rounded-lg border border-borderline bg-white px-3 py-2 text-sm tabular-nums text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="btn-poin-add-row"
                type="button"
                onClick={() =>
                  setFormRows((prev) => [...prev, { nama: '', ruleNo: '', keterangan: '' }])
                }
                className="whitespace-nowrap shrink-0 rounded-lg border border-primary/40 bg-white px-3.5 py-2 text-xs font-semibold text-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                + Tambah Baris
              </button>
              <button
                id="btn-poin-save"
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="whitespace-nowrap shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                {saving ? 'Menyimpan...' : 'Simpan Poin'}
              </button>
            </div>
          </div>

          <div id="poin-rows" className="space-y-3">
            {formRows.map((row, idx) => {
              const rule = findRuleByNo(row.ruleNo);
              const katColor =
                rule?.kategori === 'Ringan'
                  ? 'text-amber-700'
                  : rule?.kategori === 'Sedang'
                    ? 'text-orange-700'
                    : 'text-red-700';

              return (
                <div
                  key={idx}
                  className="space-y-2.5 rounded-lg border border-borderline bg-canvas p-3"
                >
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-3">
                      <select
                        aria-label={`Nama siswa poin baris ${idx + 1}`}
                        value={row.nama}
                        onChange={(e) => updateRow(idx, { nama: e.target.value })}
                        className="w-full rounded-lg border border-borderline bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                      >
                        <option value="">-- Pilih Nama Siswa --</option>
                        {students.map((nm) => (
                          <option key={nm} value={nm}>
                            {nm}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-5">
                      <select
                        aria-label={`Pasal pelanggaran baris ${idx + 1}`}
                        value={row.ruleNo}
                        onChange={(e) => updateRow(idx, { ruleNo: e.target.value })}
                        className="w-full rounded-lg border border-borderline bg-white px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                      >
                        <option value="">-- Pilih Pelanggaran (44 Pasal) --</option>
                        {RULE_GROUPS.map((group) => (
                          <optgroup key={group.label} label={group.label}>
                            {group.items.map((item) => (
                              <option key={item.no} value={String(item.no)}>
                                {item.no}. {item.nama} ({item.poin} poin)
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-3">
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

                  {rule && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-borderline/80 pt-2 text-xs">
                      <span className="font-mono font-semibold tabular-nums text-ink">
                        Poin: {rule.poin}
                      </span>
                      <span className={`font-semibold ${katColor}`}>
                        Kategori: {rule.kategori}
                      </span>
                      <span className="text-muted">Sanksi: {rule.sanksi}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Riwayat Pelanggaran Poin */}
        <div className="rounded-xl border border-borderline bg-surface p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-ink">Riwayat Pelanggaran Poin</h3>
              <p className="text-xs text-muted">
                Sinkron langsung dengan sheet <span className="font-mono">PoinPelanggaran</span>{' '}
                (9 kolom). Jika baris dihapus di Google Sheet, klik Segarkan.
              </p>
            </div>
            <div id="poin-toolbar-actions" className="flex flex-wrap items-center gap-2">
              <button
                id="btn-poin-refresh"
                type="button"
                onClick={onRefresh}
                className="whitespace-nowrap shrink-0 rounded-lg border border-borderline bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                Segarkan
              </button>
              <button
                id="btn-poin-pdf-week"
                type="button"
                onClick={() =>
                  exportPoinPDF({
                    mode: 'week',
                    loggedClass,
                    poin,
                    onToast,
                  })
                }
                className="whitespace-nowrap shrink-0 rounded-lg border border-borderline bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                Rekap Perpekan (PDF)
              </button>
              <button
                id="btn-poin-pdf-month"
                type="button"
                onClick={() =>
                  exportPoinPDF({
                    mode: 'month',
                    loggedClass,
                    poin,
                    onToast,
                  })
                }
                className="whitespace-nowrap shrink-0 rounded-lg border border-borderline bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              >
                Rekap Perbulan (PDF)
              </button>
            </div>
          </div>

          <div id="poin-history-wrap" className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-borderline bg-canvas text-[11px] font-semibold uppercase tracking-wider text-muted">
                  <th className="px-3 py-2.5">No</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Kelas</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Tanggal</th>
                  <th className="px-3 py-2.5 whitespace-nowrap">Nama Siswa</th>
                  <th className="px-3 py-2.5 min-w-[220px]">Pelanggaran</th>
                  <th className="px-3 py-2.5 min-w-[170px]">Kategori &amp; Sanksi</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">Poin</th>
                  <th className="px-3 py-2.5 min-w-[130px]">Keterangan</th>
                  <th id="th-poin-status" className="px-3 py-2.5 min-w-[165px]">
                    Status Sanksi
                  </th>
                  <th className="px-3 py-2.5 min-w-[180px]">Respon</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {!filteredHistory.length ? (
                  <tr>
                    <td colSpan={10} className="px-3 py-8 text-center text-sm text-muted">
                      Belum ada riwayat pelanggaran poin di Google Sheet untuk kelas ini.
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((r, idx) => {
                    const katLower = r.kategoriSanksi.toLowerCase();
                    const katTone = katLower.includes('berat')
                      ? 'text-red-700 font-medium'
                      : katLower.includes('sedang')
                        ? 'text-orange-700 font-medium'
                        : 'text-amber-700 font-medium';
                    const isDone = String(r.statusSanksi || '').toLowerCase().includes('sudah');
                    const isUpdating = updatingSheetRow === r.sheetRow;

                    return (
                      <tr key={`${r.sheetRow}-${r.tanggal}-${r.nama}`} className="align-top hover:bg-canvas/70">
                        <td className="px-3 py-2.5 tabular-nums text-muted">{idx + 1}</td>
                        <td className="px-3 py-2.5 whitespace-nowrap font-medium text-ink">
                          {r.kelas}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap font-mono text-xs tabular-nums text-ink">
                          {formatDateDisplay(r.tanggal)}
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap font-semibold text-ink">
                          {r.nama}
                        </td>
                        <td className="px-3 py-2.5 text-ink">{r.pelanggaran}</td>
                        <td className={`px-3 py-2.5 text-xs ${katTone}`}>{r.kategoriSanksi}</td>
                        <td
                          className={`px-3 py-2.5 text-right font-mono font-semibold tabular-nums ${
                            isDone && Number(r.poin) === 0 ? 'text-emerald-700' : 'text-ink'
                          }`}
                        >
                          {r.poin}
                        </td>
                        <td className="px-3 py-2.5 text-muted">{r.keterangan || '-'}</td>
                        <td className="px-3 py-2.5">
                          {isDone ? (
                            <span className="font-semibold text-emerald-700">
                              Sudah Diberi Sanksi
                            </span>
                          ) : (
                            <div className="flex flex-col items-start gap-1.5">
                              <span className="text-xs font-medium text-muted">
                                {r.statusSanksi || 'Belum'}
                              </span>
                              <button
                                type="button"
                                data-poin-sanction-btn="true"
                                disabled={isUpdating}
                                onClick={() => handleSanction(r)}
                                className="whitespace-nowrap rounded-md bg-primary px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                              >
                                {isUpdating ? 'Menyimpan...' : 'Sudah Diberi Sanksi'}
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-muted">
                          {r.respon || '-'}
                        </td>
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
