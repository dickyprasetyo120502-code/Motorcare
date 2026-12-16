import React, { useState } from 'react';
import { Bike, Calendar, Edit3, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import type { User, Vehicle } from '../types/motocare';
import { formatDateID } from '../utils/dateUtils';

interface VehicleProfilePageProps {
  user: User;
  vehicle: Vehicle | null;
  onVehicleSaved: () => Promise<void>;
}

export const VehicleProfilePage: React.FC<VehicleProfilePageProps> = ({
  user,
  vehicle,
  onVehicleSaved,
}) => {
  const [editing, setEditing] = useState(!vehicle);
  const [brand, setBrand] = useState(vehicle?.brand || '');
  const [model, setModel] = useState(vehicle?.model || '');
  const [year, setYear] = useState(vehicle?.year || new Date().getFullYear());
  const [type, setType] = useState(vehicle?.type || 'Matic');
  const [purchaseDate, setPurchaseDate] = useState(
    vehicle?.purchaseDate ? vehicle.purchaseDate.slice(0, 10) : '',
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (vehicle) {
        await api.updateVehicle(vehicle.id, {
          brand,
          model,
          year: Number(year),
          type,
          purchaseDate: purchaseDate || undefined,
        });
      } else {
        const created = await api.createVehicle({
          userId: user.id,
          brand,
          model,
          year: Number(year),
          type,
          purchaseDate: purchaseDate || undefined,
        });
        await api.generateDefaultSchedules(created.id);
      }
      await onVehicleSaved();
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan motor');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Profil Motor</h2>
        <p className="text-sm text-slate-500">
          Kelola informasi motor pribadi kamu (1 akun = 1 motor)
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Vehicle Card */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/70 p-6 shadow-sm space-y-6">
          {vehicle && !editing ? (
            <>
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-slate-50/80 rounded-2xl p-5 border border-slate-100">
                <img
                  src="/motor-vespa.jpg"
                  alt="Motor"
                  className="w-48 shrink-0 rounded-xl mix-blend-multiply object-contain"
                />
                <div className="flex-1 text-center sm:text-left space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Aktif
                  </span>
                  <h3 className="text-xl font-bold text-slate-900">
                    {vehicle.brand} {vehicle.model}
                  </h3>
                  <p className="text-sm text-slate-500">
                    Tahun: {vehicle.year} • Tipe: {vehicle.type}
                  </p>
                  <button
                    onClick={() => setEditing(true)}
                    className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-sm font-medium text-slate-700 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit Profil
                  </button>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-3">
                  Spesifikasi Singkat
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-xs text-slate-500">Merek</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {vehicle.brand}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-xs text-slate-500">Transmisi / Tipe</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {vehicle.type}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                    <p className="text-xs text-slate-500">Tanggal Beli</p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                      {formatDateID(vehicle.purchaseDate)}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
                <Bike className="w-5 h-5" />
                {vehicle ? 'Edit Data Motor' : 'Daftarkan Motor Pertama Anda'}
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Merek Motor
                  </label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Contoh: Honda, Yamaha"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Model / Tipe
                  </label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Contoh: Vario 160, NMAX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tahun
                  </label>
                  <input
                    type="number"
                    required
                    min={1950}
                    max={2030}
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Jenis Motor
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Matic">Matic</option>
                    <option value="Bebek">Bebek</option>
                    <option value="Sport">Sport</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tanggal Pembelian (Opsional)
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="date"
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {vehicle ? 'Simpan Perubahan' : 'Simpan & Buat Jadwal Rutin'}
                </button>
                {vehicle && (
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Right Motorcycle Showcase */}
        <div className="rounded-3xl bg-white border border-slate-200/70 p-6 flex flex-col items-center justify-center gap-4 shadow-sm">
          <div className="text-center">
            <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold uppercase tracking-widest text-emerald-700 mb-1.5">
              Personal Assistant
            </span>
            <h3 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Motor<span className="text-emerald-600">Care</span>{' '}
              <span className="text-xs font-bold align-top px-1.5 py-0.5 rounded-md bg-slate-900 text-emerald-400">
                AI
              </span>
            </h3>
          </div>
          <img
            src="/motor-duo.png"
            alt="Motor"
            className="w-full max-w-xs object-contain mix-blend-multiply"
          />
        </div>
      </div>
    </div>
  );
};
