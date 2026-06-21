import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit,
  Trash2,
  Eye,
  Plus,
  X,
  MapPin,
  Bed,
  Bath,
  CheckCircle,
  XCircle,
  Search,
  LayoutGrid,
  List,
  AlertTriangle,
  SlidersHorizontal,
  ArrowUpDown,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '@/config/api';
import { useAuthContext } from '@/context/AuthContext';

function formatKES(amount) {
  if (!amount) return null;
  return `KES ${Number(amount).toLocaleString('en-KE')}`;
}

// ── Delete confirmation modal ─────────────────────────────────────────────────
function DeleteModal({ title, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-scale-in">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-red-100 rounded-full">
            <AlertTriangle size={22} className="text-red-600" />
          </div>
          <h3 className="font-bold text-gray-800">Delete Property?</h3>
        </div>
        <p className="text-sm text-gray-600 mb-1">
          You're about to delete{' '}
          <strong className="text-gray-800">"{title}"</strong>.
        </p>
        <p className="text-xs text-red-500 mb-6">
          This permanently removes the listing and all photos.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 border border-cream-300 rounded-xl text-sm text-gray-600 hover:bg-cream-50 transition font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition flex items-center justify-center gap-2"
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Quick-view modal ──────────────────────────────────────────────────────────
function PropertyModal({ listing, onClose, onDelete }) {
  const [currentImg, setCurrentImg] = useState(0);
  const allImages = listing.images ?? [];

  useEffect(() => {
    const handleKey = (e) => e.key === 'Escape' && onClose();
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 px-0 sm:px-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:rounded-2xl sm:max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl
          rounded-t-3xl animate-slide-up sm:animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 bg-cream-300 rounded-full" />
        </div>

        {/* Image gallery */}
        <div className="relative h-52 sm:h-64 bg-cream-100 sm:rounded-t-2xl overflow-hidden">
          {allImages.length > 0 ? (
            <img
              src={allImages[currentImg]}
              alt={listing.title}
              className="w-full h-full object-cover transition-all duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-cream-300">
              <MapPin size={40} />
              <p className="text-xs text-cream-400">No photos yet</p>
            </div>
          )}
          {/* Badges */}
          {listing.is_verified && (
            <span className="absolute top-3 left-3 bg-forest-600/90 backdrop-blur-sm text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1 font-medium">
              <CheckCircle size={11} /> Verified
            </span>
          )}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 bg-white/80 backdrop-blur-sm rounded-full shadow hover:bg-white transition"
          >
            <X size={16} className="text-gray-700" />
          </button>
          {/* Image counter */}
          {allImages.length > 1 && (
            <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
              {currentImg + 1}/{allImages.length}
            </div>
          )}
        </div>

        {/* Thumbnail strip */}
        {allImages.length > 1 && (
          <div className="flex gap-2 px-4 pt-3 overflow-x-auto pb-1">
            {allImages.map((img, i) => (
              <button
                key={i}
                onClick={() => setCurrentImg(i)}
                className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                  i === currentImg
                    ? 'border-forest-500 scale-105'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-5">
          {/* Title + price */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-gray-800 leading-tight">
                {listing.title}
              </h2>
              <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                <MapPin size={12} className="shrink-0" />
                <span className="truncate">{listing.address}</span>
              </p>
            </div>
            <div className="text-right shrink-0">
              {listing.price_per_month && (
                <p className="text-base sm:text-lg font-bold text-forest-600">
                  {formatKES(listing.price_per_month)}
                  <span className="text-xs font-normal text-gray-500">/mo</span>
                </p>
              )}
              {listing.price_per_night && (
                <p className="text-sm font-semibold text-terra-600">
                  {formatKES(listing.price_per_night)}
                  <span className="text-xs font-normal text-gray-500">
                    /night
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Stats pills */}
          <div className="flex flex-wrap gap-2 mb-4">
            {listing.bedrooms != null && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-cream-50 border border-cream-200 rounded-full text-xs text-gray-600 font-medium">
                <Bed size={12} className="text-forest-500" /> {listing.bedrooms}{' '}
                Bed
              </span>
            )}
            {listing.bathrooms != null && (
              <span className="flex items-center gap-1.5 px-3 py-1.5 bg-cream-50 border border-cream-200 rounded-full text-xs text-gray-600 font-medium">
                <Bath size={12} className="text-forest-500" />{' '}
                {listing.bathrooms} Bath
              </span>
            )}
            <span
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                listing.is_available
                  ? 'bg-green-50 border border-green-200 text-green-700'
                  : 'bg-yellow-50 border border-yellow-200 text-yellow-700'
              }`}
            >
              {listing.is_available ? (
                <CheckCircle size={12} />
              ) : (
                <XCircle size={12} />
              )}
              {listing.is_available ? 'Available' : 'Rented Out'}
            </span>
            <span className="flex items-center gap-1 px-3 py-1.5 bg-cream-50 border border-cream-200 rounded-full text-xs text-gray-500 capitalize">
              {listing.property_type?.replace('_', ' ')}
            </span>
          </div>

          {/* Description */}
          {listing.description && (
            <p className="text-sm text-gray-600 leading-relaxed mb-4 line-clamp-3">
              {listing.description}
            </p>
          )}

          {/* Amenities */}
          {listing.amenities?.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                Amenities
              </p>
              <div className="flex flex-wrap gap-1.5">
                {listing.amenities.map((a) => (
                  <span
                    key={a}
                    className="px-2.5 py-1 bg-forest-50 text-forest-700 text-xs rounded-full border border-forest-100 capitalize"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t border-cream-100">
            <Link
              to={`/dashboard/edit-property/${listing.id}`}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-forest-600 text-white rounded-xl text-sm font-semibold hover:bg-forest-700 active:scale-95 transition-all"
            >
              <Edit size={14} /> Edit Listing
            </Link>
            <Link
              to={`/property/${listing.id}`}
              className="flex items-center justify-center gap-2 px-4 py-2.5 border border-cream-200 text-gray-600 rounded-xl text-sm hover:bg-cream-50 transition"
            >
              <Eye size={14} /> View
            </Link>
            <button
              onClick={() => onDelete(listing.id)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-500 rounded-xl text-sm hover:bg-red-50 transition"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Card view (mobile/grid) ───────────────────────────────────────────────────
function ListingCard({ listing, onView, onDelete }) {
  return (
    <div
      className="group bg-white rounded-2xl shadow-sm border border-cream-200 overflow-hidden
      hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      {/* Image */}
      <div
        className="relative h-44 bg-cream-100 overflow-hidden cursor-pointer"
        onClick={() => onView(listing)}
      >
        {listing.images?.[0] ? (
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2">
            <MapPin size={28} className="text-cream-300" />
            <p className="text-xs text-cream-400">No photos</p>
          </div>
        )}
        {/* Overlay badges */}
        <div className="absolute top-2 left-2 flex gap-1">
          {listing.is_verified && (
            <span className="bg-forest-600/90 backdrop-blur-sm text-white text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-0.5">
              <CheckCircle size={9} /> Verified
            </span>
          )}
        </div>
        <div className="absolute top-2 right-2">
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium backdrop-blur-sm ${
              listing.is_available
                ? 'bg-green-500/90 text-white'
                : 'bg-yellow-500/90 text-white'
            }`}
          >
            {listing.is_available ? 'Available' : 'Rented'}
          </span>
        </div>
        {/* Image count */}
        {listing.images?.length > 1 && (
          <div className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded-full">
            +{listing.images.length - 1} photos
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="font-semibold text-gray-800 line-clamp-1 mb-0.5">
          {listing.title}
        </p>
        <p className="text-xs text-gray-400 flex items-center gap-1 mb-3 line-clamp-1">
          <MapPin size={10} /> {listing.address}
        </p>

        <div className="flex items-center justify-between mb-3">
          <div>
            {listing.price_per_month && (
              <p className="text-base font-bold text-forest-600">
                {formatKES(listing.price_per_month)}
                <span className="text-xs font-normal text-gray-400">/mo</span>
              </p>
            )}
            {listing.price_per_night && (
              <p className="text-sm font-semibold text-terra-600">
                {formatKES(listing.price_per_night)}
                <span className="text-xs font-normal text-gray-400">
                  /night
                </span>
              </p>
            )}
          </div>
          <div className="flex gap-2 text-xs text-gray-500">
            {listing.bedrooms != null && (
              <span className="flex items-center gap-0.5">
                <Bed size={12} /> {listing.bedrooms}
              </span>
            )}
            {listing.bathrooms != null && (
              <span className="flex items-center gap-0.5">
                <Bath size={12} /> {listing.bathrooms}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-3 border-t border-cream-100">
          <button
            onClick={() => onView(listing)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-forest-50 text-forest-700 rounded-xl text-xs font-semibold hover:bg-forest-100 transition"
          >
            <Eye size={13} /> Quick View
          </button>
          <Link
            to={`/dashboard/edit-property/${listing.id}`}
            className="flex items-center justify-center p-2 border border-cream-200 rounded-xl text-gray-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition"
          >
            <Edit size={14} />
          </Link>
          <button
            onClick={() => onDelete(listing.id)}
            className="flex items-center justify-center p-2 border border-cream-200 rounded-xl text-gray-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function MyListingsPage() {
  const { token } = useAuthContext();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchMyListings();
  }, []);

  const fetchMyListings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/my-properties`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setListings(data.properties || data);
    } catch {
      toast.error('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${API_URL}/properties/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error();
      setListings((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      if (selectedListing?.id === deleteTarget.id) setSelectedListing(null);
      toast.success('Property deleted');
    } catch {
      toast.error('Failed to delete property');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleDeleteRequest = (id) => {
    const listing = listings.find((l) => l.id === id);
    if (listing) {
      setSelectedListing(null); // close modal if open
      setDeleteTarget(listing);
    }
  };

  // Filter + sort
  const filtered = listings
    .filter((l) => {
      const matchSearch =
        !search ||
        l.title.toLowerCase().includes(search.toLowerCase()) ||
        l.address.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        filterStatus === 'all' ||
        (filterStatus === 'available' && l.is_available) ||
        (filterStatus === 'rented' && !l.is_available) ||
        (filterStatus === 'verified' && l.is_verified);
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'newest')
        return new Date(b.created_at) - new Date(a.created_at);
      if (sortBy === 'oldest')
        return new Date(a.created_at) - new Date(b.created_at);
      if (sortBy === 'price_high')
        return (b.price_per_month || 0) - (a.price_per_month || 0);
      if (sortBy === 'price_low')
        return (a.price_per_month || 0) - (b.price_per_month || 0);
      return 0;
    });

  const stats = {
    total: listings.length,
    available: listings.filter((l) => l.is_available).length,
    rented: listings.filter((l) => !l.is_available).length,
    verified: listings.filter((l) => l.is_verified).length,
  };

  if (loading)
    return (
      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-20 bg-cream-100 rounded-2xl animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-64 bg-cream-100 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );

  return (
    <>
      {deleteTarget && (
        <DeleteModal
          title={deleteTarget.title}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
      {selectedListing && (
        <PropertyModal
          listing={selectedListing}
          onClose={() => setSelectedListing(null)}
          onDelete={handleDeleteRequest}
        />
      )}

      <div className="p-4 sm:p-6 space-y-5">
        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">
              My Listings
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {listings.length} total properties
            </p>
          </div>
          <Link
            to="/dashboard/add-property"
            className="flex items-center gap-2 px-4 py-2.5 bg-forest-600 text-white rounded-xl text-sm font-semibold
              hover:bg-forest-700 active:scale-95 transition-all shadow-sm shadow-forest-200"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Add Property</span>
            <span className="sm:hidden">Add</span>
          </Link>
        </div>

        {/* ── Stat pills ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: 'Total',
              value: stats.total,
              color: 'bg-blue-50 border-blue-100 text-blue-700',
              dot: 'bg-blue-500',
            },
            {
              label: 'Available',
              value: stats.available,
              color: 'bg-green-50 border-green-100 text-green-700',
              dot: 'bg-green-500',
            },
            {
              label: 'Rented',
              value: stats.rented,
              color: 'bg-yellow-50 border-yellow-100 text-yellow-700',
              dot: 'bg-yellow-500',
            },
            {
              label: 'Verified',
              value: stats.verified,
              color: 'bg-forest-50 border-forest-100 text-forest-700',
              dot: 'bg-forest-500',
            },
          ].map((s) => (
            <div
              key={s.label}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl border ${s.color}`}
            >
              <div className={`w-2.5 h-2.5 rounded-full ${s.dot} shrink-0`} />
              <div>
                <p className="text-xl font-bold leading-none">{s.value}</p>
                <p className="text-xs mt-0.5 opacity-80">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Search + filters + view toggle ── */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search listings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-400 bg-white"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex gap-2">
            {/* Status filter */}
            <div className="relative">
              <SlidersHorizontal
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="pl-8 pr-8 py-2.5 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-400 bg-white appearance-none cursor-pointer"
              >
                <option value="all">All</option>
                <option value="available">Available</option>
                <option value="rented">Rented</option>
                <option value="verified">Verified</option>
              </select>
            </div>

            {/* Sort */}
            <div className="relative">
              <ArrowUpDown
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-8 pr-8 py-2.5 border border-cream-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest-400 bg-white appearance-none cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="price_high">Price ↑</option>
                <option value="price_low">Price ↓</option>
              </select>
            </div>

            {/* View toggle */}
            <div className="flex border border-cream-200 rounded-xl overflow-hidden bg-white">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition ${
                  viewMode === 'grid'
                    ? 'bg-forest-600 text-white'
                    : 'text-gray-400 hover:bg-cream-50'
                }`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition ${
                  viewMode === 'list'
                    ? 'bg-forest-600 text-white'
                    : 'text-gray-400 hover:bg-cream-50'
                }`}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* ── Results count ── */}
        {search || filterStatus !== 'all' ? (
          <p className="text-xs text-gray-500">
            Showing {filtered.length} of {listings.length} listings
          </p>
        ) : null}

        {/* ── Empty state ── */}
        {filtered.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-cream-200">
            <div className="w-16 h-16 bg-cream-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin size={28} className="text-cream-300" />
            </div>
            <p className="font-semibold text-gray-700 mb-1">
              {listings.length === 0 ? 'No listings yet' : 'No results found'}
            </p>
            <p className="text-sm text-gray-400 mb-4">
              {listings.length === 0
                ? 'Add your first property to start receiving inquiries'
                : 'Try adjusting your search or filters'}
            </p>
            {listings.length === 0 ? (
              <Link
                to="/dashboard/add-property"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest-600 text-white rounded-xl text-sm font-semibold hover:bg-forest-700 transition"
              >
                <Plus size={15} /> Add First Property
              </Link>
            ) : (
              <button
                onClick={() => {
                  setSearch('');
                  setFilterStatus('all');
                }}
                className="text-sm text-forest-600 underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}

        {/* ── Grid view ── */}
        {filtered.length > 0 && viewMode === 'grid' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onView={setSelectedListing}
                onDelete={handleDeleteRequest}
              />
            ))}
          </div>
        )}

        {/* ── List view ── */}
        {filtered.length > 0 && viewMode === 'list' && (
          <div className="bg-white rounded-2xl shadow-sm border border-cream-200 overflow-hidden">
            {/* Table header — hidden on mobile */}
            <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-cream-50 border-b border-cream-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
              <span>Property</span>
              <span>Type</span>
              <span>Price</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

            {filtered.map((listing, idx) => (
              <div
                key={listing.id}
                className={`flex flex-col sm:grid sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-center gap-3 sm:gap-4 p-4 sm:px-5
                  hover:bg-cream-50/50 transition-colors cursor-pointer
                  ${
                    idx < filtered.length - 1 ? 'border-b border-cream-100' : ''
                  }`}
                onClick={() => setSelectedListing(listing)}
              >
                {/* Property */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 sm:w-12 sm:h-10 rounded-xl overflow-hidden bg-cream-100 shrink-0">
                    {listing.images?.[0] ? (
                      <img
                        src={listing.images[0]}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <MapPin size={14} className="text-cream-300" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 text-sm line-clamp-1">
                      {listing.title}
                    </p>
                    <p className="text-xs text-gray-400 line-clamp-1 flex items-center gap-0.5">
                      <MapPin size={9} /> {listing.address}
                    </p>
                  </div>
                </div>

                {/* Mobile: price + status inline */}
                <div className="flex items-center justify-between sm:contents">
                  <span className="sm:hidden text-xs text-gray-500 capitalize bg-cream-100 px-2 py-1 rounded-lg">
                    {listing.property_type?.replace('_', ' ')}
                  </span>
                  <div className="sm:hidden text-right">
                    <p className="text-sm font-bold text-forest-600">
                      {listing.price_per_month
                        ? `${formatKES(listing.price_per_month)}/mo`
                        : listing.price_per_night
                        ? `${formatKES(listing.price_per_night)}/night`
                        : '—'}
                    </p>
                  </div>
                </div>

                {/* Desktop: type */}
                <span className="hidden sm:block text-sm text-gray-600 capitalize">
                  {listing.property_type?.replace('_', ' ')}
                </span>

                {/* Desktop: price */}
                <span className="hidden sm:block text-sm font-semibold text-forest-600">
                  {listing.price_per_month
                    ? `${formatKES(listing.price_per_month)}/mo`
                    : listing.price_per_night
                    ? `${formatKES(listing.price_per_night)}/night`
                    : '—'}
                </span>

                {/* Status */}
                <div className="flex gap-1.5 flex-wrap">
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                      listing.is_available
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}
                  >
                    {listing.is_available ? 'Available' : 'Rented'}
                  </span>
                  {listing.is_verified && (
                    <span className="px-2 py-0.5 text-xs rounded-full font-medium bg-blue-100 text-blue-700">
                      Verified
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div
                  className="flex gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={() => setSelectedListing(listing)}
                    className="p-1.5 text-gray-400 hover:text-forest-600 hover:bg-forest-50 rounded-lg transition"
                    title="Quick view"
                  >
                    <Eye size={15} />
                  </button>
                  <Link
                    to={`/dashboard/edit-property/${listing.id}`}
                    className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    title="Edit"
                  >
                    <Edit size={15} />
                  </Link>
                  <button
                    onClick={() => handleDeleteRequest(listing.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Delete"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
