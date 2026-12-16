import type { MaintenanceSchedule } from '../types/motocare';

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatDateID(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '-';
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatCurrencyIDR(amount?: number | null): string {
  if (amount === undefined || amount === null) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDaysRemaining(nextServiceDate?: string | null): number {
  if (!nextServiceDate) return 0;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(nextServiceDate);
  target.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function getScheduleHealth(schedule: MaintenanceSchedule) {
  const interval = schedule.intervalDays || 60;
  const daysLeft = getDaysRemaining(schedule.nextServiceDate);
  const clampedLeft = Math.max(0, daysLeft);
  const progress = Math.min(100, Math.max(0, Math.round((clampedLeft / interval) * 100)));

  let statusLabel: 'Baik' | 'Perlu Perhatian' | 'Terlambat' = 'Baik';
  let colorClass = 'bg-emerald-500';
  let textClass = 'text-emerald-600';

  if (daysLeft < 0) {
    statusLabel = 'Terlambat';
    colorClass = 'bg-rose-500';
    textClass = 'text-rose-600';
  } else if (daysLeft <= Math.min(14, Math.ceil(interval * 0.25))) {
    statusLabel = 'Perlu Perhatian';
    colorClass = 'bg-amber-500';
    textClass = 'text-amber-600';
  }

  return {
    daysLeft,
    progress,
    statusLabel,
    colorClass,
    textClass,
  };
}

export function addDaysISO(date: Date, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}
