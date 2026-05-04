import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard, Users, Building2, CalendarOff,
  Banknote, ClipboardList, Settings, LogOut, Menu, X,
  Bell, Search, ChevronRight, Sun, Moon,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../api/client';

const allNavItems = [
  { path: '/',            label: 'Dashboard',   Icon: LayoutDashboard, roles: null },
  { path: '/employees',   label: 'Employees',   Icon: Users,           roles: null },
  { path: '/departments', label: 'Departments', Icon: Building2,       roles: null },
  { path: '/leaves',      label: 'Leaves',      Icon: CalendarOff,     roles: null },
  { path: '/attendance',  label: 'Attendance',  Icon: ClipboardList,   roles: null },
  { path: '/salaries',    label: 'Salaries',    Icon: Banknote,        roles: ['Boss', 'Manager', 'EmployeeAdmin'] },
  { path: '/settings',    label: 'Settings',    Icon: Settings,        roles: ['Boss'] },
];

const roleLabels = { Boss: 'Super Admin', Manager: 'Manager', EmployeeAdmin: 'Employee Admin' };
const roleGradient = {
  Boss:          'from-pink-500 to-purple-600',
  Manager:       'from-cyan-500 to-blue-600',
  EmployeeAdmin: 'from-emerald-500 to-teal-600',
};

function SidebarContent({ admin, role, logout, onNav, companyName }) {
  const navItems = allNavItems.filter(({ roles }) => !roles || roles.includes(role));
  const initials = admin?.email?.[0]?.toUpperCase() || 'A';

  return (
    <div className="flex flex-col h-full w-60 shrink-0" style={{ background: 'var(--bg-sidebar)', borderRight: '1px solid var(--border-sec)' }}>
      {/* Brand */}
      <div className="px-5 pt-6 pb-5" style={{ borderBottom: '1px solid var(--border-sec)' }}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${roleGradient[role] || 'from-pink-500 to-purple-600'} flex items-center justify-center font-bold text-lg shadow-lg shrink-0`}
               style={{ boxShadow: '0 4px 20px rgba(233,30,140,0.35)' }}>
            {companyName?.[0]?.toUpperCase() || 'E'}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm leading-tight truncate" style={{ color: 'var(--text)' }}>{companyName || 'EMS Platform'}</p>
            <p className="text-xs font-medium mt-0.5" style={{ color: '#e91e8c' }}>{roleLabels[role] || role}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-sub)' }}>Main Menu</p>
        {navItems.map(({ path, label, Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={onNav}
            className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'}`}
          >
            {({ isActive }) => (
              <>
                <div className="p-1.5 rounded-lg" style={{ background: isActive ? 'rgba(233,30,140,0.2)' : 'rgba(128,128,128,0.08)' }}>
                  <Icon size={14} style={{ color: isActive ? '#f472b6' : 'var(--text-muted)' }} />
                </div>
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={12} style={{ color: '#e91e8c', opacity: 0.7 }} />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User card */}
      <div className="px-3 pb-5 pt-3" style={{ borderTop: '1px solid var(--border-sec)' }}>
        <div className="flex items-center gap-2.5 p-3 rounded-xl mb-2" style={{ background: 'var(--bg-card2)' }}>
          <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${roleGradient[role] || 'from-pink-500 to-purple-600'} flex items-center justify-center text-xs font-bold text-white shrink-0`}>
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--text)' }}>{admin?.email}</p>
            <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{roleLabels[role]}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full rounded-xl px-3 py-2 text-sm transition-all duration-150"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(244,63,94,0.1)'; e.currentTarget.style.color = '#fb7185'; }}
          onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'var(--text-muted)'; }}
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </div>
  );
}

export default function Layout() {
  const { admin, role, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [companyName, setCompanyName] = useState('');

  useEffect(() => {
    api.get('/settings').then(({ data }) => setCompanyName(data.companyName)).catch(() => {});
  }, []);

  const initials = admin?.email?.[0]?.toUpperCase() || 'A';

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Desktop sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">
        <SidebarContent admin={admin} role={role} logout={logout} onNav={() => {}} companyName={companyName} />
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden animate-fade-in">
          <div className="relative shadow-2xl">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-3 z-10 w-7 h-7 flex items-center justify-center rounded-full text-white transition"
              style={{ background: 'rgba(128,128,128,0.2)' }}
            >
              <X size={13} />
            </button>
            <SidebarContent admin={admin} role={role} logout={logout} onNav={() => setSidebarOpen(false)} companyName={companyName} />
          </div>
          <div className="flex-1 bg-black/70 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-10 flex items-center gap-4 px-6 py-3.5" style={{ background: 'var(--bg-topbar)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--border-sec)' }}>
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl transition-all"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
          >
            <Menu size={17} />
          </button>

          {/* Search bar */}
          <div className="hidden sm:flex items-center gap-2 flex-1 max-w-xs rounded-xl px-3.5 py-2" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <Search size={14} style={{ color: 'var(--text-sub)' }} />
            <span className="text-sm" style={{ color: 'var(--text-sub)' }}>Search…</span>
          </div>

          <div className="flex-1" />

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
              onMouseEnter={e => e.currentTarget.style.color = isDark ? '#fbbf24' : '#7c3aed'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Bell */}
            <div className="relative">
              <button className="w-9 h-9 flex items-center justify-center rounded-xl transition-all" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <Bell size={16} />
              </button>
            </div>

            {/* Avatar */}
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleGradient[role] || 'from-pink-500 to-purple-600'} flex items-center justify-center text-xs font-bold text-white cursor-pointer`}
                 style={{ boxShadow: '0 2px 12px rgba(233,30,140,0.3)' }}>
              {initials}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
