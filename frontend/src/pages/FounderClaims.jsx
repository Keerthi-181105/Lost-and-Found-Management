import { useState, useEffect } from 'react';
import API from '../api/axios';
import AuthImage from '../components/AuthImage';

export default function FounderClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackClaim, setFeedbackClaim] = useState(null);
  const [feedback, setFeedback] = useState({ photoMatches: false, visibleMarksConsistent: false, descriptionMatches: false, evidenceConvincing: false, rating: 5, founderComments: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => { API.get('/founder/claims').then(r => setClaims(r.data)).catch(() => {}).finally(() => setLoading(false)); }, []);

  const submitFeedback = async () => {
    try {
      await API.post(`/founder/claims/${feedbackClaim}/feedback`, feedback);
      setMsg('Feedback submitted! AI score updated.');
      setFeedbackClaim(null);
      API.get('/founder/claims').then(r => setClaims(r.data));
    } catch (err) { setMsg(err.response?.data || 'Error'); }
  };

  if (loading) return <div className="text-center py-20"><div className="animate-spin h-10 w-10 border-4 border-sky-500 border-t-transparent rounded-full mx-auto"></div></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Claims on My Items (Founder Review)</h1>
      {msg && <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg mb-4 text-sm">{msg}</div>}
      {claims.length === 0 ? <p className="text-slate-400 text-center py-16">No claims filed on your items yet.</p> : (
        <div className="space-y-4">
          {claims.map(c => (
            <div key={c.id} className="bg-white rounded-xl shadow-sm border p-5">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                  <h3 className="font-semibold text-slate-800">{c.item?.itemName}</h3>
                  <p className="text-sm text-slate-500 mt-1">Claimant: {c.claimant?.name}</p>
                  <p className="text-sm text-slate-500">{c.explanation?.substring(0, 120)}...</p>
                  {c.proofPhotos?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {c.proofPhotos.map((p, i) => (
                        <AuthImage key={i} src={p.fileUrl} alt="Proof" className="w-20 h-20 object-cover rounded-lg border" />
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex sm:flex-col items-center sm:items-end gap-2">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${c.status === 'APPROVED' ? 'bg-green-100 text-green-700' : c.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{c.status}</span>
                  {c.aiScore != null && <span className="text-xs text-slate-500">AI Score: {Math.round(c.aiScore * 100)}%</span>}
                </div>
              </div>
              {!c.founderFeedback && c.status === 'PENDING' && (
                <button onClick={() => setFeedbackClaim(c.id)} className="mt-3 bg-sky-50 text-sky-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-sky-100 border border-sky-200 transition">📝 Review &amp; Rate</button>
              )}
              {c.founderFeedback && <div className="mt-3 bg-sky-50 rounded-lg p-3 text-sm text-sky-700"><strong>Your Rating:</strong> {c.founderFeedback.rating}/10 · {c.founderFeedback.founderComments || 'No comments'}</div>}
            </div>
          ))}
        </div>
      )}

      {feedbackClaim && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Founder Review</h2>
            <div className="space-y-3">
              {[
                ['photoMatches', 'Photo matches the item?'],
                ['visibleMarksConsistent', 'Visible marks are consistent?'],
                ['descriptionMatches', 'Description matches?'],
                ['evidenceConvincing', 'Evidence is convincing?']
              ].map(([k, label]) => (
                <label key={k} className="flex items-center gap-3 text-sm">
                  <input type="checkbox" checked={feedback[k]} onChange={e => setFeedback({...feedback, [k]: e.target.checked})} className="w-4 h-4 rounded text-sky-600" />
                  {label}
                </label>
              ))}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Rating (1-10)</label>
                <input type="range" min="1" max="10" value={feedback.rating} onChange={e => setFeedback({...feedback, rating: parseInt(e.target.value)})} className="w-full" />
                <span className="text-sm font-bold text-sky-700">{feedback.rating}/10</span>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Comments</label>
                <textarea value={feedback.founderComments} onChange={e => setFeedback({...feedback, founderComments: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm h-16" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={submitFeedback} className="flex-1 bg-sky-600 text-white py-2.5 rounded-xl font-medium hover:bg-sky-700 transition">Submit</button>
              <button onClick={() => setFeedbackClaim(null)} className="flex-1 bg-slate-100 text-slate-600 py-2.5 rounded-xl font-medium hover:bg-slate-200 transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
