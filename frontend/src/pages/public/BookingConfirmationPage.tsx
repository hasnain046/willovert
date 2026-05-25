import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, Clock, Users, Building2, Download, Home } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { bookingService } from '../../services';
import type { Booking } from '../../types';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Modal';
import { formatDate } from '../../utils';

export const BookingConfirmationPage = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    bookingService.getById(id).then(res => {
      if (res.data.success) setBooking(res.data.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh] text-gray-500">Loading...</div>;
  if (!booking) return <div className="text-center py-20 text-gray-500">Booking not found.</div>;

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', duration: 0.5 }}>
        {/* Success Header */}
        <div className="text-center mb-8">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </motion.div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Booking Confirmed!</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Your slot has been successfully booked.</p>
        </div>

        {/* Booking Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
          {/* Reference Banner */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 text-center">
            <p className="text-blue-100 text-xs font-semibold uppercase tracking-widest mb-1">Booking Reference</p>
            <p className="text-white text-2xl font-mono font-extrabold tracking-wider">{booking.bookingReference}</p>
          </div>

          <div className="p-6 space-y-4">
            {/* Details Grid */}
            {[
              { icon: <Building2 className="w-4 h-4" />, label: 'Business', value: booking.businessName },
              { icon: <CheckCircle className="w-4 h-4" />, label: 'Offer', value: booking.offerTitle },
              { icon: <Calendar className="w-4 h-4" />, label: 'Date', value: formatDate(booking.slotDate) },
              { icon: <Clock className="w-4 h-4" />, label: 'Time', value: `${booking.slotStartTime} – ${booking.slotEndTime}` },
              { icon: <Users className="w-4 h-4" />, label: 'Customer', value: booking.customerName },
              { icon: <Users className="w-4 h-4" />, label: 'People', value: `${booking.peopleCount} person(s)` },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 flex-shrink-0">
                  {item.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.label}</p>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.value}</p>
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
              <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
              <Badge status={booking.status} />
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center pt-4 border-t border-gray-100 dark:border-gray-800">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Show this QR at the venue</p>
              <QRCodeSVG value={booking.bookingReference} size={120} className="rounded-xl" />
            </div>

            {/* Cancellation Link */}
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3 text-center">
              <p className="text-xs text-amber-700 dark:text-amber-400">
                Need to cancel?{' '}
                <a href={`/cancel/${booking.cancellationToken}`} className="font-semibold underline">Click here to cancel</a>
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Link to="/" className="flex-1">
            <Button variant="outline" className="w-full" icon={<Home className="w-4 h-4" />}>Back to Offers</Button>
          </Link>
          <Button className="flex-1" icon={<Download className="w-4 h-4" />} onClick={() => window.print()}>
            Save / Print
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
