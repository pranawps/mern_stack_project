import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Users, Clock, DollarSign, Building2,
  CalendarOff, ClipboardList, ArrowRight, UserPlus, TrendingUp,
  CheckCircle, XCircle,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area,
} from 'recharts';

const PIE_COLORS = {
  Approved: '#10b981',
  Pending:  '#f59e0b',
  Rejected: '#f43f5e',
};

const AVATAR_COLORS = [
  { bg: 'linear-gradient(135deg,#e91e8c,#9c27b0)', shadow: 'rgba(233,30,140,0.35)' },
  { bg: 'linear-gradient(135deg,#00e5ff,#1de9b6)', shadow: 'rgba(0,229,255,0.25)' },
  { bg: 'linear-gradient(135deg,#7c3aed,#6d28d9)', shadow: 'rgba(124,58,237,0.3)' },
  { bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', shadow: 'rgba(245,158,11,0.3)' },
  { bg: 'linear-gradient(135deg,#10b981,#3b82f6)', shadow: 'rgba(16,185,129,0.3)' },
  { bg: 'linear-gradient(135deg,#f43f5e,#ec4899)', shadow: 'rgba(244,63,94,0.3)' },
];

const DarkTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a1d35', border: '1px solid #2e3158', borderRadius: 12, padding: '8px 14px', fontSize: 12 }}>
      {label && <p style={{ color: '#7882a4', marginBottom: 4 }}>{label}</p>}
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color || '#e2e8f0' }}>{p.name}: <span style={{ fontWeight: 700 }}>{p.value}</span></p>
      ))}
    </div>
  );
};

