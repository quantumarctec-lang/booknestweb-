import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingsAPI, invoicesAPI } from '../services/api';
import type { Booking, Invoice as InvoiceType } from '../types';
import { FileText, Download, Share2, MessageCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function Invoice() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [invoice, setInvoice] = useState<InvoiceType | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [taxRate, setTaxRate] = useState(12); // Default 12%

  useEffect(() => {
    // Load tax rate from settings
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setTaxRate(settings.taxRate || 12);
    }

    if (id) {
      loadData(id);
    }
  }, [id]);

  const loadData = async (bookingId: string) => {
    try {
      const bookingRes = await bookingsAPI.getById(bookingId);
      setBooking(bookingRes.data);

      // Check if invoice already exists
      const invoiceRes = await invoicesAPI.getByBooking(bookingId);
      if (invoiceRes.data) {
        setInvoice(invoiceRes.data);
      }
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvoice = async () => {
    if (!id) return;
    setGenerating(true);

    try {
      const response = await invoicesAPI.generate(id);
      setInvoice(response.data);
    } catch (err) {
      alert('Failed to generate invoice');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const generatePDF = async (): Promise<Blob | null> => {
    const invoiceElement = document.getElementById('invoice-container');
    if (!invoiceElement) return null;

    try {
      // Capture the invoice as canvas
      const canvas = await html2canvas(invoiceElement, {
        scale: 2,
        useCORS: true,
        logging: false,
        windowWidth: invoiceElement.scrollWidth,
        windowHeight: invoiceElement.scrollHeight,
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      
      // Calculate dimensions to fit A4
      const pdfWidth = 210; // A4 width in mm
      const pdfHeight = 297; // A4 height in mm
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // If content is taller than A4, scale it down
      let finalWidth = imgWidth;
      let finalHeight = imgHeight;
      
      if (imgHeight > pdfHeight) {
        finalHeight = pdfHeight;
        finalWidth = (canvas.width * finalHeight) / canvas.height;
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Center the image if it's smaller than page width
      const xOffset = (pdfWidth - finalWidth) / 2;
      
      pdf.addImage(imgData, 'PNG', xOffset, 0, finalWidth, finalHeight);
      
      return pdf.output('blob');
    } catch (err) {
      console.error('Error generating PDF:', err);
      return null;
    }
  };

  const handleDownloadPDF = async () => {
    const pdfBlob = await generatePDF();
    if (!pdfBlob) {
      alert('Failed to generate PDF');
      return;
    }

    // Download the PDF
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${invoice?.invoiceNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSharePDF = async () => {
    const pdfBlob = await generatePDF();
    if (!pdfBlob) {
      alert('Failed to generate PDF');
      return;
    }

    const file = new File([pdfBlob], `Invoice_${invoice?.invoiceNumber}.pdf`, {
      type: 'application/pdf',
    });

    try {
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Invoice ${invoice?.invoiceNumber}`,
          text: `Invoice for ${booking?.guest.name}`,
          files: [file],
        });
      } else {
        // Fallback: Download the PDF
        handleDownloadPDF();
        alert('PDF downloaded! You can now share it manually.');
      }
    } catch (err) {
      console.error('Error sharing PDF:', err);
    }
  };

  const handleShareWhatsApp = async () => {
    const pdfBlob = await generatePDF();
    if (!pdfBlob) {
      alert('Failed to generate PDF');
      return;
    }

    const file = new File([pdfBlob], `Invoice_${invoice?.invoiceNumber}.pdf`, {
      type: 'application/pdf',
    });

    try {
      // Try to share via Web Share API (works on mobile)
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Invoice ${invoice?.invoiceNumber}`,
          files: [file],
        });
      } else {
        // Fallback: Download and show WhatsApp message
        await handleDownloadPDF();
        const message = `Invoice ${invoice?.invoiceNumber}%0A${booking?.property?.name}%0AGuest: ${booking?.guest.name}%0ATotal: ₹${invoice?.total.toLocaleString()}%0ABalance: ₹${invoice?.balanceAmount.toLocaleString()}`;
        const whatsappUrl = `https://wa.me/?text=${message}`;
        window.open(whatsappUrl, '_blank');
        alert('PDF downloaded! Please attach it manually in WhatsApp.');
      }
    } catch (err) {
      console.error('Error sharing to WhatsApp:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="card text-center">
          <p className="text-red-600">Booking not found</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="card text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Invoice Generated</h3>
          <p className="text-gray-600 mb-6">Generate an invoice for this booking</p>
          <button
            onClick={handleGenerateInvoice}
            disabled={generating}
            className="btn-primary inline-flex items-center space-x-2"
          >
            {generating && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{generating ? 'Generating...' : 'Generate Invoice'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Action Buttons - Hidden in print */}
      <div className="mb-6 print:hidden">
        <button
          onClick={() => navigate('/bookings')}
          className="text-primary-600 hover:text-primary-700 mb-4 inline-block"
        >
          ← Back to Bookings
        </button>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button 
            onClick={handleDownloadPDF} 
            className="btn-primary flex items-center justify-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
          
          <button 
            onClick={handleShareWhatsApp} 
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </button>
          
          <button 
            onClick={handleSharePDF} 
            className="btn-secondary flex items-center justify-center space-x-2"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Invoice</span>
          </button>
        </div>
      </div>

      {/* Invoice */}
      <div id="invoice-container" className="card print:shadow-none print:p-4">
        {/* Header */}
        <div className="border-b pb-3 mb-3">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-primary-600 mb-1">INVOICE</h1>
              <p className="text-sm text-gray-600">Invoice #: {invoice.invoiceNumber}</p>
              <p className="text-sm text-gray-600">Date: {format(new Date(invoice.invoiceDate), 'MMM dd, yyyy')}</p>
            </div>
            <div className="text-right">
              <h2 className="text-lg font-bold text-gray-900">{booking.property?.name}</h2>
              <p className="text-xs text-gray-600">{booking.property?.address}</p>
              <p className="text-xs text-gray-600">
                {booking.property?.city}, {booking.property?.state} - {booking.property?.pincode}
              </p>
              <p className="text-xs text-gray-600 mt-1">Ph: {booking.property?.phone}</p>
              <p className="text-xs text-gray-600">{booking.property?.email}</p>
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="mb-3">
          <h3 className="font-semibold text-sm text-gray-900 mb-1">Bill To:</h3>
          <p className="text-sm text-gray-800 font-medium">{booking.guest.name}</p>
          <p className="text-xs text-gray-600">{booking.guest.address}</p>
          <p className="text-xs text-gray-600">Ph: {booking.guest.phone} | {booking.guest.email}</p>
        </div>

        {/* Booking Details */}
        <div className="mb-3">
          <h3 className="font-semibold text-sm text-gray-900 mb-1">Booking Details:</h3>
          <div className="bg-gray-50 rounded p-2">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="text-gray-600">Room:</span>
                <span className="ml-1 font-medium">{booking.room?.roomName} ({booking.room?.roomNumber})</span>
              </div>
              <div>
                <span className="text-gray-600">Type:</span>
                <span className="ml-1 font-medium">{booking.room?.roomType}</span>
              </div>
              <div>
                <span className="text-gray-600">Nights:</span>
                <span className="ml-1 font-medium">{booking.totalNights}</span>
              </div>
              <div>
                <span className="text-gray-600">Check-in:</span>
                <span className="ml-1 font-medium">{format(new Date(booking.checkIn), 'dd/MM/yyyy')}</span>
              </div>
              <div>
                <span className="text-gray-600">Check-out:</span>
                <span className="ml-1 font-medium">{format(new Date(booking.checkOut), 'dd/MM/yyyy')}</span>
              </div>
              <div>
                <span className="text-gray-600">Guests:</span>
                <span className="ml-1 font-medium">{booking.adults}A, {booking.children}C</span>
              </div>
            </div>
          </div>
        </div>

        {/* Invoice Table */}
        <div className="mb-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left py-1 text-gray-700 text-xs">Description</th>
                <th className="text-right py-1 text-gray-700 text-xs">Nights</th>
                <th className="text-right py-1 text-gray-700 text-xs">Rate</th>
                <th className="text-right py-1 text-gray-700 text-xs">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="py-2">
                  <p className="font-medium text-sm">{booking.room?.roomName}</p>
                  <p className="text-xs text-gray-600">Room accommodation</p>
                </td>
                <td className="text-right py-2">{booking.totalNights}</td>
                <td className="text-right py-2">₹{booking.pricePerNight.toLocaleString()}</td>
                <td className="text-right py-2">₹{invoice.subtotal.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-3">
          <div className="w-56 text-sm">
            <div className="flex justify-between py-1">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">₹{invoice.subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-gray-600">Tax ({taxRate}%):</span>
              <span className="font-medium">₹{invoice.tax.toLocaleString()}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between py-1">
                <span className="text-gray-600">Discount:</span>
                <span className="font-medium text-green-600">-₹{invoice.discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between py-2 border-t-2 border-gray-300">
              <span className="font-bold">Total:</span>
              <span className="font-bold">₹{invoice.total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-1 bg-green-50 px-2 rounded text-xs">
              <span className="text-gray-600">Paid:</span>
              <span className="font-semibold text-green-600">₹{invoice.paidAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between py-2 bg-primary-50 px-2 rounded mt-1">
              <span className="font-bold text-sm">Balance Due:</span>
              <span className="font-bold text-primary-600">₹{invoice.balanceAmount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Payment Status */}
        <div className="border-t pt-3">
          <div className="flex items-center justify-between text-xs">
            <div>
              <p className="text-gray-600">Status:</p>
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                invoice.status === 'paid' ? 'bg-green-100 text-green-800' :
                invoice.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {invoice.status === 'paid' ? 'Fully Paid' : invoice.status === 'partial' ? 'Partially Paid' : 'Unpaid'}
              </span>
            </div>
            <div className="text-right">
              <p className="text-gray-600">Due Date:</p>
              <p className="font-medium">{format(new Date(invoice.dueDate), 'dd/MM/yyyy')}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t mt-3 pt-2 text-center text-xs text-gray-600">
          <p>Thank you for choosing {booking.property?.name}!</p>
          <p className="mt-1">Contact: {booking.property?.phone} | {booking.property?.email}</p>
        </div>
      </div>
    </div>
  );
}
