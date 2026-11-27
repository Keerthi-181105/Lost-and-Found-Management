import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

export default function FounderItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { API.get('/founder/my-items').then(r => setItems(r.data)).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="text-center py-20"><div className="animate-spin h-10 w-10 border-4 border-sky-500 border-t-transparent rounded-full mx-auto"></div></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">My Registered Items</h1>
        <Link to="/report" className="bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-sky-700 transition">+ Report Item</Link>
      </div>
      {items.length === 0 ? <p className="text-slate-400 text-center py-16">You haven&apos;t registered any items yet.</p> : (
        <div className="space-y-4">
          {items.map(item => (
            <Link key={item.id} to={`/items/${item.id}`} className="block bg-white rounded-xl shadow-sm border p-5 hover:shadow-md transition">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                <div>
                  <h3 className="font-semibold text-slate-800">{item.itemName}</h3>
                  <p className="text-sm text-slate-500">{item.category} · {item.location}</p>
                  <p className="text-xs text-slate-400 mt-1">{item.itemDate}</p>
                </div>
                <div className="flex gap-2">
                  <span className={`text-xs font-semibold px-2 py-1 rounded-full ${item.type === 'FOUND' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{item.type}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${item.status === 'AVAILABLE' ? 'bg-sky-50 text-sky-600' : 'bg-slate-100 text-slate-500'}`}>{item.status}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
