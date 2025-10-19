import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { bookingsAPI, propertiesAPI, roomsAPI } from '../services/api';
import type { Booking, Property, Room } from '../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Building2 } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isWithinInterval, addMonths, subMonths } from 'date-fns';
import { updateBookingStatus } from '../utils/bookingStatus';

export default function Calendar() {
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<string>('');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    if (selectedProperty) {
      loadRooms(selectedProperty);
      loadBookings(selectedProperty);
    }
  }, [selectedProperty]);

  const loadProperties = async () => {
    try {
      const response = await propertiesAPI.getAll();
      setProperties(response.data);
      if (response.data.length > 0) {
        setSelectedProperty(response.data[0].id);
      }
    } catch (err) {
      console.error('Failed to load properties', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRooms = async (propertyId: string) => {
    try {
      const response = await roomsAPI.getByProperty(propertyId);
      setRooms(response.data);
    } catch (err) {
      console.error('Failed to load rooms', err);
    }
  };

  const loadBookings = async (propertyId: string) => {
    try {
      const response = await bookingsAPI.getAll();
      // Filter bookings for selected property and update their status based on dates
      const propertyBookings = response.data
        .filter(b => b.propertyId === propertyId)
        .map(booking => updateBookingStatus(booking));
      setBookings(propertyBookings);
    } catch (err) {
      console.error('Failed to load bookings', err);
    }
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getBookingForRoomAndDay = (roomId: string, day: Date) => {
    return bookings.find(booking => {
      if (booking.roomId !== roomId) return false;
      const checkIn = new Date(booking.checkIn);
      const checkOut = new Date(booking.checkOut);
      return isWithinInterval(day, { start: checkIn, end: checkOut }) || isSameDay(day, checkIn);
    });
  };

  const isCheckInDay = (booking: Booking, day: Date) => {
    return isSameDay(new Date(booking.checkIn), day);
  };

  const isCheckOutDay = (booking: Booking, day: Date) => {
    return isSameDay(new Date(booking.checkOut), day);
  };

  const previousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <CalendarIcon className="w-12 h-12 text-primary-600 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <CalendarIcon className="w-8 h-8 text-primary-600" />
            <h1 className="text-3xl font-bold text-gray-900">Room Calendar</h1>
          </div>
          <button
            onClick={() => navigate('/bookings')}
            className="btn-secondary"
          >
            List View
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between bg-white rounded-lg shadow-md p-4">
          {/* Property Selector */}
          <div className="flex items-center space-x-3">
            <Building2 className="w-5 h-5 text-gray-600" />
            <select
              value={selectedProperty}
              onChange={(e) => setSelectedProperty(e.target.value)}
              className="input min-w-[200px]"
            >
              {properties.map(property => (
                <option key={property.id} value={property.id}>
                  {property.name}
                </option>
              ))}
            </select>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center space-x-4">
            <button
              onClick={previousMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-semibold text-gray-900">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              <button
                onClick={goToToday}
                className="px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded hover:bg-primary-200 transition"
              >
                Today
              </button>
            </div>

            <button
              onClick={nextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mb-4 flex flex-wrap gap-4 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-blue-500 rounded"></div>
          <span className="text-gray-600">Confirmed</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded"></div>
          <span className="text-gray-600">Checked-in</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-400 rounded"></div>
          <span className="text-gray-600">Checked-out</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded"></div>
          <span className="text-gray-600">Cancelled</span>
        </div>
      </div>

      {/* Room-based Calendar Grid */}
      <div className="bg-white rounded-lg shadow-md overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-50">
              <th className="sticky left-0 bg-gray-50 z-10 p-3 text-left font-semibold text-gray-700 border-b border-r min-w-[150px]">
                Room
              </th>
              {monthDays.map((day, index) => {
                const isToday = isSameDay(day, new Date());
                return (
                  <th
                    key={index}
                    className={`p-2 text-center border-b border-r min-w-[40px] ${
                      isToday ? 'bg-primary-100' : ''
                    }`}
                  >
                    <div className={`text-xs font-semibold ${isToday ? 'text-primary-600' : 'text-gray-700'}`}>
                      {format(day, 'EEE')}
                    </div>
                    <div className={`text-sm ${isToday ? 'text-primary-600 font-bold' : 'text-gray-900'}`}>
                      {format(day, 'd')}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rooms.length === 0 ? (
              <tr>
                <td colSpan={monthDays.length + 1} className="p-8 text-center text-gray-500">
                  No rooms found for this property
                </td>
              </tr>
            ) : (
              rooms.map(room => (
                <tr key={room.id} className="hover:bg-gray-50">
                  <td className="sticky left-0 bg-white z-10 p-3 border-b border-r font-medium text-gray-900">
                    <div className="text-sm">{room.roomName}</div>
                    <div className="text-xs text-gray-500">Room {room.roomNumber}</div>
                  </td>
                  {monthDays.map((day, index) => {
                    const booking = getBookingForRoomAndDay(room.id, day);
                    const isToday = isSameDay(day, new Date());
                    
                    return (
                      <td
                        key={index}
                        className={`p-1 border-b border-r text-center ${
                          isToday ? 'bg-primary-50' : ''
                        }`}
                      >
                        {booking ? (
                          <div
                            onClick={() => navigate('/bookings')}
                            className={`h-8 rounded cursor-pointer flex items-center justify-center text-[10px] font-bold text-white ${
                              booking.status === 'confirmed' ? 'bg-blue-500 hover:bg-blue-600' :
                              booking.status === 'checked-in' ? 'bg-green-500 hover:bg-green-600' :
                              booking.status === 'checked-out' ? 'bg-gray-400 hover:bg-gray-500' :
                              'bg-red-500 hover:bg-red-600'
                            } ${isCheckInDay(booking, day) ? 'rounded-l-lg' : ''} ${
                              isCheckOutDay(booking, day) ? 'rounded-r-lg' : ''
                            }`}
                            title={`${booking.guest.name}\n${format(new Date(booking.checkIn), 'MMM d')} - ${format(new Date(booking.checkOut), 'MMM d')}`}
                          >
                            {isCheckInDay(booking, day) ? (
                              <div className="flex flex-col items-center justify-center px-1">
                                <span className="truncate text-white">{booking.guest.name}</span>
                                <span className="text-[9px] font-bold text-green-300">IN</span>
                              </div>
                            ) : isCheckOutDay(booking, day) ? (
                              <span className="font-bold text-red-300">OUT</span>
                            ) : null}
                          </div>
                        ) : (
                          <div className="h-8"></div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="text-xs text-gray-600">Total Rooms</div>
          <div className="text-xl font-bold text-gray-900">{rooms.length}</div>
        </div>
        <div className="card">
          <div className="text-xs text-gray-600">Confirmed</div>
          <div className="text-xl font-bold text-blue-600">
            {bookings.filter(b => b.status === 'confirmed').length}
          </div>
        </div>
        <div className="card">
          <div className="text-xs text-gray-600">Checked-in</div>
          <div className="text-xl font-bold text-green-600">
            {bookings.filter(b => b.status === 'checked-in').length}
          </div>
        </div>
        <div className="card">
          <div className="text-xs text-gray-600">Checked-out</div>
          <div className="text-xl font-bold text-gray-600">
            {bookings.filter(b => b.status === 'checked-out').length}
          </div>
        </div>
      </div>
    </div>
  );
}
