import { useState, useEffect, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { roomsAPI } from '../services/api';
import { DoorOpen, Loader2 } from 'lucide-react';

export default function RoomForm() {
  const { propertyId, id } = useParams<{ propertyId: string; id?: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    roomNumber: '',
    roomName: '',
    pricePerNight: '',
    occupancy: '',
    roomType: '',
    amenities: [] as string[],
    status: 'available' as 'available' | 'occupied' | 'maintenance',
  });

  const [amenityInput, setAmenityInput] = useState('');

  const commonAmenities = ['AC', 'TV', 'WiFi', 'Mini Bar', 'Balcony', 'Geyser', 'Room Service'];

  useEffect(() => {
    if (id) {
      loadRoom(id);
    }
  }, [id]);

  const loadRoom = async (roomId: string) => {
    try {
      const response = await roomsAPI.getById(roomId);
      const room = response.data;
      setFormData({
        roomNumber: room.roomNumber,
        roomName: room.roomName,
        pricePerNight: room.pricePerNight.toString(),
        occupancy: room.occupancy.toString(),
        roomType: room.roomType,
        amenities: room.amenities,
        status: room.status,
      });
    } catch (err) {
      setError('Failed to load room');
      console.error(err);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const roomData = {
        propertyId: propertyId!,
        roomNumber: formData.roomNumber,
        roomName: formData.roomName,
        pricePerNight: parseFloat(formData.pricePerNight),
        occupancy: parseInt(formData.occupancy),
        roomType: formData.roomType,
        amenities: formData.amenities,
        status: formData.status,
      };

      if (id) {
        await roomsAPI.update(id, roomData);
      } else {
        await roomsAPI.create(roomData);
      }
      navigate(`/properties/${propertyId}/rooms`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save room');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const addAmenity = (amenity: string) => {
    if (amenity && !formData.amenities.includes(amenity)) {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, amenity],
      });
      setAmenityInput('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setFormData({
      ...formData,
      amenities: formData.amenities.filter(a => a !== amenity),
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <button
          onClick={() => navigate(`/properties/${propertyId}/rooms`)}
          className="text-primary-600 hover:text-primary-700 text-sm mb-2"
        >
          ← Back to Rooms
        </button>
        <div className="flex items-center space-x-3 mb-2">
          <DoorOpen className="w-8 h-8 text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">
            {id ? 'Edit Room' : 'Add New Room'}
          </h1>
        </div>
        <p className="text-gray-600">Enter room details</p>
      </div>

      <form onSubmit={handleSubmit} className="card">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="roomNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Room Number *
              </label>
              <input
                type="text"
                id="roomNumber"
                name="roomNumber"
                required
                value={formData.roomNumber}
                onChange={handleChange}
                className="input"
                placeholder="e.g., 101"
              />
            </div>

            <div>
              <label htmlFor="roomName" className="block text-sm font-medium text-gray-700 mb-1">
                Room Name *
              </label>
              <input
                type="text"
                id="roomName"
                name="roomName"
                required
                value={formData.roomName}
                onChange={handleChange}
                className="input"
                placeholder="e.g., Deluxe Room"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="roomType" className="block text-sm font-medium text-gray-700 mb-1">
                Room Type *
              </label>
              <select
                id="roomType"
                name="roomType"
                required
                value={formData.roomType}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select type</option>
                <option value="Standard">Standard</option>
                <option value="Deluxe">Deluxe</option>
                <option value="Suite">Suite</option>
                <option value="Executive">Executive</option>
                <option value="Presidential">Presidential</option>
              </select>
            </div>

            <div>
              <label htmlFor="pricePerNight" className="block text-sm font-medium text-gray-700 mb-1">
                Price per Night (₹) *
              </label>
              <input
                type="number"
                id="pricePerNight"
                name="pricePerNight"
                required
                min="0"
                step="0.01"
                value={formData.pricePerNight}
                onChange={handleChange}
                className="input"
                placeholder="2500"
              />
            </div>

            <div>
              <label htmlFor="occupancy" className="block text-sm font-medium text-gray-700 mb-1">
                Max Occupancy *
              </label>
              <input
                type="number"
                id="occupancy"
                name="occupancy"
                required
                min="1"
                value={formData.occupancy}
                onChange={handleChange}
                className="input"
                placeholder="2"
              />
            </div>
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
              Room Status *
            </label>
            <select
              id="status"
              name="status"
              required
              value={formData.status}
              onChange={handleChange}
              className="input"
            >
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Under Maintenance</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amenities
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {commonAmenities.map((amenity) => (
                <button
                  key={amenity}
                  type="button"
                  onClick={() => addAmenity(amenity)}
                  disabled={formData.amenities.includes(amenity)}
                  className={`text-sm px-3 py-1 rounded-lg transition ${
                    formData.amenities.includes(amenity)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {amenity}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={amenityInput}
                onChange={(e) => setAmenityInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addAmenity(amenityInput);
                  }
                }}
                className="input flex-1"
                placeholder="Add custom amenity"
              />
              <button
                type="button"
                onClick={() => addAmenity(amenityInput)}
                className="btn-secondary"
              >
                Add
              </button>
            </div>

            {formData.amenities.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {formData.amenities.map((amenity) => (
                  <span
                    key={amenity}
                    className="bg-primary-100 text-primary-800 px-3 py-1 rounded-lg text-sm flex items-center space-x-2"
                  >
                    <span>{amenity}</span>
                    <button
                      type="button"
                      onClick={() => removeAmenity(amenity)}
                      className="text-primary-600 hover:text-primary-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t">
          <button
            type="button"
            onClick={() => navigate(`/properties/${propertyId}/rooms`)}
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
            <span>{loading ? 'Saving...' : id ? 'Update Room' : 'Add Room'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
