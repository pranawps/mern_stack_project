import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Banknote, RefreshCw, History, Pencil, X, Users, Briefcase, TrendingUp } from 'lucide-react';

const fmt = (n) => '₹'+(n||0).toLocaleString('en-IN');

const FieldLabel = ({children}) => (
  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest" style={{color:'var(--text-label)'}}>{children}</label>
);

function SalaryEditModal({member,memberType,onClose,onSaved}) {
  const [form,setForm] = useState({baseSalary:member.baseSalary||0,allowances:member.allowances||0,deductions:member.deductions||0});
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');
  const netPay = Number(form.baseSalary||0)+Number(form.allowances||0)-Number(form.deductions||0);
  const displayName = memberType==='Manager'?member.email:member.name;

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await api.post('/salaries/set-salary',{memberId:member._id,memberType,baseSalary:Number(form.baseSalary),allowances:Number(form.allowances),deductions:Number(form.deductions)});
      onSaved(); onClose();
    } catch(err){ setError(err.response?.data?.message||'Failed to update salary'); }
    finally{ setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" style={{background:'rgba(0,0,0,0.6)',backdropFilter:'blur(8px)'}}>
      <div className="w-full max-w-md rounded-2xl p-6 shadow-2xl animate-scale-in" style={{background:'var(--bg-card)',border:'1px solid var(--border)'}}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-bold" style={{color:'var(--text)'}}>Set Salary</h2>
            <p className="text-sm mt-0.5" style={{color:'var(--text-muted)'}}>{displayName}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full transition-all"
            style={{background:'var(--bg-hover)',color:'var(--text-muted)'}}
            onMouseEnter={e=>e.currentTarget.style.color='var(--text)'} onMouseLeave={e=>e.currentTarget.style.color='var(--text-muted)'}>
            <X size={15}/>
          </button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[['baseSalary','Base'],['allowances','Allowances'],['deductions','Deductions']].map(([key,label])=>(
              <div key={key}>
                <FieldLabel>{label}</FieldLabel>
                <input className="input" type="number" min="0" value={form[key]} onChange={(e)=>setForm(p=>({...p,[key]:e.target.value}))}/>
              </div>
            ))}
          </div>
          <div className="rounded-2xl px-5 py-4 flex items-center justify-between" style={{background:'linear-gradient(135deg,rgba(16,185,129,0.15),rgba(59,130,246,0.1))',border:'1px solid rgba(16,185,129,0.2)'}}>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest" style={{color:'var(--text-sub)'}}>Net Pay</p>
              <span className="text-2xl font-bold" style={{color:'#10b981'}}>{fmt(netPay)}</span>
            </div>
            <TrendingUp size={22} style={{color:'#10b981'}}/>
          </div>
          {error&&<div className="rounded-xl px-3.5 py-2.5 text-sm" style={{background:'rgba(244,63,94,0.1)',border:'1px solid rgba(244,63,94,0.25)',color:'#f43f5e'}}>{error}</div>}
          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={saving} className="btn-primary flex-1 justify-center">{saving?'Saving…':'Save Salary'}</button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const AVATAR_COLORS = [
  'linear-gradient(135deg,#e91e8c,#9c27b0)',
  'linear-gradient(135deg,#00e5ff,#1de9b6)',
  'linear-gradient(135deg,#7c3aed,#6d28d9)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#3b82f6)',
  'linear-gradient(135deg,#f43f5e,#ec4899)',
];

