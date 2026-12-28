import { AlertTriangle, ClipboardCheck, HelpCircle, LogOut } from 'lucide-react';
import { useState } from 'react';
import type { TourKey } from '../types';

interface WorkspaceHeaderProps {
  activeTab: TourKey;
  loggedClass: string;
  onSelectTab: (tab: TourKey) => void;
  onStartTour: (triggerEl: HTMLElement | null) => void;
  onLogout: () => void;
}

export function WorkspaceHeader({
  activeTab,
  loggedClass,
  onSelectTab,
  onStartTour,
  onLogout,
}: WorkspaceHeaderProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoSrc = `${import.meta.env.BASE_URL}assets/aistudio/logo_74aa6821.png`;

  return (
    <div className="sticky top-0 z-30 border-b border-borderline bg-surface">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6">
        {/* Top Row: Identitas Kelas & Aksi Ringkas */}
        <header className="flex items-center justify-between gap-2 py-2.5 sm:gap-3 sm:py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-borderline bg-canvas p-1 sm:h-10 sm:w-10">
              {!logoFailed ? (
                <img
                  src={logoSrc}
                  alt="Logo SMK Negeri 1 Murung Pudak"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <span className="text-[10px] font-bold text-primary">MP</span>
              )}
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold leading-tight text-ink sm:text-base">
                <span className="sm:hidden">Rekap Wali Kelas</span>
                <span className="hidden sm:inline">Rekap Absen dan Poin Wali Kelas</span>
              </h1>
              <p className="truncate text-[11px] font-medium leading-snug text-muted sm:text-xs">
                Kelas Aktif: <span className="font-semibold text-primary">{loggedClass}</span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              id="btn-workspace-tour"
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

        {/* Underline Tab Bar */}
        <nav
          id="workspace-tabs"
          role="tablist"
          aria-label="Modul Wali Kelas"
          className="-mb-px flex items-center gap-1 sm:gap-2"
        >
          <button
            type="button"
            role="tab"
            id="tab-absensi"
            aria-selected={activeTab === 'absensi'}
            aria-controls="panel-absensi"
            onClick={() => onSelectTab('absensi')}
            className={`relative inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30 sm:px-4 ${
              activeTab === 'absensi'
                ? 'font-semibold text-primary'
                : 'font-medium text-muted hover:text-ink'
            }`}
          >
            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Absensi</span>
            <span className="hidden sm:inline">Absensi Siswa</span>
            {activeTab === 'absensi' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-1 bottom-0 h-[3px] rounded-t-full bg-primary"
              />
            )}
          </button>

          <button
            type="button"
            role="tab"
            id="tab-poin"
            aria-selected={activeTab === 'poin'}
            aria-controls="panel-poin"
            onClick={() => onSelectTab('poin')}
            className={`relative inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30 sm:px-4 ${
              activeTab === 'poin'
                ? 'font-semibold text-primary'
                : 'font-medium text-muted hover:text-ink'
            }`}
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Poin</span>
            <span className="hidden sm:inline">Poin Pelanggaran</span>
            {activeTab === 'poin' && (
              <span
                aria-hidden="true"
                className="absolute inset-x-1 bottom-0 h-[3px] rounded-t-full bg-primary"
              />
            )}
          </button>
        </nav>
      </div>
    </div>
  );
}
