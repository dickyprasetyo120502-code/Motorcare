import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Search,
} from 'lucide-react';
import type {
  MaintenanceSchedule,
  PageTab,
  User,
  Vehicle,
} from '../types/motocare';
import { formatDateID, getScheduleHealth } from '../utils/dateUtils';

interface DashboardPageProps {
  user: User;
  vehicle: Vehicle | null;
  schedules: MaintenanceSchedule[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (tab: PageTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  user,
  vehicle,
  schedules,
  searchQuery,
  onSearchChange,
  onNavigate,
}) => {
  const firstName = user.name.split(' ')[0];

  const healthList = schedules.map((s) => ({
    schedule: s,
    ...getScheduleHealth(s),
  }));

  const overdueCount = healthList.filter(
    (h) => h.statusLabel === 'Terlambat',
  ).length;
  const attentionCount = healthList.filter(
    (h) => h.statusLabel === 'Perlu Perhatian',
  ).length;

  const avgProgress =
    healthList.length > 0
      ? Math.round(
          healthList.reduce((acc, item) => acc + item.progress, 0) /
            healthList.length,
        )
      : 100;

  const nearestSchedule = [...healthList].sort(
    (a, b) => a.daysLeft - b.daysLeft,
  )[0];

  const overallStatus =
    overdueCount > 0
      ? {
          label: 'Perlu Servis Segera',
          bg: 'from-rose-900 to-slate-900',
          icon: <AlertTriangle className="w-7 h-7 text-rose-400" />,
        }
      : attentionCount > 0
        ? {
            label: 'Perlu Perhatian',
            bg: 'from-amber-900 to-slate-900',
            icon: <Clock className="w-7 h-7 text-amber-400" />,
          }
        : {
            label: 'Baik',
            bg: 'from-emerald-900 to-slate-900',
            icon: <CheckCircle2 className="w-7 h-7 text-emerald-400" />,
          };

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (avgProgress / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Top Search */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari informasi komponen atau servis..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200/80 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-sm"
          />
        </div>
      </div>

      {/* Hero Greeting + Motor Illustration */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-emerald-50/40 to-emerald-100/70 border border-emerald-100 p-6 md:p-8 shadow-sm">
        <div className="grid md:grid-cols-2 gap-6 items-center">
          <div className="space-y-4 z-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
                Halo, {firstName}! 👋
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {vehicle
                  ? `${vehicle.brand} ${vehicle.model} kamu selalu dalam pantauan terbaik`
                  : 'Daftarkan motor kamu untuk mulai memantau jadwal perawatan'}
              </p>
            </div>

            {vehicle ? (
              <div
                className={`inline-flex items-center gap-4 px-5 py-4 rounded-2xl bg-gradient-to-r ${overallStatus.bg} text-white shadow-lg`}
              >
                <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center">
                  {overallStatus.icon}
                </div>
                <div>
                  <p className="text-xs text-slate-300">Kondisi Motor</p>
                  <p className="text-lg font-bold">{overallStatus.label}</p>
                  <p className="text-[11px] text-emerald-300/80">
                    {schedules.length} komponen dipantau
                  </p>
                </div>
              </div>
            ) : (
              <button
                onClick={() => onNavigate('vehicle')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-md transition-colors cursor-pointer"
              >
                Daftarkan Motor Sekarang
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex justify-center">
            <img
              src="/motor-vespa.jpg"
              alt="Motor"
              className="w-full max-w-xs rounded-2xl mix-blend-multiply object-contain"
            />
          </div>
        </div>
      </div>

      {/* Bottom Summary Grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Ringkasan Perawatan */}
        <div className="bg-white rounded-3xl border border-slate-200/70 p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4">
            Ringkasan Perawatan
          </h3>
          <div className="flex items-center gap-6">
            {/* Circular Progress */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-xl font-bold text-slate-900">
                  {avgProgress}%
                </span>
                <p className="text-[10px] text-slate-500 leading-tight">
                  Total
                  <br />
                  Progress
                </p>
              </div>
            </div>

            <div className="space-y-3 flex-1">
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-amber-50/70 border border-amber-100">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {attentionCount} Komponen
                  </p>
                  <p className="text-xs text-slate-500">Perlu Perhatian</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-rose-50/70 border border-rose-100">
                <CheckCircle2 className="w-5 h-5 text-rose-500 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {overdueCount} Komponen
                  </p>
                  <p className="text-xs text-slate-500">Terlambat</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Jadwal Terdekat */}
        <div className="bg-white rounded-3xl border border-slate-200/70 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-4">
              Jadwal Terdekat
            </h3>
            {nearestSchedule ? (
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-base font-bold text-slate-900">
                    {nearestSchedule.schedule.component}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {formatDateID(nearestSchedule.schedule.nextServiceDate)} •{' '}
                    <span className={`font-semibold ${nearestSchedule.textClass}`}>
                      {nearestSchedule.daysLeft < 0
                        ? `Terlambat ${Math.abs(nearestSchedule.daysLeft)} hari`
                        : `${nearestSchedule.daysLeft} hari lagi`}
                    </span>
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Belum ada jadwal perawatan.
              </p>
            )}
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={() => onNavigate('schedules')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
            >
              Lihat Detail <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
