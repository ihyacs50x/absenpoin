import type { TourDefinition, TourKey } from '../types';

export const TOURS: Record<TourKey, TourDefinition> = {
  absensi: {
    label: 'Panduan Absensi',
    steps: [
      {
        target: '#workspace-tabs',
        title: 'Pindah Halaman Lewat Tab',
        desc: 'Gunakan tab Absensi dan Poin di bagian atas untuk berpindah cepat antara pencatatan kehadiran dan pelanggaran tata tertib tanpa kembali ke menu.',
        tip: 'Kelas aktif dan tombol Panduan selalu tersedia di bagian atas layar.',
      },
      {
        target: '#absensi-date-wrap',
        title: 'Pilih Tanggal Absensi',
        desc: 'Tentukan tanggal ketidakhadiran siswa. Kolom ini otomatis terisi tanggal hari ini, tetapi bisa diubah untuk input susulan.',
      },
      {
        target: '#absensi-rows',
        title: 'Input Siswa Tidak Hadir',
        desc: 'Catat hanya siswa yang Izin, Sakit, atau Alpa beserta keterangan opsionalnya. Siswa yang tidak diinput dianggap Hadir.',
        tip: 'Nama siswa yang sudah dipilih di baris lain otomatis disembunyikan agar tidak ganda.',
      },
      {
        target: '#btn-absensi-add-row',
        title: 'Tambah Baris Siswa',
        desc: 'Gunakan tombol ini bila pada hari yang sama terdapat lebih dari satu siswa yang tidak masuk sekolah.',
      },
      {
        target: '#btn-absensi-save',
        title: 'Simpan ke Google Sheet',
        desc: 'Mengirim seluruh baris absensi sekaligus ke Google Sheet sekolah. Data yang tersimpan langsung muncul pada tabel riwayat di bawah.',
        tip: 'Pastikan koneksi internet stabil saat menyimpan karena data tidak disimpan sebagai draf di HP.',
      },
      {
        target: '#absensi-date-range-wrap',
        title: 'Atur Rentang Tanggal Rekap',
        desc: 'Pilih Dari Tanggal dan Sampai Tanggal untuk menentukan periode perhitungan hari efektif belajar sekaligus filter ekspor PDF.',
      },
      {
        target: '#absensi-effective-summary',
        title: 'Hitungan Hari Efektif Otomatis',
        desc: 'Sistem otomatis menghitung hari efektif Senin–Jumat dan mengecualikan Hari Libur Nasional Indonesia (2025–2027) untuk menghitung jumlah Hadir di PDF.',
      },
      {
        target: '#absensi-toolbar-actions',
        title: 'Segarkan & Unduh Rekap PDF',
        desc: 'Klik Segarkan bila Anda baru mengedit data langsung di Google Sheet. Gunakan Rekap Lengkap (PDF) untuk menyertakan Hadir seluruh siswa, atau Rekap I/S/A (PDF) khusus ketidakhadiran.',
      },
      {
        target: '#absensi-history-wrap',
        title: 'Riwayat Daftar Absensi',
        desc: 'Menampilkan seluruh catatan Izin, Sakit, dan Alpa kelas Anda yang diurutkan dari tanggal paling baru. Anda dapat menggeser tabel ke samping pada layar HP.',
        tip: 'Jika ada baris berstatus Hadir di Google Sheet, baris tersebut otomatis disembunyikan dari layar ini.',
      },
    ],
  },
  poin: {
    label: 'Panduan Poin',
    steps: [
      {
        target: '#workspace-tabs',
        title: 'Pindah Halaman Lewat Tab',
        desc: 'Anda sedang berada di tab Poin Pelanggaran. Klik tab Absensi kapan saja untuk kembali mencatat kehadiran siswa kelas aktif ini.',
      },
      {
        target: '#poin-date-wrap',
        title: 'Pilih Tanggal Pelanggaran',
        desc: 'Atur tanggal kejadian pelanggaran tata tertib. Bawaannya otomatis mengarah ke tanggal hari ini.',
      },
      {
        target: '#poin-rows',
        title: 'Pilih Siswa & Pasal (44 Pasal)',
        desc: 'Pilih nama siswa lalu tentukan pasal pelanggaran sesuai kelompok Ringan, Sedang, atau Berat. Anda juga bisa menambahkan catatan singkat di kolom Keterangan.',
        tip: 'Jumlah poin, kategori, dan sanksi otomatis muncul tepat di bawah baris setelah pasal dipilih.',
      },
      {
        target: '#btn-poin-add-row',
        title: 'Tambah Baris Pelanggaran',
        desc: 'Klik tombol ini bila ingin mencatat lebih dari satu pelanggaran sekaligus dalam sekali simpan.',
      },
      {
        target: '#btn-poin-save',
        title: 'Simpan Poin Pelanggaran',
        desc: 'Menyimpan seluruh catatan pelanggaran ke Google Sheet sekolah dengan status awal "Belum". Riwayat akan langsung disinkronkan.',
      },
      {
        target: '#poin-toolbar-actions',
        title: 'Segarkan & Unduh Rekap PDF',
        desc: 'Klik Segarkan untuk menyinkronkan ulang data (termasuk bila ada baris dihapus di Google Sheet). Gunakan Rekap Perpekan atau Rekap Perbulan untuk mengunduh laporan PDF landscape lengkap dengan total poin.',
      },
      {
        target: '#poin-history-wrap',
        title: 'Tabel Riwayat Pelanggaran',
        desc: 'Menampilkan seluruh kolom data yang sinkron dengan sheet PoinPelanggaran. Pada layar kecil, geser tabel ke kanan/kiri untuk melihat semua kolom.',
      },
      {
        target: () =>
          document.querySelector<HTMLElement>('[data-poin-sanction-btn]') ||
          document.getElementById('th-poin-status'),
        title: 'Tandai Sudah Diberi Sanksi',
        desc: 'Setelah siswa menjalani pembinaan atau sanksi, klik tombol Sudah Diberi Sanksi di kolom ini. Waktu respon akan tercatat otomatis dan poin pelanggaran tersebut dikurangi menjadi 0.',
        tip: 'Perubahan langsung tersimpan ke Google Sheet sekolah.',
      },
    ],
  },
};
