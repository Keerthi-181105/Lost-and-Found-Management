import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';

export default function ClaimItem() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [form, setForm] = useState({ explanation: '', privateClueAnswer: '', evidenceType: 'IDENTIFYING_MARKS', evidenceDetails: '' });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { API.get(`/items/${id}`).then(r => setItem(r.data.item)).catch(() => {}); }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    photos.forEach(p => data.append('proofPhotos', p));

    try {
      await API.post(`/claims/items/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/my-claims');
    } catch (err) { setError(err.response?.data || 'Failed to submit claim'); } finally { setLoading(false); }
  };

  if (!item) return <div className="text-center py-20"><div className="animate-spin h-10 w-10 border-4 border-sky-500 border-t-transparent rounded-full mx-auto"></div></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Claim Ownership</h1>
        <p className="text-slate-500 text-sm mb-6">Claiming: <strong>{item.itemName}</strong> (Founder: {item.founderId})</p>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{typeof error === 'string' ? error : 'Error'}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Explain why this item is yours *</label>
            <textarea required minLength={10} value={form.explanation} onChange={e => setForm({...form, explanation: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm h-24" placeholder="Describe how you can prove ownership..." />
          </div>
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-4">
            <label className="block text-sm font-medium text-sky-800 mb-1">🔐 Answer Private Clue</label>
            <p className="text-xs text-sky-600 mb-2">Describe the unique identifying marks of this item. Your answer will be compared with the founder&apos;s private clue by our AI.</p>
            <textarea value={form.privateClueAnswer} onChange={e => setForm({...form, privateClueAnswer: e.target.value})} className="w-full border border-sky-200 rounded-lg px-3 py-2 text-sm h-16 bg-white" placeholder="Scratches, engravings, stickers..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Additional Evidence Details</label>
            <textarea value={form.evidenceDetails} onChange={e => setForm({...form, evidenceDetails: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm h-16" placeholder="Serial numbers, purchase receipts..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">📷 Ownership Proof Photo / Screenshot (Restricted to Founder & Admin)</label>
            <input type="file" accept="image/*" multiple onChange={e => setPhotos([...e.target.files])} className="w-full text-sm border rounded-xl px-3 py-2" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-sky-600 text-white py-3 rounded-xl font-semibold hover:bg-sky-700 transition disabled:opacity-50">{loading ? 'Submitting...' : 'Submit Claim'}</button>
        </form>
      </div>
    </div>
  );
}
