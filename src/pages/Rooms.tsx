import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { propertiesAPI, roomsAPI } from '../services/api';
import type { Property, Room } from '../types';
import { DoorOpen, Plus, Edit, Trash2, Users, IndianRupee, Loader2 } from 'lucide-react';

export default function Rooms() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [maxRooms, setMaxRooms] = useState(6);

  useEffect(() => {
    if (propertyId) {
      loadData(propertyId);
    }
  }, [propertyId]);

  const loadData = async (propId: string) => {
    try {
      const [propertyRes, roomsRes] = await Promise.all([
        propertiesAPI.getById(propId),
        roomsAPI.getByProperty(propId),
      ]);
      setProperty(propertyRes.data);
      setRooms(roomsRes.data);

      // Get user's max rooms from localStorage
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setMaxRooms(user.maxRooms || 6);
    } catch (err) {
      console.error('Failed to load rooms', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this room?')) {
      return;
    }

    try {
      await roomsAPI.delete(id);
      setRooms(rooms.filter(r => r.id !== id));
    } catch (err) {
      alert('Failed to delete room');
      console.error(err);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'occupied':
        return 'bg-red-100 text-red-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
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

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="card text-center">
          <p className="text-red-600">Property not found</p>
        </div>
      </div>
    );
  }

  const canAddMore = rooms.length < maxRooms;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <Link to="/properties" className="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">
          ← Back to Properties
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.name}</h1>
            <p className="text-gray-600">Manage rooms ({rooms.length}/{maxRooms} rooms used)</p>
          </div>
          {canAddMore ? (
            <Link
              to={`/properties/${propertyId}/rooms/new`}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Room</span>
            </Link>
          ) : (
            <div className="text-right">
              <p className="text-sm text-red-600 font-medium">Room limit reached</p>
              <p className="text-xs text-gray-600">Upgrade to add more rooms</p>
            </div>
          )}
        </div>
      </div>

      {rooms.length === 0 ? (
        <div className="card text-center py-12">
          <DoorOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Rooms Yet</h3>
          <p className="text-gray-600 mb-6">Add rooms to start managing bookings</p>
          <Link
            to={`/properties/${propertyId}/rooms/new`}
            className="btn-primary inline-flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Your First Room</span>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <div key={room.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{room.roomName}</h3>
                  <p className="text-sm text-gray-600">Room {room.roomNumber}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(room.status)}`}>
                  {room.status}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium">{room.roomType}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center">
                    <IndianRupee className="w-3 h-3 mr-1" />
                    Price/Night:
                  </span>
                  <span className="font-medium">₹{room.pricePerNight}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 flex items-center">
                    <Users className="w-3 h-3 mr-1" />
                    Occupancy:
                  </span>
                  <span className="font-medium">{room.occupancy} guests</span>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-600 mb-1">Amenities:</p>
                <div className="flex flex-wrap gap-1">
                  {room.amenities.map((amenity, idx) => (
                    <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      {amenity}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2 pt-4 border-t">
                <Link
                  to={`/properties/${propertyId}/rooms/${room.id}/edit`}
                  className="flex-1 btn-secondary text-center text-sm py-2"
                >
                  <Edit className="w-4 h-4 inline mr-1" />
                  Edit
                </Link>
                <button
                  onClick={() => handleDelete(room.id)}
                  className="flex-1 bg-red-50 text-red-600 hover:bg-red-100 font-medium py-2 px-4 rounded-lg transition text-sm"
                >
                  <Trash2 className="w-4 h-4 inline mr-1" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
