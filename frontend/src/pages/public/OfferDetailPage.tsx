import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, Users, Tag, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { offerService, slotService } from '../../services';
import type { Offer, OfferSlot } from '../../types';
import { Button } from '../../components/ui/Button';
import { Badge, SkeletonCard } from '../../components/ui/Modal';
import { CountdownTimer } from '../../components/ui/CountdownTimer';
import { formatCurrency, formatDate, businessTypeIcons } from '../../utils';

export const OfferDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [slots, setSlots] = useState<OfferSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      try {
        const [offRes, slotRes] = await Promise.all([offerService.getById(id), slotService.getByOffer(id)]);
        if (offRes.data.success) setOffer(offRes.data.data);
        if (slotRes.data.success) setSlots(slotRes.data.data.filter(s => s.status === 'Available' && s.availableCount > 0));
      } catch { navigate('/'); }
      finally { setLoading(false); }
    };
    load();
  }, [id, navigate]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>;
  if (!offer) return null;

  const isExpired = new Date(offer.endDate) < new Date();
  const isBookable = offer.status === 'Active' && !isExpired && slots.length > 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to offers
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{businessTypeIcons[offer.businessType] ?? '🏢'}</span>
                  <div>
                    <h2 className="font-bold text-gray-900 dark:text-white text-lg">{offer.businessName}</h2>
                    <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                      <MapPin className="w-3.5 h-3.5" />{offer.businessCity}
                    </div>
                  </div>
                </div>
                <Badge status={offer.status} />
              </div>

              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-2">{offer.title}</h1>
              <p className="text-gray-600 dark:text-gray-400 mb-4">{offer.description}</p>

              <div className="flex items-center gap-4 mb-4">
                <div>
                  <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">{formatCurrency(offer.offerPrice)}</span>
                  <span className="text-gray-400 line-through ml-2">{formatCurrency(offer.originalPrice)}</span>
                </div>
                <span className="text-sm font-bold text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-3 py-1 rounded-full">
                  {offer.discountPercentage}% OFF
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { icon: <Clock className="w-4 h-4" />, label: 'Valid Until', value: formatDate(offer.endDate) },
                  { icon: <Users className="w-4 h-4" />, label: 'Max/Customer', value: `${offer.maxBookingPerCustomer} person(s)` },
                  { icon: <Tag className="w-4 h-4" />, label: 'Category', value: offer.category },
                  { icon: <Clock className="w-4 h-4" />, label: 'Time', value: `${offer.startTime}–${offer.endTime}` },
                ].map(item => (
                  <div key={item.label} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 mb-1">{item.icon}<span className="text-xs">{item.label}</span></div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <CountdownTimer endDate={offer.endDate} />
                <span className="text-sm text-gray-500 dark:text-gray-400">{offer.availableSlots} available slot(s)</span>
              </div>
            </div>
          </motion.div>

          {/* Available Slots */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Available Slots</h3>
            {slots.length === 0 ? (
              <div className="text-center py-6">
                <AlertCircle className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                <p className="text-gray-500 dark:text-gray-400 text-sm">No available slots right now</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {slots.map(slot => (
                  <button key={slot.id} onClick={() => setSelectedSlot(slot.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all duration-200 ${selectedSlot === slot.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-gray-900 dark:text-white text-sm">{slot.slotDate}</span>
                      {selectedSlot === slot.id && <CheckCircle className="w-4 h-4 text-blue-500" />}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{slot.startTime} – {slot.endTime}</p>
                    <p className="text-xs font-medium text-green-600 dark:text-green-400 mt-1">{slot.availableCount} seats left</p>
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Terms */}
          {offer.termsAndConditions && (
            <div className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-200 dark:border-amber-700/50 p-5">
              <h3 className="font-bold text-amber-800 dark:text-amber-300 mb-2 text-sm">Terms & Conditions</h3>
              <p className="text-sm text-amber-700 dark:text-amber-400">{offer.termsAndConditions}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Book CTA */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sticky top-20">
            <div className="text-center mb-4">
              <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">{formatCurrency(offer.offerPrice)}</p>
              <p className="text-sm text-gray-400 line-through">{formatCurrency(offer.originalPrice)}</p>
            </div>

            {isBookable ? (
              <Button className="w-full mb-3" size="lg"
                disabled={!selectedSlot}
                onClick={() => navigate(`/book/${offer.id}?slot=${selectedSlot}`)}>
                {selectedSlot ? 'Book This Slot' : 'Select a Slot First'}
              </Button>
            ) : (
              <Button className="w-full mb-3" variant="secondary" size="lg"
                onClick={() => navigate(`/waitlist/${selectedSlot || slots[0]?.id || ''}`)}>
                Join Waitlist
              </Button>
            )}

            {!selectedSlot && isBookable && (
              <p className="text-xs text-center text-gray-400">← Select a slot from the list</p>
            )}
          </motion.div>

          {/* QR Code */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 text-center">
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wide">Share This Offer</p>
            <div className="flex justify-center">
              <QRCodeSVG value={window.location.href} size={120} className="rounded-xl" />
            </div>
            <p className="text-xs text-gray-400 mt-2">Scan to open on mobile</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
