import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      if (!err.response) setError('Cannot reach server. Make sure the backend is running.');
      else setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden" style={{ background: '#0d0f20' }}>
      {/* Background glow orbs */}
      <div style={{ position: 'absolute', top: '-120px', left: '-120px', width: '400px', height: '400px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(233,30,140,0.15), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-120px', right: '-80px', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,229,255,0.1), transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '40%', right: '20%', width: '250px', height: '250px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.1), transparent 70%)', pointerEvents: 'none' }} />

      <div className="w-full max-w-sm relative animate-scale-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-5"
               style={{ background: 'linear-gradient(135deg, #e91e8c, #9c27b0)', boxShadow: '0 8px 32px rgba(233,30,140,0.4)' }}>
            <span className="text-2xl font-bold text-white">E</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1.5">Welcome back</h1>
          <p className="text-sm" style={{ color: '#7882a4' }}>Sign in to your EMS account</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-7" style={{ background: '#141728', border: '1px solid #252847', boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#4a5080' }}>Email Address</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#4a5080' }} />
                <input
                  type="email"
                  className="w-full rounded-xl px-4 py-2.5 pl-10 text-sm transition-all duration-200"
                  style={{ background: '#0d0f20', border: '1px solid #252847', color: '#e2e8f0' }}
                  placeholder="Email id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={e => { e.currentTarget.style.borderColor = '#e91e8c'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(233,30,140,0.12)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = '#252847'; e.currentTarget.style.boxShadow = ''; }}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: '#4a5080' }}>Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: '#4a5080' }} />
                <input
                  type={showPw ? 'text' : 'password'}
                  className="w-full rounded-xl px-4 py-2.5 pl-10 pr-11 text-sm transition-all duration-200"
                  style={{ background: '#0d0f20', border: '1px solid #252847', color: '#e2e8f0' }}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={e => { e.currentTarget.style.borderColor = '#e91e8c'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(233,30,140,0.12)'; }}
                  onBlur={e => { e.currentTarget.style.borderColor = '#252847'; e.currentTarget.style.boxShadow = ''; }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: '#4a5080' }}
                  onMouseEnter={e => e.currentTarget.style.color = '#7882a4'}
                  onMouseLeave={e => e.currentTarget.style.color = '#4a5080'}
                >
                  {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl px-4 py-3 text-sm animate-slide-up" style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-white transition-all duration-200 active:scale-[0.97] disabled:opacity-60 mt-1"
              style={{ background: 'linear-gradient(135deg, #e91e8c, #9c27b0)', boxShadow: '0 4px 20px rgba(233,30,140,0.35)' }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Signing in…
                </span>
              ) : (<>Sign In <ArrowRight size={14} /></>)}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: '#3d4170' }}>Employee Management System · Secure Access</p>
      </div>
    </div>
  );
}
