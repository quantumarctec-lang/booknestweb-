import { Link } from 'react-router-dom';
import { LayoutDashboard, Building2, Calendar, FileText, Settings, User as UserIcon } from 'lucide-react';
import type { User } from '../types';

interface NavbarProps {
  user: User;
  onLogout: () => void;
}

export default function Navbar({ user }: NavbarProps) {
  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2 text-primary-600 font-bold text-xl">
              <Building2 className="w-8 h-8" />
              <span>BookNest</span>
            </Link>
            <div className="hidden md:flex space-x-4">
              <Link to="/" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition">
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <Link to="/properties" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition">
                <Building2 className="w-4 h-4" />
                <span>Properties</span>
              </Link>
              <Link to="/bookings" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition">
                <Calendar className="w-4 h-4" />
                <span>Bookings</span>
              </Link>
              <Link to="/calendar" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition">
                <Calendar className="w-4 h-4" />
                <span>Calendar</span>
              </Link>
              <Link to="/invoices" className="flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition">
                <FileText className="w-4 h-4" />
                <span>Invoices</span>
              </Link>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-700">
              <UserIcon className="w-5 h-5" />
              <div className="hidden md:block">
                <div className="text-sm font-medium">{user.name}</div>
                <div className="text-xs text-gray-500">{user.plan === 'free' ? 'Free Plan' : 'Premium'}</div>
              </div>
            </div>
            <Link
              to="/settings"
              className="flex items-center space-x-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
