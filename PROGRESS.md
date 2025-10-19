# BookNest - Property Management System Progress

## ✅ Completed
- Updated data models (User, Property, Room, Booking, Invoice)
- Updated mock data with sample property and rooms
- Rewrote API service for property management
- API includes: Properties, Rooms, Bookings, Invoices

## 🔄 In Progress
Need to rebuild all pages for the new flow:

### New User Flow:
1. **Login/Register** → User logs in
2. **Dashboard** → See overview of properties, rooms, bookings
3. **Add Property** → Add hotel/homestay details (name, address, contact)
4. **Manage Rooms** → Add up to 6 rooms (free plan) with details
5. **Create Booking** → Add guest details and booking info
6. **View Bookings** → List all bookings with status
7. **Generate Invoice** → Create invoice for any booking

### Pages to Create:
- [ ] Dashboard (main page after login)
- [ ] Property Management (add/edit property)
- [ ] Room Management (add/edit/list rooms)
- [ ] Create Booking Form (with guest details)
- [ ] Bookings List
- [ ] Invoice Generation & View

### Features:
- Free users: max 6 rooms
- Guest info: name, email, phone, address
- Booking: adults, children, check-in/out, advance payment
- Invoice: with GST (12%), payment tracking

## Demo Account:
- Email: `owner@booknest.com`
- Password: any (mock auth)
- Plan: Free (6 rooms max)
