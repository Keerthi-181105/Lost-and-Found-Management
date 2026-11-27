import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

export default function Home() {
  const [stats, setStats] = useState({});
  const [items, setItems] = useState([]);

  useEffect(() => {
    API.get('/stats').then(r => { setStats(r.data); setItems(r.data.recentItems || []); }).catch(() => {});
  }, []);

  return (
    <div>
      <section className="bg-gradient-to-br from-sky-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 sm:py-20 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4">AI-Based Lost & Found Portal</h1>
          <p className="text-base sm:text-lg text-sky-100 max-w-2xl mx-auto mb-8">
            Report found items, claim lost belongings, and let our Logistic Regression AI assist Admin in verifying genuine ownership.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link to="/items" className="bg-white text-sky-700 font-semibold px-6 py-3 rounded-xl hover:bg-sky-50 transition shadow-lg">Browse Found Items</Link>
            <Link to="/report" className="bg-sky-500 text-white font-semibold px-6 py-3 rounded-xl hover:bg-sky-400 transition border border-sky-400">Report an Item</Link>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 -mt-8 sm:-mt-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Found Items', val: stats.totalFound, color: 'bg-emerald-50 text-emerald-700', icon: '📦' },
            { label: 'Lost Items', val: stats.totalLost, color: 'bg-amber-50 text-amber-700', icon: '🔎' },
            { label: 'Returned', val: stats.totalReturned, color: 'bg-sky-50 text-sky-700', icon: '✅' }
          ].map((s, i) => (
            <div key={i} className={`${s.color} rounded-2xl p-6 shadow-md text-center`}>
              <div className="text-3xl mb-2">{s.icon}</div>
              <div className="text-3xl font-bold">{s.val ?? 0}</div>
              <div className="text-sm font-medium mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Recently Reported Items</h2>
        {items.length === 0 ? (
          <p className="text-slate-400 text-center py-12">No items yet. Be the first to report!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map(item => (
              <Link key={item.id} to={`/items/${item.id}`} className="bg-white rounded-xl shadow-sm hover:shadow-md border border-slate-100 overflow-hidden transition group">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${item.type === 'FOUND' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{item.type}</span>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${item.status === 'AVAILABLE' ? 'bg-sky-100 text-sky-700' : item.status === 'RETURNED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}`}>{item.status}</span>
                  </div>
                  <h3 className="font-semibold text-lg text-slate-800 group-hover:text-sky-600 transition">{item.itemName}</h3>
                  <p className="text-sm text-slate-500 mt-1 line-clamp-2">{item.description || 'No description'}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-4 text-xs text-slate-400">
                    <span>📍 {item.location}</span>
                    <span>📅 {item.itemDate}</span>
                  </div>
                  {item.founderId && <div className="mt-3 text-xs text-sky-600 font-medium">Founder: {item.founderId}</div>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
