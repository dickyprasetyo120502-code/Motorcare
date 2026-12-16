import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Settings2,
  Wrench,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { MaintenanceSchedule, PageTab, Vehicle } from '../types/motocare';
import { addDaysISO, formatDateID, getScheduleHealth } from '../utils/dateUtils';

interface SchedulesPageProps {
  vehicle: Vehicle | null;
  schedules: MaintenanceSchedule[];
  searchQuery: string;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: PageTab) => void;
}

export const SchedulesPage: React.FC<SchedulesPageProps> = ({
  vehicle,
  schedules,
  searchQuery,
  onRefresh,
  onNavigate,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [component, setComponent] = useState('');
  const [intervalDays, setIntervalDays] = useState(60);
  const [lastServiceDate, setLastServiceDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = schedules.filter((s) =>
    s.component.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleMarkDone = async (schedule: MaintenanceSchedule) => {
    if (!vehicle) return;
    setBusyId(schedule.id);
    try {
      const today = new Date();
      const interval = schedule.intervalDays || 60;
      await api.updateSchedule(schedule.id, {
        lastServiceDate: today.toISOString(),
        nextServiceDate: addDaysISO(today, interval),
        status: 'PENDING',
      });
      await api.createRecord({
        vehicleId: vehicle.id,
        component: schedule.component,
        action: schedule.component.toLowerCase().includes('cek')
          ? 'Pengecekan'
          : 'Penggantian',
        serviceDate: today.toISOString(),
        notes: 'Ditandai selesai dari Jadwal Perawatan',
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle) return;
    setError('');
    setSaving(true);
    try {
      await api.createSchedule({
        vehicleId: vehicle.id,
        component,
        intervalDays: Number(intervalDays),
        lastServiceDate,
        notes: notes || undefined,
      });
      await onRefresh();
      setShowAdd(false);
      setComponent('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menambah jadwal');
    } finally {
      setSaving(false);
    }
  };

  if (!vehicle) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center">
        <p className="text-slate-600 mb-4">
          Daftarkan motor kamu terlebih dahulu untuk melihat jadwal perawatan.
        </p>
        <button
          onClick={() => onNavigate('vehicle')}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
        >
          Ke Profil Motor
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Jadwal Perawatan
          </h2>
          <p className="text-sm text-slate-500">
            Pantau dan kelola jadwal perawatan motor kamu
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('records')}
            className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-sm font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            Riwayat Lengkap <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Jadwal
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((schedule) => {
          const { daysLeft, progress, colorClass, textClass } =
            getScheduleHealth(schedule);
          const isChecking = schedule.component.toLowerCase().includes('cek');

          return (
            <div
              key={schedule.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    {isChecking ? (
                      <Settings2 className="w-5 h-5" />
                    ) : (
                      <Wrench className="w-5 h-5" />
                    )}
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                    {schedule.intervalDays ?? '-'} hari
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900">
                  {schedule.component}
                </h3>

                <div className="mt-3">
                  <p className="text-xs text-slate-500">Sisa</p>
                  <p className={`text-2xl font-bold ${textClass}`}>
                    {daysLeft < 0
                      ? `-${Math.abs(daysLeft)} hari`
                      : `${daysLeft} hari`}
                  </p>
                </div>

                <div className="mt-2 text-xs text-slate-500">
                  Jatuh Tempo:{' '}
                  <span className="font-semibold text-slate-700">
                    {formatDateID(schedule.nextServiceDate)}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1">
                    <span>Kondisi</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${colorClass}`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleMarkDone(schedule)}
                disabled={busyId === schedule.id}
                className="mt-5 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {busyId === schedule.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                {isChecking ? 'Sudah Dicek' : 'Sudah Diganti'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Add Schedule Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Tambah Jadwal Perawatan
              </h3>
              <button
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleAddSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nama Komponen
                </label>
                <input
                  type="text"
                  required
                  value={component}
                  onChange={(e) => setComponent(e.target.value)}
                  placeholder="Contoh: Oli Mesin, Kampas Rem"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Interval (Hari) — Oli Mesin wajib 30–45 hari
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={intervalDays}
                  onChange={(e) => setIntervalDays(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Tanggal Servis Terakhir
                </label>
                <input
                  type="date"
                  required
                  value={lastServiceDate}
                  onChange={(e) => setLastServiceDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan tambahan..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Jadwal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
