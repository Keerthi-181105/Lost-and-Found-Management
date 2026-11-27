import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
            <span className="text-2xl">🔍</span>
            <span className="font-bold text-xl text-sky-700">FindIt</span>
          </Link>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link to="/items" className="hover:text-sky-600 transition">Browse Items</Link>
            {user && <Link to="/report" className="hover:text-sky-600 transition">Report Item</Link>}
            {user && <Link to="/my-claims" className="hover:text-sky-600 transition">My Claims</Link>}
            {user && <Link to="/founder/my-items" className="hover:text-sky-600 transition">My Items</Link>}
            {user && <Link to="/founder/claims" className="hover:text-sky-600 transition">Review Claims</Link>}
            {isAdmin && <Link to="/admin" className="hover:text-sky-600 transition font-semibold text-amber-600">Admin</Link>}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-500">
                  {user.name}{' '}
                  <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full">{user.founderId}</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-600 px-3 py-1.5 rounded-lg transition"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm text-slate-600 hover:text-sky-600 px-3 py-1.5 transition">Login</Link>
                <Link to="/register" className="text-sm bg-sky-600 text-white px-4 py-1.5 rounded-lg hover:bg-sky-700 transition">Register</Link>
              </div>
            )}
          </div>

          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 text-sm">
          <Link to="/items" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 hover:text-sky-600">Browse Items</Link>
          {user && <Link to="/report" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 hover:text-sky-600">Report Item</Link>}
          {user && <Link to="/my-claims" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 hover:text-sky-600">My Claims</Link>}
          {user && <Link to="/founder/my-items" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 hover:text-sky-600">My Items</Link>}
          {user && <Link to="/founder/claims" onClick={() => setOpen(false)} className="block py-1.5 text-slate-700 hover:text-sky-600">Review Claims</Link>}
          {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="block py-1.5 font-semibold text-amber-600">Admin Dashboard</Link>}
          <div className="pt-3 border-t border-slate-100">
            {user ? (
              <div className="flex items-center justify-between">
                <span className="text-slate-600">{user.name} ({user.founderId})</span>
                <button onClick={handleLogout} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg">Logout</button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center border border-slate-200 py-2 rounded-lg text-slate-700">Login</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center bg-sky-600 text-white py-2 rounded-lg">Register</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
