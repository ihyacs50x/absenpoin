import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { AbsensiRecord, PoinRecord, ToastType } from '../types';
import {
  calculateEffectiveDays,
  formatDateDisplay,
  getCurrentMonthRange,
  getCurrentWeekRange,
  getLocalToday,
  normalizeAbsensiStatus,
  normalizeClassKey,
  parseToYMD,
} from './dates';

function getLastAutoTableFinalY(doc: jsPDF): number {
  const docWithTable = doc as jsPDF & { lastAutoTable?: { finalY: number } };
  return docWithTable.lastAutoTable ? docWithTable.lastAutoTable.finalY : 33;
}

export function exportAbsensiPDF(params: {
  mode: 'lengkap' | 'isa';
  loggedClass: string;
  students: string[];
  absensi: AbsensiRecord[];
  start: string;
  end: string;
  onToast: (message: string, type: ToastType) => void;
}): void {
  const { mode, loggedClass, students, absensi, start, end, onToast } = params;
  if (!start || !end) {
    onToast('Pilih Dari Tanggal dan Sampai Tanggal terlebih dahulu.', 'error');
    return;
  }
  if (start > end) {
    onToast('Dari Tanggal tidak boleh lebih besar dari Sampai Tanggal.', 'error');
    return;
  }

  const key = normalizeClassKey(loggedClass);
  const classRows = absensi.filter((r) => {
    if (normalizeClassKey(r.kelas) !== key) return false;
    const ymd = parseToYMD(r.tanggal);
    return Boolean(ymd && ymd >= start && ymd <= end);
  });

  const doc = new jsPDF();
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('SMK NEGERI 1 MURUNG PUDAK', 14, 15);

  if (mode === 'lengkap') {
    const eff = calculateEffectiveDays(start, end);
    const map: Record<string, { nama: string; Hadir: number; Izin: number; Sakit: number; Alpa: number }> = {};

    students.forEach((nm) => {
      const nk = normalizeClassKey(nm);
      if (!nk || map[nk]) return;
      map[nk] = { nama: nm, Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
    });

    classRows.forEach((r) => {
      const st = normalizeAbsensiStatus(r.status);
      if (st !== 'Izin' && st !== 'Sakit' && st !== 'Alpa') return;
      if (!r.nama) return;
      const nk = normalizeClassKey(r.nama);
      if (!map[nk]) {
        map[nk] = { nama: r.nama, Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
      }
      map[nk][st] += 1;
    });

    const rows = Object.values(map)
      .map((entry) => ({
        ...entry,
        Hadir: Math.max(0, eff.count - (entry.Izin + entry.Sakit + entry.Alpa)),
      }))
      .sort((a, b) => a.nama.localeCompare(b.nama));

    if (!rows.length) {
      onToast('Daftar siswa untuk kelas ini belum tersedia.', 'info');
      return;
    }

    doc.setFontSize(11);
    doc.text(`Rekap Lengkap Absensi — Kelas ${loggedClass}`, 14, 22);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Periode: ${formatDateDisplay(start)} s/d ${formatDateDisplay(end)}  |  Hari Efektif: ${eff.count} hari (Senin–Jumat)`,
      14,
      28
    );

    autoTable(doc, {
      startY: 33,
      head: [['No', 'Nama Siswa', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Total']],
      body: rows.map((r, idx) => [
        idx + 1,
        r.nama,
        r.Hadir,
        r.Izin,
        r.Sakit,
        r.Alpa,
        r.Hadir + r.Izin + r.Sakit + r.Alpa,
      ]),
      styles: { fontSize: 9, cellPadding: 2.8 },
      headStyles: { fillColor: [15, 92, 92] },
      columnStyles: {
        0: { cellWidth: 12, halign: 'center' },
        2: { cellWidth: 18, halign: 'center' },
        3: { cellWidth: 16, halign: 'center' },
        4: { cellWidth: 16, halign: 'center' },
        5: { cellWidth: 16, halign: 'center' },
        6: { cellWidth: 18, halign: 'center' },
      },
    });

    let finalY = getLastAutoTableFinalY(doc) + 7;
    doc.setFontSize(8);
    doc.text(
      'Catatan: Hadir = Hari Efektif (Sen–Jum, tanpa libur nasional) dikurangi (Izin + Sakit + Alpa).',
      14,
      finalY
    );
    finalY += 4.5;

    if (eff.excludedNational.length) {
      const liburStr =
        'Libur dikecualikan: ' +
        eff.excludedNational.map((h) => `${formatDateDisplay(h.date)} (${h.label})`).join(', ');
      const lines = doc.splitTextToSize(liburStr, 182) as string[];
      doc.text(lines, 14, finalY);
      finalY += lines.length * 4 + 2;
    } else {
      finalY += 1.5;
    }

    doc.setFontSize(8.5);
    doc.text('Catatan Ketentuan SP Alpa:', 14, finalY);
    doc.text('- SP 1 = 3 hari alpa (15 poin)', 14, finalY + 5);
    doc.text('- SP 2 = 6 hari alpa (30 poin)', 14, finalY + 10);
    doc.text('- SP 3 = 15 hari alpa (75 poin)', 14, finalY + 15);

    doc.save(`Rekap_Lengkap_Absensi_${loggedClass.replace(/\s+/g, '_')}_${start}_sd_${end}.pdf`);
    return;
  }

  // Mode 'isa'
  const map: Record<string, { nama: string; Izin: number; Sakit: number; Alpa: number }> = {};
  classRows.forEach((r) => {
    const st = normalizeAbsensiStatus(r.status);
    if (st !== 'Izin' && st !== 'Sakit' && st !== 'Alpa') return;
    if (!map[r.nama]) map[r.nama] = { nama: r.nama, Izin: 0, Sakit: 0, Alpa: 0 };
    map[r.nama][st] += 1;
  });

  const rows = Object.values(map).sort((a, b) => a.nama.localeCompare(b.nama));
  if (!rows.length) {
    onToast('Tidak ada data Izin/Sakit/Alpa pada rentang tanggal ini.', 'info');
    return;
  }

  doc.setFontSize(11);
  doc.text(`Rekap I/S/A Absensi — Kelas ${loggedClass}`, 14, 22);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Periode: ${formatDateDisplay(start)} s/d ${formatDateDisplay(end)}`, 14, 28);

  autoTable(doc, {
    startY: 33,
    head: [['No', 'Nama Siswa', 'Izin', 'Sakit', 'Alpa', 'Total']],
    body: rows.map((r, idx) => [idx + 1, r.nama, r.Izin, r.Sakit, r.Alpa, r.Izin + r.Sakit + r.Alpa]),
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: { fillColor: [15, 92, 92] },
  });

  const finalY = getLastAutoTableFinalY(doc) + 8;
  doc.setFontSize(8.5);
  doc.text('Catatan Ketentuan SP Alpa:', 14, finalY);
  doc.text('- SP 1 = 3 hari alpa (15 poin)', 14, finalY + 5);
  doc.text('- SP 2 = 6 hari alpa (30 poin)', 14, finalY + 10);
  doc.text('- SP 3 = 15 hari alpa (75 poin)', 14, finalY + 15);

  doc.save(`Rekap_ISA_Absensi_${loggedClass.replace(/\s+/g, '_')}_${start}_sd_${end}.pdf`);
}

export function exportPoinPDF(params: {
  mode: 'week' | 'month';
  loggedClass: string;
  poin: PoinRecord[];
  onToast: (message: string, type: ToastType) => void;
}): void {
  const { mode, loggedClass, poin, onToast } = params;
  const range = mode === 'week' ? getCurrentWeekRange() : getCurrentMonthRange();
  const key = normalizeClassKey(loggedClass);

  const rows = poin
    .filter((r) => {
      if (normalizeClassKey(r.kelas) !== key) return false;
      const ymd = parseToYMD(r.tanggal);
      return Boolean(ymd && ymd >= range.start && ymd <= range.end);
    })
    .sort((a, b) => parseToYMD(a.tanggal).localeCompare(parseToYMD(b.tanggal)) || a.sheetRow - b.sheetRow);

  if (!rows.length) {
    onToast('Tidak ada data pelanggaran poin pada periode ini.', 'info');
    return;
  }

  const totalPoin = rows.reduce((sum, r) => sum + (Number(r.poin) || 0), 0);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const label = mode === 'week' ? 'Rekap Perpekan' : 'Rekap Perbulan';

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('SMK NEGERI 1 MURUNG PUDAK', 14, 15);
  doc.setFontSize(11);
  doc.text(`${label} Poin Pelanggaran — Kelas ${loggedClass}`, 14, 22);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Periode: ${formatDateDisplay(range.start)} s/d ${formatDateDisplay(range.end)}`, 14, 28);

  autoTable(doc, {
    startY: 33,
    margin: { left: 14, right: 14 },
    head: [[
      'TANGGAL',
      'NAMA SISWA',
      'PELANGGARAN',
      'KATEGORI & SANKSI',
      'POIN',
      'KETERANGAN',
      'STATUS SANKSI',
      'RESPON',
    ]],
    body: rows.map((r) => [
      formatDateDisplay(r.tanggal),
      r.nama || '-',
      r.pelanggaran || '-',
      r.kategoriSanksi || '-',
      String(Number(r.poin) || 0),
      r.keterangan || '-',
      r.statusSanksi || 'Belum',
      r.respon || '-',
    ]),
    foot: [[
      { content: 'TOTAL POIN', colSpan: 4, styles: { halign: 'right' } },
      { content: String(totalPoin), styles: { halign: 'right' } },
      { content: '', colSpan: 3 },
    ]],
    showFoot: 'lastPage',
    styles: { fontSize: 7.5, cellPadding: 2.5, overflow: 'linebreak', valign: 'top' },
    headStyles: { fillColor: [15, 92, 92], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.2 },
    footStyles: { fillColor: [241, 245, 249], textColor: [17, 24, 39], fontStyle: 'bold', fontSize: 8 },
    columnStyles: {
      0: { cellWidth: 21 },
      1: { cellWidth: 34 },
      2: { cellWidth: 58 },
      3: { cellWidth: 42 },
      4: { cellWidth: 14, halign: 'right' },
      5: { cellWidth: 28 },
      6: { cellWidth: 29 },
      7: { cellWidth: 43 },
    },
  });

  const finalY = getLastAutoTableFinalY(doc) + 7;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('Catatan: Poin pelanggaran yang sudah diberi sanksi otomatis dikurangi menjadi 0.', 14, finalY);

  doc.save(`Rekap_Poin_${loggedClass.replace(/\s+/g, '_')}_${mode}_${getLocalToday()}.pdf`);
}
