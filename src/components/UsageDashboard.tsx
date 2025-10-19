import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Building2, Bed, FileText, TrendingUp } from 'lucide-react';
import { propertiesAPI, roomsAPI, invoicesAPI } from '../services/api';
import { getPlanLimits, getUsagePercentage } from '../utils/planLimits';
import type { User } from '../types';

interface UsageDashboardProps {
  user: User;
}

export default function UsageDashboard({ user }: UsageDashboardProps) {
  const [propertyCount, setPropertyCount] = useState(0);
  const [roomCount, setRoomCount] = useState(0);
  const [invoiceCount, setInvoiceCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const limits = getPlanLimits(user);

  useEffect(() => {
    loadUsageData();
  }, []);

  const loadUsageData = async () => {
    try {
      const [properties, invoices] = await Promise.all([
        propertiesAPI.getAll(),
        invoicesAPI.getAll(),
      ]);

      setPropertyCount(properties.data.length);
      setInvoiceCount(invoices.data.length);

      // Get rooms from all properties
      let totalRooms = 0;
      for (const property of properties.data) {
        const roomsResponse = await roomsAPI.getByProperty(property.id);
        totalRooms += roomsResponse.data.length;
      }
      setRoomCount(totalRooms);
    } catch (err) {
      console.error('Failed to load usage data', err);
    } finally {
      setLoading(false);
    }
  };

  const propertyUsage = getUsagePercentage(propertyCount, limits.properties);
  const roomUsage = getUsagePercentage(roomCount, limits.rooms);
  const invoiceUsage = getUsagePercentage(invoiceCount, limits.invoices);

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'text-red-600 bg-red-100';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Plan Usage</h2>
        {user.plan === 'free' && (
          <Link
            to="/premium"
            className="flex items-center space-x-2 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-white font-medium px-4 py-2 rounded-lg transition-all"
          >
            <Crown className="w-4 h-4" />
            <span>Upgrade to Premium</span>
          </Link>
        )}
      </div>

      <div className="space-y-6">
        {/* Properties Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Properties</span>
            </div>
            <span className={`text-sm font-semibold px-2 py-1 rounded ${getUsageColor(propertyUsage)}`}>
              {propertyCount} / {limits.properties}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(propertyUsage)}`}
              style={{ width: `${Math.min(100, propertyUsage)}%` }}
            ></div>
          </div>
          {propertyUsage >= 90 && user.plan === 'free' && (
            <p className="text-xs text-red-600 mt-1">
              ⚠️ Almost at limit! Upgrade to add more properties.
            </p>
          )}
        </div>

        {/* Rooms Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <Bed className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Rooms</span>
            </div>
            <span className={`text-sm font-semibold px-2 py-1 rounded ${getUsageColor(roomUsage)}`}>
              {roomCount} / {limits.rooms}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getProgressColor(roomUsage)}`}
              style={{ width: `${Math.min(100, roomUsage)}%` }}
            ></div>
          </div>
          {roomUsage >= 90 && user.plan === 'free' && (
            <p className="text-xs text-red-600 mt-1">
              ⚠️ Almost at limit! Upgrade to add more rooms.
            </p>
          )}
        </div>

        {/* Invoices Usage */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <FileText className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Invoices Generated</span>
            </div>
            <span className={`text-sm font-semibold px-2 py-1 rounded ${getUsageColor(invoiceUsage)}`}>
              {invoiceCount} / {limits.invoices === Infinity ? '∞' : limits.invoices}
            </span>
          </div>
          {limits.invoices !== Infinity && (
            <>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${getProgressColor(invoiceUsage)}`}
                  style={{ width: `${Math.min(100, invoiceUsage)}%` }}
                ></div>
              </div>
              {invoiceUsage >= 90 && user.plan === 'free' && (
                <p className="text-xs text-red-600 mt-1">
                  ⚠️ Almost at limit! Upgrade for unlimited invoices.
                </p>
              )}
            </>
          )}
          {limits.invoices === Infinity && (
            <div className="flex items-center space-x-2 text-green-600 mt-1">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs font-medium">Unlimited invoices available</span>
            </div>
          )}
        </div>
      </div>

      {user.plan === 'free' && (propertyUsage >= 70 || roomUsage >= 70 || invoiceUsage >= 70) && (
        <div className="mt-6 p-4 bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg border border-primary-200">
          <div className="flex items-start space-x-3">
            <Crown className="w-5 h-5 text-primary-600 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-primary-900">Upgrade to Premium</p>
              <p className="text-xs text-primary-700 mt-1">
                Get 3 properties, 12 rooms, and unlimited invoices for just ₹299/month
              </p>
              <Link
                to="/premium"
                className="inline-block mt-2 text-xs font-medium text-primary-600 hover:text-primary-700 underline"
              >
                Learn more →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
