import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Filter,
  MapPin,
  Bed,
  Bath,
  Heart,
  X,
  ChevronDown,
} from 'lucide-react';
import { API_URL } from '@/config/api';

const MERU_LOCATIONS = [
  'Meru Town',
  'Nkubu',
  'Kaaga',
  'Maua',
  'Timau',
  'Githongo',
  'Igoji',
  'Kibirichia',
  'Chuka',
  'Tharaka',
];

const PROPERTY_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'House' },
  { value: 'bedsitter', label: 'Bedsitter' },
  { value: 'single_room', label: 'Single Room' },
  { value: 'hotel_room', label: 'Hotel Room' },
  { value: 'commercial', label: 'Commercial' },
];

const PRICE_PRESETS = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under KES 10k', min: '', max: '10000' },
  { label: 'KES 10k–30k', min: '10000', max: '30000' },
  { label: 'KES 30k–60k', min: '30000', max: '60000' },
  { label: 'Above KES 60k', min: '60000', max: '' },
];

function formatKES(amount) {
  if (!amount) return null;
  return `KES ${Number(amount).toLocaleString('en-KE')}`;
}

export default function ListingsPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState(null); // pagination meta

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [subLocation, setSubLocation] = useState('');
  const [pricePreset, setPricePreset] = useState(0); // index into PRICE_PRESETS
  const [bedrooms, setBedrooms] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, propertyType, subLocation, pricePreset, bedrooms]);

  // Fetch properties
  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      setError(null);
      try {
        const preset = PRICE_PRESETS[pricePreset];
        const params = new URLSearchParams({ page, per_page: 12 });
        if (debouncedSearch) params.set('search', debouncedSearch);
        if (propertyType) params.set('type', propertyType);
        if (subLocation) params.set('sub_location', subLocation);
        if (preset.min) params.set('min_price', preset.min);
        if (preset.max) params.set('max_price', preset.max);
        if (bedrooms) params.set('bedrooms', bedrooms);

        const res = await fetch(`${API_URL}/properties?${params}`, {
          headers: { Accept: 'application/json' },
        });

        if (!res.ok) throw new Error('Failed to load properties');

        const data = await res.json();

        // Laravel paginator shape: { data: [...], current_page, last_page, total }
        setProperties(data.data ?? data);
        setMeta(
          data.data
            ? {
                currentPage: data.current_page,
                lastPage: data.last_page,
                total: data.total,
              }
            : null
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [debouncedSearch, propertyType, subLocation, pricePreset, bedrooms, page]);

  const clearFilters = () => {
    setSearch('');
    setPropertyType('');
    setSubLocation('');
    setPricePreset(0);
    setBedrooms('');
  };

  const hasActiveFilters =
    propertyType || subLocation || pricePreset !== 0 || bedrooms;

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Hero / Search */}
      <div className="bg-gradient-to-r from-forest-600 to-forest-700 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">
            Find Your Perfect Home in Meru
          </h1>
          <p className="text-cream-200 mb-6">
            Browse verified properties across Meru County
          </p>

          <div className="flex gap-2 max-w-2xl">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search title, location, description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-terra-400"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`px-6 py-3 rounded-lg transition flex items-center gap-2 ${
                showFilters || hasActiveFilters
                  ? 'bg-terra-600 text-white'
                  : 'bg-terra-500 text-white hover:bg-terra-600'
              }`}
            >
              <Filter size={18} />
              Filters
              {hasActiveFilters && (
                <span className="bg-white text-terra-600 rounded-full w-4 h-4 text-xs flex items-center justify-center font-bold">
                  !
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Filters Panel */}
      {showFilters && (
        <div className="bg-white border-b border-cream-200 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Property Type */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
                Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-forest-400"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sub-location */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
                Area
              </label>
              <select
                value={subLocation}
                onChange={(e) => setSubLocation(e.target.value)}
                className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-forest-400"
              >
                <option value="">All Areas</option>
                {MERU_LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Bedrooms */}
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase mb-1 block">
                Min Bedrooms
              </label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full border border-cream-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-forest-400"
              >
                <option value="">Any</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}+
                  </option>
                ))}
              </select>
            </div>

            {/* Clear */}
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-cream-50 transition"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Price Presets Bar */}
      <div className="bg-white border-b border-cream-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex gap-3 overflow-x-auto">
          {PRICE_PRESETS.map((preset, i) => (
            <button
              key={preset.label}
              onClick={() => setPricePreset(i)}
              className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition ${
                pricePreset === i
                  ? 'bg-forest-600 text-white'
                  : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Count */}
        {!loading && !error && (
          <p className="text-sm text-gray-500 mb-4">
            {meta
              ? `${meta.total} properties found`
              : `${properties.length} properties found`}
          </p>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl overflow-hidden shadow-sm animate-pulse"
              >
                <div className="h-48 bg-cream-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-cream-200 rounded w-3/4" />
                  <div className="h-3 bg-cream-100 rounded w-1/2" />
                  <div className="h-4 bg-cream-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="text-center py-16">
            <p className="text-red-500 mb-3">{error}</p>
            <button
              onClick={() => setPage((p) => p)} // re-trigger effect
              className="px-4 py-2 bg-forest-600 text-white rounded-lg text-sm"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && properties.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            <MapPin size={40} className="mx-auto mb-3 text-cream-300" />
            <p className="font-medium">No properties found</p>
            <p className="text-sm mt-1">
              Try adjusting your filters or search term
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 text-forest-600 text-sm underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Grid */}
        {!loading && !error && properties.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>

            {/* Pagination */}
            {meta && meta.lastPage > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 rounded-lg border border-cream-200 text-sm disabled:opacity-40 hover:bg-cream-50"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-gray-600">
                  Page {meta.currentPage} of {meta.lastPage}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(meta.lastPage, p + 1))}
                  disabled={page === meta.lastPage}
                  className="px-4 py-2 rounded-lg border border-cream-200 text-sm disabled:opacity-40 hover:bg-cream-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function PropertyCard({ property }) {
  const [saved, setSaved] = useState(false);

  const image = property.images?.[0];
  const price = property.price_per_month
    ? `${formatKES(property.price_per_month)}/mo`
    : property.price_per_night
    ? `${formatKES(property.price_per_night)}/night`
    : 'Price on request';

  return (
    <div className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
      <Link to={`/property/${property.id}`}>
        <div className="relative h-48 bg-cream-100">
          {image ? (
            <img
              src={image}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-cream-300">
              <MapPin size={32} />
            </div>
          )}
          {property.is_verified && (
            <span className="absolute top-3 left-3 bg-forest-600 text-white text-xs px-2 py-0.5 rounded-full">
              Verified
            </span>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              setSaved((v) => !v);
            }}
            className="absolute top-3 right-3 p-1.5 bg-white rounded-full shadow-md hover:bg-cream-50"
          >
            <Heart
              size={18}
              className={saved ? 'text-red-500 fill-red-500' : 'text-gray-400'}
            />
          </button>
        </div>
      </Link>
      <div className="p-4">
        <Link to={`/property/${property.id}`}>
          <h3 className="font-semibold text-gray-800 mb-1 hover:text-forest-600 transition line-clamp-1">
            {property.title}
          </h3>
        </Link>
        <p className="text-sm text-gray-500 mb-2 flex items-center gap-1">
          <MapPin size={13} />
          <span className="line-clamp-1">{property.address}</span>
        </p>
        <div className="flex items-center justify-between">
          <p className="text-lg font-bold text-forest-600">{price}</p>
          <div className="flex gap-3 text-sm text-gray-500">
            {property.bedrooms != null && (
              <span className="flex items-center gap-1">
                <Bed size={13} />
                {property.bedrooms}
              </span>
            )}
            {property.bathrooms != null && (
              <span className="flex items-center gap-1">
                <Bath size={13} />
                {property.bathrooms}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
