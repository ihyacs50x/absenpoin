import { Eye, EyeOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { AkunRecord } from '../types';
import { normalizeClassKey } from '../utils/dates';

interface LoginViewProps {
  akun: AkunRecord[];
  loading: boolean;
  fetchError: string;
  onBack: () => void;
  onRetry: () => void;
  onLoginSuccess: (kelas: string) => void;
}

export function LoginView({
  akun,
  loading,
  fetchError,
  onBack,
  onRetry,
  onLoginSuccess,
}: LoginViewProps) {
  const [selectedClass, setSelectedClass] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const displayError = formError || fetchError;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedClass) {
      setFormError('Silakan pilih kelas terlebih dahulu.');
      return;
    }
    const match = akun.find(
      (a) =>
        normalizeClassKey(a.kelas) === normalizeClassKey(selectedClass) &&
        a.password === password.trim()
    );
    if (!match) {
      setFormError('Password kelas tidak sesuai.');
      return;
    }
    setFormError('');
    setPassword('');
    setShowPassword(false);
    onLoginSuccess(match.kelas);
  }

  return (
    <section className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-borderline bg-surface p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Akses Wali Kelas
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink">Masuk Akun Kelas</h2>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="whitespace-nowrap shrink-0 text-xs font-semibold text-muted hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded px-1 py-0.5"
          >
            Kembali
          </button>
        </div>

        {loading && (
          <div className="mb-4 rounded-lg border border-borderline bg-canvas px-4 py-3 text-sm text-muted">
            Memuat daftar akun kelas dari Google Sheet...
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
                {akun.length ? '-- Pilih Kelas --' : '-- Akun kelas belum tersedia --'}
              </option>
              {akun.map((a) => (
                <option key={a.kelas} value={a.kelas}>
                  {a.kelas}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted"
            >
              Password Kelas
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="Masukkan password kelas"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (formError) setFormError('');
                }}
                className="w-full rounded-lg border border-borderline bg-white py-2.5 pl-3.5 pr-10 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted transition hover:text-primary focus:outline-none"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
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
            className="whitespace-nowrap text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 rounded px-1 py-0.5"
          >
            Muat Ulang Data Akun
          </button>
        </div>
      </div>
    </section>
  );
}
