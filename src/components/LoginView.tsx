import { useState, type FormEvent } from 'react';
import type { AkunRecord } from '../types';
import { normalizeClassKey } from '../utils/dates';
import { SchoolCrest } from './SchoolCrest';

interface LoginViewProps {
  akun: AkunRecord[];
  loading: boolean;
  fetchError: string;
  onRetry: () => void;
  onLoginSuccess: (kelas: string) => void;
}

export function LoginView({
  akun,
  loading,
  fetchError,
  onRetry,
  onLoginSuccess,
}: LoginViewProps) {
  const [selectedClass, setSelectedClass] = useState('');
  const [formError, setFormError] = useState('');

  const displayError = formError || fetchError;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedClass) {
      setFormError('Silakan pilih kelas terlebih dahulu.');
      return;
    }
    const match = akun.find(
      (a) => normalizeClassKey(a.kelas) === normalizeClassKey(selectedClass)
    );
    if (!match) {
      setFormError('Kelas yang dipilih tidak ditemukan.');
      return;
    }
    setFormError('');
    onLoginSuccess(match.kelas);
  }

  return (
    <section className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-borderline bg-surface p-8 shadow-sm">
        <div className="mb-6 text-center">
          <SchoolCrest />
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            SMK Negeri 1 Murung Pudak
          </p>
          <h2 className="mt-1.5 text-xl font-bold tracking-tight text-ink">
            Pilih Kelas
          </h2>
          <p className="mt-1 text-xs text-muted">
            Rekap Absen dan Poin Wali Kelas
          </p>
        </div>

        {loading && (
          <div className="mb-4 rounded-lg border border-borderline bg-canvas px-4 py-3 text-sm text-muted">
            Memuat daftar kelas dari Google Sheet...
          </div>
        )}

        {displayError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-class"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Kelas
            </label>
            <select
              id="login-class"
              required
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                if (formError) setFormError('');
              }}
              className="w-full rounded-lg border border-borderline bg-white px-3.5 py-2.5 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">
                {akun.length ? '-- Pilih Kelas --' : '-- Daftar kelas belum tersedia --'}
              </option>
              {akun.map((a) => (
                <option key={a.kelas} value={a.kelas}>
                  {a.kelas}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full whitespace-nowrap rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            Masuk
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => {
              setFormError('');
              onRetry();
            }}
            className="whitespace-nowrap rounded px-1 py-0.5 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            Muat Ulang Daftar Kelas
          </button>
        </div>
      </div>
    </section>
  );
}
