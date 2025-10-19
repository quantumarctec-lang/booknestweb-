import { useState, useEffect } from 'react';
import { homestaysAPI, bookingsAPI } from '../services/api';
import type { Homestay, Booking } from '../types';
import { Building2, Calendar, Loader2, Plus, Edit, Trash2 } from 'lucide-react';

export default function AdminDashboard() {
  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'homestays' | 'bookings'>('homestays');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [homestaysRes, bookingsRes] = await Promise.all([
        homestaysAPI.getAll(),
        bookingsAPI.getAll(),
      ]);
      setHomestays(homestaysRes.data);
      setBookings(bookingsRes.data);
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHomestay = async (id: string) => {
    if (!confirm('Are you sure you want to delete this homestay?')) {
      return;
    }

    try {
      await homestaysAPI.delete(id);
      setHomestays(homestays.filter(h => h.id !== id));
      alert('Homestay deleted successfully');
    } catch (err) {
      alert('Failed to delete homestay');
      console.error(err);
    }
  };

  const handleUpdateBookingStatus = async (id: string, status: Booking['status']) => {
    try {
      await bookingsAPI.update(id, { status });
      setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
      alert('Booking status updated');
    } catch (err) {
      alert('Failed to update booking status');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-600">Manage homestays and bookings</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Homestays</p>
              <p className="text-3xl font-bold text-primary-600">{homestays.length}</p>
            </div>
            <Building2 className="w-12 h-12 text-primary-600 opacity-20" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Bookings</p>
              <p className="text-3xl font-bold text-primary-600">{bookings.length}</p>
            </div>
            <Calendar className="w-12 h-12 text-primary-600 opacity-20" />
          </div>
        </div>
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Pending Bookings</p>
              <p className="text-3xl font-bold text-yellow-600">
                {bookings.filter(b => b.status === 'pending').length}
              </p>
            </div>
            <Calendar className="w-12 h-12 text-yellow-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          <button
            onClick={() => setActiveTab('homestays')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'homestays'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Homestays
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'bookings'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Bookings
          </button>
        </nav>
      </div>

      {/* Homestays Tab */}
      {activeTab === 'homestays' && (
        <div>
          <div className="mb-6">
            <button className="btn-primary flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Add Homestay</span>
            </button>
          </div>

          <div className="space-y-4">
            {homestays.map((homestay) => (
              <div key={homestay.id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">{homestay.name}</h3>
                    <p className="text-gray-600 text-sm mb-2">{homestay.location}</p>
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="text-gray-600">Max Guests: {homestay.maxGuests}</span>
                      <span className="text-primary-600 font-semibold">
                        ${homestay.pricePerNight}/night
                      </span>
                      <span className={homestay.available ? 'text-green-600' : 'text-red-600'}>
                        {homestay.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteHomestay(homestay.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2">
                    {booking.homestay?.name || 'Homestay'}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Guest:</span> {booking.user?.name || 'N/A'}
                    </div>
                    <div>
                      <span className="font-medium">Check-in:</span> {new Date(booking.checkIn).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Check-out:</span> {new Date(booking.checkOut).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Total:</span> ${booking.totalPrice}
                    </div>
                  </div>
                </div>
                <div className="ml-4">
                  <select
                    value={booking.status}
                    onChange={(e) => handleUpdateBookingStatus(booking.id, e.target.value as Booking['status'])}
                    className="input py-2 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
