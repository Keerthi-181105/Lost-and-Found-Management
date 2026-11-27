import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function ItemDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [privateClues, setPrivateClues] = useState([]);
  const [hasPrivateClue, setHasPrivateClue] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('FAKE_ITEM');
  const [desc, setDesc] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    API.get(`/items/${id}`).then(r => {
      setItem(r.data.item);
      setPrivateClues(r.data.privateClues || []);
      setHasPrivateClue(r.data.hasPrivateClue || false);
    }).catch(() => {});
  }, [id]);

  const submitReport = async () => {
    if (!desc.trim()) { setMsg('Please provide a description.'); return; }
    try {
      await API.post('/reports', { itemId: parseInt(id), reason, description: desc });
      setMsg('Report submitted successfully! Admin will investigate.');
      setReportOpen(false);
      setDesc('');
    } catch (err) { setMsg(err.response?.data || 'Error submitting report'); }
  };

  if (!item) return <div className="text-center py-20"><div className="animate-spin h-10 w-10 border-4 border-sky-500 border-t-transparent rounded-full mx-auto"></div></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {msg && <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg mb-4 text-sm">{msg}</div>}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        {item.photos && item.photos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 bg-slate-100">
            {item.photos.map((p, i) => <img key={i} src={p.fileUrl} alt="" className="w-full h-56 object-cover" />)}
          </div>
        )}
        <div className="p-6">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full ${item.type === 'FOUND' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{item.type}</span>
            <span className={`text-xs font-medium px-3 py-1 rounded-full ${item.status === 'AVAILABLE' ? 'bg-sky-100 text-sky-700' : item.status === 'RETURNED' ? 'bg-green-100 text-green-700' : item.status === 'DISPUTED' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>{item.status}</span>
            <span className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-600">{item.category}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-3">{item.itemName}</h1>
          <p className="text-slate-600 mb-4">{item.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-500 mb-6">
            <div><span className="font-medium text-slate-700">Location:</span> {item.location}</div>
            <div><span className="font-medium text-slate-700">Color:</span> {item.color || 'N/A'}</div>
            <div><span className="font-medium text-slate-700">Date:</span> {item.itemDate}</div>
            <div><span className="font-medium text-slate-700">Founder ID:</span> <span className="text-sky-600 font-medium">{item.founderId || 'N/A'}</span></div>
          </div>

          {privateClues.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
              <h3 className="font-semibold text-amber-800 mb-2">🔒 Private Clues (Founder/Admin Only)</h3>
              {privateClues.map((c, i) => <p key={i} className="text-sm text-amber-700">• {c.clueDescription}</p>)}
            </div>
          )}
          {hasPrivateClue && privateClues.length === 0 && (
            <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 mb-6 text-sm text-sky-700">
              🔐 This item has private clues. You&apos;ll need to answer them when submitting a claim.
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {item.type === 'FOUND' && item.status === 'AVAILABLE' && user && (
              <Link to={`/items/${item.id}/claim`} className="bg-sky-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-sky-700 transition">Claim This Item</Link>
            )}
            {user && (
              <button onClick={() => setReportOpen(!reportOpen)} className="bg-red-50 text-red-600 px-6 py-2.5 rounded-xl font-medium hover:bg-red-100 transition border border-red-200">🚩 Report Founder / Listing</button>
            )}
          </div>

          {reportOpen && (
            <div className="mt-4 bg-red-50 rounded-xl p-4 border border-red-200 space-y-3">
              <select value={reason} onChange={e => setReason(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm bg-white">
                <option value="FAKE_ITEM">Fake Item Information</option>
                <option value="SUSPICIOUS_PHOTOS">Suspicious Photos</option>
                <option value="MISLEADING_DETAILS">Misleading Details</option>
                <option value="SUSPICIOUS_BEHAVIOR">Suspicious Behavior</option>
                <option value="OTHER">Other</option>
              </select>
              <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Describe your concern..." className="w-full border rounded-lg px-3 py-2 text-sm h-20 bg-white" />
              <button onClick={submitReport} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700">Submit Report</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
