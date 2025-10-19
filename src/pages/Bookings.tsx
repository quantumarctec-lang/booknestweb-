import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI, invoicesAPI } from '../services/api';
import type { Booking } from '../types';
import { Calendar, Plus, FileText, User, Phone, Mail, IndianRupee, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { updateBookingStatus } from '../utils/bookingStatus';

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsWithInvoices, setBookingsWithInvoices] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadBookings();
  }, []);

  const loadBookings = async () => {
    try {
      const response = await bookingsAPI.getAll();
      // Update booking status based on current date
      const updatedBookings = response.data.map(booking => updateBookingStatus(booking));
      setBookings(updatedBookings);

      // Load invoices to check which bookings have invoices
      const invoicesResponse = await invoicesAPI.getAll();
      const bookingIdsWithInvoices = new Set(invoicesResponse.data.map(inv => inv.bookingId));
      setBookingsWithInvoices(bookingIdsWithInvoices);
    } catch (err) {
      setError('Failed to load bookings. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this booking?')) {
      return;
    }

    try {
      await bookingsAPI.delete(id);
      setBookings(bookings.filter(b => b.id !== id));
      alert('Booking deleted successfully');
    } catch (err) {
      alert('Failed to delete booking');
      console.error(err);
    }
  };

  const updateStatus = async (id: string, status: Booking['status']) => {
    try {
      await bookingsAPI.update(id, { status });
      setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
    } catch (err) {
      alert('Failed to update status');
      console.error(err);
    }
  };

  const markAsPaid = async (booking: Booking) => {
    try {
      // Get tax rate from settings
      const savedSettings = localStorage.getItem('appSettings');
      let taxRate = 12; // Default 12%
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        taxRate = settings.taxRate || 12;
      }

      // Calculate total including tax (this is what the invoice will show)
      const tax = booking.totalAmount * (taxRate / 100);
      const totalWithTax = booking.totalAmount + tax;

      // Update booking to mark as fully paid (including tax)
      const updatedBooking = {
        ...booking,
        advancePayment: totalWithTax,
        balanceAmount: 0,
      };
      
      await bookingsAPI.update(booking.id, {
        advancePayment: totalWithTax,
        balanceAmount: 0,
      });
      
      setBookings(bookings.map(b => b.id === booking.id ? updatedBooking : b));
      alert('Booking marked as paid successfully! (Including tax)');
    } catch (err) {
      alert('Failed to update payment status');
      console.error(err);
    }
  };

  const markAsUnpaid = async (booking: Booking) => {
    // Prevent marking as unpaid if invoice has been generated
    if (bookingsWithInvoices.has(booking.id)) {
      alert('Cannot mark as unpaid. Invoice has already been generated for this booking.');
      return;
    }

    try {
      // Reset to original advance payment (or 0 if you want to clear all payments)
      const updatedBooking = {
        ...booking,
        advancePayment: 0,
        balanceAmount: booking.totalAmount,
      };
      
      await bookingsAPI.update(booking.id, {
        advancePayment: 0,
        balanceAmount: booking.totalAmount,
      });
      
      setBookings(bookings.map(b => b.id === booking.id ? updatedBooking : b));
      alert('Payment status updated successfully!');
    } catch (err) {
      alert('Failed to update payment status');
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Calendar className="w-8 h-8 text-primary-600" />
            <h1 className="text-3xl font-bold text-gray-900">Bookings</h1>
          </div>
          <div className="flex space-x-3">
            <Link to="/calendar" className="btn-secondary flex items-center space-x-2">
              <Calendar className="w-4 h-4" />
              <span>Calendar View</span>
            </Link>
            <Link to="/bookings/new" className="btn-primary flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>New Booking</span>
            </Link>
          </div>
        </div>
        <p className="text-gray-600 mt-2">Manage all your property bookings</p>
      </div>

      {bookings.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Bookings Yet</h3>
          <p className="text-gray-600 mb-6">Create your first booking to get started</p>
          <Link to="/bookings/new" className="btn-primary inline-flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Create First Booking</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                {/* Left Section - Booking Details */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">
                        {booking.property?.name || 'Property'}
                      </h3>
                      <p className="text-gray-600">{booking.room?.roomName} - Room {booking.room?.roomNumber}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>

                  {/* Guest Info */}
                  <div className="bg-gray-50 rounded-lg p-4 mb-4">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                      <User className="w-4 h-4 mr-2" />
                      Guest Information
                    </h4>
                    <div className="grid md:grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-gray-600">Name:</span>
                        <span className="ml-2 font-medium">{booking.guest.name}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="w-3 h-3 mr-1 text-gray-600" />
                        <span className="font-medium">{booking.guest.phone}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="w-3 h-3 mr-1 text-gray-600" />
                        <span className="font-medium">{booking.guest.email}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Guests:</span>
                        <span className="ml-2 font-medium">{booking.adults} Adults, {booking.children} Children</span>
                      </div>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600 block mb-1">Check-in</span>
                      <span className="font-medium">{format(new Date(booking.checkIn), 'MMM dd, yyyy')}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 block mb-1">Check-out</span>
                      <span className="font-medium">{format(new Date(booking.checkOut), 'MMM dd, yyyy')}</span>
                    </div>
                    <div>
                      <span className="text-gray-600 block mb-1">Total Nights</span>
                      <span className="font-medium">{booking.totalNights}</span>
                    </div>
                  </div>
                </div>

                {/* Right Section - Payment & Actions */}
                <div className="lg:w-64 space-y-4">
                  <div className="bg-primary-50 rounded-lg p-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Amount:</span>
                        <span className="font-semibold">₹{booking.totalAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Advance Paid:</span>
                        <span className="font-semibold text-green-600">₹{booking.advancePayment.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-primary-200">
                        <span className="font-medium">Balance:</span>
                        <span className="font-bold text-lg text-primary-600">₹{booking.balanceAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Status</label>
                    {booking.balanceAmount > 0 ? (
                      <button
                        onClick={() => markAsPaid(booking)}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                      >
                        <span>✓</span>
                        <span>Mark as Paid</span>
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <div className="w-full bg-green-100 text-green-800 font-medium py-2 px-4 rounded-lg text-center">
                          ✓ Fully Paid
                        </div>
                        <button
                          onClick={() => markAsUnpaid(booking)}
                          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-1.5 px-4 rounded-lg transition-colors text-sm"
                        >
                          Mark as Unpaid
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="space-y-2">
                    <Link
                      to={`/bookings/${booking.id}/invoice`}
                      className="w-full btn-primary text-center text-sm flex items-center justify-center space-x-2"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Generate Invoice</span>
                    </Link>
                    <button
                      onClick={() => handleDelete(booking.id)}
                      className="w-full bg-red-50 text-red-600 hover:bg-red-100 font-medium py-2 px-4 rounded-lg transition text-sm"
                    >
                      Delete Booking
                    </button>
                  </div>
                </div>
              </div>

              {booking.notes && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-600"><span className="font-medium">Notes:</span> {booking.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
