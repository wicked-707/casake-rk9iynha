import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Bed, Bath, X } from 'lucide-react';
import { toast } from 'react-hot-toast';

const savedProperties = [
  {
    id: 1,
    title: 'Luxury Apartment in Meru',
    price: 85000,
    location: 'Meru Town',
    bedrooms: 3,
    bathrooms: 2,
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400',
  },
  {
    id: 2,
    title: 'Cozy Cottage in Nkubu',
    price: 45000,
    location: 'Nkubu',
    bedrooms: 2,
    bathrooms: 1,
    image: 'https://images.unsplash.com/photo-1560185009-6c5f8b2c2b5c?w=400',
  },
];

export default function SavedPage() {
  const [saved, setSaved] = useState(savedProperties);

  const removeSaved = (id) => {
    setSaved(saved.filter((prop) => prop.id !== id));
    toast.success('Removed from saved');
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-forest-600">Saved Properties</h1>
        <p className="text-gray-600 mt-1">Properties you've saved for later</p>
      </div>

      {saved.length === 0 ? (
        <div className="text-center py-12">
          <Heart size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            No saved properties
          </h3>
          <p className="text-gray-600 mb-4">
            Start saving properties you're interested in
          </p>
          <Link
            to="/listings"
            className="inline-block px-6 py-2 bg-forest-600 text-white rounded-lg hover:bg-forest-700"
          >
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((property) => (
            <div
              key={property.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden border border-cream-200"
            >
              <div className="relative">
                <img
                  src={property.image}
                  alt={property.title}
                  className="w-full h-48 object-cover"
                />
                <button
                  onClick={() => removeSaved(property.id)}
                  className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-md hover:bg-red-50"
                >
                  <X size={16} className="text-red-500" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-1">
                  {property.title}
                </h3>
                <p className="text-sm text-gray-500 flex items-center gap-1 mb-2">
                  <MapPin size={14} />
                  {property.location}
                </p>
                <div className="flex gap-3 mb-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Bed size={14} />
                    {property.bedrooms}
                  </span>
                  <span className="flex items-center gap-1">
                    <Bath size={14} />
                    {property.bathrooms}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-lg font-bold text-forest-600">
                    KES {property.price.toLocaleString()}
                    <span className="text-sm">/month</span>
                  </p>
                  <Link
                    to={`/property/${property.id}`}
                    className="px-3 py-1.5 bg-forest-600 text-white rounded-lg text-sm hover:bg-forest-700"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
