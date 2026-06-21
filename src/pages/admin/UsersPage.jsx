import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  Home,
  Building,
  Hotel,
  UserCheck,
  Eye,
  Ban,
  RefreshCw,
  Phone,
  Mail,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '@/config/api';
import { useAuthContext } from '@/context/AuthContext';

// ── constants ──────────────────────────────────────────────────────────────────

const ROLE_META = {
  tenant: {
    label: 'Tenant',
    icon: Home,
    pill: 'bg-blue-100 text-blue-700',
    dot: 'bg-blue-500',
  },
  landlord: {
    label: 'Landlord',
    icon: Building,
    pill: 'bg-green-100 text-green-700',
    dot: 'bg-green-500',
  },
  agent: {
    label: 'Agent',
    icon: UserCheck,
    pill: 'bg-purple-100 text-purple-700',
    dot: 'bg-purple-500',
  },
  hotel: {
    label: 'Hotel',
    icon: Hotel,
    pill: 'bg-orange-100 text-orange-700',
    dot: 'bg-orange-500',
  },
};

const STATUS_META = {
  approved: {
    label: 'Approved',
    icon: CheckCircle,
    pill: 'bg-emerald-100 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    pill: 'bg-amber-100 text-amber-700',
    dot: 'bg-amber-500',
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    pill: 'bg-red-100 text-red-700',
    dot: 'bg-red-500',
  },
  suspended: {
    label: 'Suspended',
    icon: Ban,
    pill: 'bg-gray-100 text-gray-600',
    dot: 'bg-gray-400',
  },
};

// Maps role → which profile relation key to look in
const PROFILE_KEY = {
  tenant: 'tenant_profile',
  landlord: 'landlord_profile',
  agent: 'agent_profile',
  hotel: 'hotel_profile',
};

const ROLE_EXTRA_FIELDS = {
  tenant: [
    { key: 'national_id', label: 'National ID' },
    { key: 'occupation', label: 'Occupation' },
    { key: 'monthly_income', label: 'Monthly Income (KES)', format: 'kes' },
    { key: 'date_of_birth', label: 'Date of Birth' },
  ],
  landlord: [
    { key: 'company_name', label: 'Company Name' },
    { key: 'tax_id', label: 'Tax ID' },
    { key: 'business_license', label: 'Business License' },
  ],
  agent: [
    { key: 'agency_name', label: 'Agency Name' },
    { key: 'license_number', label: 'License Number' },
  ],
  hotel: [
    { key: 'hotel_name', label: 'Hotel Name' },
    { key: 'license_number', label: 'Hotel License' },
  ],
};

// ── helpers ────────────────────────────────────────────────────────────────────

const getUserStatus = (user) => {
  if (!user.is_active) return 'suspended';
  if (user.rejection_reason !== null && user.rejection_reason !== undefined)
    return 'rejected';
  if (!user.is_approved) return 'pending';
  return 'approved';
};

const formatFieldValue = (value, format) => {
  if (value === null || value === undefined || value === '') return null;
  if (format === 'kes') return `KES ${Number(value).toLocaleString('en-KE')}`;
  return value;
};

// Read profile field from nested profile object or flat user object
const getProfileValue = (user, key) => {
  const profileKey = PROFILE_KEY[user.role];
  const profile = profileKey ? user[profileKey] : null;
  return profile?.[key] ?? user[key] ?? null;
};

// ── sub-components ─────────────────────────────────────────────────────────────

function StatCard({ label, value, color, icon: Icon, loading }) {
  return (
    <div className="bg-white rounded-xl border border-cream-200 p-5 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
        <Icon size={20} className={color.replace('bg-', 'text-')} />
      </div>
      <div>
        {loading ? (
          <div className="h-7 w-10 bg-cream-200 animate-pulse rounded mb-1" />
        ) : (
          <p className="text-2xl font-bold text-gray-800">{value ?? 0}</p>
        )}
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
}

function RolePill({ role }) {
  const meta = ROLE_META[role] || {};
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.pill}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label ?? role}
    </span>
  );
}

