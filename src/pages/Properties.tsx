import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { propertiesAPI, roomsAPI } from '../services/api';
import type { Property } from '../types';
import { Building2, Plus, Edit, Trash2, DoorOpen, MapPin, Phone, Mail, Loader2 } from 'lucide-react';

export default function Properties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [roomCounts, setRoomCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const response = await propertiesAPI.getAll();
      setProperties(response.data);

      // Load room counts for each property
      const counts: Record<string, number> = {};
      for (const property of response.data) {
        const roomsRes = await roomsAPI.getByProperty(property.id);
        counts[property.id] = roomsRes.data.length;
      }
      setRoomCounts(counts);
    } catch (err) {
      console.error('Failed to load properties', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this property? All rooms will also be deleted.')) {
      return;
    }

    try {
      await propertiesAPI.delete(id);
      setProperties(properties.filter(p => p.id !== id));
    } catch (err) {
      alert('Failed to delete property');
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Properties</h1>
          <p className="text-gray-600">Manage your hotels and homestays</p>
        </div>
        <Link to="/properties/new" className="btn-primary flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Add Property</span>
        </Link>
      </div>

      {properties.length === 0 ? (
        <div className="card text-center py-12">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Properties Yet</h3>
          <p className="text-gray-600 mb-6">Add your first hotel or homestay to get started</p>
          <Link to="/properties/new" className="btn-primary inline-flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Your First Property</span>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {properties.map((property) => (
            <div key={property.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{property.name}</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4" />
                      <span>{property.address}, {property.city}, {property.state} - {property.pincode}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Phone className="w-4 h-4" />
                      <span>{property.phone}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4" />
                      <span>{property.email}</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Link
                    to={`/properties/${property.id}/edit`}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                  >
                    <Edit className="w-5 h-5" />
                  </Link>
                  <button
                    onClick={() => handleDelete(property.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {property.description && (
                <p className="text-gray-600 text-sm mb-4">{property.description}</p>
              )}

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center space-x-2 text-gray-600">
                  <DoorOpen className="w-5 h-5" />
                  <span className="text-sm font-medium">{roomCounts[property.id] || 0} Rooms</span>
                </div>
                <Link
                  to={`/properties/${property.id}/rooms`}
                  className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                >
                  Manage Rooms →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
