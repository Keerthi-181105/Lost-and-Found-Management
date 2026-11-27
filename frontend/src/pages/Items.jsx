import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const CATEGORIES = ['Electronics','Documents & IDs','Wallets & Bags','Keys & Access Cards','Clothing & Apparel','Jewelry & Watches','Books & Stationery','Other'];

export default function Items() {
  const [items, setItems] = useState([]);
  const [type, setType] = useState('');
  const [category, setCategory] = useState('');
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchItems = () => {
    setLoading(true);
    const params = {};
    if (type) params.type = type;
    if (category) params.category = category;
    if (keyword) params.keyword = keyword;
    API.get('/items', { params }).then(r => setItems(r.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, [type, category]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-6">Browse Items</h1>
      <div className="bg-white rounded-xl shadow-sm border p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Type</label>
          <select value={type} onChange={e => setType(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
            <option value="">All</option>
            <option value="FOUND">Found</option>
            <option value="LOST">Lost</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Category</label>
          <select value={category} onChange={e => setCategory(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
            <option value="">All</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium text-slate-500 mb-1">Search</label>
          <div className="flex gap-2">
            <input value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Search items, location, Founder ID..." className="flex-1 border rounded-lg px-3 py-2 text-sm" onKeyDown={e => e.key === 'Enter' && fetchItems()} />
            <button onClick={fetchItems} className="bg-sky-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-sky-700 transition">Search</button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16"><div className="animate-spin h-10 w-10 border-4 border-sky-500 border-t-transparent rounded-full mx-auto"></div></div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-slate-400"><p className="text-lg">No items found</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(item => (
            <Link key={item.id} to={`/items/${item.id}`} className="bg-white rounded-xl shadow-sm hover:shadow-md border overflow-hidden transition group">
              {item.photos && item.photos.length > 0 && (
                <div className="h-44 bg-slate-100 overflow-hidden"><img src={item.photos[0].fileUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition" /></div>
              )}
              <div className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${item.type === 'FOUND' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{item.type}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${item.status === 'AVAILABLE' ? 'bg-sky-50 text-sky-600' : item.status === 'RETURNED' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-500'}`}>{item.status}</span>
                </div>
                <h3 className="font-semibold text-slate-800 group-hover:text-sky-600">{item.itemName}</h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                <div className="mt-3 text-xs text-slate-400 space-y-1">
                  <div>📍 {item.location} · {item.category}</div>
                  {item.founderId && <div className="text-sky-500 font-medium">Founder: {item.founderId}</div>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
