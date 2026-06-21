import { useState, useEffect, useCallback, useRef } from 'react';
import {
  MapPin,
  Search,
  X,
  Filter,
  Navigation,
  XCircle,
  Home,
  Building,
  Hotel,
  ShoppingBag,
  Bed,
  ChevronDown,
  Loader2,
  Star,
  Phone,
  Mail,
  Calendar,
  Heart,
  Share2,
} from 'lucide-react';
import {
  MERU_AREAS,
  PROPERTY_CATEGORIES,
  PRICE_RANGES,
  MERU_CENTER,
  MERU_DEFAULT_ZOOM,
} from './mapData';

// Mock properties data (replace with API call)
const MOCK_PROPERTIES = [
  {
    id: 1,
    title: 'Cozy Bedsitter near Meru Town',
    price: 5500,
    location: 'Meru Town',
    lat: 0.0482,
    lng: 37.6504,
    category: 'bedsitter',
    area: 'meru-town',
    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'],
    rating: 4.5,
    reviews: 12,
    landlord: {
      name: 'James Mwenda',
      phone: '+254 712 345 678',
      verified: true,
    },
  },
  {
    id: 2,
    title: 'Spacious One Bedroom in Nkubu',
    price: 8500,
    location: 'Nkubu',
    lat: -0.1002,
    lng: 37.6164,
    category: 'one-bedroom',
    area: 'nkubu',
    images: ['https://images.unsplash.com/photo-1560185009-6c5f8b2c2b5c?w=400'],
    rating: 4.8,
    reviews: 8,
    landlord: {
      name: 'Grace Kariuki',
      phone: '+254 723 456 789',
      verified: true,
    },
  },
  {
    id: 3,
    title: 'Modern 2BR Apartment - Kinoru',
    price: 18000,
    location: 'Kinoru',
    lat: 0.036,
    lng: 37.634,
    category: 'two-bedroom',
    area: 'kinoru',
    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'],
    rating: 4.9,
    reviews: 24,
    landlord: {
      name: 'Peter Muthuri',
      phone: '+254 734 567 890',
      verified: true,
    },
  },
  {
    id: 4,
    title: 'Airbnb Ready Studio - Gakoromone',
    price: 12000,
    location: 'Gakoromone',
    lat: 0.029,
    lng: 37.627,
    category: 'airbnb',
    area: 'gakoromone',
    images: ['https://images.unsplash.com/photo-1560185009-6c5f8b2c2b5c?w=400'],
    rating: 4.7,
    reviews: 18,
    landlord: {
      name: 'Sarah Makena',
      phone: '+254 745 678 901',
      verified: false,
    },
  },
  {
    id: 5,
    title: 'Retail Shop - Meru Town',
    price: 25000,
    location: 'Meru Town',
    lat: 0.0462,
    lng: 37.6484,
    category: 'shop',
    area: 'meru-town',
    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'],
    rating: 4.6,
    reviews: 6,
    landlord: {
      name: 'David Kimathi',
      phone: '+254 756 789 012',
      verified: true,
    },
  },
];

