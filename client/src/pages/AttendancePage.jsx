import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ClipboardList, CheckCircle, XCircle, AlertCircle, CalendarDays, Filter } from 'lucide-react';

function StatusBadge({ status }) {
  if (status === 'Present') return <span className="badge badge-green"><CheckCircle size={10} />Present</span>;
  if (status === 'Absent') return <span className="badge badge-red"><XCircle size={10} />Absent</span>;
  return <span className="badge badge-yellow"><AlertCircle size={10} />Late</span>;
}

const MARK_STYLES = {
  Present: { default: { background: 'rgba(16,185,129,0.1)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }, ring: '#10b981' },
  Absent:  { default: { background: 'rgba(244,63,94,0.1)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.2)' }, ring: '#f43f5e' },
  Late:    { default: { background: 'rgba(245,158,11,0.1)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' }, ring: '#f59e0b' },
};

const AVATAR_COLORS = [
  'linear-gradient(135deg,#e91e8c,#9c27b0)',
  'linear-gradient(135deg,#00e5ff,#1de9b6)',
  'linear-gradient(135deg,#7c3aed,#6d28d9)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#3b82f6)',
  'linear-gradient(135deg,#f43f5e,#ec4899)',
];

export default function AttendancePage() {
  const { isBoss, isManager, isEmployeeAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  const [markDate, setMarkDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [markingId, setMarkingId] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const load = async (d = '') => {
    const params = d ? { date: d } : {};
    if (isEmployeeAdmin) {
      const r = await api.get('/attendance', { params });
      setRecords(r.data);
    } else {
      const [e, r] = await Promise.all([api.get('/employees'), api.get('/attendance', { params })]);
      setEmployees(e.data); setRecords(r.data);
    }
    setLoading(false);
  };

  useEffect(() => { setFilterDate(todayStr); setMarkDate(todayStr); load(todayStr); }, []);

  const markInline = async (employeeId, status) => {
    if (!markDate) { alert('Please select a date first'); return; }
    setMarkingId(employeeId + status);
    try { await api.post('/attendance', { employee: employeeId, date: markDate, status }); load(filterDate); }
    catch (err) { alert(err.response?.data?.message || 'Failed to mark'); }
    finally { setMarkingId(null); }
  };

  const presentCount = records.filter(r => r.status === 'Present').length;
  const absentCount  = records.filter(r => r.status === 'Absent').length;
  const lateCount    = records.filter(r => r.status === 'Late').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Attendance</h1>
        <p className="page-subtitle">
       </p>
      </div>

      {/* Mark Attendance */}
      {isManager && (
        <div className="card p-5 animate-slide-up">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-xl" style={{ background: 'rgba(233,30,140,0.1)', border: '1px solid rgba(233,30,140,0.2)' }}>
              <ClipboardList size={16} style={{ color: '#e91e8c' }} />
            </div>
            <div>
              <h2 className="font-bold text-white">Mark Attendance</h2>
              <p className="text-xs mt-0.5" style={{ color: '#7882a4' }}>Click a status button next to each employee</p>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest" style={{ color: '#4a5080' }}>Date</label>
            <input type="date" className="input w-44" value={markDate} onChange={(e) => setMarkDate(e.target.value)} />
          </div>
          {employees.length === 0 ? (
            <p className="text-sm" style={{ color: '#7882a4' }}>No employees found.</p>
          ) : (
            <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #1e2240' }}>
              {employees.map((emp, i) => {
                const existing = records.find(r => r.employee?._id === emp._id);
                return (
                  <div key={emp._id} className="flex items-center justify-between px-4 py-3 transition-colors"
                       style={{ background: '#0d0f20', borderBottom: i < employees.length - 1 ? '1px solid #1e2240' : 'none' }}
                       onMouseEnter={e => e.currentTarget.style.background = '#141728'}
                       onMouseLeave={e => e.currentTarget.style.background = '#0d0f20'}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold uppercase text-white shrink-0"
                           style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
                        {emp.name?.[0]}
                      </div>
                      <div>
                        <span className="font-semibold text-white text-sm">{emp.name}</span>
                        {emp.department?.name && <span className="text-xs ml-2" style={{ color: '#7882a4' }}>{emp.department.name}</span>}
                      </div>
                      {existing && <StatusBadge status={existing.status} />}
                    </div>
                    <div className="flex gap-1.5">
                      {['Present', 'Absent', 'Late'].map(s => {
                        const ms = MARK_STYLES[s];
                        const isCurrent = existing?.status === s;
                        return (
                          <button key={s} onClick={() => markInline(emp._id, s)} disabled={markingId === emp._id + s}
                            className="btn btn-sm transition-all"
                            style={{ ...ms.default, boxShadow: isCurrent ? `0 0 0 2px ${ms.ring}40, 0 0 12px ${ms.ring}30` : '' }}>
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Filter + stats */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl" style={{ background: '#141728', border: '1px solid #252847' }}>
          <CalendarDays size={13} style={{ color: '#4a5080' }} />
          <input type="date" className="text-sm bg-transparent outline-none" style={{ color: '#c4cde6' }} value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
        </div>
        <button onClick={() => load(filterDate)} className="btn-primary btn-sm"><Filter size={12} /> Filter</button>
        {filterDate && <button onClick={() => { setFilterDate(''); load(''); }} className="btn-secondary btn-sm">Show All</button>}
        <div className="ml-auto flex gap-2 flex-wrap">
          {[
            { label: 'Present', count: presentCount, style: { background: 'rgba(16,185,129,0.12)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' } },
            { label: 'Absent', count: absentCount, style: { background: 'rgba(244,63,94,0.12)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.2)' } },
            { label: 'Late', count: lateCount, style: { background: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' } },
          ].map(({ label, count, style }) => (
            <span key={label} className="px-3 py-1 rounded-full text-xs font-bold" style={style}>{label}: {count}</span>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-9 h-9 rounded-full border-2 border-pink-500/20 border-t-pink-500 animate-spin" />
        </div>
      ) : records.length === 0 ? (
        <div className="card p-14 text-center animate-fade-in">
          <ClipboardList size={36} className="mx-auto mb-4" style={{ color: '#2a2d4a' }} />
          <p className="font-semibold text-white">No attendance records for this date.</p>
          <p className="text-sm mt-1" style={{ color: '#7882a4' }}>Try a different date or mark attendance above.</p>
        </div>
      ) : (
        <div className="table-wrap animate-fade-in">
          <table className="w-full">
            <thead className="table-head">
              <tr>
                <th className="th">Date</th>
                <th className="th">Employee</th>
                {!isEmployeeAdmin && <th className="th">Department</th>}
                <th className="th">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec, i) => (
                <tr key={rec._id} className="tr-hover">
                  <td className="td"><span className="badge badge-gray font-mono">{rec.date}</span></td>
                  <td className="td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold uppercase text-white shrink-0"
                           style={{ background: AVATAR_COLORS[i % AVATAR_COLORS.length] }}>
                        {rec.employee?.name?.[0] || '?'}
                      </div>
                      <span className="font-semibold text-white">{rec.employee?.name || '—'}</span>
                    </div>
                  </td>
                  {!isEmployeeAdmin && (
                    <td className="td"><span className="badge badge-blue">{rec.employee?.department?.name || '—'}</span></td>
                  )}
                  <td className="td"><StatusBadge status={rec.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
