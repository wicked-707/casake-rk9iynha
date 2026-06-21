import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Bed,
  Bath,
  Users,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Phone,
  MessageCircle,
  Share2,
  Heart,
  Wifi,
  Car,
  Droplets,
  Shield,
  Zap,
  Wind,
  X,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_URL } from '@/config/api';
import { useAuthContext } from '@/context/AuthContext';

function formatKES(amount) {
  if (!amount) return null;
  return `KES ${Number(amount).toLocaleString('en-KE')}`;
}

const AMENITY_ICONS = {
  wifi: { icon: Wifi, label: 'WiFi' },
  parking: { icon: Car, label: 'Parking' },
  water: { icon: Droplets, label: 'Water' },
  security: { icon: Shield, label: 'Security' },
  electricity: { icon: Zap, label: 'Electricity' },
  ac: { icon: Wind, label: 'Air Conditioning' },
};

// ── Image gallery ─────────────────────────────────────────────────────────────
function Gallery({ images }) {
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  if (!images?.length) {
    return (
      <div className="w-full h-72 md:h-96 bg-cream-100 flex items-center justify-center rounded-2xl">
        <MapPin size={48} className="text-cream-300" />
      </div>
    );
  }

  const prev = () => setCurrent((c) => (c - 1 + images.length) % images.length);
  const next = () => setCurrent((c) => (c + 1) % images.length);

  return (
    <>
      {/* Main image */}
      <div
        className="relative w-full h-72 md:h-[480px] rounded-2xl overflow-hidden bg-cream-100 cursor-pointer"
        onClick={() => setLightbox(true)}
      >
        <img
          src={images[current]}
          alt=""
          className="w-full h-full object-cover transition duration-300"
        />
        {images.length > 1 && (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition"
            >
              <ChevronRight size={20} />
            </button>
            <div className="absolute bottom-3 right-3 px-2 py-1 bg-black/50 text-white text-xs rounded-full">
              {current + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition ${
                i === current
                  ? 'border-forest-500'
                  : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={() => setLightbox(false)}
        >
          <button className="absolute top-4 right-4 text-white p-2 hover:bg-white/10 rounded-full">
            <X size={24} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              prev();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full"
          >
            <ChevronLeft size={28} />
          </button>
          <img
            src={images[current]}
            alt=""
            className="max-h-[90vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full"
          >
            <ChevronRight size={28} />
          </button>
        </div>
      )}
    </>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function PropertyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await fetch(`${API_URL}/properties/${id}`, {
          headers: { Accept: 'application/json' },
        });
        if (res.status === 404) {
          navigate('/listings', { replace: true });
          return;
        }
        if (!res.ok) throw new Error();
        const data = await res.json();
        setProperty(data);
      } catch {
        toast.error('Failed to load property');
        navigate('/listings', { replace: true });
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied!');
  };

  const handleWhatsApp = () => {
    const phone = property?.owner?.phone?.replace(/\D/g, '');
    if (!phone) {
      toast.error('No contact number available');
      return;
    }
    const msg = encodeURIComponent(
      `Hi, I saw your listing "${property.title}" on KaaMeru and I'm interested. Is it still available?`
    );
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  // ── Loading skeleton ──
  if (loading)
    return (
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-96 bg-cream-100 rounded-2xl mb-6" />
        <div className="h-8 bg-cream-100 rounded w-2/3 mb-3" />
        <div className="h-4 bg-cream-100 rounded w-1/3 mb-6" />
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-cream-100 rounded-xl" />
          ))}
        </div>
      </div>
    );

  if (!property) return null;

  const price = property.price_per_month
    ? `${formatKES(property.price_per_month)} / month`
    : property.price_per_night
    ? `${formatKES(property.price_per_night)} / night`
    : 'Price on request';

  const amenities = Array.isArray(property.amenities) ? property.amenities : [];

  return (
    <div className="min-h-screen bg-cream-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Back */}
        <Link
          to="/listings"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-forest-600 mb-4 transition"
        >
          <ChevronLeft size={16} /> Back to listings
        </Link>

        {/* Gallery */}
        <Gallery images={property.images} />

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left: details ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title + badges */}
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <span className="px-2 py-0.5 bg-cream-100 text-gray-600 text-xs rounded-full capitalize">
                  {property.property_type?.replace('_', ' ')}
                </span>
                {property.is_verified && (
                  <span className="px-2 py-0.5 bg-forest-100 text-forest-700 text-xs rounded-full flex items-center gap-1">
                    <CheckCircle size={11} /> Verified
                  </span>
                )}
                {!property.is_available && (
                  <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs rounded-full">
                    Not Available
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                {property.title}
              </h1>
              <p className="text-gray-500 flex items-center gap-1 mt-1">
                <MapPin size={15} /> {property.address}
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              {property.bedrooms != null && (
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <Bed size={22} className="mx-auto text-forest-500 mb-1" />
                  <p className="text-xl font-bold text-gray-800">
                    {property.bedrooms}
                  </p>
                  <p className="text-xs text-gray-500">
                    Bedroom{property.bedrooms !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
              {property.bathrooms != null && (
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <Bath size={22} className="mx-auto text-forest-500 mb-1" />
                  <p className="text-xl font-bold text-gray-800">
                    {property.bathrooms}
                  </p>
                  <p className="text-xs text-gray-500">
                    Bathroom{property.bathrooms !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
              {property.max_guests != null && (
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <Users size={22} className="mx-auto text-forest-500 mb-1" />
                  <p className="text-xl font-bold text-gray-800">
                    {property.max_guests}
                  </p>
                  <p className="text-xs text-gray-500">Max Guests</p>
                </div>
              )}
            </div>

            {/* Description */}
            {property.description && (
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h2 className="font-semibold text-gray-700 mb-2">
                  About this property
                </h2>
                <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-line">
                  {property.description}
                </p>
              </div>
            )}

            {/* Amenities */}
            {amenities.length > 0 && (
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h2 className="font-semibold text-gray-700 mb-3">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {amenities.map((a) => {
                    const entry = AMENITY_ICONS[a];
                    const Icon = entry?.icon;
                    return (
                      <div
                        key={a}
                        className="flex items-center gap-2 text-sm text-gray-600"
                      >
                        {Icon ? (
                          <Icon
                            size={16}
                            className="text-forest-500 shrink-0"
                          />
                        ) : (
                          <CheckCircle
                            size={16}
                            className="text-forest-500 shrink-0"
                          />
                        )}
                        {entry?.label ?? a}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Right: contact card ── */}
          <div className="space-y-4">
            {/* Price card */}
            <div className="bg-white rounded-xl p-5 shadow-sm sticky top-4">
              <p className="text-2xl font-bold text-forest-600 mb-1">{price}</p>
              {property.price_per_month && property.price_per_night && (
                <p className="text-sm text-gray-500 mb-3">
                  Also {formatKES(property.price_per_night)}/night
                </p>
              )}

              <div className="space-y-3 mt-4">
                {/* WhatsApp */}
                <button
                  onClick={handleWhatsApp}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition text-sm"
                >
                  <MessageCircle size={17} /> Chat on WhatsApp
                </button>

                {/* Call */}
                {property.owner?.phone && (
                  <a>
                    {' '}
                    href = {'tel:' + property.owner.phone}
                    className="w-full flex items-center justify-center gap-2
                    py-2.5 border border-forest-500 text-forest-600
                    hover:bg-forest-50 rounded-lg font-semibold transition
                    text-sm" >
                    <Phone size={17} /> Call Owner
                  </a>
                )}

                {/* Save + Share */}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSaved((v) => !v);
                      toast.success(saved ? 'Removed from saved' : 'Saved!');
                    }}
                    className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg border text-sm transition ${
                      saved
                        ? 'bg-red-50 border-red-200 text-red-500'
                        : 'border-cream-200 text-gray-500 hover:bg-cream-50'
                    }`}
                  >
                    <Heart size={15} className={saved ? 'fill-red-500' : ''} />
                    {saved ? 'Saved' : 'Save'}
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg border border-cream-200 text-gray-500 hover:bg-cream-50 text-sm transition"
                  >
                    <Share2 size={15} /> Share
                  </button>
                </div>
              </div>

              {/* Owner info */}
              {property.owner && (
                <div className="mt-4 pt-4 border-t border-cream-100">
                  <p className="text-xs text-gray-500 mb-1">Listed by</p>
                  <p className="font-semibold text-gray-700">
                    {property.owner.name}
                  </p>
                  {property.owner.email && (
                    <p className="text-xs text-gray-400">
                      {property.owner.email}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Owner is current user → edit shortcut */}
            {user && property.owner_id === user.id && (
              <Link
                to={`/dashboard/edit-property/${property.id}`}
                className="block w-full text-center py-2 border border-cream-300 rounded-lg text-sm text-gray-600 hover:bg-cream-50 transition"
              >
                Edit this listing
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
