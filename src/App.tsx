import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import PropertyForm from './pages/PropertyForm';
import Rooms from './pages/Rooms';
import RoomForm from './pages/RoomForm';
import Bookings from './pages/Bookings';
import BookingForm from './pages/BookingForm';
import Calendar from './pages/Calendar';
import Invoice from './pages/Invoice';
import Invoices from './pages/Invoices';
import Premium from './pages/Premium';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import type { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData: User, token: string) => {
    setUser(userData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {user && <Navbar user={user} onLogout={handleLogout} />}
        <Routes>
          <Route path="/login" element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register onLogin={handleLogin} /> : <Navigate to="/" />} />
          
          {/* Protected Routes */}
          <Route path="/" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
          <Route path="/properties" element={user ? <Properties /> : <Navigate to="/login" />} />
          <Route path="/properties/new" element={user ? <PropertyForm /> : <Navigate to="/login" />} />
          <Route path="/properties/:id/edit" element={user ? <PropertyForm /> : <Navigate to="/login" />} />
          <Route path="/properties/:propertyId/rooms" element={user ? <Rooms /> : <Navigate to="/login" />} />
          <Route path="/properties/:propertyId/rooms/new" element={user ? <RoomForm /> : <Navigate to="/login" />} />
          <Route path="/properties/:propertyId/rooms/:id/edit" element={user ? <RoomForm /> : <Navigate to="/login" />} />
          <Route path="/bookings" element={user ? <Bookings /> : <Navigate to="/login" />} />
          <Route path="/bookings/new" element={user ? <BookingForm /> : <Navigate to="/login" />} />
          <Route path="/calendar" element={user ? <Calendar /> : <Navigate to="/login" />} />
          <Route path="/invoices" element={user ? <Invoices /> : <Navigate to="/login" />} />
          <Route path="/bookings/:id/invoice" element={user ? <Invoice /> : <Navigate to="/login" />} />
          <Route path="/premium" element={user ? <Premium user={user} onUpgrade={() => {
            const updatedUser = JSON.parse(localStorage.getItem('user') || '{}');
            setUser(updatedUser);
          }} /> : <Navigate to="/login" />} />
          <Route path="/settings" element={user ? <Settings /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