// Load Google Maps script dynamically
const loadGoogleMapsScript = () => {
  return new Promise((resolve, reject) => {
    if (document.querySelector('#google-maps-script')) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

export default function MapPage() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const infoWindowRef = useRef(null);

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriceRange, setSelectedPriceRange] = useState('');
  const [selectedArea, setSelectedArea] = useState('');
  const [properties, setProperties] = useState(MOCK_PROPERTIES);
  const [filteredProperties, setFilteredProperties] = useState(MOCK_PROPERTIES);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [showSidebar, setShowSidebar] = useState(true);

  // Initialize map
  useEffect(() => {
    const initMap = async () => {
      try {
        await loadGoogleMapsScript();
        await initMapInstance();
        setMapLoaded(true);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load Google Maps:', error);
        setLoading(false);
      }
    };

    initMap();

    return () => {
      // Cleanup markers
      if (markersRef.current) {
        markersRef.current.forEach((marker) => marker.setMap(null));
      }
    };
  }, []);

  const initMapInstance = () => {
    const map = new window.google.maps.Map(mapRef.current, {
      center: MERU_CENTER,
      zoom: MERU_DEFAULT_ZOOM,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }],
        },
      ],
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
    });

    mapInstanceRef.current = map;
    infoWindowRef.current = new window.google.maps.InfoWindow();

    // Add click listener to close info window
    map.addListener('click', () => {
      infoWindowRef.current.close();
      setSelectedProperty(null);
    });

    return map;
  };

  // Create markers when properties change
  useEffect(() => {
    if (!mapLoaded || !mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    // Create new markers
    filteredProperties.forEach((property) => {
      const marker = new window.google.maps.Marker({
        position: { lat: property.lat, lng: property.lng },
        map: mapInstanceRef.current,
        title: property.title,
        animation: window.google.maps.Animation.DROP,
        icon: {
          url: `data:image/svg+xml,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="${
              selectedProperty?.id === property.id ? '#ea580c' : '#166534'
            }" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3" fill="${
                selectedProperty?.id === property.id ? '#ea580c' : '#166534'
              }" stroke="none"/>
            </svg>
          `)}`,
          scaledSize: new window.google.maps.Size(32, 32),
          origin: new window.google.maps.Point(0, 0),
          anchor: new window.google.maps.Point(16, 32),
        },
      });

      marker.addListener('click', () => {
        setSelectedProperty(property);
        infoWindowRef.current.setContent(`
          <div class="p-3 max-w-xs">
            <h3 class="font-bold text-gray-800">${property.title}</h3>
            <p class="text-sm text-gray-600 mt-1">${property.location}</p>
            <p class="text-forest-600 font-bold mt-2">KES ${property.price.toLocaleString()}/month</p>
          </div>
        `);
        infoWindowRef.current.open(mapInstanceRef.current, marker);

        // Pan to marker
        mapInstanceRef.current.panTo(marker.getPosition());
        mapInstanceRef.current.setZoom(15);
      });

      markersRef.current.push(marker);
    });
  }, [filteredProperties, mapLoaded, selectedProperty]);

  // Filter properties
  useEffect(() => {
    let filtered = [...properties];

    // Search query filter
    if (searchQuery) {
      filtered = filtered.filter(
        (prop) =>
          prop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          prop.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter((prop) => prop.category === selectedCategory);
    }

    // Price range filter
    if (selectedPriceRange) {
      const range = PRICE_RANGES.find((r) => r.label === selectedPriceRange);
      if (range) {
        filtered = filtered.filter(
          (prop) =>
            prop.price >= range.min &&
            (range.max ? prop.price <= range.max : true)
        );
      }
    }

    // Area filter
    if (selectedArea) {
      filtered = filtered.filter((prop) => prop.area === selectedArea);
    }

    setFilteredProperties(filtered);
  }, [
    searchQuery,
    selectedCategory,
    selectedPriceRange,
    selectedArea,
    properties,
  ]);

  // Get user's location
  const getUserLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userPos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(userPos);
          if (mapInstanceRef.current) {
            mapInstanceRef.current.panTo(userPos);
            mapInstanceRef.current.setZoom(14);

            // Add user location marker
            new window.google.maps.Marker({
              position: userPos,
              map: mapInstanceRef.current,
              title: 'Your Location',
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: '#3b82f6',
                fillOpacity: 1,
                strokeColor: '#ffffff',
                strokeWeight: 2,
              },
            });
          }
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, [mapInstanceRef.current]);

  // Reset all filters
  const resetFilters = () => {
    setSelectedCategory('');
    setSelectedPriceRange('');
    setSelectedArea('');
    setSearchQuery('');
  };

  // Get category icon
  const getCategoryIcon = (categoryId) => {
    switch (categoryId) {
      case 'bedsitter':
        return <Bed size={16} />;
      case 'single-room':
        return <Home size={16} />;
      case 'one-bedroom':
        return <Home size={16} />;
      case 'two-bedroom':
        return <Home size={16} />;
      case 'three-bedroom':
        return <Home size={16} />;
      case 'airbnb':
        return <Star size={16} />;
      case 'hostel':
        return <Building size={16} />;
      case 'hotel-room':
        return <Hotel size={16} />;
      case 'shop':
        return <ShoppingBag size={16} />;
      default:
        return <Home size={16} />;
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 z-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search properties in Meru..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 bg-cream-100 rounded-lg hover:bg-cream-200 transition flex items-center gap-2"
            >
              <Filter size={18} />
              Filters
              {(selectedCategory || selectedPriceRange || selectedArea) && (
                <span className="w-2 h-2 bg-terra-500 rounded-full"></span>
              )}
            </button>
            <button
              onClick={getUserLocation}
              className="px-4 py-2 bg-forest-600 text-white rounded-lg hover:bg-forest-700 transition flex items-center gap-2"
            >
              <Navigation size={18} />
              <span className="hidden sm:inline">Near Me</span>
            </button>
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="lg:hidden px-4 py-2 bg-cream-100 rounded-lg"
            >
              {showSidebar ? <X size={18} /> : <MapPin size={18} />}
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-cream-50 rounded-lg border border-cream-200">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold text-gray-800">Filters</h3>
                <button
                  onClick={resetFilters}
                  className="text-sm text-forest-600 hover:text-forest-700"
                >
                  Reset All
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Property Type
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                  >
                    <option value="">All Types</option>
                    {PROPERTY_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price Range
                  </label>
                  <select
                    value={selectedPriceRange}
                    onChange={(e) => setSelectedPriceRange(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                  >
                    <option value="">All Prices</option>
                    {PRICE_RANGES.map((range) => (
                      <option key={range.label} value={range.label}>
                        {range.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Area Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <select
                    value={selectedArea}
                    onChange={(e) => setSelectedArea(e.target.value)}
                    className="w-full px-3 py-2 border border-cream-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-forest-500"
                  >
                    <option value="">All Areas</option>
                    {MERU_AREAS.map((area) => (
                      <option key={area.id} value={area.id}>
                        {area.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative flex overflow-hidden">
        {/* Map Container */}
        <div className="flex-1 relative">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 z-10">
              <div className="text-center">
                <Loader2
                  size={48}
                  className="animate-spin text-forest-600 mx-auto mb-4"
                />
                <p className="text-gray-600">Loading map...</p>
              </div>
            </div>
          )}
          <div ref={mapRef} className="w-full h-full" />

          {/* Results Count */}
          <div className="absolute top-4 left-4 bg-white px-3 py-1.5 rounded-lg shadow-md text-sm">
            <span className="font-semibold">{filteredProperties.length}</span>{' '}
            properties found
          </div>
        </div>

        {/* Sidebar */}
        <div
          className={`
          ${showSidebar ? 'translate-x-0' : 'translate-x-full'}
          lg:translate-x-0
          absolute lg:relative right-0 top-0 h-full w-full sm:w-96 bg-white shadow-xl lg:shadow-none
          transition-transform duration-300 z-30 overflow-y-auto
        `}
        >
          <div className="sticky top-0 bg-white border-b border-cream-200 p-4 flex justify-between items-center lg:hidden">
            <h3 className="font-semibold">Properties</h3>
            <button onClick={() => setShowSidebar(false)} className="p-1">
              <X size={20} />
            </button>
          </div>

          <div className="divide-y divide-cream-100">
            {filteredProperties.length === 0 ? (
              <div className="p-8 text-center">
                <MapPin size={48} className="text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No properties found</p>
                <button
                  onClick={resetFilters}
                  className="mt-3 text-forest-600 text-sm hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              filteredProperties.map((property) => (
                <div
                  key={property.id}
                  onClick={() => {
                    setSelectedProperty(property);
                    setShowSidebar(false);
                    // Center map on property
                    if (mapInstanceRef.current) {
                      mapInstanceRef.current.panTo({
                        lat: property.lat,
                        lng: property.lng,
                      });
                      mapInstanceRef.current.setZoom(15);
                    }
                  }}
                  className={`p-4 hover:bg-cream-50 cursor-pointer transition ${
                    selectedProperty?.id === property.id
                      ? 'bg-cream-50 border-l-4 border-forest-600'
                      : ''
                  }`}
                >
                  <div className="flex gap-3">
                    <img
                      src={property.images[0]}
                      alt={property.title}
                      className="w-20 h-20 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-medium text-gray-800 text-sm truncate">
                          {property.title}
                        </h4>
                        <button className="text-gray-400 hover:text-red-500">
                          <Heart size={16} />
                        </button>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        {getCategoryIcon(property.category)}
                        <span className="text-xs text-gray-500">
                          {
                            PROPERTY_CATEGORIES.find(
                              (c) => c.id === property.category
                            )?.label
                          }
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <MapPin size={12} />
                        {property.location}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-forest-600 font-bold text-sm">
                          KES {property.price.toLocaleString()}
                          <span className="text-xs">/month</span>
                        </p>
                        {property.rating && (
                          <div className="flex items-center gap-1">
                            <Star
                              size={12}
                              className="fill-yellow-400 text-yellow-400"
                            />
                            <span className="text-xs font-medium">
                              {property.rating}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Property Details Modal (for mobile) */}
        {selectedProperty && (
          <div
            className="fixed inset-0 z-50 lg:hidden bg-black/50 flex items-end"
            onClick={() => setSelectedProperty(null)}
          >
            <div
              className="bg-white rounded-t-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white p-4 border-b border-cream-200 flex justify-between items-center">
                <h3 className="font-semibold">Property Details</h3>
                <button
                  onClick={() => setSelectedProperty(null)}
                  className="p-1"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="p-4">
                <img
                  src={selectedProperty.images[0]}
                  alt={selectedProperty.title}
                  className="w-full h-48 rounded-xl object-cover mb-4"
                />
                <h4 className="text-lg font-bold text-gray-800 mb-2">
                  {selectedProperty.title}
                </h4>
                <div className="flex items-center gap-2 text-gray-500 mb-3">
                  <MapPin size={16} />
                  <span className="text-sm">{selectedProperty.location}</span>
                </div>
                <p className="text-2xl font-bold text-forest-600 mb-4">
                  KES {selectedProperty.price.toLocaleString()}
                  <span className="text-sm">/month</span>
                </p>

                <div className="border-t border-cream-200 pt-4 mt-2">
                  <h5 className="font-semibold mb-2">Contact Landlord</h5>
                  <div className="space-y-2">
                    <p className="text-sm">
                      <span className="font-medium">Name:</span>{' '}
                      {selectedProperty.landlord.name}
                      {selectedProperty.landlord.verified && (
                        <span className="ml-2 text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                          Verified
                        </span>
                      )}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium">Phone:</span>{' '}
                      {selectedProperty.landlord.phone}
                    </p>
                    <button className="w-full mt-3 py-2 bg-forest-600 text-white rounded-lg hover:bg-forest-700 transition">
                      Contact Now
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
