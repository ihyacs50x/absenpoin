import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AbsensiView } from './components/AbsensiView';
import { CoverView } from './components/CoverView';
import { LoginView } from './components/LoginView';
import { MenuView } from './components/MenuView';
import { PoinView } from './components/PoinView';
import { SpotlightTour } from './components/SpotlightTour';
import { Toast } from './components/Toast';
import { SESSION_KEY, STALE_STORAGE_KEYS, findRuleByNo } from './data/constants';
import type {
  AbsensiFormRow,
  AbsensiRecord,
  AkunRecord,
  PoinFormRow,
  PoinRecord,
  SiswaRecord,
  ToastState,
  ToastType,
  TourKey,
  ViewId,
} from './types';
import { fetchSheetData, postAbsensi, postPoin, postUpdateSanksi } from './utils/api';
import { formatLocalTimestamp, normalizeClassKey } from './utils/dates';

export default function App() {
  const [view, setView] = useState<ViewId>('cover');
  const [loggedClass, setLoggedClass] = useState<string>('');
  const [akun, setAkun] = useState<AkunRecord[]>([]);
  const [siswa, setSiswa] = useState<SiswaRecord[]>([]);
  const [absensi, setAbsensi] = useState<AbsensiRecord[]>([]);
  const [poin, setPoin] = useState<PoinRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string>('');
  const [toast, setToast] = useState<ToastState | null>(null);
  const [activeTour, setActiveTour] = useState<TourKey | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const tourTriggerRef = useRef<HTMLElement | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const loadAllData = useCallback(
    async (showMessage: boolean) => {
      setLoading(true);
      setFetchError('');
      try {
        const bundle = await fetchSheetData();
        setAkun(bundle.akun);
        setSiswa(bundle.siswa);
        setAbsensi(bundle.absensi);
        setPoin(bundle.poin);
        if (showMessage) {
          showToast('Data berhasil disegarkan dari Google Sheet.', 'success');
        }
      } catch {
        setFetchError(
          'Gagal memuat data dari Google Sheet. Periksa koneksi internet lalu coba lagi.'
        );
        showToast('Gagal memuat data dari Google Sheet.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  // Hapus cache lokal lama, pulihkan sesi login sementara, lalu muat data Google Sheet
  useEffect(() => {
    try {
      STALE_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        setLoggedClass(saved);
        setView('menu');
      }
    } catch {
      // Abaikan jika browser memblokir storage
    }
    void loadAllData(false);
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [loadAllData]);

  const classStudents = useMemo(() => {
    const key = normalizeClassKey(loggedClass);
    return siswa
      .filter((s) => normalizeClassKey(s.kelas) === key && s.nama)
      .map((s) => s.nama);
  }, [siswa, loggedClass]);

  const persistSessionClass = useCallback((kelas: string) => {
    setLoggedClass(kelas);
    try {
      if (kelas) sessionStorage.setItem(SESSION_KEY, kelas);
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }, []);

  const handleLogout = useCallback(() => {
    setActiveTour(null);
    persistSessionClass('');
    setView('cover');
  }, [persistSessionClass]);

  const handleSaveAbsensi = useCallback(
    async ({ tanggal, rows }: { tanggal: string; rows: AbsensiFormRow[] }): Promise<boolean> => {
      try {
        await postAbsensi({
          kelas: loggedClass,
          tanggal,
          data: rows.map((r) => ({
            nama: r.nama,
            status: r.status,
            keterangan: r.keterangan.trim(),
          })),
        });

        const ts = formatLocalTimestamp();
        const optimistic: AbsensiRecord[] = rows.map((r) => ({
          kelas: loggedClass,
          tanggal,
          nama: r.nama,
          status: r.status,
          keterangan: r.keterangan.trim(),
          waktuInput: ts,
        }));
        setAbsensi((prev) => [...prev, ...optimistic]);
        showToast('Absensi dikirim ke Google Sheet. Menyinkronkan...', 'success');

        window.setTimeout(() => {
          void loadAllData(false);
        }, 1400);
        return true;
      } catch {
        showToast('Gagal mengirim absensi. Periksa koneksi internet.', 'error');
        return false;
      }
    },
    [loggedClass, loadAllData, showToast]
  );

  const handleSavePoin = useCallback(
    async ({ tanggal, rows }: { tanggal: string; rows: PoinFormRow[] }): Promise<boolean> => {
      const items = rows.flatMap((r) => {
        const rule = findRuleByNo(r.ruleNo);
        if (!r.nama || !rule) return [];
        return [
          {
            kelas: loggedClass,
            tanggal,
            nama: r.nama,
            pelanggaran: `${rule.no}. ${rule.nama}`,
            kategoriSanksi: `${rule.kategori} — ${rule.sanksi}`,
            poin: rule.poin,
            keterangan: r.keterangan.trim(),
            statusSanksi: 'Belum',
            respon: '',
          },
        ];
      });

      if (!items.length) {
        showToast('Pilih minimal 1 siswa dan jenis pelanggaran.', 'error');
        return false;
      }

      try {
        await postPoin({ kelas: loggedClass, tanggal, items });
        showToast('Data pelanggaran dikirim. Menyinkronkan dengan Google Sheet...', 'success');
        window.setTimeout(() => {
          void loadAllData(false);
        }, 1500);
        return true;
      } catch {
        showToast('Gagal mengirim data pelanggaran. Periksa koneksi internet.', 'error');
        return false;
      }
    },
    [loggedClass, loadAllData, showToast]
  );

  const handleMarkSanction = useCallback(
    async (record: PoinRecord) => {
      const ts = formatLocalTimestamp();
      const poinSebelum = Number(record.poin) || 0;
      const responText = `Sudah Diberi Sanksi (${ts})${poinSebelum > 0 ? ` | Poin ${poinSebelum} -> 0` : ''}`;

      setPoin((prev) =>
        prev.map((item) =>
          item.sheetRow === record.sheetRow
            ? { ...item, poin: 0, statusSanksi: 'Sudah Diberi Sanksi', respon: responText }
            : item
        )
      );

      try {
        await postUpdateSanksi({
          sheetRow: record.sheetRow,
          kelas: record.kelas,
          tanggal: record.tanggal,
          nama: record.nama,
          pelanggaran: record.pelanggaran,
          poinSebelum,
          respon: responText,
        });
        showToast(`Sanksi ${record.nama} selesai. Poin dikurangi menjadi 0.`, 'success');
        window.setTimeout(() => {
          void loadAllData(false);
        }, 1500);
      } catch {
        showToast('Gagal memperbarui status sanksi.', 'error');
        void loadAllData(false);
      }
    },
    [loadAllData, showToast]
  );

  const handleStartTour = useCallback((key: TourKey, triggerEl: HTMLElement | null) => {
    tourTriggerRef.current = triggerEl;
    setActiveTour(key);
  }, []);

  return (
    <>
      <Toast toast={toast} />

      {view === 'cover' && (
        <CoverView
          onEnter={() => {
            if (loggedClass) {
              setView('menu');
            } else {
              setView('login');
              if (!akun.length && !loading) void loadAllData(false);
            }
          }}
        />
      )}

      {view === 'login' && (
        <LoginView
          akun={akun}
          loading={loading}
          fetchError={fetchError}
          onBack={() => setView('cover')}
          onRetry={() => void loadAllData(true)}
          onLoginSuccess={(kelas) => {
            persistSessionClass(kelas);
            setView('menu');
          }}
        />
      )}

      {view === 'menu' && (
        <MenuView
          loggedClass={loggedClass}
          onOpenAbsensi={() => setView('absensi')}
          onOpenPoin={() => setView('poin')}
          onLogout={handleLogout}
        />
      )}

      {view === 'absensi' && (
        <AbsensiView
          loggedClass={loggedClass}
          students={classStudents}
          absensi={absensi}
          onBackMenu={() => {
            setActiveTour(null);
            setView('menu');
          }}
          onLogout={handleLogout}
          onRefresh={() => void loadAllData(true)}
          onSaveAbsensi={handleSaveAbsensi}
          onStartTour={(el) => handleStartTour('absensi', el)}
          onToast={showToast}
        />
      )}

      {view === 'poin' && (
        <PoinView
          loggedClass={loggedClass}
          students={classStudents}
          poin={poin}
          onBackMenu={() => {
            setActiveTour(null);
            setView('menu');
          }}
          onLogout={handleLogout}
          onRefresh={() => void loadAllData(true)}
          onSavePoin={handleSavePoin}
          onMarkSanction={handleMarkSanction}
          onStartTour={(el) => handleStartTour('poin', el)}
          onToast={showToast}
        />
      )}

      <SpotlightTour
        tourKey={activeTour}
        triggerRef={tourTriggerRef}
        onClose={() => setActiveTour(null)}
      />
    </>
  );
}
