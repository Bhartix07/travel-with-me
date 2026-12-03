import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bot,
  Compass,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/states', label: 'Explore States', icon: Map },
    { to: '/planner', label: 'Trip Planner', icon: Compass },
    { to: '/chat', label: 'AI Assistant', icon: Bot },
    { to: '/contact', label: 'Contact', icon: MessageSquare },
  ];

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold text-xl text-slate-900">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-saffron-500 to-indiaGreen-600 text-white flex items-center justify-center text-sm font-bold shadow-sm">
              BY
            </span>
            <span>
              Bharat Yatra <span className="text-saffron-600">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-saffron-50 text-saffron-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                  >
                    <Shield className="w-4 h-4" /> Admin
                  </Link>
                )}
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <User className="w-4 h-4 text-saffron-600" />
                  {user.name.split(' ')[0]}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-saffron-600 text-white hover:bg-saffron-700 shadow-sm"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-saffron-50 text-saffron-700' : 'text-slate-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-1">
              {user ? (
                <>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="px-3 py-2 rounded-lg text-sm font-semibold text-amber-800 bg-amber-50"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    onClick={() => setOpen(false)}
                    className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700"
                  >
                    Profile & Favourites
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-600"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="px-3 py-2 text-sm font-medium">
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="px-3 py-2 rounded-lg text-sm font-semibold bg-saffron-600 text-white text-center"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-slate-300 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid md:grid-cols-3 gap-8 text-sm">
          <div>
            <p className="font-bold text-white text-base">Bharat Yatra AI</p>
            <p className="mt-2 text-slate-400">
              Database-grounded Indian tourism companion featuring honest, unfabricated fares,
              open-source maps, weather insights, and bilingual English/Hindi AI guidance.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Explore</p>
            <ul className="mt-2 space-y-1 text-slate-400">
              <li><Link to="/states" className="hover:text-white">States & Cities</Link></li>
              <li><Link to="/planner" className="hover:text-white">Day-wise Trip Planner</Link></li>
              <li><Link to="/chat" className="hover:text-white">Grounded AI Assistant</Link></li>
              <li><Link to="/contact" className="hover:text-white">Contact & Feedback</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Data Transparency</p>
            <p className="mt-2 text-slate-400 text-xs leading-relaxed">
              Indicative estimates only – confirm local fares, monument entry fees, and opening hours
              before travelling. Weather via Open-Meteo; Maps via OpenStreetMap; Photos via
              Wikipedia/Wikimedia Commons with built-in artwork fallback.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
