import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Building2, Pencil, Trash2, Plus, X, Hash } from 'lucide-react';

const empty = { name: '', description: '' };

const DEPT_STYLES = [
  { bg: 'linear-gradient(135deg,#e91e8c,#9c27b0)', glow: 'rgba(233,30,140,0.3)', tint: 'rgba(233,30,140,0.1)', border: 'rgba(233,30,140,0.2)' },
  { bg: 'linear-gradient(135deg,#00e5ff,#1de9b6)', glow: 'rgba(0,229,255,0.2)', tint: 'rgba(0,229,255,0.08)', border: 'rgba(0,229,255,0.15)' },
  { bg: 'linear-gradient(135deg,#7c3aed,#6d28d9)', glow: 'rgba(124,58,237,0.25)', tint: 'rgba(124,58,237,0.1)', border: 'rgba(124,58,237,0.2)' },
  { bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', glow: 'rgba(245,158,11,0.25)', tint: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)' },
  { bg: 'linear-gradient(135deg,#10b981,#3b82f6)', glow: 'rgba(16,185,129,0.25)', tint: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.15)' },
  { bg: 'linear-gradient(135deg,#f43f5e,#ec4899)', glow: 'rgba(244,63,94,0.25)', tint: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.15)' },
];

const FieldLabel = ({ children }) => (
  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest" style={{ color: '#4a5080' }}>{children}</label>
);

export default function DepartmentsPage() {
  const { isEmployeeAdmin } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [d, e] = await Promise.all([api.get('/departments'), api.get('/employees')]);
      setDepartments(d.data); setEmployees(e.data);
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditingId(null); setShowForm(true); setError(''); };
  const openEdit = (item) => { setForm({ name: item.name, description: item.description || '' }); setEditingId(item._id); setShowForm(true); setError(''); };
  const cancel = () => { setShowForm(false); setForm(empty); setEditingId(null); };

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editingId) await api.put(`/departments/${editingId}`, form);
      else await api.post('/departments', form);
      cancel(); load();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save department'); }
    finally { setSaving(false); }
  };

  const remove = async (id, name) => {
    if (!confirm(`Delete department "${name}"?`)) return;
    try { await api.delete(`/departments/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  const getHeadcount = (deptId) => employees.filter(e => e.department?._id === deptId || e.department === deptId).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">{isEmployeeAdmin ? 'Browse company departments' : `${departments.length} department${departments.length !== 1 ? 's' : ''}`}</p>
        </div>
        {!isEmployeeAdmin && (
          <button onClick={openAdd} className="btn-primary"><Plus size={14} /> Add Department</button>
        )}
      </div>

      {/* Modal */}
      {showForm && !isEmployeeAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-md rounded-2xl p-6 shadow-2xl animate-scale-in" style={{ background: '#141728', border: '1px solid #252847' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-white">{editingId ? 'Edit Department' : 'New Department'}</h2>
                <p className="text-xs mt-0.5" style={{ color: '#7882a4' }}>{editingId ? 'Update department info' : 'Create a new department'}</p>
              </div>
              <button onClick={cancel} className="w-8 h-8 flex items-center justify-center rounded-full transition-all" style={{ background: '#1e2240', color: '#7882a4' }}
                onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#7882a4'}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <FieldLabel>Department Name *</FieldLabel>
                <input className="input" placeholder="e.g. Engineering" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <FieldLabel>Description</FieldLabel>
                <textarea className="input resize-none" rows={3} placeholder="Brief description…" value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              {error && <div className="rounded-xl px-3.5 py-2.5 text-sm" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185' }}>{error}</div>}
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving…' : editingId ? 'Update' : 'Create Department'}</button>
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
      ) : departments.length === 0 ? (
        <div className="card p-14 text-center animate-fade-in">
          <Building2 size={36} className="mx-auto mb-4" style={{ color: '#2a2d4a' }} />
          <p className="font-semibold text-white">No departments yet.</p>
          <p className="text-sm mt-1" style={{ color: '#7882a4' }}>Create your first department to get started.</p>
          {!isEmployeeAdmin && (
            <button onClick={openAdd} className="btn-primary mt-5 mx-auto"><Plus size={14} /> Create first department</button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in">
          {departments.map((dept, i) => {
            const s = DEPT_STYLES[i % DEPT_STYLES.length];
            const headcount = getHeadcount(dept._id);
            return (
              <div key={dept._id} className="rounded-2xl p-5 transition-all duration-200 group"
                   style={{ background: '#141728', border: '1px solid #252847' }}
                   onMouseEnter={e => { e.currentTarget.style.background = '#1a1d35'; e.currentTarget.style.borderColor = s.border; e.currentTarget.style.boxShadow = `0 8px 32px ${s.glow}`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                   onMouseLeave={e => { e.currentTarget.style.background = '#141728'; e.currentTarget.style.borderColor = '#252847'; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 rounded-xl" style={{ background: s.tint, border: `1px solid ${s.border}` }}>
                    <div className="w-5 h-5 rounded-md" style={{ background: s.bg, boxShadow: `0 3px 10px ${s.glow}` }}>
                      <Building2 size={12} className="text-white m-auto" style={{ marginTop: '4px' }} />
                    </div>
                  </div>
                  {!isEmployeeAdmin && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button onClick={() => openEdit(dept)} className="btn btn-sm" style={{ background: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' }}>
                        <Pencil size={11} />
                      </button>
                      <button onClick={() => remove(dept._id, dept.name)} className="btn btn-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.2)' }}>
                        <Trash2 size={11} />
                      </button>
                    </div>
                  )}
                </div>
                <h3 className="font-bold text-white">{dept.name}</h3>
                <p className="text-sm mt-1 line-clamp-2 leading-relaxed" style={{ color: '#7882a4' }}>{dept.description || 'No description provided.'}</p>
                <div className="flex items-center gap-1.5 mt-4 pt-4" style={{ borderTop: '1px solid #1e2240' }}>
                  <Hash size={11} style={{ color: '#4a5080' }} />
                  <span className="text-xs font-semibold" style={{ color: '#7882a4' }}>{headcount} employee{headcount !== 1 ? 's' : ''}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
