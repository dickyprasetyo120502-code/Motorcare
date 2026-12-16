import React from 'react';
import {
  Bell,
  Bike,
  CalendarClock,
  ClipboardList,
  Home,
  LogOut,
  MessageSquareText,
  Settings,
  Wrench,
} from 'lucide-react';
import type { PageTab, User } from '../types/motocare';

interface SidebarProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  unreadCount: number;
  user: User;
  onLogout: () => void;
}

const navItems: { id: PageTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <Home className="w-5 h-5" /> },
  { id: 'vehicle', label: 'Profil Motor', icon: <Bike className="w-5 h-5" /> },
  {
    id: 'schedules',
    label: 'Jadwal Perawatan',
    icon: <CalendarClock className="w-5 h-5" />,
  },
  {
    id: 'records',
    label: 'Riwayat Servis',
    icon: <ClipboardList className="w-5 h-5" />,
  },
  {
    id: 'ai',
    label: 'Asisten AI',
    icon: <MessageSquareText className="w-5 h-5" />,
  },
  { id: 'notifications', label: 'Notifikasi', icon: <Bell className="w-5 h-5" /> },
  { id: 'settings', label: 'Pengaturan', icon: <Settings className="w-5 h-5" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  unreadCount,
  user,
  onLogout,
}) => {
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-[#0b1612] text-white border-r border-emerald-950/60 z-30">
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-900/50">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-tight">
              MotoCare <span className="text-emerald-400">AI</span>
            </h1>
            <p className="text-[11px] text-emerald-200/60">
              Ride Smart, Care Better
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md shadow-emerald-950/60'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.id === 'notifications' && unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-rose-500 text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-xs font-bold text-emerald-300 shrink-0">
                {initials || 'MC'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{user.name}</p>
                <p className="text-[11px] text-emerald-300/70">
                  Premium Member
                </p>
              </div>
            </div>
            <button
              onClick={onLogout}
              title="Keluar"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#0b1612] border-t border-white/10 z-40 px-2 py-1.5 flex items-center justify-around">
        {navItems.slice(0, 5).map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-medium transition-colors cursor-pointer ${
                isActive ? 'text-emerald-400' : 'text-slate-400'
              }`}
            >
              {item.icon}
              <span>{item.label.split(' ')[0]}</span>
              {item.id === 'notifications' && unreadCount > 0 && (
                <span className="absolute top-1 right-1.5 w-4 h-4 text-[9px] font-bold rounded-full bg-rose-500 text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
