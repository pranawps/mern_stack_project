import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { CalendarOff, Plus, X, CheckCircle, XCircle, Clock, ClipboardList } from 'lucide-react';

const emptyForm = { employeeId: '', startDate: '', endDate: '', reason: '' };

function StatusBadge({ status }) {
  if (status === 'Approved') return <span className="badge badge-green"><CheckCircle size={10} />Approved</span>;
  if (status === 'Rejected') return <span className="badge badge-red"><XCircle size={10} />Rejected</span>;
  return <span className="badge badge-yellow"><Clock size={10} />Pending</span>;
}

function ProgressBar({ status }) {
  const steps = ['Submitted', 'Under Review', 'Decision'];
  const step = status === 'Pending' ? 1 : 2;
  const color = status === 'Approved' ? '#10b981' : status === 'Rejected' ? '#f43f5e' : '#e91e8c';
  return (
    <div className="flex items-center gap-1 w-full max-w-xs">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-1 flex-1">
          <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 transition-all"
               style={{ background: i <= step ? color : '#1e2240', boxShadow: i <= step ? `0 0 8px ${color}60` : '' }}>
            {i < step ? <CheckCircle size={11} /> : <span>{i + 1}</span>}
          </div>
          {i < steps.length - 1 && (
            <div className="h-0.5 flex-1 transition-all" style={{ background: i < step ? color : '#1e2240' }} />
          )}
        </div>
      ))}
    </div>
  );
}

function Toast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500); return () => clearTimeout(t);
  }, [onClose]);
  return (
    <div className="fixed top-5 right-5 z-[100] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl animate-slide-in"
         style={{ background: 'linear-gradient(135deg,#10b981,#059669)', boxShadow: '0 8px 32px rgba(16,185,129,0.3)' }}>
      <CheckCircle size={16} className="text-white shrink-0" />
      <span className="text-sm font-semibold text-white">{message}</span>
      <button onClick={onClose} className="ml-1 text-white/60 hover:text-white transition"><X size={13} /></button>
    </div>
  );
}

const FieldLabel = ({ children }) => (
  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest" style={{ color: '#4a5080' }}>{children}</label>
);

