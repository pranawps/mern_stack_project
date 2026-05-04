import { useEffect, useState } from 'react';
import api from '../api/client';
import { Settings, Shield, Building2, CheckCircle, AlertCircle } from 'lucide-react';

const FieldLabel = ({children}) => (
  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest" style={{color:'var(--text-label)'}}>{children}</label>
);

function SectionCard({icon:Icon,gradient,glow,title,subtitle,children}) {
  return (
    <div className="card p-6 animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 rounded-xl" style={{background:gradient,boxShadow:glow}}>
          <Icon size={17} className="text-white"/>
        </div>
        <div>
          <h2 className="font-bold" style={{color:'var(--text)'}}>{title}</h2>
          {subtitle&&<p className="text-xs mt-0.5" style={{color:'var(--text-muted)'}}>{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function Alert({msg}) {
  if (!msg.text) return null;
  return (
    <div className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm"
         style={msg.isError
           ?{background:'rgba(244,63,94,0.1)',border:'1px solid rgba(244,63,94,0.2)',color:'#f43f5e'}
           :{background:'rgba(16,185,129,0.1)',border:'1px solid rgba(16,185,129,0.2)',color:'#10b981'}}>
      {msg.isError?<AlertCircle size={14} className="shrink-0"/>:<CheckCircle size={14} className="shrink-0"/>}
      {msg.text}
    </div>
  );
}

export default function SettingsPage() {
  const [company,setCompany] = useState({companyName:'',companyLogo:''});
  const [pwForm,setPwForm] = useState({currentPassword:'',newPassword:'',confirm:''});
  const [companyMsg,setCompanyMsg] = useState({text:'',isError:false});
  const [pwMsg,setPwMsg] = useState({text:'',isError:false});
  const [savingCompany,setSavingCompany] = useState(false);
  const [savingPw,setSavingPw] = useState(false);

  useEffect(()=>{
    api.get('/settings').then(({data})=>setCompany({companyName:data.companyName||'',companyLogo:data.companyLogo||''})).catch(()=>{});
  },[]);

  const saveCompany = async (e) => {
    e.preventDefault(); setSavingCompany(true); setCompanyMsg({text:'',isError:false});
    try{ await api.put('/settings',company); setCompanyMsg({text:'Company settings updated successfully.',isError:false}); }
    catch{ setCompanyMsg({text:'Failed to update settings.',isError:true}); }
    finally{ setSavingCompany(false); setTimeout(()=>setCompanyMsg({text:'',isError:false}),4000); }
  };

  const savePassword = async (e) => {
    e.preventDefault(); setPwMsg({text:'',isError:false});
    if(pwForm.newPassword!==pwForm.confirm) return setPwMsg({text:'New passwords do not match.',isError:true});
    if(pwForm.newPassword.length<6) return setPwMsg({text:'Password must be at least 6 characters.',isError:true});
    setSavingPw(true);
    try{
      await api.put('/settings/password',{currentPassword:pwForm.currentPassword,newPassword:pwForm.newPassword});
      setPwMsg({text:'Password updated successfully.',isError:false});
      setPwForm({currentPassword:'',newPassword:'',confirm:''});
    } catch(err){ setPwMsg({text:err.response?.data?.message||'Failed to update password.',isError:true}); }
    finally{ setSavingPw(false); setTimeout(()=>setPwMsg({text:'',isError:false}),5000); }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage your EMS configuration and account security</p>
      </div>

      <SectionCard icon={Building2} gradient="linear-gradient(135deg,#e91e8c,#9c27b0)" glow="0 4px 16px rgba(233,30,140,0.3)"
        title="Company Configuration" subtitle="Update your company name and branding">
        <form onSubmit={saveCompany} className="space-y-4">
          <div>
            <FieldLabel>Company Name</FieldLabel>
            <input className="input" placeholder="Acme Corporation" value={company.companyName} onChange={(e)=>setCompany(p=>({...p,companyName:e.target.value}))}/>
          </div>
          <div>
            <FieldLabel>Company Logo URL</FieldLabel>
            <input className="input" placeholder="https://example.com/logo.png" value={company.companyLogo} onChange={(e)=>setCompany(p=>({...p,companyLogo:e.target.value}))}/>
          </div>
          {company.companyLogo&&(
            <div className="p-3 rounded-xl w-fit" style={{background:'var(--bg-base)',border:'1px solid var(--border)'}}>
              <img src={company.companyLogo} alt="Logo" className="h-12 object-contain rounded-lg" onError={e=>e.target.style.display='none'}/>
            </div>
          )}
          <Alert msg={companyMsg}/>
          <button type="submit" disabled={savingCompany} className="btn-primary">{savingCompany?'Saving…':'Save Company Settings'}</button>
        </form>
      </SectionCard>

      <SectionCard icon={Shield} gradient="linear-gradient(135deg,#7c3aed,#6d28d9)" glow="0 4px 16px rgba(124,58,237,0.3)"
        title="Change Password" subtitle="Keep your account secure with a strong password">
        <form onSubmit={savePassword} className="space-y-4">
          <div>
            <FieldLabel>Current Password *</FieldLabel>
            <input type="password" className="input" placeholder="••••••••" value={pwForm.currentPassword} onChange={(e)=>setPwForm(p=>({...p,currentPassword:e.target.value}))} required/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel>New Password *</FieldLabel>
              <input type="password" className="input" placeholder="Min 6 characters" value={pwForm.newPassword} onChange={(e)=>setPwForm(p=>({...p,newPassword:e.target.value}))} required/>
            </div>
            <div>
              <FieldLabel>Confirm Password *</FieldLabel>
              <input type="password" className="input" placeholder="Re-enter password" value={pwForm.confirm} onChange={(e)=>setPwForm(p=>({...p,confirm:e.target.value}))} required/>
            </div>
          </div>
          <Alert msg={pwMsg}/>
          <button type="submit" disabled={savingPw} className="btn btn-sm text-white font-bold px-4 py-2 rounded-xl"
            style={{background:'linear-gradient(135deg,#7c3aed,#6d28d9)',boxShadow:'0 4px 14px rgba(124,58,237,0.3)'}}>
            {savingPw?'Updating…':'Update Password'}
          </button>
        </form>
      </SectionCard>
    </div>
  );
}