export default function SalariesPage() {
  const {isBoss,isManager,isEmployeeAdmin} = useAuth();
  const [payrollType,setPayrollType] = useState('Employee');
  const [payroll,setPayroll] = useState([]);
  const [combinedTotal,setCombinedTotal] = useState(0);
  const [history,setHistory] = useState([]);
  const [month,setMonth] = useState(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;});
  const [historyMonth,setHistoryMonth] = useState('');
  const [loading,setLoading] = useState(true);
  const [generating,setGenerating] = useState(false);
  const [tab,setTab] = useState('current');
  const [editingMember,setEditingMember] = useState(null);

  const loadPayroll = async (type=payrollType) => { const{data}=await api.get('/salaries/current',{params:{type}}); setPayroll(data); return data; };
  const loadCombinedTotal = async () => {
    const [e,m]=await Promise.all([api.get('/salaries/current',{params:{type:'Employee'}}),api.get('/salaries/current',{params:{type:'Manager'}})]);
    setCombinedTotal([...e.data,...m.data].reduce((s,x)=>s+(x.netPay||0),0));
  };
  const loadHistory = async (m='',type=payrollType) => {
    const params={};
    if(m) params.month=m;
    if(!isEmployeeAdmin) params.type=type;
    const{data}=await api.get('/salaries/history',{params}); setHistory(data);
  };

  useEffect(()=>{
    const init=async()=>{await Promise.all([loadPayroll(),loadHistory(),!isEmployeeAdmin?loadCombinedTotal():Promise.resolve()]);setLoading(false);};
    init();
  },[]);

  const switchType=(type)=>{setPayrollType(type);setLoading(true);Promise.all([loadPayroll(type),loadHistory(historyMonth,type)]).finally(()=>setLoading(false));};
  const generate=async()=>{
    setGenerating(true);
    try{await api.post(`/salaries/generate?type=${payrollType}`,{month});await loadHistory(historyMonth,payrollType);setTab('history');}
    catch(err){alert(err.response?.data?.message||'Generation failed');}
    finally{setGenerating(false);}
  };

  const totalNet=payroll.reduce((s,e)=>s+(e.netPay||0),0);

  const TypeToggle=()=>(
    <div className="flex rounded-xl overflow-hidden" style={{border:'1px solid var(--border)'}}>
      {[{t:'Employee',Icon:Users},{t:'Manager',Icon:Briefcase}].map(({t,Icon})=>(
        <button key={t} onClick={()=>switchType(t)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-all"
          style={payrollType===t?{background:'linear-gradient(135deg,#e91e8c,#9c27b0)',color:'#fff'}:{background:'var(--bg-card)',color:'var(--text-muted)'}}>
          <Icon size={13}/> {t}s
        </button>
      ))}
    </div>
  );

  const PayrollTable=({data,type,showEdit})=>(
    data.length===0 ? (
      <div className="card p-12 text-center"><Banknote size={36} className="mx-auto mb-3" style={{color:'var(--border2)'}}/><p className="text-sm" style={{color:'var(--text-muted)'}}>No {type==='Manager'?'managers':'employees'} to display.</p></div>
    ):(
      <div className="table-wrap">
        <table className="w-full">
          <thead className="table-head">
            <tr>
              <th className="th">{type==='Manager'?'Manager':'Employee'}</th>
              {type!=='Manager'&&<th className="th">Department</th>}
              <th className="th">Base</th><th className="th">Allowances</th><th className="th">Deductions</th><th className="th">Net Pay</th>
              {showEdit&&<th className="th">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((member,i)=>(
              <tr key={member._id} className="tr-hover">
                <td className="td">
                  <div className="flex items-center gap-2.5">
                    {type !== 'Manager' && member.photo ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                        style={{border:'2px solid rgba(233,30,140,0.3)',boxShadow:'0 2px 8px rgba(0,0,0,0.2)'}}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold uppercase text-white shrink-0"
                           style={{background:AVATAR_COLORS[i%AVATAR_COLORS.length]}}>
                        {(type==='Manager'?member.email:member.name)?.[0]}
                      </div>
                    )}
                    <span className="font-semibold" style={{color:'var(--text)'}}>{type==='Manager'?member.email:member.name}</span>
                  </div>
                </td>
                {type!=='Manager'&&<td className="td"><span className="badge badge-blue">{member.department?.name||'—'}</span></td>}
                <td className="td" style={{color:'var(--text-muted)'}}>{fmt(member.baseSalary)}</td>
                <td className="td"><span style={{color:'#10b981'}}>+{fmt(member.allowances)}</span></td>
                <td className="td"><span style={{color:'#f43f5e'}}>-{fmt(member.deductions)}</span></td>
                <td className="td"><span className="font-bold" style={{color:'var(--text)'}}>{fmt(member.netPay)}</span></td>
                {showEdit&&(
                  <td className="td">
                    <button onClick={()=>setEditingMember({member,type})} className="btn btn-sm" style={{background:'rgba(245,158,11,0.12)',color:'#d97706',border:'1px solid rgba(245,158,11,0.2)'}}>
                      <Pencil size={11}/> Set
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">{isEmployeeAdmin?'Employee Salaries':'Salary Management'}</h1>
        <p className="page-subtitle">
          
        </p>
      </div>

      {isBoss&&(
        <div className="card p-5 animate-slide-up">
          <div className="flex flex-wrap items-end gap-4">
            <div><label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{color:'var(--text-label)'}}>Payroll For</label><TypeToggle/></div>
            <div><label className="block text-xs font-bold mb-2 uppercase tracking-widest" style={{color:'var(--text-label)'}}>Generate for Month</label><input type="month" className="input w-44" value={month} onChange={(e)=>setMonth(e.target.value)}/></div>
            <button onClick={generate} disabled={generating} className="btn-primary">
              <RefreshCw size={13} className={generating?'animate-spin':''}/>{generating?'Generating…':'Generate Payroll'}
            </button>
          </div>
        </div>
      )}
      {isManager&&<TypeToggle/>}

      {!isEmployeeAdmin&&(
        <div className="flex gap-1" style={{borderBottom:'1px solid var(--border-sec)'}}>
          {[{id:'current',label:'Current Payroll'},{id:'history',label:'Salary History'}].map(({id,label})=>(
            <button key={id} onClick={()=>{setTab(id);if(id==='history')loadHistory(historyMonth,payrollType);}}
              className="px-4 py-2.5 text-sm font-bold transition-all -mb-px"
              style={{borderBottom:`2px solid ${tab===id?'#e91e8c':'transparent'}`,color:tab===id?'#e91e8c':'var(--text-muted)'}}>
              {label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-48"><div className="w-9 h-9 rounded-full border-2 border-pink-500/20 border-t-pink-500 animate-spin"/></div>
      ) : tab==='current' ? (
        <>
          <div className="card p-5 flex items-center gap-4 animate-slide-up" style={{borderColor:'rgba(16,185,129,0.2)'}}>
            <div className="p-3 rounded-xl" style={{background:'rgba(16,185,129,0.12)',border:'1px solid rgba(16,185,129,0.2)'}}>
              <Banknote size={20} style={{color:'#10b981'}}/>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest" style={{color:'var(--text-sub)'}}>Total Monthly Payroll</p>
              <span className="text-2xl font-bold" style={{color:'#10b981'}}>{isEmployeeAdmin?fmt(totalNet):fmt(combinedTotal)}</span>
            </div>
          </div>
          <PayrollTable data={payroll} type={isEmployeeAdmin?'Employee':payrollType} showEdit={isBoss}/>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <input type="month" className="input w-44" value={historyMonth} onChange={(e)=>{setHistoryMonth(e.target.value);loadHistory(e.target.value,payrollType);}}/>
            {historyMonth&&<button onClick={()=>{setHistoryMonth('');loadHistory('',payrollType);}} className="btn-secondary btn-sm">Clear</button>}
          </div>
          {history.length===0 ? (
            <div className="card p-12 text-center animate-fade-in">
              <History size={36} className="mx-auto mb-3" style={{color:'var(--border2)'}}/>
              <p className="font-semibold" style={{color:'var(--text)'}}>No salary history found.</p>
              <p className="text-sm mt-1" style={{color:'var(--text-muted)'}}>Generate salaries first using the button above.</p>
            </div>
          ):(
            <div className="table-wrap animate-fade-in">
              <table className="w-full">
                <thead className="table-head">
                  <tr>
                    <th className="th">Month</th>
                    <th className="th">{payrollType==='Manager'&&!isEmployeeAdmin?'Manager':'Employee'}</th>
                    <th className="th">Base</th><th className="th">Allowances</th><th className="th">Deductions</th><th className="th">Net Pay</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(h=>(
                    <tr key={h._id} className="tr-hover">
                      <td className="td"><span className="badge badge-violet font-mono">{h.month}</span></td>
                      <td className="td">
                        <div className="flex items-center gap-2.5">
                          {h.memberType !== 'Manager' && h.employee?.photo ? (
                            <img
                              src={h.employee.photo}
                              alt={h.employee?.name}
                              className="w-7 h-7 rounded-full object-cover shrink-0"
                              style={{border:'2px solid rgba(233,30,140,0.3)'}}
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold uppercase text-white shrink-0"
                                 style={{background:AVATAR_COLORS[0]}}>
                              {(h.memberType==='Manager'?h.admin?.email:h.employee?.name||'—')?.[0]}
                            </div>
                          )}
                          <span className="font-semibold" style={{color:'var(--text)'}}>
                            {h.memberType==='Manager'?h.admin?.email:h.employee?.name||'—'}
                          </span>
                        </div>
                      </td>
                      <td className="td" style={{color:'var(--text-muted)'}}>{fmt(h.baseSalary)}</td>
                      <td className="td"><span style={{color:'#10b981'}}>+{fmt(h.allowances)}</span></td>
                      <td className="td"><span style={{color:'#f43f5e'}}>-{fmt(h.deductions)}</span></td>
                      <td className="td font-bold" style={{color:'var(--text)'}}>{fmt(h.netPay)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      {editingMember&&(
        <SalaryEditModal member={editingMember.member} memberType={editingMember.type}
          onClose={()=>setEditingMember(null)}
          onSaved={()=>{loadPayroll(payrollType);loadHistory(historyMonth,payrollType);loadCombinedTotal();}}/>
      )}
    </div>
  );
}
