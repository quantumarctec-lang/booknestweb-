import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { propertiesAPI, roomsAPI, bookingsAPI } from '../services/api';
import type { Property, Room, Booking, User } from '../types';
import { Building2, DoorOpen, Calendar, Plus, TrendingUp, Loader2 } from 'lucide-react';
import UsageDashboard from '../components/UsageDashboard';

interface DashboardProps {
  user?: User;
}

export default function Dashboard({ user }: DashboardProps) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [propsRes, bookingsRes] = await Promise.all([
        propertiesAPI.getAll(),
        bookingsAPI.getAll(),
      ]);
      setProperties(propsRes.data);
      setBookings(bookingsRes.data);

      // Load rooms for all properties
      if (propsRes.data.length > 0) {
        const roomsPromises = propsRes.data.map(p => roomsAPI.getByProperty(p.id));
        const roomsResults = await Promise.all(roomsPromises);
        const allRooms = roomsResults.flatMap(r => r.data);
        setRooms(allRooms);
      }
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const pendingAmount = bookings.reduce((sum, b) => sum + b.balanceAmount, 0);
  const activeBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'checked-in').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's your property overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Properties</p>
              <p className="text-3xl font-bold text-primary-600">{properties.length}</p>
            </div>
            <Building2 className="w-12 h-12 text-primary-600 opacity-20" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Rooms</p>
              <p className="text-3xl font-bold text-primary-600">{rooms.length}</p>
            </div>
            <DoorOpen className="w-12 h-12 text-primary-600 opacity-20" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Active Bookings</p>
              <p className="text-3xl font-bold text-green-600">{activeBookings}</p>
            </div>
            <Calendar className="w-12 h-12 text-green-600 opacity-20" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Total Revenue</p>
              <p className="text-3xl font-bold text-green-600">₹{totalRevenue.toLocaleString()}</p>
            </div>
            <TrendingUp className="w-12 h-12 text-green-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Link to="/properties/new" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="bg-primary-100 p-3 rounded-lg">
              <Building2 className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Add Property</h3>
              <p className="text-sm text-gray-600">Register a new hotel or homestay</p>
            </div>
          </div>
        </Link>

        <Link to="/bookings/new" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Plus className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">New Booking</h3>
              <p className="text-sm text-gray-600">Create a new reservation</p>
            </div>
          </div>
        </Link>

        <Link to="/bookings" className="card hover:shadow-lg transition-shadow cursor-pointer">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">View Bookings</h3>
              <p className="text-sm text-gray-600">Manage all reservations</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Usage Dashboard */}
      {user && (
        <div className="mb-8">
          <UsageDashboard user={user} />
        </div>
      )}

      {/* Recent Bookings */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Recent Bookings</h2>
          <Link to="/bookings" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            View All
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">No bookings yet</p>
            <Link to="/bookings/new" className="btn-primary inline-block mt-4">
              Create First Booking
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.slice(0, 5).map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{booking.guest.name}</h3>
                  <p className="text-sm text-gray-600">
                    {booking.property?.name} - {booking.room?.roomName}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">₹{booking.totalAmount.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                    booking.status === 'checked-in' ? 'bg-blue-100 text-blue-800' :
                    booking.status === 'checked-out' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Getting Started */}
      {properties.length === 0 && (
        <div className="card mt-8 bg-primary-50 border-primary-200">
          <h2 className="text-xl font-semibold text-primary-900 mb-4">🎉 Welcome to BookNest!</h2>
          <p className="text-primary-800 mb-4">Get started by adding your first property:</p>
          <ol className="list-decimal list-inside space-y-2 text-primary-800 mb-6">
            <li>Add your hotel or homestay details</li>
            <li>Create rooms with pricing and occupancy</li>
            <li>Start managing bookings</li>
            <li>Generate invoices for your guests</li>
          </ol>
          <Link to="/properties/new" className="btn-primary">
            Add Your First Property
          </Link>
        </div>
      )}
    </div>
  );
}
