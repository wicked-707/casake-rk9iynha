import { useState } from 'react';
import { Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

const mockBookings = [
  {
    id: 1,
    property: 'Cozy Apartment',
    guest: 'John Doe',
    checkIn: '2024-01-15',
    checkOut: '2024-01-20',
    status: 'confirmed',
    amount: '₦175,000',
  },
  {
    id: 2,
    property: 'Modern House',
    guest: 'Jane Smith',
    checkIn: '2024-01-20',
    checkOut: '2024-01-25',
    status: 'pending',
    amount: '₦325,000',
  },
  {
    id: 3,
    property: 'Office Space',
    guest: 'Mike Johnson',
    checkIn: '2024-02-01',
    checkOut: '2024-02-28',
    status: 'cancelled',
    amount: '₦500,000',
  },
];

const statusColors = {
  confirmed: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-blue-100 text-blue-700',
};

export default function BookingsPage() {
  const [filter, setFilter] = useState('all');

  const filteredBookings =
    filter === 'all'
      ? mockBookings
      : mockBookings.filter((b) => b.status === filter);

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-forest-600">
          Bookings & Inquiries
        </h1>
        <p className="text-gray-600 mt-1">Manage your property reservations</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        {['all', 'pending', 'confirmed', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg capitalize ${
              filter === status
                ? 'bg-forest-600 text-white'
                : 'bg-white text-gray-600 hover:bg-cream-50'
            } transition`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {filteredBookings.map((booking) => (
          <div
            key={booking.id}
            className="bg-white rounded-xl p-5 shadow-sm border border-cream-200"
          >
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-semibold text-gray-800">
                    {booking.property}
                  </h3>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      statusColors[booking.status]
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-1">
                  Guest: {booking.guest}
                </p>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {booking.checkIn} → {booking.checkOut}
                  </span>
                  <span className="font-medium text-forest-600">
                    {booking.amount}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                {booking.status === 'pending' && (
                  <>
                    <button className="px-3 py-1 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700">
                      <CheckCircle size={16} className="inline mr-1" />
                      Confirm
                    </button>
                    <button className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700">
                      <XCircle size={16} className="inline mr-1" />
                      Decline
                    </button>
                  </>
                )}
                <button className="px-3 py-1 border border-cream-300 rounded-lg text-sm hover:bg-cream-50">
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
