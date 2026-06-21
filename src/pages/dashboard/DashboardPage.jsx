import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Calendar,
  TrendingUp,
  DollarSign,
  Plus,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Clock,
  ArrowUpRight,
  Users,
  Star,
  Building,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '@/config/api';
import { useAuthContext } from '@/context/AuthContext';

function formatKES(amount) {
  if (!amount) return 'KES 0';
  return `KES ${Number(amount).toLocaleString('en-KE')}`;
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, color, sub, loading }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-cream-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`${color} p-2.5 rounded-xl text-white`}>
          <Icon size={20} />
        </div>
        {sub && (
          <span
            className={`text-xs px-2 py-1 rounded-full font-medium ${
              sub.startsWith('+')
                ? 'bg-green-50 text-green-600'
                : 'bg-cream-100 text-gray-500'
            }`}
          >
            {sub}
          </span>
        )}
      </div>
      {loading ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-7 bg-cream-100 rounded w-1/2" />
          <div className="h-3 bg-cream-100 rounded w-2/3" />
        </div>
      ) : (
        <>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          <p className="text-sm text-gray-500 mt-0.5">{label}</p>
        </>
      )}
    </div>
  );
}

// ── Property row ──────────────────────────────────────────────────────────────
function PropertyRow({ property }) {
  const image = property.images?.[0];
  const price = property.price_per_month
    ? formatKES(property.price_per_month) + '/mo'
    : property.price_per_night
    ? formatKES(property.price_per_night) + '/night'
    : '—';

  return (
    <div className="flex items-center gap-4 py-3 border-b border-cream-100 last:border-0">
      <div className="w-14 h-12 rounded-xl overflow-hidden bg-cream-100 shrink-0">
        {image ? (
          <img src={image} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Building size={16} className="text-cream-300" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-800 truncate">{property.title}</p>
        <p className="text-xs text-gray-400 truncate">{property.address}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-semibold text-forest-600">{price}</p>
        <span
          className={`text-xs px-2 py-0.5 rounded-full ${
            property.is_available
              ? 'bg-green-100 text-green-700'
              : 'bg-yellow-100 text-yellow-700'
          }`}
        >
          {property.is_available ? 'Available' : 'Rented'}
        </span>
      </div>
      <div className="flex gap-1 shrink-0">
        <Link
          to={`/property/${property.id}`}
          className="p-1.5 text-gray-400 hover:text-forest-600 hover:bg-forest-50 rounded-lg transition"
        >
          <Eye size={15} />
        </Link>
        <Link
          to={`/dashboard/edit-property/${property.id}`}
          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
        >
          <Edit size={15} />
        </Link>
      </div>
    </div>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    pending: { color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    approved: { color: 'bg-green-100 text-green-700', icon: CheckCircle },
    rejected: { color: 'bg-red-100 text-red-600', icon: XCircle },
    confirmed: { color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
    cancelled: { color: 'bg-gray-100 text-gray-500', icon: XCircle },
  };
  const cfg = map[status] ?? map.pending;
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.color}`}
    >
      <Icon size={11} /> {status}
    </span>
  );
}

// ── Main dashboard ────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, token } = useAuthContext();
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isLandlord = ['landlord', 'agent', 'hotel'].includes(user?.role);
  const isAdmin = user?.role === 'admin';

  const fetchListings = async () => {
    if (!isLandlord && !isAdmin) {
      setLoadingListings(false);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/my-properties`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      const data = await res.json();
      setListings(data.properties || data || []);
    } catch {
      // silent — listings section just won't show
    } finally {
      setLoadingListings(false);
    }
  };

  const fetchStats = async () => {
    try {
      // Derive stats from listings we already have
      // For now compute from listings; extend with real bookings endpoint later
      setLoadingStats(false);
    } catch {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchListings();
    fetchStats();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setLoadingListings(true);
    await fetchListings();
    setRefreshing(false);
    toast.success('Dashboard refreshed');
  };

  // Derive stat values from real listings
  const totalListings = listings.length;
  const availableCount = listings.filter((l) => l.is_available).length;
  const verifiedCount = listings.filter((l) => l.is_verified).length;
  const totalRevenue = listings.reduce(
    (sum, l) => sum + (Number(l.price_per_month) || 0),
    0
  );

  // Role-specific stat cards using real data
  const statCards = isAdmin
    ? [
        {
          label: 'Total Properties',
          value: totalListings,
          icon: Building,
          color: 'bg-blue-500',
        },
        {
          label: 'Available',
          value: availableCount,
          icon: CheckCircle,
          color: 'bg-green-500',
        },
        {
          label: 'Verified',
          value: verifiedCount,
          icon: Star,
          color: 'bg-purple-500',
        },
        {
          label: 'Monthly Value',
          value: formatKES(totalRevenue),
          icon: DollarSign,
          color: 'bg-orange-500',
        },
      ]
    : isLandlord
    ? [
        {
          label: 'My Listings',
          value: totalListings,
          icon: Home,
          color: 'bg-blue-500',
          sub: totalListings > 0 ? `+${totalListings}` : '0',
        },
        {
          label: 'Available Now',
          value: availableCount,
          icon: CheckCircle,
          color: 'bg-green-500',
        },
        {
          label: 'Verified',
          value: verifiedCount,
          icon: Star,
          color: 'bg-purple-500',
        },
        {
          label: 'Monthly Revenue',
          value: formatKES(totalRevenue),
          icon: DollarSign,
          color: 'bg-orange-500',
          sub: '+0%',
        },
      ]
    : [
        { label: 'Saved Homes', value: '—', icon: Home, color: 'bg-blue-500' },
        {
          label: 'Applications',
          value: '—',
          icon: Calendar,
          color: 'bg-green-500',
        },
        {
          label: 'Active Bookings',
          value: '—',
          icon: TrendingUp,
          color: 'bg-purple-500',
        },
        {
          label: 'Total Spent',
          value: '—',
          icon: DollarSign,
          color: 'bg-orange-500',
        },
      ];

  const recentListings = listings.slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      {/* ── Welcome banner ── */}
      <div className="bg-gradient-to-r from-forest-600 to-forest-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/3 w-40 h-40 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-cream-200 text-sm mb-1 capitalize">
                {user?.role} Dashboard
              </p>
              <h1 className="text-2xl font-bold mb-1">
                Welcome back, {user?.name?.split(' ')[0] || 'User'}! 👋
              </h1>
              <p className="text-cream-200 text-sm">
                {isLandlord
                  ? `You have ${availableCount} available ${
                      availableCount === 1 ? 'property' : 'properties'
                    } right now.`
                  : 'Discover properties across Meru County.'}
              </p>
            </div>
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition"
              title="Refresh"
            >
              <RefreshCw
                size={18}
                className={refreshing ? 'animate-spin' : ''}
              />
            </button>
          </div>

          {/* Quick actions */}
          <div className="flex flex-wrap gap-3 mt-5">
            {isLandlord && (
              <Link
                to="/dashboard/add-property"
                className="flex items-center gap-2 px-4 py-2 bg-white text-forest-700 rounded-xl text-sm font-semibold hover:bg-cream-50 transition"
              >
                <Plus size={15} /> Add Property
              </Link>
            )}
            <Link
              to="/listings"
              className="flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-sm font-semibold transition"
            >
              <Eye size={15} /> Browse Listings
            </Link>
            {isLandlord && (
              <Link
                to="/dashboard/properties"
                className="flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 text-white rounded-xl text-sm font-semibold transition"
              >
                <Building size={15} /> My Listings
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <StatCard key={i} {...s} loading={loadingListings} />
        ))}
      </div>

      {/* ── Account status warning ── */}
      {isLandlord && user?.is_approved === false && (
        <div className="flex items-start gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-2xl">
          <Clock size={18} className="text-yellow-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-yellow-800 text-sm">
              Account Pending Approval
            </p>
            <p className="text-yellow-700 text-xs mt-0.5">
              Your account is under review. You can add listings but they won't
              be visible until approved.
            </p>
          </div>
        </div>
      )}

      {/* ── Listings + quick links ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My listings */}
        {isLandlord && (
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-cream-200">
            <div className="flex items-center justify-between px-5 py-4 border-b border-cream-100">
              <h3 className="font-semibold text-gray-800">My Listings</h3>
              <Link
                to="/dashboard/properties"
                className="text-xs text-forest-600 hover:text-forest-700 flex items-center gap-1 font-medium"
              >
                View all <ArrowUpRight size={13} />
              </Link>
            </div>
            <div className="px-5 py-2">
              {loadingListings ? (
                <div className="space-y-4 py-3">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex gap-4 animate-pulse">
                      <div className="w-14 h-12 bg-cream-100 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-cream-100 rounded w-3/4" />
                        <div className="h-3 bg-cream-100 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentListings.length === 0 ? (
                <div className="text-center py-10">
                  <Building size={32} className="mx-auto mb-3 text-cream-300" />
                  <p className="text-gray-500 text-sm">No listings yet</p>
                  <Link
                    to="/dashboard/add-property"
                    className="inline-flex items-center gap-1 mt-3 text-sm text-forest-600 font-medium hover:text-forest-700"
                  >
                    <Plus size={14} /> Add your first property
                  </Link>
                </div>
              ) : (
                recentListings.map((p) => (
                  <PropertyRow key={p.id} property={p} />
                ))
              )}
            </div>
          </div>
        )}

        {/* Right column */}
        <div className="space-y-4">
          {/* Account info card */}
          <div className="bg-white rounded-2xl shadow-sm border border-cream-200 p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Account</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-white font-bold text-sm">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-800 text-sm">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-400">{user?.email}</p>
                </div>
              </div>
              <div className="pt-2 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Role</span>
                  <span className="capitalize font-medium text-gray-700">
                    {user?.role}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Status</span>
                  {user?.is_approved ? (
                    <span className="text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle size={12} /> Approved
                    </span>
                  ) : (
                    <span className="text-yellow-600 font-medium flex items-center gap-1">
                      <Clock size={12} /> Pending
                    </span>
                  )}
                </div>
                {isLandlord && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Listings</span>
                    <span className="font-medium text-gray-700">
                      {totalListings}
                    </span>
                  </div>
                )}
              </div>
              <Link
                to="/dashboard/settings"
                className="block w-full text-center mt-2 py-2 border border-cream-200 rounded-xl text-sm text-gray-600 hover:bg-cream-50 transition"
              >
                Edit Profile
              </Link>
            </div>
          </div>

          {/* Quick links */}
          <div className="bg-white rounded-2xl shadow-sm border border-cream-200 p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Quick Links</h3>
            <div className="space-y-1">
              {[
                isLandlord && {
                  label: 'Add Property',
                  to: '/dashboard/add-property',
                  icon: Plus,
                  color: 'text-forest-600',
                },
                isLandlord && {
                  label: 'My Listings',
                  to: '/dashboard/properties',
                  icon: Building,
                  color: 'text-blue-600',
                },
                {
                  label: 'Browse Properties',
                  to: '/listings',
                  icon: Eye,
                  color: 'text-purple-600',
                },
                {
                  label: 'Bookings',
                  to: '/dashboard/bookings',
                  icon: Calendar,
                  color: 'text-orange-600',
                },
                isLandlord && {
                  label: 'Analytics',
                  to: '/dashboard/analytics',
                  icon: TrendingUp,
                  color: 'text-green-600',
                },
              ]
                .filter(Boolean)
                .map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-cream-50 transition group"
                  >
                    <link.icon size={16} className={link.color} />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">
                      {link.label}
                    </span>
                    <ArrowUpRight
                      size={13}
                      className="ml-auto text-gray-300 group-hover:text-gray-500 transition"
                    />
                  </Link>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