export default function LeavesPage() {
  const { isBoss, isManager, isEmployeeAdmin } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [myLeaves, setMyLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [managerTab, setManagerTab] = useState('employee');
  const [toast, setToast] = useState('');

  const load = async () => {
    const [leavesRes, extraRes] = await Promise.all([
      api.get('/leaves'),
      isEmployeeAdmin ? api.get('/employees') : isManager ? api.get('/leaves?mine=true') : null,
    ].filter(Boolean));
    setLeaves(leavesRes.data);
    if (isEmployeeAdmin && extraRes) setEmployees(extraRes.data);
    if (isManager && extraRes) setMyLeaves(extraRes.data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(emptyForm); setShowForm(true); setError(''); };
  const cancel = () => { setShowForm(false); };

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { startDate: form.startDate, endDate: form.endDate, reason: form.reason };
      if (isEmployeeAdmin && form.employeeId) payload.employeeId = form.employeeId;
      await api.post('/leaves', payload);
      cancel(); setToast('Leave request submitted successfully!'); load();
    } catch (err) { setError(err.response?.data?.message || 'Failed to submit leave request'); }
    finally { setSaving(false); }
  };

  const updateStatus = async (id, status) => {
    try { await api.patch(`/leaves/${id}/status`, { status }); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to update'); }
  };

  const canApproveLeave = (leave) => {
    if (isManager && leave.requesterRole === 'EmployeeAdmin') return true;
    if (isBoss && leave.requesterRole === 'Manager') return true;
    return false;
  };

  const filtered = filter === 'All' ? leaves : leaves.filter(l => l.status === filter);
  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const summaryCards = [
    { s: 'Pending', color: '#f59e0b', glow: 'rgba(245,158,11,0.2)', Icon: Clock },
    { s: 'Approved', color: '#10b981', glow: 'rgba(16,185,129,0.2)', Icon: CheckCircle },
    { s: 'Rejected', color: '#f43f5e', glow: 'rgba(244,63,94,0.2)', Icon: XCircle },
  ];

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast} onClose={() => setToast('')} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Leave Management</h1>
          <p className="page-subtitle">
         </p>
        </div>
        {!isBoss && <button onClick={openAdd} className="btn-primary"><Plus size={14} /> Request Leave</button>}
      </div>

      {/* Summary cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        {summaryCards.map(({ s, color, glow, Icon }) => {
          const src = isManager && managerTab === 'mine' ? myLeaves : leaves;
          const count = src.filter(l => l.status === s).length;
          return (
            <div key={s} className="card p-4 flex items-center gap-4">
              <div className="p-2.5 rounded-xl" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                <Icon size={16} style={{ color }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{count}</p>
                <p className="text-xs font-medium" style={{ color: '#7882a4' }}>{s} Requests</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manager tabs */}
      {isManager && (
        <div className="flex gap-0" style={{ borderBottom: '1px solid #1e2240' }}>
          {[{ id: 'employee', label: 'Employee Requests', Icon: ClipboardList }, { id: 'mine', label: 'My Requests', Icon: Clock }].map(({ id, label, Icon }) => {
            const active = managerTab === id;
            const pendingCount = id === 'mine' ? myLeaves.filter(l => l.status === 'Pending').length : 0;
            return (
              <button key={id} onClick={() => setManagerTab(id)}
                className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-all -mb-px"
                style={{ borderBottom: `2px solid ${active ? '#e91e8c' : 'transparent'}`, color: active ? '#e91e8c' : '#7882a4' }}>
                <Icon size={13} /> {label}
                {pendingCount > 0 && <span className="ml-1 text-[10px] rounded-full px-1.5 py-0.5 text-white font-bold" style={{ background: '#f59e0b' }}>{pendingCount}</span>}
              </button>
            );
          })}
        </div>
      )}

      {/* Filter */}
      {(!isManager || managerTab === 'employee') && (
        <div className="flex gap-2 flex-wrap">
          {['All', 'Pending', 'Approved', 'Rejected'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className="btn btn-sm transition-all"
              style={filter === s
                ? { background: 'linear-gradient(135deg,#e91e8c,#9c27b0)', color: '#fff', border: 'none', boxShadow: '0 4px 14px rgba(233,30,140,0.3)' }
                : { background: '#1e2240', color: '#7882a4', border: '1px solid #252847' }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 shadow-2xl animate-scale-in" style={{ background: '#141728', border: '1px solid #252847' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-white">Request Leave</h2>
                <p className="text-xs mt-0.5" style={{ color: '#7882a4' }}>Submit a leave request for approval</p>
              </div>
              <button onClick={cancel} className="w-8 h-8 flex items-center justify-center rounded-full transition-all" style={{ background: '#1e2240', color: '#7882a4' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#7882a4'}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              {isEmployeeAdmin && (
                <div>
                  <FieldLabel>Employee *</FieldLabel>
                  <select className="input" value={form.employeeId} onChange={(e) => setForm(p => ({ ...p, employeeId: e.target.value }))} required>
                    <option value="">Select employee…</option>
                    {employees.map(emp => <option key={emp._id} value={emp._id}>{emp.name}</option>)}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div><FieldLabel>Start Date *</FieldLabel><input type="date" className="input" value={form.startDate} onChange={(e) => setForm(p => ({ ...p, startDate: e.target.value }))} required /></div>
                <div><FieldLabel>End Date *</FieldLabel><input type="date" className="input" value={form.endDate} onChange={(e) => setForm(p => ({ ...p, endDate: e.target.value }))} required /></div>
              </div>
              <div>
                <FieldLabel>Reason *</FieldLabel>
                <textarea className="input resize-none" rows={3} placeholder="Briefly describe the reason…" value={form.reason} onChange={(e) => setForm(p => ({ ...p, reason: e.target.value }))} required />
              </div>
              {error && <div className="rounded-xl px-3.5 py-2.5 text-sm" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185' }}>{error}</div>}
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Submitting…' : 'Submit Request'}</button>
                <button type="button" onClick={cancel} className="btn-secondary flex-1 justify-center">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-9 h-9 rounded-full border-2 border-pink-500/20 border-t-pink-500 animate-spin" />
        </div>
      ) : isManager && managerTab === 'mine' ? (
        myLeaves.length === 0 ? (
          <div className="card p-12 text-center"><CalendarOff size={36} className="mx-auto mb-3" style={{ color: '#2a2d4a' }} /><p className="font-semibold text-white">No requests yet.</p></div>
        ) : (
          <div className="space-y-3 animate-fade-in">
            {myLeaves.map(leave => (
              <div key={leave._id} className="card p-5 space-y-4 transition-all duration-200"
                   onMouseEnter={e => { e.currentTarget.style.background = '#1a1d35'; e.currentTarget.style.borderColor = '#2e3158'; }}
                   onMouseLeave={e => { e.currentTarget.style.background = '#141728'; e.currentTarget.style.borderColor = '#252847'; }}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{leave.reason}</p>
                    <p className="text-sm mt-0.5" style={{ color: '#7882a4' }}>{fmt(leave.startDate)} → {fmt(leave.endDate)}</p>
                  </div>
                  <StatusBadge status={leave.status} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: '#4a5080' }}>Progress</p>
                  <ProgressBar status={leave.status} />
                  <div className="flex justify-between text-xs mt-1.5 max-w-xs" style={{ color: '#4a5080' }}>
                    <span>Submitted</span><span>Under Review</span><span>Decision</span>
                  </div>
                </div>
                {leave.reviewedBy && (
                  <p className="text-xs pt-3" style={{ borderTop: '1px solid #1e2240', color: '#7882a4' }}>
                    Reviewed by <span className="font-semibold text-white">{leave.reviewedBy}</span>
                    {leave.reviewedAt ? ` · ${fmt(leave.reviewedAt)}` : ''}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center animate-fade-in"><CalendarOff size={36} className="mx-auto mb-3" style={{ color: '#2a2d4a' }} /><p className="font-semibold text-white">No leave requests found.</p></div>
      ) : (
        <div className="table-wrap animate-fade-in">
          <table className="w-full">
            <thead className="table-head">
              <tr>
                <th className="th">Requester</th>
                <th className="th">Period</th>
                <th className="th">Reason</th>
                <th className="th">Status</th>
                {(isManager || isBoss) && <th className="th">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(leave => (
                <tr key={leave._id} className="tr-hover">
                  <td className="td font-semibold text-white">{leave.employee?.name || leave.requester?.email}</td>
                  <td className="td text-xs">
                    <span className="font-semibold" style={{ color: '#c4cde6' }}>{fmt(leave.startDate)}</span>
                    <span className="mx-1" style={{ color: '#4a5080' }}>→</span>
                    <span className="font-semibold" style={{ color: '#c4cde6' }}>{fmt(leave.endDate)}</span>
                  </td>
                  <td className="td max-w-xs"><p className="truncate" style={{ color: '#7882a4' }}>{leave.reason}</p></td>
                  <td className="td"><StatusBadge status={leave.status} /></td>
                  {(isManager || isBoss) && (
                    <td className="td">
                      {canApproveLeave(leave) ? (
                        leave.status === 'Pending' ? (
                          <div className="flex gap-1.5">
                            <button onClick={() => updateStatus(leave._id, 'Approved')} className="btn btn-sm" style={{ background: 'rgba(16,185,129,0.12)', color: '#34d399', border: '1px solid rgba(16,185,129,0.2)' }}>
                              <CheckCircle size={11} /> Approve
                            </button>
                            <button onClick={() => updateStatus(leave._id, 'Rejected')} className="btn btn-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.2)' }}>
                              <XCircle size={11} /> Reject
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => updateStatus(leave._id, 'Pending')} className="btn-secondary btn-sm">Reset</button>
                        )
                      ) : (
                        <span className="text-xs italic" style={{ color: '#4a5080' }}>Not in scope</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
