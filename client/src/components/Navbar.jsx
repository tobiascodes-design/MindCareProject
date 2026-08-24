import { Heart, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const Navbar = ({ activePage }) => {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: '/', label: 'Home' },
    { href: '/community', label: 'Community' },
    { href: '/articles', label: 'Resources' },
    { href: '/mood-tracker', label: 'Mood Tracker' },
  ];

  return (
    <nav className="mt-navbar fixed top-0 left-0 right-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-r from-blue-500 to-teal-400 rounded-lg flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">MindCare</span>
        </a>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`nav-link ${activePage === l.label.toLowerCase() ? 'active' : ''}`}
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <a href="/community" className="mt-btn-primary text-sm !py-2.5 !px-5">
                Community
              </a>
              <button onClick={signOut} className="text-white/60 hover:text-white text-sm font-medium transition-colors hidden sm:block">
                Sign Out
              </button>
            </>
          ) : (
            <>
              <a href="/login" className="text-white/80 hover:text-white text-sm font-medium transition-colors hidden sm:block">
                Sign In
              </a>
              <a href="/register" className="mt-btn-primary text-sm !py-2.5 !px-5">
                Get Started
              </a>
            </>
          )}

          {/* Mobile toggle */}
          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden text-white p-1">
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[#222d3d] border-t border-white/10 px-4 py-4 space-y-3">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className={`block nav-link ${activePage === l.label.toLowerCase() ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {l.label}
            </a>
          ))}
          {user && (
            <button onClick={() => { signOut(); setMobileOpen(false); }} className="block nav-link text-left w-full">
              Sign Out
            </button>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
