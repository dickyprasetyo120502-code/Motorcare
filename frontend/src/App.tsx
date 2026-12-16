import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, Wrench } from 'lucide-react';
import { api } from './api/client';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { AiAssistantPage } from './pages/AiAssistantPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { RecordsPage } from './pages/RecordsPage';
import { SchedulesPage } from './pages/SchedulesPage';
import { SettingsPage } from './pages/SettingsPage';
import { VehicleProfilePage } from './pages/VehicleProfilePage';
import type {
  MaintenanceRecord,
  MaintenanceSchedule,
  NotificationItem,
  PageTab,
  User,
  Vehicle,
} from './types/motocare';
import { getDaysRemaining } from './utils/dateUtils';

const STORAGE_KEY = 'motocare_user_id';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [schedules, setSchedules] = useState<MaintenanceSchedule[]>([]);
  const [records, setRecords] = useState<MaintenanceRecord[]>([]);
  const [activeTab, setActiveTab] = useState<PageTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [initializing, setInitializing] = useState(true);

  const loadVehicleData = useCallback(async (userId: string) => {
    try {
      const v = await api.getVehicleByUser(userId);
      setVehicle(v);
      const [scheds, recs] = await Promise.all([
        api.getSchedulesByVehicle(v.id),
        api.getRecordsByVehicle(v.id),
      ]);
      setSchedules(scheds);
      setRecords(recs);
    } catch {
      setVehicle(null);
      setSchedules([]);
      setRecords([]);
    }
  }, []);

  useEffect(() => {
    const savedId = localStorage.getItem(STORAGE_KEY);
    if (!savedId) {
      setInitializing(false);
      return;
    }
    api
      .getUser(savedId)
      .then(async (u) => {
        setUser(u);
        await loadVehicleData(u.id);
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
      })
      .finally(() => setInitializing(false));
  }, [loadVehicleData]);

  const handleAuthenticated = async (loggedUser: User) => {
    localStorage.setItem(STORAGE_KEY, loggedUser.id);
    setUser(loggedUser);
    await loadVehicleData(loggedUser.id);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    setVehicle(null);
    setSchedules([]);
    setRecords([]);
    setActiveTab('dashboard');
  };

  const notifications: NotificationItem[] = useMemo(() => {
    const items: NotificationItem[] = [];

    schedules.forEach((s) => {
      const daysLeft = getDaysRemaining(s.nextServiceDate);
      if (daysLeft < 0) {
        items.push({
          id: `overdue-${s.id}`,
          type: 'warning',
          title: `${s.component} sudah melewati jatuh tempo!`,
          message: `Terlambat ${Math.abs(daysLeft)} hari. Segera lakukan perawatan.`,
          time: 'Hari ini',
          read: readIds.has(`overdue-${s.id}`),
        });
      } else if (daysLeft <= 14) {
        items.push({
          id: `upcoming-${s.id}`,
          type: 'warning',
          title: `${s.component} sudah mendekati jatuh tempo!`,
          message: `Dalam ${daysLeft} hari lagi.`,
          time: 'Hari ini',
          read: readIds.has(`upcoming-${s.id}`),
        });
      }
    });

    if (records.length > 0) {
      items.push({
        id: `rec-${records[0].id}`,
        type: 'info',
        title: 'Riwayat servis berhasil disimpan',
        message: `${records[0].component} (${records[0].action}) telah tercatat.`,
        time: 'Terbaru',
        read: readIds.has(`rec-${records[0].id}`),
      });
    }

    return items;
  }, [schedules, records, readIds]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  if (initializing) {
    return (
      <div className="min-h-screen bg-[#0b1612] flex items-center justify-center text-emerald-400 text-sm font-medium">
        Memuat MotoCare AI...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-[#f3f7f5] text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadCount={unreadCount}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <div className="md:pl-64 pb-20 md:pb-8">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-[#f3f7f5]/85 backdrop-blur-md px-4 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 md:hidden">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <Wrench className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-900">
              MotoCare <span className="text-emerald-600">AI</span>
            </span>
          </div>
          <div className="hidden md:block" />

          <button
            onClick={() => setActiveTab('notifications')}
            className="relative p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-emerald-500 text-slate-700 shadow-xs transition-colors cursor-pointer"
            title="Notifikasi"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
        </header>

        <main className="px-4 sm:px-8 max-w-6xl mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardPage
              user={user}
              vehicle={vehicle}
              schedules={schedules}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'vehicle' && (
            <VehicleProfilePage
              user={user}
              vehicle={vehicle}
              onVehicleSaved={() => loadVehicleData(user.id)}
            />
          )}

          {activeTab === 'schedules' && (
            <SchedulesPage
              vehicle={vehicle}
              schedules={schedules}
              searchQuery={searchQuery}
              onRefresh={() => loadVehicleData(user.id)}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'records' && (
            <RecordsPage
              vehicle={vehicle}
              records={records}
              searchQuery={searchQuery}
              onRefresh={() => loadVehicleData(user.id)}
            />
          )}

          {activeTab === 'ai' && <AiAssistantPage user={user} />}

          {activeTab === 'notifications' && (
            <NotificationsPage
              notifications={notifications}
              onMarkAllRead={handleMarkAllRead}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              user={user}
              onUserUpdated={setUser}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
