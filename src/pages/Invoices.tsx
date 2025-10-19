import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { invoicesAPI } from '../services/api';
import type { Invoice } from '../types';
import { FileText, Calendar, User, IndianRupee, Loader2, Eye } from 'lucide-react';
import { format } from 'date-fns';

export default function Invoices() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      const response = await invoicesAPI.getAll();
      // Sort by invoice date, newest first
      const sortedInvoices = response.data.sort((a, b) => 
        new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime()
      );
      setInvoices(sortedInvoices);
    } catch (err) {
      setError('Failed to load invoices. Please try again later.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'partial':
        return 'bg-yellow-100 text-yellow-800';
      case 'unpaid':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Paid';
      case 'partial':
        return 'Partially Paid';
      case 'unpaid':
        return 'Unpaid';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileText className="w-8 h-8 text-primary-600" />
            <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
          </div>
        </div>
        <p className="text-gray-600 mt-2">View all generated invoices</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <div className="text-sm text-gray-600">Total Invoices</div>
          <div className="text-2xl font-bold text-gray-900">{invoices.length}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-600">Paid</div>
          <div className="text-2xl font-bold text-green-600">
            {invoices.filter(i => i.status === 'paid').length}
          </div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-600">Partially Paid</div>
          <div className="text-2xl font-bold text-yellow-600">
            {invoices.filter(i => i.status === 'partial').length}
          </div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-600">Unpaid</div>
          <div className="text-2xl font-bold text-red-600">
            {invoices.filter(i => i.status === 'unpaid').length}
          </div>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Invoices Yet</h3>
          <p className="text-gray-600 mb-6">Generate invoices from your bookings</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => (
            <div key={invoice.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                {/* Left Section - Invoice Details */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-1">
                        Invoice #{invoice.invoiceNumber}
                      </h3>
                      <p className="text-gray-600">
                        {invoice.booking?.property?.name} - {invoice.booking?.room?.roomName}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(invoice.status)}`}>
                      {getStatusLabel(invoice.status)}
                    </span>
                  </div>

                  {/* Guest & Date Info */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2 text-sm">
                      <User className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-600">Guest:</span>
                      <span className="font-medium">{invoice.booking?.guest.name}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-600">Invoice Date:</span>
                      <span className="font-medium">
                        {format(new Date(invoice.invoiceDate), 'MMM dd, yyyy')}
                      </span>
                    </div>
                  </div>

                  {/* Stay Dates */}
                  <div className="mt-3 text-sm text-gray-600">
                    <span>Stay: </span>
                    <span className="font-medium">
                      {format(new Date(invoice.booking?.checkIn || ''), 'MMM dd')} - {' '}
                      {format(new Date(invoice.booking?.checkOut || ''), 'MMM dd, yyyy')}
                    </span>
                  </div>
                </div>

                {/* Right Section - Payment Info */}
                <div className="lg:w-80 space-y-4">
                  <div className="bg-primary-50 rounded-lg p-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal:</span>
                        <span className="font-semibold">₹{invoice.subtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tax:</span>
                        <span className="font-semibold">₹{invoice.tax.toLocaleString()}</span>
                      </div>
                      {invoice.discount > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Discount:</span>
                          <span className="font-semibold text-green-600">-₹{invoice.discount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-primary-200">
                        <span className="font-medium">Total:</span>
                        <span className="font-bold text-lg">₹{invoice.total.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Paid:</span>
                        <span className="font-semibold text-green-600">₹{invoice.paidAmount.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-primary-200">
                        <span className="font-medium text-red-600">Balance:</span>
                        <span className="font-bold text-lg text-red-600">₹{invoice.balanceAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* View Invoice Button */}
                  <button
                    onClick={() => navigate(`/bookings/${invoice.bookingId}/invoice`)}
                    className="w-full btn-primary flex items-center justify-center space-x-2"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View Invoice</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
