import { useState, useEffect } from 'react';
import API from '../api/axios';

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.get('/claims/my').then(r => setClaims(r.data)).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="text-center py-20"><div className="animate-spin h-10 w-10 border-4 border-sky-500 border-t-transparent rounded-full mx-auto"></div></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Claims</h1>
      {claims.length === 0 ? <p className="text-slate-400 text-center py-16">You haven&apos;t filed any claims yet.</p> : (
        <div className="space-y-4">
          {claims.map(c => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                  <h3 className="font-semibold text-slate-800">{c.item?.itemName || 'Item'}</h3>
                  <p className="text-sm text-slate-500 mt-1">{c.explanation?.substring(0, 120)}...</p>
                  <div className="text-xs text-slate-400 mt-2">Filed: {new Date(c.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end gap-2">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${c.status === 'APPROVED' ? 'bg-green-100 text-green-700' : c.status === 'REJECTED' ? 'bg-red-100 text-red-700' : c.status === 'PENDING' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'}`}>{c.status}</span>
                  {c.aiScore != null && <span className="text-xs text-slate-500">AI: {Math.round(c.aiScore * 100)}%</span>}
                  {c.handoverConfirmed && <span className="text-xs text-green-600 font-medium">✅ Handover Confirmed</span>}
                </div>
              </div>
              {c.decisionReason && <div className="mt-3 bg-slate-50 rounded-lg p-3 text-sm text-slate-600"><strong>Decision:</strong> {c.decisionReason}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
