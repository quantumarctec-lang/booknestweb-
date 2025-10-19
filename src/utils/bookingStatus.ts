import type { Booking } from '../types';

/**
 * Automatically determine booking status based on dates
 * @param booking - The booking object
 * @returns The appropriate status based on current date
 */
export function getAutoBookingStatus(booking: Booking): Booking['status'] {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time to start of day
  
  const checkIn = new Date(booking.checkIn);
  checkIn.setHours(0, 0, 0, 0);
  
  const checkOut = new Date(booking.checkOut);
  checkOut.setHours(0, 0, 0, 0);

  // If booking is cancelled, keep it cancelled
  if (booking.status === 'cancelled') {
    return 'cancelled';
  }

  // If checkout date has passed, mark as checked-out
  if (today > checkOut) {
    return 'checked-out';
  }

  // If today is between check-in and check-out (inclusive of check-in), mark as checked-in
  if (today >= checkIn && today <= checkOut) {
    return 'checked-in';
  }

  // If check-in is in the future, keep as confirmed
  if (today < checkIn) {
    return 'confirmed';
  }

  return booking.status;
}

/**
 * Update booking with auto-calculated status
 * @param booking - The booking object
 * @returns Booking with updated status
 */
export function updateBookingStatus(booking: Booking): Booking {
  return {
    ...booking,
    status: getAutoBookingStatus(booking),
  };
}

/**
 * Check if a booking is past (checkout date has passed)
 * @param booking - The booking object
 * @returns true if booking is past
 */
export function isBookingPast(booking: Booking): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const checkOut = new Date(booking.checkOut);
  checkOut.setHours(0, 0, 0, 0);
  
  return today > checkOut;
}

/**
 * Check if a booking is active (currently ongoing)
 * @param booking - The booking object
 * @returns true if booking is active
 */
export function isBookingActive(booking: Booking): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const checkIn = new Date(booking.checkIn);
  checkIn.setHours(0, 0, 0, 0);
  
  const checkOut = new Date(booking.checkOut);
  checkOut.setHours(0, 0, 0, 0);
  
  return today >= checkIn && today <= checkOut;
}

/**
 * Check if a booking is upcoming (check-in is in the future)
 * @param booking - The booking object
 * @returns true if booking is upcoming
 */
export function isBookingUpcoming(booking: Booking): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const checkIn = new Date(booking.checkIn);
  checkIn.setHours(0, 0, 0, 0);
  
  return today < checkIn;
}
