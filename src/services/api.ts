import type { User, Property, Room, Booking, Invoice } from '../types';
import { mockUsers, mockProperties, mockRooms, mockBookings } from './mockData';

// Mock delay to simulate API calls
const delay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

// Mock response wrapper
const mockResponse = <T>(data: T) => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config: {} as any,
});

// In-memory storage for mock data
let users = [...mockUsers];
let properties = [...mockProperties];
let rooms = [...mockRooms];
let bookings = [...mockBookings];
let invoices: Invoice[] = [];

// Properties API
export const propertiesAPI = {
  getAll: async () => {
    await delay();
    const userId = localStorage.getItem('userId');
    return mockResponse(properties.filter(p => p.userId === userId));
  },
  getById: async (id: string) => {
    await delay();
    const property = properties.find(p => p.id === id);
    if (!property) throw new Error('Property not found');
    return mockResponse(property);
  },
  create: async (data: Omit<Property, 'id' | 'userId' | 'createdAt'>) => {
    await delay();
    const userId = localStorage.getItem('userId') || '1';
    const newProperty: Property = {
      ...data,
      id: Date.now().toString(),
      userId,
      createdAt: new Date().toISOString(),
    };
    properties.push(newProperty);
    return mockResponse(newProperty);
  },
  update: async (id: string, data: Partial<Property>) => {
    await delay();
    const index = properties.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Property not found');
    properties[index] = { ...properties[index], ...data };
    return mockResponse(properties[index]);
  },
  delete: async (id: string) => {
    await delay();
    properties = properties.filter(p => p.id !== id);
    return mockResponse({ success: true });
  },
};

// Rooms API
export const roomsAPI = {
  getByProperty: async (propertyId: string) => {
    await delay();
    return mockResponse(rooms.filter(r => r.propertyId === propertyId));
  },
  getById: async (id: string) => {
    await delay();
    const room = rooms.find(r => r.id === id);
    if (!room) throw new Error('Room not found');
    return mockResponse(room);
  },
  create: async (data: Omit<Room, 'id'>) => {
    await delay();
    const userId = localStorage.getItem('userId');
    const user = users.find(u => u.id === userId);
    const propertyRooms = rooms.filter(r => r.propertyId === data.propertyId);
    
    if (user && propertyRooms.length >= user.maxRooms) {
      throw { response: { data: { message: `Free plan allows only ${user.maxRooms} rooms` } } };
    }
    
    const newRoom: Room = {
      ...data,
      id: Date.now().toString(),
    };
    rooms.push(newRoom);
    return mockResponse(newRoom);
  },
  update: async (id: string, data: Partial<Room>) => {
    await delay();
    const index = rooms.findIndex(r => r.id === id);
    if (index === -1) throw new Error('Room not found');
    rooms[index] = { ...rooms[index], ...data };
    return mockResponse(rooms[index]);
  },
  delete: async (id: string) => {
    await delay();
    rooms = rooms.filter(r => r.id !== id);
    return mockResponse({ success: true });
  },
};

