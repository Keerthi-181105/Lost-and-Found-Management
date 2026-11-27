import { useState, useEffect } from 'react';
import API from '../../api/axios';
import AuthImage from '../../components/AuthImage';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [claims, setClaims] = useState([]);
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [decisionReason, setDecisionReason] = useState('');

  const refresh = () => {
    setLoading(true);
    Promise.all([
      API.get('/admin/dashboard'),
      API.get('/admin/claims'),
      API.get('/admin/reports'),
      API.get('/admin/audit-logs'),
    ]).then(([s, c, r, l]) => { setStats(s.data); setClaims(c.data); setReports(r.data); setLogs(l.data); })
      .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, []);

  const handleClaim = async (id, action) => {
    try {
      if (action === 'approve') await API.post(`/admin/claims/${id}/approve`, { decisionReason: decisionReason || 'Ownership verified and approved' });
      else if (action === 'reject') await API.post(`/admin/claims/${id}/reject`, { decisionReason: decisionReason || 'Rejected' });
      else if (action === 'handover') await API.post(`/admin/claims/${id}/confirm-handover`);
      setMsg(`Claim #${id} ${action}d successfully!`);
      setDecisionReason('');
      refresh();
    } catch (err) { setMsg(err.response?.data || 'Error'); }
  };

  const handleReport = async (id, action) => {
    try {
      await API.post(`/admin/reports/${id}/${action}`, { notes: 'Reviewed by Admin' });
      setMsg(`Report #${id} ${action}d`);
      refresh();
    } catch (err) { setMsg(err.response?.data || 'Error'); }
  };

  if (loading) return <div className="text-center py-20"><div className="animate-spin h-10 w-10 border-4 border-sky-500 border-t-transparent rounded-full mx-auto"></div></div>;

  const tabs = ['overview', 'claims', 'reports', 'audit'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-6">Admin Dashboard</h1>
      {msg && <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg mb-4 text-sm">{msg}</div>}

      <div className="flex flex-wrap gap-1 bg-slate-100 rounded-xl p-1 mb-6 max-w-md">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium capitalize transition ${tab === t ? 'bg-white shadow text-sky-700' : 'text-slate-500 hover:text-slate-700'}`}>{t}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { l: 'Found Items', v: stats.totalFound, c: 'bg-emerald-50 text-emerald-700' },
            { l: 'Lost Items', v: stats.totalLost, c: 'bg-amber-50 text-amber-700' },
            { l: 'Returned', v: stats.totalReturned, c: 'bg-green-50 text-green-700' },
            { l: 'Pending Claims', v: stats.pendingClaims, c: 'bg-orange-50 text-orange-700' },
            { l: 'Approved', v: stats.approvedClaims, c: 'bg-sky-50 text-sky-700' },
            { l: 'Total Claims', v: stats.totalClaims, c: 'bg-purple-50 text-purple-700' },
            { l: 'Reports', v: stats.totalReports, c: 'bg-red-50 text-red-700' },
            { l: 'Users', v: stats.totalUsers, c: 'bg-indigo-50 text-indigo-700' },
          ].map((s, i) => (
            <div key={i} className={`${s.c} rounded-xl p-5 text-center`}>
              <div className="text-2xl font-bold">{s.v ?? 0}</div>
              <div className="text-sm font-medium mt-1">{s.l}</div>
            </div>
          ))}
        </div>
      )}

      {tab === 'claims' && (
        <div className="space-y-4">
          {claims.length === 0 ? <p className="text-slate-400 text-center py-10">No claims</p> : claims.map(c => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-3">
                <div>
                  <h3 className="font-semibold text-slate-800">Claim #{c.id} — {c.item?.itemName}</h3>
                  <p className="text-sm text-slate-500">By: {c.claimant?.name} ({c.claimant?.email})</p>
                  <p className="text-sm text-slate-500 mt-1">{c.explanation?.substring(0, 150)}...</p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${c.status === 'APPROVED' ? 'bg-green-100 text-green-700' : c.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{c.status}</span>
              </div>

              {c.aiScore != null && (
                <div className={`mb-3 rounded-lg p-3 text-sm ${c.aiScore >= 0.8 ? 'bg-green-50 text-green-700' : c.aiScore >= 0.5 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'}`}>
                  🤖 <strong>AI Logistic Regression Score: {Math.round(c.aiScore * 100)}%</strong> — Clue Match: {c.clueMatchPercentage?.toFixed(1)}% — Recommendation: <strong>{c.aiRecommendation}</strong>
                </div>
              )}

              {c.founderFeedback && (
                <div className="bg-sky-50 rounded-lg p-3 text-sm text-sky-700 mb-3">
                  👤 <strong>Founder Rating: {c.founderFeedback.rating}/10</strong> · Photo: {c.founderFeedback.photoMatches ? '✅' : '❌'} · Marks: {c.founderFeedback.visibleMarksConsistent ? '✅' : '❌'} · Evidence: {c.founderFeedback.evidenceConvincing ? '✅' : '❌'}
                  {c.founderFeedback.founderComments && <p className="mt-1 text-xs">{c.founderFeedback.founderComments}</p>}
                </div>
              )}

              {c.proofPhotos?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {c.proofPhotos.map((p, i) => <AuthImage key={i} src={p.fileUrl} alt="Proof" className="w-20 h-20 object-cover rounded-lg border" />)}
                </div>
              )}

              {c.status === 'PENDING' && (
                <div className="flex gap-2 items-end flex-wrap">
                  <input value={decisionReason} onChange={e => setDecisionReason(e.target.value)} placeholder="Decision reason..." className="flex-1 min-w-[200px] border rounded-lg px-3 py-2 text-sm" />
                  <button onClick={() => handleClaim(c.id, 'approve')} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700">✅ Approve</button>
                  <button onClick={() => handleClaim(c.id, 'reject')} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700">❌ Reject</button>
                </div>
              )}
              {c.status === 'APPROVED' && !c.handoverConfirmed && (
                <button onClick={() => handleClaim(c.id, 'handover')} className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 mt-2">🤝 Confirm Handover</button>
              )}
              {c.handoverConfirmed && <div className="text-green-600 font-medium text-sm mt-2">✅ Handover Confirmed at {new Date(c.handoverConfirmedAt).toLocaleString()}</div>}
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? <p className="text-slate-400 text-center py-10">No reports</p> : reports.map(r => (
            <div key={r.id} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                <div>
                  <h3 className="font-semibold text-slate-800">Report #{r.id} — Founder: {r.founderId}</h3>
                  <p className="text-sm text-slate-500">Item: {r.item?.itemName} · Reason: {r.reason}</p>
                  <p className="text-sm text-slate-500 mt-1">{r.description}</p>
                  <p className="text-xs text-slate-400 mt-1">By: {r.reportingUser?.name} · {new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${r.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : r.status === 'RESOLVED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>{r.status}</span>
              </div>
              {r.status === 'PENDING' && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => handleReport(r.id, 'resolve')} className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700">Resolve</button>
                  <button onClick={() => handleReport(r.id, 'dismiss')} className="bg-slate-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-600">Dismiss</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr><th className="text-left p-3">Time</th><th className="text-left p-3">User</th><th className="text-left p-3">Action</th><th className="text-left p-3">Details</th></tr></thead>
              <tbody className="divide-y">
                {logs.slice(0, 50).map(l => (
                  <tr key={l.id} className="hover:bg-slate-50"><td className="p-3 text-xs text-slate-500 whitespace-nowrap">{new Date(l.timestamp).toLocaleString()}</td><td className="p-3 text-xs">{l.userEmail || 'System'}</td><td className="p-3"><span className="bg-sky-50 text-sky-700 text-xs px-2 py-0.5 rounded">{l.action}</span></td><td className="p-3 text-xs text-slate-500 max-w-xs truncate">{l.details}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
