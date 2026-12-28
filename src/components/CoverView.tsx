import { ArrowRight } from 'lucide-react';
import { SchoolCrest } from './SchoolCrest';

interface CoverViewProps {
  onEnter: () => void;
}

export function CoverView({ onEnter }: CoverViewProps) {
  return (
    <section className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-borderline bg-surface p-8 text-center shadow-sm sm:p-10">
        <SchoolCrest />
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          SMK Negeri 1 Murung Pudak
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Rekap Absen dan Poin Wali Kelas
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Pencatatan kehadiran siswa (Izin, Sakit, Alpa) dan pelanggaran tata tertib yang terhubung langsung ke Google Sheet sekolah.
        </p>
        <div className="mt-8">
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:w-auto"
          >
            <span>Masuk</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
