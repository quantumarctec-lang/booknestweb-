import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { propertiesAPI, roomsAPI, bookingsAPI } from '../services/api';
import type { Property, Room } from '../types';
import { Calendar, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export default function BookingForm() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dateConflictWarning, setDateConflictWarning] = useState('');

  const [formData, setFormData] = useState({
    propertyId: '',
    roomId: '',
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    guestAddress: '',
    checkIn: '',
    checkOut: '',
    adults: '1',
    children: '0',
    advancePayment: '',
    notes: '',
  });

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    if (formData.propertyId) {
      loadRooms(formData.propertyId);
    }
  }, [formData.propertyId]);

  const loadProperties = async () => {
    try {
      const response = await propertiesAPI.getAll();
      setProperties(response.data);
    } catch (err) {
      console.error('Failed to load properties', err);
    }
  };

  const loadRooms = async (propertyId: string) => {
    try {
      const response = await roomsAPI.getByProperty(propertyId);
      setRooms(response.data.filter(r => r.status === 'available'));
    } catch (err) {
      console.error('Failed to load rooms', err);
    }
  };

  const selectedRoom = rooms.find(r => r.id === formData.roomId);

  const calculateTotal = () => {
    if (!formData.checkIn || !formData.checkOut || !selectedRoom) return 0;
    const checkIn = new Date(formData.checkIn);
    const checkOut = new Date(formData.checkOut);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights * selectedRoom.pricePerNight : 0;
  };

  const totalAmount = calculateTotal();
  const advancePayment = parseFloat(formData.advancePayment) || 0;
  const balanceAmount = totalAmount - advancePayment;

  // Check for date conflicts when dates or room changes
  useEffect(() => {
    checkDateConflict();
  }, [formData.checkIn, formData.checkOut, formData.roomId]);

  const checkDateConflict = async () => {
    if (!formData.roomId || !formData.checkIn || !formData.checkOut) {
      setDateConflictWarning('');
      return;
    }

    try {
      const response = await bookingsAPI.getAll();
      const checkInDate = new Date(formData.checkIn);
      const checkOutDate = new Date(formData.checkOut);

      // Find conflicting bookings for the selected room
      const conflicts = response.data.filter(booking => {
        if (booking.roomId !== formData.roomId) return false;
        if (booking.status === 'cancelled') return false;

        const bookingCheckIn = new Date(booking.checkIn);
        const bookingCheckOut = new Date(booking.checkOut);

        // Check if dates overlap
        return (
          (checkInDate >= bookingCheckIn && checkInDate < bookingCheckOut) ||
          (checkOutDate > bookingCheckIn && checkOutDate <= bookingCheckOut) ||
          (checkInDate <= bookingCheckIn && checkOutDate >= bookingCheckOut)
        );
      });

      if (conflicts.length > 0) {
        const conflict = conflicts[0];
        const room = rooms.find(r => r.id === formData.roomId);
        setDateConflictWarning(
          `⚠️ ${room?.roomName || 'This room'} is already booked from ${format(new Date(conflict.checkIn), 'MMM dd')} to ${format(new Date(conflict.checkOut), 'MMM dd, yyyy')}. Please select different dates.`
        );
      } else {
        setDateConflictWarning('');
      }
    } catch (err) {
      console.error('Failed to check date conflicts', err);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedRoom) {
      setError('Please select a room');
      return;
    }

    if (dateConflictWarning) {
      setError('Cannot create booking. The selected dates conflict with an existing booking.');
      return;
    }

    if (advancePayment > totalAmount) {
      setError('Advance payment cannot be more than total amount');
      return;
    }

    setLoading(true);

    try {
      await bookingsAPI.create({
        propertyId: formData.propertyId,
        roomId: formData.roomId,
        guest: {
          name: formData.guestName,
          email: formData.guestEmail,
          phone: formData.guestPhone,
          address: formData.guestAddress,
        },
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        adults: parseInt(formData.adults),
        children: parseInt(formData.children),
        pricePerNight: selectedRoom.pricePerNight,
        advancePayment,
        status: 'confirmed',
        notes: formData.notes,
      });
      navigate('/bookings');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Calendar className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">New Booking</h1>
        </div>
        <p className="text-gray-600">Create a new reservation</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Property & Room Selection */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Property & Room</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="propertyId" className="block text-sm font-medium text-gray-700 mb-1">
                Select Property *
              </label>
              <select
                id="propertyId"
                name="propertyId"
                required
                value={formData.propertyId}
                onChange={handleChange}
                className="input"
              >
                <option value="">Choose a property</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="roomId" className="block text-sm font-medium text-gray-700 mb-1">
                Select Room *
              </label>
              <select
                id="roomId"
                name="roomId"
                required
                value={formData.roomId}
                onChange={handleChange}
                className="input"
                disabled={!formData.propertyId}
              >
                <option value="">Choose a room</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.roomName} - Room {room.roomNumber} (₹{room.pricePerNight}/night)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedRoom && (
            <div className="mt-4 p-4 bg-primary-50 rounded-lg">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Room Type:</span>
                  <p className="font-medium">{selectedRoom.roomType}</p>
                </div>
                <div>
                  <span className="text-gray-600">Max Occupancy:</span>
                  <p className="font-medium">{selectedRoom.occupancy} guests</p>
                </div>
                <div>
                  <span className="text-gray-600">Price/Night:</span>
                  <p className="font-medium">₹{selectedRoom.pricePerNight}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Guest Information */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Guest Information</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="guestName" className="block text-sm font-medium text-gray-700 mb-1">
                Guest Name *
              </label>
              <input
                type="text"
                id="guestName"
                name="guestName"
                required
                value={formData.guestName}
                onChange={handleChange}
                className="input"
                placeholder="Full name"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="guestEmail" className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  id="guestEmail"
                  name="guestEmail"
                  required
                  value={formData.guestEmail}
                  onChange={handleChange}
                  className="input"
                  placeholder="guest@example.com"
                />
              </div>

              <div>
                <label htmlFor="guestPhone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="guestPhone"
                  name="guestPhone"
                  required
                  value={formData.guestPhone}
                  onChange={handleChange}
                  className="input"
                  placeholder="+91 1234567890"
                />
              </div>
            </div>

            <div>
              <label htmlFor="guestAddress" className="block text-sm font-medium text-gray-700 mb-1">
                Address *
              </label>
              <input
                type="text"
                id="guestAddress"
                name="guestAddress"
                required
                value={formData.guestAddress}
                onChange={handleChange}
                className="input"
                placeholder="Full address"
              />
            </div>
          </div>
        </div>

        {/* Booking Details */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Booking Details</h2>
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkIn" className="block text-sm font-medium text-gray-700 mb-1">
                  Check-in Date *
                </label>
                <input
                  type="date"
                  id="checkIn"
                  name="checkIn"
                  required
                  value={formData.checkIn}
                  onChange={handleChange}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="checkOut" className="block text-sm font-medium text-gray-700 mb-1">
                  Check-out Date *
                </label>
                <input
                  type="date"
                  id="checkOut"
                  name="checkOut"
                  required
                  value={formData.checkOut}
                  onChange={handleChange}
                  min={formData.checkIn || format(new Date(), 'yyyy-MM-dd')}
                  className="input"
                />
              </div>
            </div>

            {/* Date Conflict Warning */}
            {dateConflictWarning && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start space-x-2">
                <span className="text-lg">⚠️</span>
                <div>
                  <p className="font-medium">Date Conflict Detected</p>
                  <p className="text-sm mt-1">{dateConflictWarning}</p>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adults" className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Adults *
                </label>
                <input
                  type="number"
                  id="adults"
                  name="adults"
                  required
                  min="1"
                  value={formData.adults}
                  onChange={handleChange}
                  className="input"
                />
              </div>

              <div>
                <label htmlFor="children" className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Children
                </label>
                <input
                  type="number"
                  id="children"
                  name="children"
                  min="0"
                  value={formData.children}
                  onChange={handleChange}
                  className="input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
                Special Notes (Optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                className="input"
                placeholder="Any special requests or notes..."
              />
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Payment Details</h2>
          <div className="space-y-4">
            <div>
              <label htmlFor="advancePayment" className="block text-sm font-medium text-gray-700 mb-1">
                Advance Payment (₹) *
              </label>
              <input
                type="number"
                id="advancePayment"
                name="advancePayment"
                required
                min="0"
                max={totalAmount}
                step="0.01"
                value={formData.advancePayment}
                onChange={handleChange}
                className="input"
                placeholder="0"
              />
            </div>

            {totalAmount > 0 && (
              <div className="bg-primary-50 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Amount:</span>
                    <span className="font-semibold">₹{totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Advance Payment:</span>
                    <span className="font-semibold text-green-600">₹{advancePayment.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-primary-200">
                    <span className="font-medium">Balance Amount:</span>
                    <span className="font-bold text-lg text-primary-600">₹{balanceAmount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/bookings')}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? 'Creating...' : 'Create Booking'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
