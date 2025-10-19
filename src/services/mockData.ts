import type { User, Property, Room, Booking } from '../types';

// Mock Users
export const mockUsers: User[] = [
  {
    id: '1',
    email: 'owner@booknest.com',
    name: 'Hotel Owner',
    phone: '+1234567890',
    plan: 'free',
    maxRooms: 6,
  },
];

// Mock Properties
export const mockProperties: Property[] = [
  {
    id: '1',
    userId: '1',
    name: 'Grand Plaza Hotel',
    address: '123 Main Street',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    phone: '+91 22 1234 5678',
    email: 'contact@grandplaza.com',
    description: 'Luxury hotel in the heart of the city',
    createdAt: '2024-01-15T10:00:00Z',
  },
];

// Mock Rooms
export const mockRooms: Room[] = [
  {
    id: '1',
    propertyId: '1',
    roomNumber: '101',
    roomName: 'Deluxe Room',
    pricePerNight: 2500,
    occupancy: 2,
    roomType: 'Deluxe',
    amenities: ['AC', 'TV', 'WiFi', 'Mini Bar'],
    status: 'available',
  },
  {
    id: '2',
    propertyId: '1',
    roomNumber: '102',
    roomName: 'Executive Suite',
    pricePerNight: 4000,
    occupancy: 3,
    roomType: 'Suite',
    amenities: ['AC', 'TV', 'WiFi', 'Mini Bar', 'Balcony'],
    status: 'available',
  },
];

// Mock Bookings
export const mockBookings: Booking[] = [
  {
    id: '1',
    propertyId: '1',
    roomId: '1',
    userId: '1',
    guest: {
      name: 'Rajesh Kumar',
      email: 'rajesh@example.com',
      phone: '+91 98765 43210',
      address: '456 Park Avenue, Delhi',
    },
    checkIn: '2024-11-01',
    checkOut: '2024-11-05',
    adults: 2,
    children: 0,
    totalNights: 4,
    pricePerNight: 2500,
    totalAmount: 10000,
    advancePayment: 5000,
    balanceAmount: 5000,
    status: 'confirmed',
    createdAt: '2024-10-15T10:00:00Z',
    notes: 'Early check-in requested',
  },
];
