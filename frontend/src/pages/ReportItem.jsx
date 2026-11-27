import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const CATEGORIES = ['Electronics','Documents & IDs','Wallets & Bags','Keys & Access Cards','Clothing & Apparel','Jewelry & Watches','Books & Stationery','Other'];

export default function ReportItem() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ itemName: '', category: 'Electronics', color: '', location: '', itemDate: new Date().toISOString().split('T')[0], description: '', type: 'FOUND', privateClue: '' });
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    photos.forEach(p => data.append('photos', p));

    try {
      const res = await API.post('/items', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate(`/items/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data || 'Failed to report item');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-sm border p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Report an Item</h1>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{typeof error === 'string' ? error : 'Error'}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
              <div className="flex gap-3">
                {['FOUND','LOST'].map(t => (
                  <button key={t} type="button" onClick={() => setForm({...form, type: t})} className={`flex-1 py-2.5 rounded-xl font-medium text-sm border-2 transition ${form.type === t ? (t === 'FOUND' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-amber-500 bg-amber-50 text-amber-700') : 'border-slate-200 text-slate-500'}`}>
                    {t === 'FOUND' ? '📦 I Found' : '🔎 I Lost'}
                  </button>
                ))}
              </div>
            </div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Item Name *</label><input required value={form.itemName} onChange={e => setForm({...form, itemName: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm" placeholder="e.g. Blue Backpack" /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Category *</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm">{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Color</label><input value={form.color} onChange={e => setForm({...form, color: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm" placeholder="e.g. Black" /></div>
            <div><label className="block text-sm font-medium text-slate-700 mb-1">Date *</label><input type="date" required value={form.itemDate} onChange={e => setForm({...form, itemDate: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm" /></div>
            <div className="sm:col-span-2"><label className="block text-sm font-medium text-slate-700 mb-1">Location *</label><input required value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm" placeholder="Where was it found/lost?" /></div>
            <div className="sm:col-span-2"><label className="block text-sm font-medium text-slate-700 mb-1">Description (Public Clue)</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full border rounded-xl px-3 py-2.5 text-sm h-20" placeholder="Describe the item..." /></div>
            {form.type === 'FOUND' && (
              <div className="sm:col-span-2 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <label className="block text-sm font-medium text-amber-800 mb-1">🔒 Private Clue (only Founder & Admin can see)</label>
                <textarea value={form.privateClue} onChange={e => setForm({...form, privateClue: e.target.value})} className="w-full border border-amber-200 rounded-lg px-3 py-2 text-sm h-16 bg-white" placeholder="Unique marks, scratches, serial number, hidden contents..." />
              </div>
            )}
            <div className="sm:col-span-2"><label className="block text-sm font-medium text-slate-700 mb-1">📷 Item Photos</label><input type="file" accept="image/*" multiple onChange={e => setPhotos([...e.target.files])} className="w-full text-sm border rounded-xl px-3 py-2" /></div>
          </div>
          <button type="submit" disabled={loading} className="w-full bg-sky-600 text-white py-3 rounded-xl font-semibold hover:bg-sky-700 transition disabled:opacity-50">{loading ? 'Submitting...' : 'Submit Report'}</button>
        </form>
      </div>
    </div>
  );
}
