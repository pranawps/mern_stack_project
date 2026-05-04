import { useEffect, useRef, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Users, Plus, Pencil, Trash2, X, Search, UserX, Camera, Upload } from 'lucide-react';

const ROLES = ['Coordinator', 'Supervisor', 'Senior Employee', 'Junior Employee', 'Staff', 'Trainee'];
const EMAIL_DOMAIN = '@gmail.com';
const blank = { name: '', emailUser: '', department: '', designation: '', photo: '' };

const AVATAR_COLORS = [
  { bg: 'linear-gradient(135deg,#e91e8c,#9c27b0)', shadow: 'rgba(233,30,140,0.35)' },
  { bg: 'linear-gradient(135deg,#00e5ff,#1de9b6)', shadow: 'rgba(0,229,255,0.25)' },
  { bg: 'linear-gradient(135deg,#7c3aed,#6d28d9)', shadow: 'rgba(124,58,237,0.3)' },
  { bg: 'linear-gradient(135deg,#f59e0b,#ef4444)', shadow: 'rgba(245,158,11,0.3)' },
  { bg: 'linear-gradient(135deg,#10b981,#3b82f6)', shadow: 'rgba(16,185,129,0.3)' },
  { bg: 'linear-gradient(135deg,#f43f5e,#ec4899)', shadow: 'rgba(244,63,94,0.3)' },
];

