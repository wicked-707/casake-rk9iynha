import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  Home,
  Search,
  MapPin,
  Menu,
  X,
  ChevronDown,
  User,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Shield,
} from 'lucide-react';
import clsx from 'clsx';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/listings', label: 'Listings', icon: Search },
  { to: '/map', label: 'Map View', icon: MapPin },
];

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const dashPath = user.role === 'admin' ? '/admin' : '/dashboard';

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-cream-300
                   bg-cream-50 hover:bg-cream-100 transition-colors duration-150 text-sm font-medium text-forest-600"
      >
        <span className="w-7 h-7 rounded-full bg-forest-500 text-white flex items-center justify-center text-xs font-semibold uppercase">
          {user.name?.[0] || 'U'}
        </span>
        <span className="hidden sm:block max-w-[120px] truncate">
          {user.name}
        </span>
        <ChevronDown
          size={14}
          className={clsx(
            'transition-transform duration-200',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl border border-cream-300
                        shadow-warm-lg py-1.5 z-50 animate-in fade-in-0 slide-in-from-top-2 duration-150"
        >
          <div className="px-4 py-2 border-b border-cream-200 mb-1">
            <p className="text-xs text-warm-500 font-medium uppercase tracking-wide">
              {user.role}
            </p>
            <p className="text-sm font-medium text-forest-700 truncate">
              {user.email}
            </p>
          </div>

          <Link
            to={dashPath}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-warm-700 hover:bg-cream-50 hover:text-forest-600 transition-colors"
          >
            <LayoutDashboard size={15} /> Dashboard
          </Link>

          {user.role === 'admin' && (
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-warm-700 hover:bg-cream-50 hover:text-forest-600 transition-colors"
            >
              <Shield size={15} /> Admin Panel
            </Link>
          )}

          {(user.role === 'landlord' || user.role === 'agent') && (
            <Link
              to="/dashboard/add-property"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-terra-600 hover:bg-terra-50 transition-colors"
            >
              <PlusCircle size={15} /> Add Listing
            </Link>
          )}

          <Link
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-warm-700 hover:bg-cream-50 hover:text-forest-600 transition-colors"
          >
            <User size={15} /> My Profile
          </Link>

          <div className="border-t border-cream-200 mt-1">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-terra-600 hover:bg-terra-50 transition-colors"
            >
              <LogOut size={15} /> Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={clsx(
          'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
          scrolled
            ? 'bg-white/95 backdrop-blur-sm border-b border-cream-300 shadow-warm-sm'
            : 'bg-white/90 backdrop-blur-sm border-b border-cream-200'
        )}
      >
        <nav className="page-container h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div
              className="w-8 h-8 rounded-lg bg-forest-500 flex items-center justify-center
                            group-hover:bg-forest-600 transition-colors duration-150"
            >
              <MapPin size={16} className="text-cream-100" strokeWidth={2.5} />
            </div>
            <span className="font-display font-semibold text-xl text-forest-600 tracking-tight">
              Kaa<span className="text-terra-500">Meru</span>
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  clsx(
                    'px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150',
                    isActive
                      ? 'bg-forest-50 text-forest-600'
                      : 'text-warm-600 hover:bg-cream-100 hover:text-forest-600'
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <UserMenu user={user} logout={logout} />
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-warm-700 hover:text-forest-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">
                  Join Free
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-warm-600 hover:bg-cream-100 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div className="absolute inset-0 bg-forest-900/30 backdrop-blur-sm" />
          <div
            className="absolute top-16 left-0 right-0 bg-white border-b border-cream-300 shadow-warm-lg
                       px-4 py-4 flex flex-col gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-forest-50 text-forest-600'
                      : 'text-warm-700 hover:bg-cream-100 hover:text-forest-600'
                  )
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}

            {!isAuthenticated && (
              <div className="flex flex-col gap-2 pt-3 border-t border-cream-200 mt-2">
                <Link to="/login" className="btn-secondary justify-center">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary justify-center">
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
