import React, { useState } from 'react';
import { Loader2, Lock, Mail, User as UserIcon, Wrench } from 'lucide-react';
import { api } from '../api/client';
import type { User } from '../types/motocare';
import { MotorcycleIllustration } from './MotorcycleIllustration';

interface AuthScreenProps {
  onAuthenticated: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const created = await api.createUser({ name, email, password });
        onAuthenticated(created);
      } else {
        const users = await api.getUsers();
        const found = users.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
        );
        if (!found) {
          setError('Email tidak ditemukan. Silakan daftar akun terlebih dahulu.');
          setLoading(false);
          return;
        }
        const fullUser = await api.getUser(found.id);
        onAuthenticated(fullUser);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07110d] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl rounded-3xl overflow-hidden bg-[#0d1c16] border border-emerald-900/50 shadow-2xl grid md:grid-cols-2">
        {/* Left Visual Panel */}
        <div className="relative p-8 flex flex-col justify-between bg-gradient-to-br from-[#0e261d] via-[#0b1a14] to-[#07110d] text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold">
                MotoCare <span className="text-emerald-400">AI</span>
              </h1>
              <p className="text-xs text-emerald-200/70">
                Ride Smart, Care Better
              </p>
            </div>
          </div>

          <div className="my-6">
            <MotorcycleIllustration className="w-full max-w-xs mx-auto drop-shadow-2xl" />
          </div>

          <p className="text-xs text-emerald-200/60">
            Pantau kondisi perawatan motor pribadi, jadwal servis, dan riwayat
            penggantian komponen dalam satu tempat.
          </p>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 md:p-10 bg-[#0b1612] text-white flex flex-col justify-center">
          <h2 className="text-2xl font-bold mb-1">
            {mode === 'login' ? 'Masuk ke Akun Anda' : 'Buat Akun Baru'}
          </h2>
          <p className="text-sm text-slate-400 mb-6">
            {mode === 'login'
              ? 'Selamat datang kembali!'
              : 'Mulai kelola perawatan motor Anda'}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
              {error}
            </div>
          )}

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
