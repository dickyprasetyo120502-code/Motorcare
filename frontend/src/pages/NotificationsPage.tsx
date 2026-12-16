import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Info,
} from 'lucide-react';
import type { NotificationItem } from '../types/motocare';

interface NotificationsPageProps {
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  notifications,
  onMarkAllRead,
}) => {
  const [filter, setFilter] = useState<'all' | 'warning' | 'info'>('all');
  const [pushStatus, setPushStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default',
  );

  const filtered = notifications.filter((n) => {
    if (filter === 'warning') return n.type === 'warning';
    if (filter === 'info') return n.type === 'info' || n.type === 'success';
    return true;
  });

  const warningCount = notifications.filter((n) => n.type === 'warning').length;
  const infoCount = notifications.filter(
    (n) => n.type === 'info' || n.type === 'success',
  ).length;

  const handleEnablePush = async () => {
    if (typeof Notification === 'undefined') {
      alert('Browser Anda belum mendukung Notification API.');
      return;
    }
    const perm = await Notification.requestPermission();
    setPushStatus(perm);
    if (perm === 'granted') {
      new Notification('MotoCare AI', {
        body: 'Notifikasi pengingat perawatan motor aktif!',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Notifikasi</h2>
          <p className="text-sm text-slate-500">
            Pengingat dan informasi penting untuk kamu
          </p>
        </div>
        <button
          onClick={onMarkAllRead}
          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
        >
          Tandai semua dibaca
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter Tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Semua ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('warning')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filter === 'warning'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Pengingat ({warningCount})
            </button>
            <button
              onClick={() => setFilter('info')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                filter === 'info'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              Info ({infoCount})
            </button>
          </div>

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                Tidak ada notifikasi pada kategori ini.
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border p-4 flex items-start gap-4 shadow-xs ${
                    item.read ? 'border-slate-200/70' : 'border-emerald-300'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      item.type === 'warning'
                        ? 'bg-amber-100 text-amber-600'
                        : item.type === 'success'
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-sky-100 text-sky-600'
                    }`}
                  >
                    {item.type === 'warning' ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : item.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Info className="w-5 h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {item.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {item.message}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Push Card */}
        <div className="rounded-3xl bg-gradient-to-br from-[#0b2319] via-[#0e2d21] to-[#081510] text-white p-6 flex flex-col justify-between shadow-lg">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
            <Bell className="w-6 h-6 text-amber-400" />
          </div>
          <div className="my-6">
            <h3 className="text-lg font-bold">Aktifkan Notifikasi Push</h3>
            <p className="text-xs text-emerald-200/70 mt-1.5">
              Dapatkan pengingat perawatan tepat waktu langsung di perangkat
              kamu.
            </p>
          </div>
          <button
            onClick={handleEnablePush}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            {pushStatus === 'granted'
              ? 'Notifikasi Push Aktif ✓'
              : 'Aktifkan Sekarang'}
          </button>
        </div>
      </div>
    </div>
  );
};
