import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Home,
  PlusCircle,
  List,
  Calendar,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  MapPin,
  BarChart2,
} from 'lucide-react';
import clsx from 'clsx';

const NAV_BY_ROLE = {
  tenant: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/dashboard/saved', label: 'Saved Homes', icon: Home },
    { to: '/dashboard/bookings', label: 'My Bookings', icon: Calendar },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ],
  landlord: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/dashboard/properties', label: 'My Listings', icon: List },
    { to: '/dashboard/add-property', label: 'Add Listing', icon: PlusCircle },
    { to: '/dashboard/bookings', label: 'Inquiries', icon: Calendar },
    { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart2 },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ],
  agent: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/dashboard/properties', label: 'All Listings', icon: List },
    { to: '/dashboard/add-property', label: 'Add Listing', icon: PlusCircle },
    { to: '/dashboard/clients', label: 'Clients', icon: Users },
    { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart2 },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ],
  hotel: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/dashboard/rooms', label: 'Rooms', icon: List },
    { to: '/dashboard/bookings', label: 'Bookings', icon: Calendar },
    { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  ],
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/properties', label: 'All Properties', icon: List },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/partners', label: 'Partners', icon: MapPin },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ],
};

function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const navLinks = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.tenant;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside
      className={clsx(
        'h-full bg-forest-600 text-cream-100 flex flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      {/* Sidebar header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-forest-500 shrink-0">
        {!collapsed && (
          <NavLink to="/" className="flex items-center gap-2">
            <MapPin size={18} className="text-terra-300" strokeWidth={2.5} />
            <span className="font-display text-lg font-semibold tracking-tight">
              Kaa<span className="text-terra-300">Meru</span>
            </span>
          </NavLink>
        )}
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="p-1.5 rounded-lg hover:bg-forest-500 transition-colors ml-auto"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>

      {/* User badge */}
      {!collapsed && (
        <div className="px-4 py-4 border-b border-forest-500">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-terra-500 flex items-center justify-center text-sm font-semibold uppercase shrink-0">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-cream-100 truncate">
                {user?.name}
              </p>
              <p className="text-xs text-cream-400 capitalize">{user?.role}</p>
            </div>
          </div>
        </div>
      )}

      {/* Nav links */}
      <nav className="flex-1 px-2 py-4 flex flex-col gap-0.5 overflow-y-auto scrollbar-hide">
        {navLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard' || to === '/admin'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150',
                collapsed && 'justify-center px-2',
                isActive
                  ? 'bg-forest-500 text-cream-100'
                  : 'text-cream-300 hover:bg-forest-500 hover:text-cream-100'
              )
            }
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-2 py-4 border-t border-forest-500">
        <button
          onClick={handleLogout}
          className={clsx(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
            'text-cream-400 hover:bg-terra-600 hover:text-cream-100 transition-colors duration-150',
            collapsed && 'justify-center px-2'
          )}
          title={collapsed ? 'Sign Out' : undefined}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="h-screen flex overflow-hidden bg-cream-50">
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-full">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <div className="absolute inset-0 bg-forest-900/40 backdrop-blur-sm" />
          <div
            className="absolute left-0 top-0 h-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Sidebar
              collapsed={false}
              setCollapsed={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <div
          className="md:hidden h-14 flex items-center justify-between px-4
                        bg-white border-b border-cream-300 shrink-0"
        >
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg text-warm-600 hover:bg-cream-100"
          >
            <Menu size={20} />
          </button>
          <span className="font-display text-lg text-forest-600">
            Kaa<span className="text-terra-500">Meru</span>
          </span>
          <div className="w-9" />
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-cream-50">
          <Outlet />
        </main>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: '"DM Sans", system-ui, sans-serif',
            fontSize: '14px',
            borderRadius: '12px',
            background: '#fff',
            color: '#1a1a18',
            boxShadow: '0 4px 16px rgba(27,67,50,0.12)',
          },
        }}
      />
    </div>
  );
}
