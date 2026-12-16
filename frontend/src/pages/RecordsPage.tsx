import React, { useState } from 'react';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { api } from '../api/client';
import type { MaintenanceRecord, Vehicle } from '../types/motocare';
import { formatCurrencyIDR, formatDateID } from '../utils/dateUtils';

interface RecordsPageProps {
  vehicle: Vehicle | null;
  records: MaintenanceRecord[];
  searchQuery: string;
  onRefresh: () => Promise<void>;
}

export const RecordsPage: React.FC<RecordsPageProps> = ({
  vehicle,
  records,
  searchQuery,
  onRefresh,
}) => {
  const [showAdd, setShowAdd] = useState(false);
  const [detailRecord, setDetailRecord] = useState<MaintenanceRecord | null>(
    null,
  );
  const [component, setComponent] = useState('');
  const [action, setAction] = useState('Penggantian');
  const [serviceDate, setServiceDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [cost, setCost] = useState('');
  const [odometerKm, setOdometerKm] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = records.filter(
    (r) =>
      r.component.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.notes || '').toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle) return;
    setSaving(true);
    try {
      await api.createRecord({
        vehicleId: vehicle.id,
        component,
        action,
        serviceDate,
        cost: cost ? Number(cost) : undefined,
        odometerKm: odometerKm ? Number(odometerKm) : undefined,
        notes: notes || undefined,
      });
      await onRefresh();
      setShowAdd(false);
      setComponent('');
      setCost('');
      setOdometerKm('');
      setNotes('');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await api.deleteRecord(id);
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Riwayat Servis</h2>
          <p className="text-sm text-slate-500">
            Catatan semua perawatan yang pernah dilakukan
          </p>
        </div>

        {vehicle && (
          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Riwayat
          </button>
        )}
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-sm">
            Belum ada catatan riwayat servis.
          </div>
        ) : (
          filtered.map((rec) => (
            <div
              key={rec.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900 text-sm">
                    {rec.component}
                  </p>
                  <p className="text-xs text-slate-500">
                    {rec.action} • {formatDateID(rec.serviceDate)}
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {formatCurrencyIDR(rec.cost)}
                </span>
              </div>
              {rec.notes && (
                <p className="text-xs text-slate-600 line-clamp-2">
                  {rec.notes}
                </p>
              )}
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => setDetailRecord(rec)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold cursor-pointer"
                >
                  Detail
                </button>
                <button
                  onClick={() => handleDelete(rec.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <th className="py-3.5 px-5">Tanggal</th>
                <th className="py-3.5 px-5">Komponen</th>
                <th className="py-3.5 px-5">Jenis Tindakan</th>
                <th className="py-3.5 px-5">Biaya</th>
                <th className="py-3.5 px-5">Catatan</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-slate-400 text-sm"
                  >
                    Belum ada catatan riwayat servis.
                  </td>
                </tr>
              ) : (
                filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/60">
                    <td className="py-3.5 px-5 text-slate-600 whitespace-nowrap">
                      {formatDateID(rec.serviceDate)}
                    </td>
                    <td className="py-3.5 px-5 font-semibold text-slate-900">
                      {rec.component}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600">{rec.action}</td>
                    <td className="py-3.5 px-5 text-slate-700 font-medium whitespace-nowrap">
                      {formatCurrencyIDR(rec.cost)}
                    </td>
                    <td className="py-3.5 px-5 text-slate-500 max-w-xs truncate">
                      {rec.notes || '-'}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => setDetailRecord(rec)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold cursor-pointer"
                        >
                          Detail
                        </button>
                        <button
                          onClick={() => handleDelete(rec.id)}
                          title="Hapus"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Tambah Riwayat Servis
              </h3>
              <button
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Komponen
                </label>
                <input
                  type="text"
                  required
                  value={component}
                  onChange={(e) => setComponent(e.target.value)}
                  placeholder="Contoh: Oli Mesin"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Jenis Tindakan
                </label>
                <input
                  type="text"
                  required
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                  placeholder="Penggantian / Pengecekan / Pembersihan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Tanggal Servis
                  </label>
                  <input
                    type="date"
                    required
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Biaya (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    placeholder="65000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Odometer / KM (Opsional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={odometerKm}
                  onChange={(e) => setOdometerKm(e.target.value)}
                  placeholder="Contoh: 4500"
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
                  placeholder="Oli full synthetic..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan Riwayat
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailRecord && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                Detail Servis
              </h3>
              <button
                onClick={() => setDetailRecord(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Komponen</span>
                <span className="font-semibold">{detailRecord.component}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tindakan</span>
                <span className="font-semibold">{detailRecord.action}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tanggal</span>
                <span className="font-semibold">
                  {formatDateID(detailRecord.serviceDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Biaya</span>
                <span className="font-semibold">
                  {formatCurrencyIDR(detailRecord.cost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Odometer</span>
                <span className="font-semibold">
                  {detailRecord.odometerKm
                    ? `${detailRecord.odometerKm.toLocaleString('id-ID')} km`
                    : '-'}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-500 block text-xs mb-1">
                  Catatan
                </span>
                <p className="text-slate-700">{detailRecord.notes || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
