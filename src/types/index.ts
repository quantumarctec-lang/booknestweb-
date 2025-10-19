export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  plan: 'free' | 'premium';
  maxRooms: number;
}

export interface Property {
  id: string;
  userId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  description?: string;
  createdAt: string;
}

export interface Room {
  id: string;
  propertyId: string;
  roomNumber: string;
  roomName: string;
  pricePerNight: number;
  occupancy: number;
  roomType: string;
  amenities: string[];
  status: 'available' | 'occupied' | 'maintenance';
}

export interface Guest {
  name: string;
  email: string;
  phone: string;
  address: string;
  idProof?: string;
}

export interface Booking {
  id: string;
  propertyId: string;
  property?: Property;
  roomId: string;
  room?: Room;
  userId: string;
  guest: Guest;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  totalNights: number;
  pricePerNight: number;
  totalAmount: number;
  advancePayment: number;
  balanceAmount: number;
  status: 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  createdAt: string;
  notes?: string;
}

export interface Invoice {
  id: string;
  bookingId: string;
  booking?: Booking;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'paid' | 'partial' | 'unpaid';
}
