import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Lock, Mail, User as UserIcon } from 'lucide-react';
import { api } from '../api/client';
import type { User } from '../types/motocare';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: string;
              size?: string;
              width?: number;
              text?: string;
              shape?: string;
            },
          ) => void;
        };
      };
    };
  }
}

interface AuthScreenProps {
  onAuthenticated: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const googleBtnRef = useRef<HTMLDivElement>(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!googleClientId || !googleBtnRef.current || !window.google) return;
    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: async (response) => {
        setError('');
        setLoading(true);
        try {
          const user = await api.googleAuth(response.credential);
          onAuthenticated(user);
        } catch (err) {
          setError(
            err instanceof Error ? err.message : 'Gagal login dengan Google',
          );
        } finally {
          setLoading(false);
        }
      },
    });
    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: 'outline',
      size: 'large',
      width: 320,
      text: 'continue_with',
      shape: 'pill',
    });
  }, [googleClientId, onAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const created = await api.createUser({ name, email, password });
        onAuthenticated(created);
      } else {
        const loggedUser = await api.login({ email: email.trim(), password });
        onAuthenticated(loggedUser);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-emerald-50/70 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden bg-[#123d2f] border border-emerald-700/40 shadow-2xl grid md:grid-cols-2">
        {/* Left Visual Panel */}
        <div className="relative p-8 flex flex-col justify-between bg-gradient-to-br from-[#164a39] via-[#123d2f] to-[#0d2e23] text-white">
          <div className="flex items-center gap-3">
            <img
              src="/logo-motorcare.png"
              alt="MotoCare AI"
              className="h-16 w-auto object-contain"
            />
          </div>

          <div className="my-6">
            <img
              src="/motor-duo.png"
              alt="Motor"
              className="w-full max-w-sm mx-auto object-contain drop-shadow-2xl"
            />
          </div>

          <p className="text-xs text-emerald-100/75">
            Pantau kondisi perawatan motor pribadi, jadwal servis, dan riwayat
            penggantian komponen dalam satu tempat.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 md:p-10 bg-[#103529] text-white flex flex-col justify-center">
          <h2 className="text-2xl font-extrabold mb-1 bg-gradient-to-r from-emerald-200 via-teal-100 to-white bg-clip-text text-transparent">
            {mode === 'login' ? 'Masuk ke Akun Anda' : 'Buat Akun Baru'}
          </h2>
          <p className="text-sm text-emerald-100/70 mb-6">
            {mode === 'login'
              ? 'Selamat datang kembali!'
              : 'Mulai kelola perawatan motor Anda'}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Google OAuth Button */}
          <div className="mb-5">
            {googleClientId ? (
              <div ref={googleBtnRef} className="flex justify-center" />
            ) : (
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center text-xs text-emerald-200/80">
                Untuk mengaktifkan tombol <strong>Login dengan Google</strong>,
                isi <code className="text-emerald-300">VITE_GOOGLE_CLIENT_ID</code>{' '}
                di <code className="text-emerald-300">frontend/.env</code>.
              </div>
            )}
            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-[11px] text-emerald-200/50">
                atau dengan email
              </span>
              <div className="flex-1 h-px bg-white/10" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dicky Pratama"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-white font-semibold text-sm shadow-lg shadow-emerald-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === 'login' ? 'Masuk' : 'Daftar Akun'}
            </button>
          </form>

          <div className="mt-5 text-center">
            <span className="text-xs text-slate-500">atau</span>
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
              }}
              className="mt-2 w-full py-2.5 rounded-xl border border-white/15 hover:bg-white/5 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
            >
              {mode === 'login' ? 'Daftar Akun Baru' : 'Sudah Punya Akun? Masuk'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
