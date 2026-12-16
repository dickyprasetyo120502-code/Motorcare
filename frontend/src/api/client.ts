import type {
  MaintenanceRecord,
  MaintenanceSchedule,
  User,
  Vehicle,
} from '../types/motocare';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Error ${res.status}`;
    try {
      const data = await res.json();
      if (data?.message) {
        message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message;
      }
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // Users
  createUser: (data: { name: string; email: string; password: string }) =>
    request<User>('/users', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<User>('/users/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  googleAuth: (credential: string) =>
    request<User>('/users/google-auth', {
      method: 'POST',
      body: JSON.stringify({ credential }),
    }),
  getUsers: () => request<User[]>('/users'),
  getUser: (id: string) => request<User>(`/users/${id}`),
  updateUser: (
    id: string,
    data: { name?: string; email?: string; password?: string },
  ) =>
    request<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteUser: (id: string) =>
    request<User>(`/users/${id}`, { method: 'DELETE' }),

  // Vehicles
  createVehicle: (data: {
    userId: string;
    brand: string;
    model: string;
    year: number;
    type: string;
    purchaseDate?: string;
  }) =>
    request<Vehicle>('/vehicles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getVehicleByUser: (userId: string) =>
    request<Vehicle>(`/vehicles/user/${userId}`),
  updateVehicle: (
    id: string,
    data: {
      brand?: string;
      model?: string;
      year?: number;
      type?: string;
      purchaseDate?: string;
    },
  ) =>
    request<Vehicle>(`/vehicles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Maintenance Records
  createRecord: (data: {
    vehicleId: string;
    component: string;
    action: string;
    serviceDate: string;
    cost?: number;
    odometerKm?: number;
    notes?: string;
  }) =>
    request<MaintenanceRecord>('/maintenance-records', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getRecordsByVehicle: (vehicleId: string) =>
    request<MaintenanceRecord[]>(`/maintenance-records/vehicle/${vehicleId}`),
  deleteRecord: (id: string) =>
    request<MaintenanceRecord>(`/maintenance-records/${id}`, {
      method: 'DELETE',
    }),

  // Maintenance Schedules
  createSchedule: (data: {
    vehicleId: string;
    component: string;
    intervalDays?: number;
    lastServiceDate?: string;
    notes?: string;
  }) =>
    request<MaintenanceSchedule>('/maintenance-schedules', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  generateDefaultSchedules: (vehicleId: string, lastServiceDate?: string) =>
    request<{ message: string; created: number }>(
      `/maintenance-schedules/defaults/${vehicleId}`,
      {
        method: 'POST',
        body: JSON.stringify(lastServiceDate ? { lastServiceDate } : {}),
      },
    ),
  getSchedulesByVehicle: (vehicleId: string) =>
    request<MaintenanceSchedule[]>(
      `/maintenance-schedules/vehicle/${vehicleId}`,
    ),
  updateSchedule: (
    id: string,
    data: {
      lastServiceDate?: string;
      nextServiceDate?: string;
      intervalDays?: number;
      status?: string;
      notes?: string;
    },
  ) =>
    request<MaintenanceSchedule>(`/maintenance-schedules/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  deleteSchedule: (id: string) =>
    request<MaintenanceSchedule>(`/maintenance-schedules/${id}`, {
      method: 'DELETE',
    }),

  // AI Assistant
  chatAi: (data: { userId: string; message: string }) =>
    request<{ reply: string }>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
