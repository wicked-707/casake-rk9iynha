import { Link } from 'react-router-dom';
import { Search, Home, Calendar, Users, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      icon: Search,
      title: 'Find Properties',
      description: 'Search thousands of properties across Kenya',
    },
    {
      icon: Home,
      title: 'List Your Property',
      description: 'Reach thousands of potential tenants',
    },
    {
      icon: Calendar,
      title: 'Schedule Visits',
      description: 'Book property viewings easily',
    },
    {
      icon: Users,
      title: 'Trusted Platform',
      description: 'Safe and secure transactions',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="relative bg-gradient-to-r from-forest-600 to-forest-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Find Your Perfect Home in Kenya
          </h1>
          <p className="text-xl text-cream-200 mb-8 max-w-2xl">
            Discover thousands of properties for rent across Nairobi, Mombasa,
            Kisumu, and beyond
          </p>

          {/* Search Bar */}
          <div className="bg-white rounded-lg p-2 flex flex-col md:flex-row gap-2 max-w-3xl">
            <input
              type="text"
              placeholder="Search by location, property type..."
              className="flex-1 px-4 py-3 rounded-lg text-gray-800 focus:outline-none"
            />
            <button className="px-6 py-3 bg-terra-500 text-white rounded-lg hover:bg-terra-600 transition flex items-center justify-center gap-2">
              <Search size={18} />
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-forest-600 mb-12">
          Why Choose KaaMeru?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, idx) => (
            <div key={idx} className="text-center">
              <div className="w-16 h-16 bg-cream-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <feature.icon className="text-forest-600" size={28} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-cream-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-forest-600 mb-4">
            Ready to Find Your Next Home?
          </h2>
          <p className="text-gray-600 mb-8">
            Join thousands of satisfied tenants and landlords on KaaMeru
          </p>
          <Link
            to="/listings"
            className="inline-flex items-center gap-2 px-6 py-3 bg-forest-600 text-white rounded-lg hover:bg-forest-700 transition"
          >
            Start Exploring
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
