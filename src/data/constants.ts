import type { RuleItem } from '../types';

export const GAS_URL =
  'https://script.google.com/macros/s/AKfycbzmjdhGnv-F2I90zTEeaebXhUQZDAnVQFOjp72WLZSKare7waDdm4ANoLNwRlE4jyr4mA/exec';

export const SESSION_KEY = 'smkn1mp_logged_class';

export const STALE_STORAGE_KEYS = [
  'smkn1mp_poin_backup_v1',
  'smkn1mp_school_holidays_v1',
];

// Hari Libur Nasional Indonesia resmi (SKB 3 Menteri) tahun 2025, 2026, dan 2027
export const NATIONAL_HOLIDAYS: Record<string, string> = {
  // 2025
  '2025-01-01': 'Tahun Baru 2025 Masehi',
  '2025-01-27': 'Isra Mikraj Nabi Muhammad SAW',
  '2025-01-29': 'Tahun Baru Imlek 2576 Kongzili',
  '2025-03-29': 'Hari Suci Nyepi (Tahun Baru Saka 1947)',
  '2025-03-31': 'Hari Raya Idulfitri 1446 H',
  '2025-04-01': 'Hari Raya Idulfitri 1446 H',
  '2025-04-18': 'Wafat Yesus Kristus',
  '2025-04-20': 'Kebangkitan Yesus Kristus (Paskah)',
  '2025-05-01': 'Hari Buruh Internasional',
  '2025-05-12': 'Hari Raya Waisak 2569 BE',
  '2025-05-29': 'Kenaikan Yesus Kristus',
  '2025-06-01': 'Hari Lahir Pancasila',
  '2025-06-06': 'Hari Raya Iduladha 1446 H',
  '2025-06-27': 'Tahun Baru Islam 1447 H',
  '2025-08-17': 'Proklamasi Kemerdekaan RI',
  '2025-09-05': 'Maulid Nabi Muhammad SAW',
  '2025-12-25': 'Hari Raya Natal',
  // 2026
  '2026-01-01': 'Tahun Baru 2026 Masehi',
  '2026-01-16': 'Isra Mikraj Nabi Muhammad SAW',
  '2026-02-17': 'Tahun Baru Imlek 2577 Kongzili',
  '2026-03-19': 'Hari Suci Nyepi (Tahun Baru Saka 1948)',
  '2026-03-21': 'Hari Raya Idulfitri 1447 H',
  '2026-03-22': 'Hari Raya Idulfitri 1447 H',
  '2026-04-03': 'Wafat Yesus Kristus',
  '2026-04-05': 'Kebangkitan Yesus Kristus (Paskah)',
  '2026-05-01': 'Hari Buruh Internasional',
  '2026-05-14': 'Kenaikan Yesus Kristus',
  '2026-05-27': 'Hari Raya Iduladha 1447 H',
  '2026-05-31': 'Hari Raya Waisak 2570 BE',
  '2026-06-01': 'Hari Lahir Pancasila',
  '2026-06-16': 'Tahun Baru Islam 1448 H',
  '2026-08-17': 'Proklamasi Kemerdekaan RI',
  '2026-08-25': 'Maulid Nabi Muhammad SAW',
  '2026-12-25': 'Hari Raya Natal',
  // 2027
  '2027-01-01': 'Tahun Baru 2027 Masehi',
  '2027-01-05': 'Isra Mikraj Nabi Muhammad SAW',
  '2027-02-06': 'Tahun Baru Imlek 2578 Kongzili',
  '2027-03-08': 'Hari Suci Nyepi (Tahun Baru Saka 1949)',
  '2027-03-10': 'Hari Raya Idulfitri 1448 H',
  '2027-03-11': 'Hari Raya Idulfitri 1448 H',
  '2027-03-26': 'Wafat Yesus Kristus',
  '2027-03-28': 'Kebangkitan Yesus Kristus (Paskah)',
  '2027-05-01': 'Hari Buruh Internasional',
  '2027-05-06': 'Kenaikan Yesus Kristus',
  '2027-05-17': 'Hari Raya Iduladha 1448 H',
  '2027-05-20': 'Hari Raya Waisak 2571 BE',
  '2027-06-01': 'Hari Lahir Pancasila',
  '2027-06-06': 'Tahun Baru Islam 1449 H',
  '2027-08-15': 'Maulid Nabi Muhammad SAW',
  '2027-08-17': 'Proklamasi Kemerdekaan RI',
  '2027-12-25': 'Hari Raya Natal',
  '2027-12-26': 'Isra Mikraj Nabi Muhammad SAW',
};

