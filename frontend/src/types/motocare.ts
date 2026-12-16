export type ScheduleStatus = 'PENDING' | 'UPCOMING' | 'OVERDUE' | 'COMPLETED';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
  vehicle?: Vehicle | null;
}

export interface Vehicle {
  id: string;
  userId: string;
  brand: string;
  model: string;
  year: number;
  type: string;
  purchaseDate?: string | null;
  createdAt: string;
  updatedAt: string;
  maintenanceRecords?: MaintenanceRecord[];
  maintenanceSchedules?: MaintenanceSchedule[];
}

export interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  component: string;
  action: string;
  serviceDate: string;
  cost?: number | null;
  odometerKm?: number | null;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceSchedule {
  id: string;
  vehicleId: string;
  component: string;
  intervalDays?: number | null;
  intervalKm?: number | null;
  lastServiceDate?: string | null;
  nextServiceDate?: string | null;
  lastServiceOdometer?: number | null;
  nextServiceOdometer?: number | null;
  status: ScheduleStatus;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  type: 'warning' | 'info' | 'success';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export type PageTab =
  | 'dashboard'
  | 'vehicle'
  | 'schedules'
  | 'records'
  | 'ai'
  | 'notifications'
  | 'settings';
