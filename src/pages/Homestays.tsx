import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { homestaysAPI } from '../services/api';
import type { Homestay } from '../types';
import { MapPin, Users, Star, Loader2 } from 'lucide-react';

export default function Homestays() {
  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadHomestays();
  }, []);

  const loadHomestays = async () => {
    try {
      const response = await homestaysAPI.getAll();
      setHomestays(response.data);
    } catch (err) {
      setError('Failed to load homestays. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Available Homestays</h1>
        <p className="text-gray-600">Discover your perfect home away from home</p>
      </div>

      {homestays.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No homestays available at the moment.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {homestays.map((homestay) => (
            <Link
              key={homestay.id}
              to={`/homestays/${homestay.id}`}
              className="card hover:shadow-lg transition-shadow"
            >
              <div className="aspect-video bg-gray-200 rounded-lg mb-4 overflow-hidden">
                {homestay.images && homestay.images.length > 0 ? (
                  <img
                    src={homestay.images[0]}
                    alt={homestay.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No image
                  </div>
                )}
              </div>
              <h3 className="text-xl font-semibold mb-2">{homestay.name}</h3>
              <div className="flex items-center text-gray-600 mb-2">
                <MapPin className="w-4 h-4 mr-1" />
                <span className="text-sm">{homestay.location}</span>
              </div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center text-gray-600">
                  <Users className="w-4 h-4 mr-1" />
                  <span className="text-sm">Up to {homestay.maxGuests} guests</span>
                </div>
                <div className="flex items-center text-yellow-500">
                  <Star className="w-4 h-4 mr-1 fill-current" />
                  <span className="text-sm font-medium">{homestay.rating.toFixed(1)}</span>
                </div>
              </div>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{homestay.description}</p>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-primary-600">
                    ${homestay.pricePerNight}
                  </span>
                  <span className="text-gray-600 text-sm"> / night</span>
                </div>
                {homestay.available ? (
                  <span className="text-green-600 text-sm font-medium">Available</span>
                ) : (
                  <span className="text-red-600 text-sm font-medium">Booked</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