function StatusPill({ status }) {
  const meta = STATUS_META[status] || {};
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${meta.pill}`}
    >
      {Icon && <Icon size={11} />}
      {meta.label ?? status}
    </span>
  );
}

function Avatar({ name }) {
  const initials =
    name
      ?.split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? '?';
  return (
    <div className="w-12 h-12 rounded-full bg-forest-100 flex items-center justify-center text-forest-700 font-semibold text-sm shrink-0">
      {initials}
    </div>
  );
}

// ── Reject modal ───────────────────────────────────────────────────────────────

function RejectModal({ user, onConfirm, onClose, loading }) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (user) setReason('');
  }, [user]);

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-red-50 rounded-lg">
            <XCircle size={18} className="text-red-500" />
          </div>
          <div>
            <h3 className="font-bold text-gray-800">Reject {user.name}?</h3>
            <p className="text-sm text-gray-500 mt-0.5">
              This reason will be recorded and shown to the user.
            </p>
          </div>
        </div>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          placeholder="e.g., Incomplete documentation provided. Please resubmit with valid ID."
          className="w-full px-3 py-2 text-sm border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400 resize-none"
          autoFocus
        />
        <p className="text-xs text-gray-400">
          Minimum 10 characters ({reason.trim().length}/10)
        </p>

        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2 border border-cream-300 rounded-lg text-sm text-gray-600 hover:bg-cream-50 transition-colors"
          >
            Cancel
          </button>
          <button
            disabled={reason.trim().length < 10 || loading}
            onClick={() => onConfirm(reason.trim())}
            className="flex-1 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 disabled:opacity-50 transition-colors"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw size={13} className="animate-spin" /> Rejecting…
              </span>
            ) : (
              'Confirm Reject'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── User detail drawer ─────────────────────────────────────────────────────────

function UserDetailDrawer({ user, onClose, onAction, actionLoading }) {
  const [rejectTarget, setRejectTarget] = useState(null);
  const [detailUser, setDetailUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const { token } = useAuthContext();

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  // Fetch full user detail (with profile) when drawer opens
  useEffect(() => {
    if (!user) {
      setDetailUser(null);
      return;
    }

    // Auto-open reject modal if triggered from table row
    if (user._openReject) {
      setRejectTarget({ ...user, _openReject: false });
    }

    const fetchDetail = async () => {
      setDetailLoading(true);
      try {
        const res = await fetch(`${API_URL}/admin/user/${user.id}`, {
          headers: authHeaders(),
        });
        if (res.ok) {
          const data = await res.json();
          setDetailUser({
            ...data,
            status: data.status || getUserStatus(data),
          });
        } else {
          setDetailUser(user); // fallback to list data
        }
      } catch {
        setDetailUser(user);
      } finally {
        setDetailLoading(false);
      }
    };

    fetchDetail();
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!user) return null;

  const displayUser = detailUser ?? user;
  const userStatus = displayUser.status || getUserStatus(displayUser);
  const extraFields = ROLE_EXTRA_FIELDS[displayUser.role] ?? [];

  const handleRejectConfirm = async (reason) => {
    await onAction(displayUser.id, 'reject', reason);
    setRejectTarget(null);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex">
        {/* backdrop */}
        <div className="flex-1 bg-black/40" onClick={onClose} />

        {/* panel */}
        <div className="w-full max-w-md bg-white shadow-2xl flex flex-col overflow-y-auto">
          {/* header */}
          <div className="bg-gradient-to-r from-forest-600 to-forest-700 px-6 py-5 text-white">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={displayUser.name} />
                <div>
                  <p className="text-xs text-cream-300 uppercase tracking-wide mb-0.5">
                    User #{displayUser.id}
                  </p>
                  <h2 className="text-xl font-bold">{displayUser.name}</h2>
                  <div className="flex gap-2 mt-2">
                    <RolePill role={displayUser.role} />
                    <StatusPill status={userStatus} />
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-cream-300 hover:text-white transition-colors mt-1"
                aria-label="Close drawer"
              >
                <XCircle size={22} />
              </button>
            </div>
          </div>

          {/* body */}
          <div className="p-6 space-y-6 flex-1">
            {detailLoading && (
              <div className="space-y-3 animate-pulse">
                <div className="h-3 w-3/4 bg-cream-200 rounded" />
                <div className="h-3 w-1/2 bg-cream-200 rounded" />
                <div className="h-3 w-2/3 bg-cream-100 rounded" />
              </div>
            )}

            {/* rejection reason banner */}
            {userStatus === 'rejected' && displayUser.rejection_reason && (
              <div className="flex gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">Rejection reason</p>
                  <p className="text-xs mt-1 leading-relaxed">
                    {displayUser.rejection_reason}
                  </p>
                  {displayUser.rejected_at && (
                    <p className="text-xs mt-1 text-red-400">
                      {new Date(displayUser.rejected_at).toLocaleDateString(
                        'en-KE',
                        {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        }
                      )}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* suspension notice */}
            {userStatus === 'suspended' && (
              <div className="flex gap-3 p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-600">
                <Ban size={16} className="mt-0.5 shrink-0" />
                <p>This account has been suspended and cannot log in.</p>
              </div>
            )}

            {/* contact */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Contact
              </h3>
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Mail size={15} className="text-gray-400 shrink-0" />
                  <span className="truncate">{displayUser.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Phone size={15} className="text-gray-400 shrink-0" />
                  {displayUser.phone || (
                    <span className="text-gray-400">No phone on record</span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-700">
                  <Calendar size={15} className="text-gray-400 shrink-0" />
                  Joined{' '}
                  {new Date(displayUser.created_at).toLocaleDateString(
                    'en-KE',
                    {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    }
                  )}
                </div>
                {displayUser.last_login_at && (
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <Clock size={15} className="text-gray-400 shrink-0" />
                    Last login{' '}
                    {new Date(displayUser.last_login_at).toLocaleDateString(
                      'en-KE',
                      {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      }
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* role-specific profile fields */}
            {!detailLoading && extraFields.length > 0 && (
              <section>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                  {ROLE_META[displayUser.role]?.label} Details
                </h3>
                <div className="bg-cream-50 rounded-xl divide-y divide-cream-200">
                  {extraFields.map(({ key, label, format }) => {
                    const raw = getProfileValue(displayUser, key);
                    const value = formatFieldValue(raw, format);
                    return (
                      <div
                        key={key}
                        className="flex justify-between items-center px-4 py-2.5 text-sm"
                      >
                        <span className="text-gray-500">{label}</span>
                        <span className="font-medium text-gray-800 text-right ml-4">
                          {value ?? (
                            <span className="text-gray-300 font-normal">—</span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* approval info */}
            {displayUser.approved_at && userStatus === 'approved' && (
              <section>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                  Approval
                </h3>
                <p className="text-sm text-gray-600">
                  Approved on{' '}
                  {new Date(displayUser.approved_at).toLocaleDateString(
                    'en-KE',
                    {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    }
                  )}
                </p>
              </section>
            )}

            {/* actions */}
            <section>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                Actions
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {userStatus === 'pending' && (
                  <>
                    <button
                      onClick={() => onAction(displayUser.id, 'approve')}
                      disabled={actionLoading === displayUser.id}
                      className="flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
                    >
                      {actionLoading === displayUser.id ? (
                        <RefreshCw size={14} className="animate-spin" />
                      ) : (
                        <CheckCircle size={15} />
                      )}
                      Approve
                    </button>
                    <button
                      onClick={() => setRejectTarget(displayUser)}
                      disabled={actionLoading === displayUser.id}
                      className="flex items-center justify-center gap-2 py-2.5 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
                    >
                      <XCircle size={15} /> Reject
                    </button>
                  </>
                )}

                {userStatus === 'approved' && (
                  <button
                    onClick={() => onAction(displayUser.id, 'suspend')}
                    disabled={actionLoading === displayUser.id}
                    className="col-span-2 flex items-center justify-center gap-2 py-2.5 bg-gray-700 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    {actionLoading === displayUser.id ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <Ban size={15} />
                    )}
                    Suspend Account
                  </button>
                )}

                {(userStatus === 'rejected' || userStatus === 'suspended') && (
                  <button
                    onClick={() => onAction(displayUser.id, 'reinstate')}
                    disabled={actionLoading === displayUser.id}
                    className="col-span-2 flex items-center justify-center gap-2 py-2.5 bg-forest-600 text-white rounded-lg text-sm font-medium hover:bg-forest-700 transition-colors disabled:opacity-50"
                  >
                    {actionLoading === displayUser.id ? (
                      <RefreshCw size={14} className="animate-spin" />
                    ) : (
                      <RefreshCw size={15} />
                    )}
                    Reinstate Account
                  </button>
                )}

                {userStatus === 'pending' && (
                  <p className="col-span-2 text-xs text-center text-gray-400 mt-1">
                    Approving grants the user full access to their dashboard.
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      <RejectModal
        user={rejectTarget}
        onConfirm={handleRejectConfirm}
        onClose={() => setRejectTarget(null)}
        loading={actionLoading === rejectTarget?.id}
      />
    </>
  );
}

// ── main page ──────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const { token } = useAuthContext();

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [selectedUser, setSelectedUser] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const searchTimer = useRef(null);

  const handleSearchChange = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(val), 350);
  };

  // ── fetch users ──────────────────────────────────────────────────────────────

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (filterRole !== 'all') params.set('role', filterRole);
      if (filterStatus !== 'all') params.set('status', filterStatus);

      const res = await fetch(`${API_URL}/admin/users?${params}`, {
        headers: authHeaders(),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message ?? `Server error ${res.status}`);
      }

      const data = await res.json();
      const list = Array.isArray(data) ? data : data.users ?? [];

      setUsers(
        list.map((u) => ({ ...u, status: u.status || getUserStatus(u) }))
      );
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(err.message);
      toast.error(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filterRole, filterStatus, authHeaders]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // ── fetch stats only (used after actions) ────────────────────────────────────

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/admin/users`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.stats) setStats(data.stats);
      }
    } catch {
      // non-critical, ignore
    }
  }, [authHeaders]);

  // ── actions ──────────────────────────────────────────────────────────────────

  const handleAction = useCallback(
    async (userId, action, reason = null) => {
      setActionLoading(userId);
      try {
        const endpointMap = {
          approve: `${API_URL}/admin/approve/${userId}`,
          reject: `${API_URL}/admin/reject/${userId}`,
          suspend: `${API_URL}/admin/suspend/${userId}`,
          reinstate: `${API_URL}/admin/reinstate/${userId}`,
        };

        const endpoint = endpointMap[action];
        if (!endpoint) throw new Error('Unknown action');

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: authHeaders(),
          ...(action === 'reject' ? { body: JSON.stringify({ reason }) } : {}),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message ?? 'Action failed');
        }

        const data = await res.json();

        // Derive next status for optimistic update
        const nextStatus = {
          approve: 'approved',
          reject: 'rejected',
          suspend: 'suspended',
          reinstate: 'approved',
        }[action];

        const serverUser = data.user;

        const mergeUser = (u) => {
          if (u.id !== userId) return u;
          const updated = serverUser
            ? { ...u, ...serverUser }
            : { ...u, status: nextStatus };
          return {
            ...updated,
            status: updated.status || getUserStatus(updated),
            // Clear rejection reason when reinstating/approving
            ...(action === 'approve' || action === 'reinstate'
              ? { rejection_reason: null }
              : {}),
            // Store rejection reason when rejecting
            ...(action === 'reject' ? { rejection_reason: reason } : {}),
          };
        };

        setUsers((prev) => prev.map(mergeUser));
        setSelectedUser((prev) =>
          prev?.id === userId ? mergeUser(prev) : prev
        );

        // Refresh stats in background
        refreshStats();

        const toastLabels = {
          approve: 'User approved ✓',
          reject: 'User rejected',
          suspend: 'Account suspended',
          reinstate: 'Account reinstated ✓',
        };
        toast.success(toastLabels[action]);
      } catch (err) {
        toast.error(err.message || 'Action failed. Please try again.');
      } finally {
        setActionLoading(null);
      }
    },
    [authHeaders, refreshStats]
  );

  const openDrawer = (user, openReject = false) => {
    setSelectedUser({ ...user, _openReject: openReject });
  };

  // ── render ───────────────────────────────────────────────────────────────────

  return (
    <div className="p-6 space-y-6">
      {/* page header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Review registrations, approve accounts, and manage roles
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(stats.pending ?? 0) > 0 && (
            <button
              onClick={() => setFilterStatus('pending')}
              className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors"
            >
              <Clock size={15} className="text-amber-600" />
              <span className="text-sm font-medium text-amber-700">
                {stats.pending} pending approval
              </span>
            </button>
          )}
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="p-2 rounded-lg border border-cream-300 text-gray-500 hover:bg-cream-50 transition-colors disabled:opacity-40"
            title="Refresh"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Users"
          value={stats.total}
          color="bg-forest-600"
          icon={Users}
          loading={loading}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          color="bg-amber-500"
          icon={Clock}
          loading={loading}
        />
        <StatCard
          label="Approved"
          value={stats.approved}
          color="bg-emerald-500"
          icon={CheckCircle}
          loading={loading}
        />
        <StatCard
          label="Rejected"
          value={stats.rejected}
          color="bg-red-500"
          icon={XCircle}
          loading={loading}
        />
        <StatCard
          label="Suspended"
          value={stats.suspended}
          color="bg-gray-500"
          icon={Ban}
          loading={loading}
        />
      </div>

      {/* filters */}
      <div className="bg-white rounded-xl border border-cream-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name, email or phone…"
            className="w-full pl-9 pr-3 py-2 text-sm border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
          />
        </div>

        <div className="relative">
          <Filter
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="pl-8 pr-8 py-2 text-sm border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500 appearance-none bg-white"
          >
            <option value="all">All roles</option>
            {Object.entries(ROLE_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
        </div>

        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 pr-8 py-2 text-sm border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500 appearance-none bg-white"
          >
            <option value="all">All statuses</option>
            {Object.entries(STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
        </div>

        {(filterRole !== 'all' || filterStatus !== 'all' || search) && (
          <button
            onClick={() => {
              setSearch('');
              setDebouncedSearch('');
              setFilterRole('all');
              setFilterStatus('all');
            }}
            className="px-3 py-2 text-sm text-gray-500 border border-cream-300 rounded-lg hover:bg-cream-50 transition-colors whitespace-nowrap"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* error banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
          <button
            onClick={fetchUsers}
            className="ml-auto font-medium underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* user table */}
      <div className="bg-white rounded-xl border border-cream-200 overflow-hidden">
        {loading ? (
          <div className="divide-y divide-cream-100">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="px-4 py-3.5 flex items-center gap-4 animate-pulse"
              >
                <div className="w-8 h-8 rounded-full bg-cream-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-40 bg-cream-200 rounded" />
                  <div className="h-3 w-28 bg-cream-100 rounded" />
                </div>
                <div className="h-5 w-16 bg-cream-200 rounded-full" />
                <div className="h-5 w-16 bg-cream-100 rounded-full" />
                <div className="h-3 w-20 bg-cream-100 rounded hidden md:block" />
                <div className="h-7 w-24 bg-cream-200 rounded-lg" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="py-20 text-center">
            <Users size={36} className="mx-auto mb-3 text-gray-200" />
            <p className="text-sm text-gray-400 font-medium">
              No users match your filters
            </p>
            <p className="text-xs text-gray-300 mt-1">
              Try adjusting the search or filter criteria
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-cream-200 bg-cream-50 text-left">
                  <th className="px-4 py-3 font-semibold text-gray-600">
                    User
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-600">
                    Role
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-600">
                    Status
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">
                    Joined
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">
                    Phone
                  </th>
                  <th className="px-4 py-3 font-semibold text-gray-600 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-100">
                {users.map((user) => {
                  const userStatus = user.status || getUserStatus(user);
                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-cream-50 transition-colors cursor-pointer"
                      onClick={() => openDrawer(user)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} />
                          <div>
                            <p className="font-medium text-gray-800">
                              {user.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <RolePill role={user.role} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusPill status={userStatus} />
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden md:table-cell text-xs">
                        {new Date(user.created_at).toLocaleDateString('en-KE', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden lg:table-cell text-xs">
                        {user.phone || '—'}
                      </td>
                      <td
                        className="px-4 py-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1">
                          {userStatus === 'pending' && (
                            <>
                              <button
                                onClick={() => handleAction(user.id, 'approve')}
                                disabled={actionLoading === user.id}
                                className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors disabled:opacity-40"
                                title="Approve"
                              >
                                <CheckCircle size={16} />
                              </button>
                              <button
                                onClick={() => openDrawer(user, true)}
                                disabled={actionLoading === user.id}
                                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-colors disabled:opacity-40"
                                title="Reject"
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}
                          <button
                            onClick={() => openDrawer(user)}
                            className="p-1.5 rounded-lg text-gray-500 hover:bg-cream-100 transition-colors"
                            title="View details"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && users.length > 0 && (
          <div className="px-4 py-3 border-t border-cream-200 flex items-center justify-between text-xs text-gray-400">
            <span>
              Showing {users.length} user{users.length !== 1 ? 's' : ''}
              {stats.total && users.length !== stats.total
                ? ` of ${stats.total} total`
                : ''}
            </span>
            {(filterRole !== 'all' ||
              filterStatus !== 'all' ||
              debouncedSearch) && (
              <span className="text-forest-500">Filtered view</span>
            )}
          </div>
        )}
      </div>

      {/* detail drawer */}
      <UserDetailDrawer
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onAction={handleAction}
        actionLoading={actionLoading}
      />
    </div>
  );
}
