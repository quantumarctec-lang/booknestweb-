import { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { homestaysAPI, bookingsAPI } from '../services/api';
import type { Homestay, User } from '../types';
import { MapPin, Users, Star, Wifi, Coffee, Tv, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

interface HomestayDetailProps {
  user: User | null;
}

export default function HomestayDetail({ user }: HomestayDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [homestay, setHomestay] = useState<Homestay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    if (id) {
      loadHomestay(id);
    }
  }, [id]);

  const loadHomestay = async (homestayId: string) => {
    try {
      const response = await homestaysAPI.getById(homestayId);
      setHomestay(response.data);
    } catch (err) {
      setError('Failed to load homestay details.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    if (!checkIn || !checkOut) {
      setBookingError('Please select check-in and check-out dates');
      return;
    }

    setBookingError('');
    setBookingLoading(true);

    try {
      await bookingsAPI.create({
        homestayId: id!,
        checkIn,
        checkOut,
        guests,
      });
      alert('Booking created successfully!');
      navigate('/bookings');
    } catch (err: any) {
      setBookingError(err.response?.data?.message || 'Failed to create booking. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const calculateTotalPrice = () => {
    if (!checkIn || !checkOut || !homestay) return 0;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return nights > 0 ? nights * homestay.pricePerNight : 0;
  };

  const amenityIcons: Record<string, any> = {
    wifi: Wifi,
    coffee: Coffee,
    tv: Tv,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error || !homestay) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error || 'Homestay not found'}
        </div>
      </div>
    );
  }

  const totalPrice = calculateTotalPrice();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="aspect-video bg-gray-200 rounded-lg mb-6 overflow-hidden">
            {homestay.images && homestay.images.length > 0 ? (
              <img
                src={homestay.images[0]}
                alt={homestay.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No image available
              </div>
            )}
          </div>

          <h1 className="text-4xl font-bold mb-4">{homestay.name}</h1>
          
          <div className="flex items-center space-x-6 mb-6">
            <div className="flex items-center text-gray-600">
              <MapPin className="w-5 h-5 mr-2" />
              <span>{homestay.location}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Users className="w-5 h-5 mr-2" />
              <span>Up to {homestay.maxGuests} guests</span>
            </div>
            <div className="flex items-center text-yellow-500">
              <Star className="w-5 h-5 mr-2 fill-current" />
              <span className="font-medium">{homestay.rating.toFixed(1)}</span>
            </div>
          </div>

          <div className="card mb-6">
            <h2 className="text-2xl font-semibold mb-4">Description</h2>
            <p className="text-gray-700 leading-relaxed">{homestay.description}</p>
          </div>

          <div className="card">
            <h2 className="text-2xl font-semibold mb-4">Amenities</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {homestay.amenities.map((amenity) => {
                const Icon = amenityIcons[amenity.toLowerCase()] || Wifi;
                return (
                  <div key={amenity} className="flex items-center space-x-2">
                    <Icon className="w-5 h-5 text-primary-600" />
                    <span className="capitalize">{amenity}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="card sticky top-4">
            <div className="mb-6">
              <div className="flex items-baseline mb-2">
                <span className="text-3xl font-bold text-primary-600">
                  ${homestay.pricePerNight}
                </span>
                <span className="text-gray-600 ml-2">/ night</span>
              </div>
              {homestay.available ? (
                <span className="text-green-600 font-medium">Available</span>
              ) : (
                <span className="text-red-600 font-medium">Currently Unavailable</span>
              )}
            </div>

            <form onSubmit={handleBooking} className="space-y-4">
              {bookingError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded-lg text-sm">
                  {bookingError}
                </div>
              )}
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-in
                </label>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Check-out
                </label>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  min={checkIn || format(new Date(), 'yyyy-MM-dd')}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Guests
                </label>
                <input
                  type="number"
                  value={guests}
                  onChange={(e) => setGuests(parseInt(e.target.value))}
                  min={1}
                  max={homestay.maxGuests}
                  className="input"
                  required
                />
              </div>

              {totalPrice > 0 && (
                <div className="border-t pt-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Total</span>
                    <span className="text-2xl font-bold text-primary-600">
                      ${totalPrice}
                    </span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!homestay.available || bookingLoading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {bookingLoading ? 'Booking...' : user ? 'Book Now' : 'Login to Book'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