function StatCard({ title, value, icon: Icon, gradient, glow, sub }) {
  return (
    <div className="stat-card animate-slide-up">
      <div className="p-3 rounded-xl shrink-0" style={{ background: gradient, boxShadow: glow }}>
        <Icon size={20} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-sub)' }}>{title}</p>
        <p className="text-2xl font-bold mt-0.5 tracking-tight" style={{ color: 'var(--text)' }}>{value}</p>
        {sub && <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { isBoss, admin } = useAuth();
  const [summary, setSummary] = useState({ totalEmployees: 0, pendingLeaveRequests: 0, totalMonthlyPayroll: null });
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/summary'),
      api.get('/employees'),
      api.get('/departments'),
      api.get('/leaves'),
    ]).then(([{ data: s }, { data: emps }, { data: depts }, { data: lv }]) => {
      setSummary(s); setEmployees(emps); setDepartments(depts); setLeaves(lv);
    }).finally(() => setLoading(false));
  }, []);

  const deptChartData = departments.map(d => ({
    name: d.name.length > 9 ? d.name.slice(0, 9) + '…' : d.name,
    count: employees.filter(e => e.department?._id === d._id || e.department === d._id).length,
  })).filter(d => d.count > 0);

  const leaveStatusData = ['Pending', 'Approved', 'Rejected'].map(s => ({
    name: s,
    value: leaves.filter(l => l.status === s).length,
  })).filter(d => d.value > 0);

  const recentEmployees = employees.slice(0, 6);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-9 h-9 rounded-full border-2 border-pink-500/20 border-t-pink-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-7 max-w-7xl">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 animate-fade-in">
        <div>
          <p className="text-sm font-medium mb-1" style={{ color: '#e91e8c' }}>{greeting()}, {admin?.email?.split('@')[0]} 👋</p>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle"></p>
        </div>
        <div className="text-right">
          <p className="text-xs" style={{ color: 'var(--text-sub)' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Employees"
          value={summary.totalEmployees}
          icon={Users}
          gradient="linear-gradient(135deg,#e91e8c,#9c27b0)"
          glow="0 6px 24px rgba(233,30,140,0.35)"
          sub="Active staff members"
        />
        <StatCard
          title="Pending Leaves"
          value={summary.pendingLeaveRequests}
          icon={Clock}
          gradient="linear-gradient(135deg,#f59e0b,#ef4444)"
          glow="0 6px 24px rgba(245,158,11,0.3)"
          sub="Awaiting approval"
        />
        {isBoss ? (
          <StatCard
            title="Monthly Payroll"
            value={`₹${Number(summary.totalMonthlyPayroll || 0).toLocaleString('en-IN')}`}
            icon={DollarSign}
            gradient="linear-gradient(135deg,#00e5ff,#1de9b6)"
            glow="0 6px 24px rgba(0,229,255,0.25)"
            sub="Net pay this month"
          />
        ) : (
          <StatCard
            title="Departments"
            value={departments.length}
            icon={Building2}
            gradient="linear-gradient(135deg,#7c3aed,#6d28d9)"
            glow="0 6px 24px rgba(124,58,237,0.3)"
            sub="Active departments"
          />
        )}
      </div>

      {/* Charts */}
      {(deptChartData.length > 0 || leaveStatusData.length > 0) && (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Bar chart */}
          {deptChartData.length > 0 && (
            <div className="card p-5 animate-slide-up">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Employees by Department</h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Staff distribution across teams</p>
                </div>
                <div className="p-2 rounded-lg" style={{ background: 'rgba(233,30,140,0.1)', border: '1px solid rgba(233,30,140,0.2)' }}>
                  <TrendingUp size={14} style={{ color: '#e91e8c' }} />
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={deptChartData} margin={{ top: 0, right: 0, left: -22, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#4a5080' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#4a5080' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                  <Bar dataKey="count" name="Employees" radius={[6, 6, 0, 0]} maxBarSize={42}>
                    {deptChartData.map((_, i) => {
                      const colors = ['#e91e8c', '#00e5ff', '#7c3aed', '#f59e0b', '#10b981', '#f43f5e'];
                      return <Cell key={i} fill={colors[i % colors.length]} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Pie chart */}
          {leaveStatusData.length > 0 && (
            <div className="card p-5 animate-slide-up">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Leave Request Status</h2>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Overview of all leave requests</p>
                </div>
                <div className="p-2 rounded-lg" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <CalendarOff size={14} style={{ color: '#f59e0b' }} />
                </div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={leaveStatusData} cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={4} dataKey="value">
                    {leaveStatusData.map((entry) => (
                      <Cell key={entry.name} fill={PIE_COLORS[entry.name]} style={{ filter: `drop-shadow(0 0 6px ${PIE_COLORS[entry.name]}60)` }} />
                    ))}
                  </Pie>
                  <Tooltip content={<DarkTooltip />} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ fontSize: 11, color: '#7882a4' }}>{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Quick actions + recent employees */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Quick actions */}
        <div className="card p-5 animate-slide-up">
          <h2 className="font-bold text-sm mb-4" style={{ color: 'var(--text)' }}>Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: '/employees', label: 'Employees', Icon: UserPlus, bg: 'rgba(233,30,140,0.12)', color: '#f472b6', border: 'rgba(233,30,140,0.25)' },
              { to: '/leaves', label: 'Leaves', Icon: CalendarOff, bg: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
              { to: '/attendance', label: 'Attendance', Icon: ClipboardList, bg: 'rgba(0,229,255,0.1)', color: '#67e8f9', border: 'rgba(0,229,255,0.2)' },
              { to: '/departments', label: 'Departments', Icon: Building2, bg: 'rgba(124,58,237,0.12)', color: '#c4b5fd', border: 'rgba(124,58,237,0.25)' },
            ].map(({ to, label, Icon, bg, color, border }) => (
              <Link key={to} to={to} className="quick-action">
                <div className="p-2.5 rounded-xl transition-colors" style={{ background: bg, border: `1px solid ${border}` }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>{label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent employees */}
        <div className="card lg:col-span-2 animate-slide-up">
          <div className="section-header">
            <div>
              <h2 className="font-bold text-sm" style={{ color: 'var(--text)' }}>Recent Employees</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Latest team members</p>
            </div>
            <Link to="/employees" className="flex items-center gap-1 text-xs font-semibold transition-colors" style={{ color: '#e91e8c' }}
              onMouseEnter={e => e.currentTarget.style.color = '#f472b6'}
              onMouseLeave={e => e.currentTarget.style.color = '#e91e8c'}
            >
              View all <ArrowRight size={11} />
            </Link>
          </div>

          {recentEmployees.length === 0 ? (
            <div className="p-12 text-center">
              <Users size={36} className="mx-auto mb-3" style={{ color: 'var(--text-sub)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No employees yet.</p>
              <Link to="/employees" className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold" style={{ color: '#e91e8c' }}>
                <UserPlus size={11} /> Add first employee
              </Link>
            </div>
          ) : (
            <div>
              {recentEmployees.map((emp, i) => {
                const ac = AVATAR_COLORS[i % AVATAR_COLORS.length];
                return (
                  <div key={emp._id} className="flex items-center gap-3 px-5 py-3.5 transition-colors"
                    style={{ borderBottom: i < recentEmployees.length - 1 ? '1px solid var(--border-sec)' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card2)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    {emp.photo ? (
                      <img
                        src={emp.photo}
                        alt={emp.name}
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                        style={{ border: '2px solid rgba(233,30,140,0.3)', boxShadow: '0 3px 10px rgba(0,0,0,0.2)' }}
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold uppercase text-white shrink-0"
                           style={{ background: ac.bg, boxShadow: `0 3px 12px ${ac.shadow}` }}>
                        {emp.name?.[0] || '?'}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>{emp.name}</p>
                      <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{emp.designation || 'No role'} · {emp.department?.name || 'No dept'}</p>
                    </div>
                    {emp.baseSalary > 0 && isBoss && (
                      <span className="text-xs font-semibold shrink-0 px-2.5 py-1 rounded-full" style={{ background: 'rgba(16,185,129,0.12)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }}>
                        ₹{emp.baseSalary?.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