// 44 Pasal Tata Tertib Siswa SMKN 1 Murung Pudak (Tata_Tertib_Siswa_2026)
export const RULES: RuleItem[] = [
  // Ringan (1-18)
  { no: 1, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 2, nama: 'Makan / minum dalam kelas pada saat PBM berlangsung' },
  { no: 2, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 3, nama: 'Penggunaan sendal di luar waktu berwudhu' },
  { no: 3, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Terlambat masuk kelas pada saat KBM berlangsung' },
  { no: 4, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Membuang sampah tidak pada tempatnya' },
  { no: 5, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Membuat masalah/menggunakan HP untuk ngegame pada saat KBM berlangsung/pada saat PKL' },
  { no: 6, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Meninggalkan alat-alat tulis, buku pelajaran dan perlengkapan ibadah di dalam kelas' },
  { no: 7, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Tidak ikut upacara/Pramuka/Jumat (bersih, sehat, takwa, kreasi dll) dalam kegiatan atas nama sekolah' },
  { no: 8, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Menggunakan assesoris yang tidak sepatutnya (selain atribut sekolah)' },
  { no: 9, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Tidak masuk sekolah tanpa keterangan (alpa) termasuk pada saat Praktik Kerja Lapangan (PKL)' },
  { no: 10, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 5, nama: 'Menggunakan knalpot tanpa filter' },
  { no: 11, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 10, nama: 'Mengotori merusak benda milik sekolah/orang lain/corat-coret dinding dan fasilitas' },
  { no: 12, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 10, nama: 'Menerima tamu di luar pagar tanpa ijin piket' },
  { no: 13, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 10, nama: 'Izin keluar sekolah melebihi dari waktu yang ditentukan' },
  { no: 14, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 10, nama: 'Memakai pakaian sekolah dan atribut yang tidak sesuai dengan ketentuan' },
  { no: 15, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 10, nama: 'Tidak memakai atribut yang tidak sesuai dengan ketentuan' },
  { no: 16, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 10, nama: 'Rambut panjang (laki-laki)/berkuku panjang/menggunakan make up secara berlebihan' },
  { no: 17, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 10, nama: 'Bermain kartu (Uno, Remi, Domino dll) di lingkungan sekolah' },
  { no: 18, kategori: 'Ringan', sanksi: 'Peringatan ke-1', poin: 15, nama: 'Rambut di cat selain warna hitam' },
  // Sedang (19-24)
  { no: 19, kategori: 'Sedang', sanksi: 'Peringatan ke-2 / surat pemanggilan orang tua ke-1 & ke-2', poin: 15, nama: 'Bergandengan tangan secara sengaja dengan lawan jenis' },
  { no: 20, kategori: 'Sedang', sanksi: 'Peringatan ke-2 / surat pemanggilan orang tua ke-1 & ke-2', poin: 20, nama: 'Keluar lingkungan sekolah/kelas tanpa izin guru mata diklat/guru piket saat PBM berlangsung' },
  { no: 21, kategori: 'Sedang', sanksi: 'Peringatan ke-2 / surat pemanggilan orang tua ke-1 & ke-2', poin: 20, nama: 'Keluar tidak melewati pintu gerbang/loncat pagar' },
  { no: 22, kategori: 'Sedang', sanksi: 'Peringatan ke-2 / surat pemanggilan orang tua ke-1 & ke-2', poin: 25, nama: 'Membawa rokok kedalam lingkungan sekolah' },
  { no: 23, kategori: 'Sedang', sanksi: 'Peringatan ke-2 / surat pemanggilan orang tua ke-1 & ke-2', poin: 25, nama: 'Mengancam yang sifatnya mengajak berkelahi' },
  { no: 24, kategori: 'Sedang', sanksi: 'Peringatan ke-2 / surat pemanggilan orang tua ke-1 & ke-2', poin: 30, nama: 'Berpelukan saat berboncengan di lingkungan sekolah maupun diluar sekolah' },
  // Berat (25-44)
  { no: 25, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 35, nama: 'Tidak menyelesaikan kegiatan belajar dan Praktik Kerja Lapangan (PKL) sesuai prosedur yang ada baik di dalam sekolah maupun di luar sekolah' },
  { no: 26, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 35, nama: 'Tidak melaksanakan ibadah di sekolah (sholat berjemaah dan ibadah lainnya)' },
  { no: 27, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 35, nama: 'Membawa obat-obatan tertentu secara berlebihan dipergunakan tidak sesuai dosis (komik, dekstro)' },
  { no: 28, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 35, nama: 'Memalsukan tanda tangan orang tua/wali, kepala sekolah, guru piket, pembimbing lapangan PKL atas surat ijin tidak masuk dll' },
  { no: 29, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 40, nama: 'Membuat dan menyebarluaskan foto atau video membuat jelek citra sekolah' },
  { no: 30, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 40, nama: 'Memberi keterangan palsu/berbohong' },
  { no: 31, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 40, nama: 'Bermain kartu, judi online dengan taruhan' },
  { no: 32, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 40, nama: 'Merokok dalam lingkungan/diluar sekolah dengan seragam sekolah' },
  { no: 33, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 40, nama: 'Berbicara kasar/tidak sopan/bertindak brutal kepada guru, karyawan dan pimpinan sekolah' },
  { no: 34, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 50, nama: 'Membuat dan menyebarluaskan foto/video porno dengan sengaja' },
  { no: 35, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 50, nama: 'Berkelahi/tawuran di dalam dan di luar lingkungan sekolah (dipisah)' },
  { no: 36, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 50, nama: 'Membawa senjata tajam ke lingkungan sekolah' },
  { no: 37, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 50, nama: 'Pemerasan atau pemalakan di dalam atau di luar lingkungan sekolah' },
  { no: 38, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 50, nama: 'Melakukan tindakan bullying di dalam atau di luar lingkungan sekolah' },
  { no: 39, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 50, nama: 'Berciuman dengan lawan jenis dan atau sesama jenis' },
  { no: 40, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 75, nama: 'Mencuri barang milik orang lain baik di dalam atau di luar lingkungan sekolah' },
  { no: 41, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 100, nama: 'Terlibat tindakan prostitusi dan asusila baik secara online maupun offline' },
  { no: 42, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 100, nama: 'Terlibat pergaulan bebas dengan segala akibatnya' },
  { no: 43, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 100, nama: 'Menggunakan dan memperjualbelikan miras / NAPZA' },
  { no: 44, kategori: 'Berat', sanksi: 'Peringatan ke-3 (Pembinaan oleh Orang Tua / Wali)', poin: 100, nama: 'Melakukan tindakan kriminal dan sudah diproses oleh pihak yang berwajib' },
];

export function findRuleByNo(no: string | number): RuleItem | null {
  return RULES.find((r) => String(r.no) === String(no)) || null;
}
