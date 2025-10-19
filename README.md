# BookNest - Hotel Homestays Booking Web App

A modern web application for managing hotel homestays bookings. Built with React, TypeScript, TailwindCSS, and Vite.

## Features

- 🏨 **Property Management** - Add and manage your hotels/homestays
- 🚪 **Room Management** - Create up to 6 rooms (free plan) with pricing and amenities
- 📅 **Booking System** - Complete booking management with guest details
- 👥 **Guest Information** - Track guest name, email, phone, address
- 💰 **Payment Tracking** - Advance payment and balance management
- 📄 **Invoice Generation** - Professional invoices with GST calculation
- 📊 **Dashboard** - Overview of properties, rooms, bookings, and revenue
- 🎨 **Modern UI** - Beautiful, responsive design with TailwindCSS
- ⚡ **Fast Performance** - Built with Vite for optimal speed

## Tech Stack

- **Frontend Framework**: React 19 with TypeScript
- **Build Tool**: Vite
- **Styling**: TailwindCSS
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd hotel-booking-app
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:5173`

## Demo Account

For testing purposes, you can use this mock account:

**Hotel Owner Account:**
- Email: `owner@booknest.com`
- Password: `any password` (mock auth accepts any password)
- Plan: Free (6 rooms max)

Or create a new account via the registration page.

## User Flow

1. **Login** → Access your dashboard
2. **Add Property** → Register your hotel/homestay with address and contact details
3. **Add Rooms** → Create rooms with pricing, occupancy, and amenities (max 6 for free plan)
4. **Create Bookings** → Add guest details, dates, adults/children count
5. **Manage Bookings** → Update status (confirmed → checked-in → checked-out)
6. **Generate Invoices** → Create professional invoices with GST and payment tracking

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/       # Reusable UI components
│   └── Navbar.tsx
├── pages/           # Page components
│   ├── Dashboard.tsx        # Main dashboard with stats
│   ├── Properties.tsx       # List all properties
│   ├── PropertyForm.tsx     # Add/edit property
│   ├── Rooms.tsx           # List rooms for a property
│   ├── RoomForm.tsx        # Add/edit room
│   ├── Bookings.tsx        # List all bookings
│   ├── BookingForm.tsx     # Create new booking
│   ├── Invoice.tsx         # Generate and view invoice
│   ├── Login.tsx
│   └── Register.tsx
├── services/        # API and data services
│   ├── api.ts       # Mock API implementation
│   └── mockData.ts  # Sample data
├── types/           # TypeScript type definitions
│   └── index.ts
├── App.tsx          # Main app component with routing
└── main.tsx         # Application entry point
```

## Current Status

✅ Frontend UI completed with mock data  
⏳ Supabase backend integration (coming soon)  
⏳ Real authentication (coming soon)  
⏳ Payment integration (coming soon)

## Next Steps

1. Test the frontend and UI
2. Add Supabase for backend
3. Implement real authentication
4. Add more features (reviews, favorites, etc.)
5. Build mobile app version

## License

MIT
