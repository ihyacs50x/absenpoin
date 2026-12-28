import { AlertTriangle, ClipboardCheck, LogOut } from 'lucide-react';

interface MenuViewProps {
  loggedClass: string;
  onOpenAbsensi: () => void;
  onOpenPoin: () => void;
  onLogout: () => void;
}

export function MenuView({ loggedClass, onOpenAbsensi, onOpenPoin, onLogout }: MenuViewProps) {
  return (
    <section className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-borderline pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              SMK Negeri 1 Murung Pudak
            </p>
            <h2 className="mt-1 text-2xl font-bold text-ink">Kelas {loggedClass}</h2>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-borderline bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </header>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onOpenAbsensi}
            className="group rounded-xl border border-borderline bg-surface p-6 text-left shadow-sm transition hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-ink group-hover:text-primary">Absensi</h3>
            <p className="mt-1.5 text-sm text-muted">
              Catat siswa Izin, Sakit, atau Alpa serta unduh rekap mingguan dan bulanan PDF.
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenPoin}
            className="group rounded-xl border border-borderline bg-surface p-6 text-left shadow-sm transition hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-ink group-hover:text-primary">Poin</h3>
            <p className="mt-1.5 text-sm text-muted">
              Catat pelanggaran tata tertib (44 pasal), tandai sanksi, dan unduh rekap PDF.
            </p>
          </button>
        </div>
      </div>
    </section>
  );
}
