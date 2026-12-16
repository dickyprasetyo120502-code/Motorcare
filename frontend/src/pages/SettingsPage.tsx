import React, { useState } from 'react';
import { Loader2, Lock, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import type { User } from '../types/motocare';

interface SettingsPageProps {
  user: User;
  onUserUpdated: (user: User) => void;
  onLogout: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  onUserUpdated,
  onLogout,
}) => {
  const [reminderOn, setReminderOn] = useState(true);
  const [pushOn, setPushOn] = useState(true);
  const [emailOn, setEmailOn] = useState(false);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateUser(user.id, { name, email });
      onUserUpdated(updated);
      setShowProfileModal(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Yakin ingin menghapus akun? Semua data motor dan riwayat servis akan ikut terhapus.',
    );
    if (!confirmed) return;
    await api.deleteUser(user.id);
    onLogout();
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Pengaturan</h2>
        <p className="text-sm text-slate-500">
          Kelola akun dan preferensi aplikasi
        </p>
      </div>

      {/* Profil Pengguna */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Profil Pengguna</h3>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-base font-bold text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          <button
            onClick={() => setShowProfileModal(true)}
            className="px-4 py-2 rounded-xl border border-slate-200 hover:border-emerald-500 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Ubah Profil
          </button>
        </div>
      </div>

      {/* Pengaturan Notifikasi */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Pengaturan Notifikasi
        </h3>
        {[
          {
            label: 'Pengingat Perawatan',
            checked: reminderOn,
            onChange: () => setReminderOn(!reminderOn),
          },
          {
            label: 'Notifikasi Push',
            checked: pushOn,
            onChange: () => setPushOn(!pushOn),
          },
          {
            label: 'Notifikasi Email',
            checked: emailOn,
            onChange: () => setEmailOn(!emailOn),
          },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between py-1"
          >
            <span className="text-sm text-slate-700">{item.label}</span>
            <button
              type="button"
              onClick={item.onChange}
              className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                item.checked ? 'bg-emerald-500' : 'bg-slate-200'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  item.checked ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Pengaturan Akun */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Pengaturan Akun</h3>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setShowProfileModal(true)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-emerald-600 cursor-pointer"
          >
            <Lock className="w-4 h-4" /> Ubah Profil & Email
          </button>
          <button
            onClick={handleDeleteAccount}
            className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" /> Hapus Akun
          </button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Ubah Profil</h3>
              <button
                onClick={() => setShowProfileModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nama
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Perubahan
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