// Bookings API
export const bookingsAPI = {
  getAll: async () => {
    await delay();
    const userId = localStorage.getItem('userId');
    const userBookings = bookings.filter(b => b.userId === userId).map(booking => {
      const room = rooms.find(r => r.id === booking.roomId);
      const property = properties.find(p => p.id === booking.propertyId);
      return { ...booking, room, property };
    });
    return mockResponse(userBookings);
  },
  getById: async (id: string) => {
    await delay();
    const booking = bookings.find(b => b.id === id);
    if (!booking) throw new Error('Booking not found');
    const room = rooms.find(r => r.id === booking.roomId);
    const property = properties.find(p => p.id === booking.propertyId);
    return mockResponse({ ...booking, room, property });
  },
  create: async (data: Omit<Booking, 'id' | 'userId' | 'createdAt' | 'totalNights' | 'totalAmount' | 'balanceAmount'>) => {
    await delay();
    const userId = localStorage.getItem('userId') || '1';
    const room = rooms.find(r => r.id === data.roomId);
    
    if (!room) throw new Error('Room not found');
    
    const checkIn = new Date(data.checkIn);
    const checkOut = new Date(data.checkOut);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const totalAmount = nights * data.pricePerNight;
    const balanceAmount = totalAmount - data.advancePayment;
    
    const newBooking: Booking = {
      ...data,
      id: Date.now().toString(),
      userId,
      totalNights: nights,
      totalAmount,
      balanceAmount,
      createdAt: new Date().toISOString(),
    };
    
    bookings.push(newBooking);
    return mockResponse(newBooking);
  },
  update: async (id: string, data: Partial<Booking>) => {
    await delay();
    const index = bookings.findIndex(b => b.id === id);
    if (index === -1) throw new Error('Booking not found');
    bookings[index] = { ...bookings[index], ...data };
    
    // If payment info is updated, also update the related invoice
    if (data.advancePayment !== undefined || data.balanceAmount !== undefined) {
      const invoiceIndex = invoices.findIndex(inv => inv.bookingId === id);
      if (invoiceIndex !== -1) {
        const updatedBooking = bookings[index];
        const tax = updatedBooking.totalAmount * 0.12; // Use tax rate from settings if needed
        const total = updatedBooking.totalAmount + tax;
        
        invoices[invoiceIndex] = {
          ...invoices[invoiceIndex],
          paidAmount: updatedBooking.advancePayment,
          balanceAmount: total - updatedBooking.advancePayment,
          status: updatedBooking.advancePayment >= total ? 'paid' : 
                  updatedBooking.advancePayment > 0 ? 'partial' : 'unpaid',
        };
      }
    }
    
    return mockResponse(bookings[index]);
  },
  delete: async (id: string) => {
    await delay();
    bookings = bookings.filter(b => b.id !== id);
    return mockResponse({ success: true });
  },
};

// Invoices API
export const invoicesAPI = {
  getAll: async () => {
    await delay();
    return mockResponse(invoices);
  },
  getByBooking: async (bookingId: string) => {
    await delay();
    const invoice = invoices.find(i => i.bookingId === bookingId);
    return mockResponse(invoice);
  },
  generate: async (bookingId: string) => {
    await delay();
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) throw new Error('Booking not found');
    
    // Get tax rate from settings (default 12%)
    let taxRate = 12;
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      taxRate = settings.taxRate || 12;
    }
    
    const tax = booking.totalAmount * (taxRate / 100);
    const total = booking.totalAmount + tax;
    
    const newInvoice: Invoice = {
      id: Date.now().toString(),
      bookingId,
      booking,
      invoiceNumber: `INV-${Date.now()}`,
      invoiceDate: new Date().toISOString(),
      dueDate: booking.checkOut,
      subtotal: booking.totalAmount,
      tax,
      discount: 0,
      total,
      paidAmount: booking.advancePayment,
      balanceAmount: total - booking.advancePayment,
      status: booking.advancePayment >= total ? 'paid' : booking.advancePayment > 0 ? 'partial' : 'unpaid',
    };
    
    invoices.push(newInvoice);
    return mockResponse(newInvoice);
  },
};

// Auth API
export const authAPI = {
  login: async (email: string, _password: string) => {
    await delay();
    const user = users.find(u => u.email === email);
    if (!user) {
      throw { response: { data: { message: 'Invalid email or password' } } };
    }
    const token = 'mock-jwt-token-' + user.id;
    localStorage.setItem('userId', user.id);
    return mockResponse({ token, user });
  },
  register: async (name: string, email: string, _password: string) => {
    await delay();
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      throw { response: { data: { message: 'Email already registered' } } };
    }
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      plan: 'free',
      maxRooms: 6,
    };
    users.push(newUser);
    const token = 'mock-jwt-token-' + newUser.id;
    localStorage.setItem('userId', newUser.id);
    return mockResponse({ token, user: newUser });
  },
  getCurrentUser: async () => {
    await delay();
    const userId = localStorage.getItem('userId');
    const user = users.find(u => u.id === userId);
    if (!user) throw new Error('User not found');
    return mockResponse(user);
  },
};