const FieldLabel = ({ children }) => (
  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest" style={{ color: '#4a5080' }}>{children}</label>
);

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function EmployeesPage() {
  const { isEmployeeAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(blank);
  const [photoPreview, setPhotoPreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const fileInputRef = useRef(null);

  const load = async () => {
    const [e, d] = await Promise.all([api.get('/employees'), api.get('/departments')]);
    setEmployees(e.data); setDepartments(d.data); setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setForm(blank); setPhotoPreview('');
    setEditingId(null); setShowForm(true); setError('');
  };
  const openEdit = (emp) => {
    const emailUser = emp.email?.includes('@') ? emp.email.split('@')[0] : emp.email;
    setForm({ name: emp.name, emailUser, department: emp.department?._id || '', designation: emp.designation, photo: emp.photo || '' });
    setPhotoPreview(emp.photo || '');
    setEditingId(emp._id); setShowForm(true); setError('');
  };
  const cancel = () => {
    setShowForm(false); setForm(blank); setPhotoPreview('');
    setEditingId(null);
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Photo must be under 2MB'); return;
    }
    const base64 = await toBase64(file);
    setPhotoPreview(base64);
    setForm(p => ({ ...p, photo: base64 }));
    setError('');
  };

  const removePhoto = () => {
    setPhotoPreview('');
    setForm(p => ({ ...p, photo: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    const payload = {
      name: form.name,
      email: (form.emailUser || '').trim() + EMAIL_DOMAIN,
      department: form.department,
      designation: form.designation,
      photo: form.photo,
    };
    try {
      if (editingId) await api.put(`/employees/${editingId}`, payload);
      else await api.post('/employees', payload);
      cancel(); load();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save employee'); }
    finally { setSaving(false); }
  };

  const remove = async (id, name) => {
    if (!confirm(`Delete employee "${name}"?`)) return;
    try { await api.delete(`/employees/${id}`); load(); }
    catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  const filtered = employees.filter(emp =>
    emp.name.toLowerCase().includes(search.toLowerCase()) ||
    emp.email.toLowerCase().includes(search.toLowerCase()) ||
    emp.designation?.toLowerCase().includes(search.toLowerCase()) ||
    emp.department?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">{employees.length} team member{employees.length !== 1 ? 's' : ''}</p>
        </div>
        {!isEmployeeAdmin && (
          <button onClick={openAdd} className="btn-primary"><Plus size={14} /> Add Employee</button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#4a5080' }} />
        <input
          className="input pl-10"
          placeholder="Search employees…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Modal */}
      {showForm && !isEmployeeAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
          <div className="w-full max-w-lg rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-scale-in" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold" style={{ color: 'var(--text)' }}>{editingId ? 'Edit Employee' : 'Add Employee'}</h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{editingId ? 'Update employee details' : 'Fill in the details below'}</p>
              </div>
              <button onClick={cancel} className="w-8 h-8 flex items-center justify-center rounded-full transition-all" style={{ background: 'var(--bg-hover)', color: 'var(--text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text)'} onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-4">

              {/* Photo upload */}
              <div>
                <FieldLabel>Profile Photo</FieldLabel>
                <div className="flex items-center gap-4">
                  {/* Preview circle */}
                  <div className="relative shrink-0">
                    {photoPreview ? (
                      <img
                        src={photoPreview}
                        alt="Preview"
                        className="w-16 h-16 rounded-full object-cover"
                        style={{ border: '2px solid #e91e8c', boxShadow: '0 0 0 3px rgba(233,30,140,0.15)' }}
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'var(--bg-hover)', border: '2px dashed var(--border2)' }}>
                        <Camera size={20} style={{ color: 'var(--text-sub)' }} />
                      </div>
                    )}
                    {photoPreview && (
                      <button
                        type="button"
                        onClick={removePhoto}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white"
                        style={{ background: '#f43f5e', fontSize: 10 }}
                      >
                        <X size={10} />
                      </button>
                    )}
                  </div>

                  {/* Upload button */}
                  <div className="flex-1">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-secondary w-full justify-center gap-2"
                    >
                      <Upload size={13} />
                      {photoPreview ? 'Change Photo' : 'Upload Photo'}
                    </button>
                    <p className="text-xs mt-1.5" style={{ color: 'var(--text-sub)' }}>JPG, PNG or GIF · Max 2MB</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Full Name *</FieldLabel>
                  <input className="input" placeholder="Full Name" value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} required />
                </div>
                <div>
                  <FieldLabel>Email *</FieldLabel>
                  <div className="flex rounded-xl overflow-hidden transition-all duration-200" style={{ border: '1px solid var(--border)', background: 'var(--bg-input)' }}>
                    <input
                      className="flex-1 px-3.5 py-2.5 text-sm bg-transparent outline-none min-w-0"
                      style={{ color: 'var(--text)' }}
                      placeholder="email"
                      value={form.emailUser}
                      onChange={(e) => setForm(p => ({ ...p, emailUser: e.target.value.replace(/@.*/, '') }))}
                      required
                    />
                    <span className="px-2.5 py-2.5 text-xs shrink-0 select-none" style={{ background: 'var(--bg-card2)', color: 'var(--text-sub)', borderLeft: '1px solid var(--border)' }}>@gmail.com</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Department *</FieldLabel>
                  <select className="input" value={form.department} onChange={(e) => setForm(p => ({ ...p, department: e.target.value }))} required>
                    <option value="">Select…</option>
                    {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel>Role *</FieldLabel>
                  <select className="input" value={form.designation} onChange={(e) => setForm(p => ({ ...p, designation: e.target.value }))} required>
                    <option value="">Select…</option>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>
              {error && <div className="rounded-xl px-3.5 py-2.5 text-sm" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185' }}>{error}</div>}
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving ? 'Saving…' : editingId ? 'Update Employee' : 'Add Employee'}</button>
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
      ) : filtered.length === 0 ? (
        <div className="card p-14 text-center animate-fade-in">
          <UserX size={36} className="mx-auto mb-4" style={{ color: 'var(--text-sub)' }} />
          <p className="font-semibold" style={{ color: 'var(--text)' }}>{search ? 'No employees match.' : 'No employees yet.'}</p>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{search ? 'Try a different search term.' : 'Start by adding your first team member.'}</p>
          {!search && !isEmployeeAdmin && (
            <button onClick={openAdd} className="btn-primary mt-5 mx-auto"><Plus size={14} /> Add first employee</button>
          )}
        </div>
      ) : (
        <div className="table-wrap animate-fade-in">
          <table className="w-full">
            <thead className="table-head">
              <tr>
                <th className="th">Employee</th>
                <th className="th">Department</th>
                <th className="th">Role</th>
                {!isEmployeeAdmin && <th className="th">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp, i) => {
                const ac = AVATAR_COLORS[i % AVATAR_COLORS.length];
                return (
                  <tr key={emp._id} className="tr-hover">
                    <td className="td">
                      <div className="flex items-center gap-3">
                        {emp.photo ? (
                          <img
                            src={emp.photo}
                            alt={emp.name}
                            className="w-9 h-9 rounded-full object-cover shrink-0"
                            style={{ border: '2px solid rgba(233,30,140,0.3)', boxShadow: `0 3px 10px rgba(0,0,0,0.2)` }}
                          />
                        ) : (
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold uppercase text-white shrink-0"
                            style={{ background: ac.bg, boxShadow: `0 3px 10px ${ac.shadow}` }}
                          >
                            {emp.name?.[0] || '?'}
                          </div>
                        )}
                        <div>
                          <p className="font-semibold" style={{ color: 'var(--text)' }}>{emp.name}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="td"><span className="badge badge-blue">{emp.department?.name || '—'}</span></td>
                    <td className="td"><span className="text-xs font-semibold" style={{ color: 'var(--text)' }}>{emp.designation || '—'}</span></td>
                    {!isEmployeeAdmin && (
                      <td className="td">
                        <div className="flex gap-1.5">
                          <button onClick={() => openEdit(emp)} className="btn btn-sm" style={{ background: 'rgba(245,158,11,0.12)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' }}>
                            <Pencil size={11} /> Edit
                          </button>
                          <button onClick={() => remove(emp._id, emp.name)} className="btn btn-sm" style={{ background: 'rgba(244,63,94,0.12)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.2)' }}>
                            <Trash2 size={11} /> Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
