import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { User, Phone, Mail, Users, MessageSquare, Tag, ArrowLeft, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { offerService, slotService, bookingService, couponService } from '../../services';
import type { Offer, OfferSlot } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { formatCurrency, formatDate } from '../../utils';

const schema = z.object({
  customerName: z.string().min(2, 'Name required'),
  customerPhone: z.string().min(10, 'Valid phone required'),
  customerEmail: z.string().email('Invalid email').optional().or(z.literal('')),
  peopleCount: z.coerce.number().int().min(1, 'At least 1 person'),
  specialNote: z.string().optional(),
  couponCode: z.string().optional(),
});
type FormData = z.infer<typeof schema>;

export const BookingFormPage = () => {
  const { offerId } = useParams<{ offerId: string }>();
  const [searchParams] = useSearchParams();
  const slotId = searchParams.get('slot') ?? '';
  const navigate = useNavigate();

  const [offer, setOffer] = useState<Offer | null>(null);
  const [slot, setSlot] = useState<OfferSlot | null>(null);
  const [loading, setLoading] = useState(true);
  const [couponResult, setCouponResult] = useState<{ isValid: boolean; message: string; discountAmount: number; finalAmount: number } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { peopleCount: 1 },
  });

  const couponCode = watch('couponCode');

  useEffect(() => {
    if (!offerId || !slotId) { navigate('/'); return; }
    const load = async () => {
      setLoading(true);
      try {
        const [offRes, slotRes] = await Promise.all([offerService.getById(offerId), slotService.getByOffer(offerId)]);
        if (offRes.data.success) setOffer(offRes.data.data);
        if (slotRes.data.success) {
          const found = slotRes.data.data.find(s => s.id === slotId);
          setSlot(found ?? null);
        }
      } catch { navigate('/'); }
      finally { setLoading(false); }
    };
    load();
  }, [offerId, slotId, navigate]);

  const handleValidateCoupon = async () => {
    if (!couponCode || !offer) return;
    setValidatingCoupon(true);
    try {
      const res = await couponService.validate(couponCode, offer.offerPrice);
      if (res.data.success) setCouponResult(res.data.data);
    } catch { toast.error('Coupon validation failed'); }
    finally { setValidatingCoupon(false); }
  };

  const onSubmit = async (data: FormData) => {
    if (!offerId || !slotId) return;
    try {
      const res = await bookingService.create({
        offerId, slotId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail || undefined,
        peopleCount: data.peopleCount,
        specialNote: data.specialNote || undefined,
        couponCode: data.couponCode || undefined,
      });
      if (res.data.success) {
        toast.success('Booking confirmed!');
        navigate(`/booking-confirmation/${res.data.data.id}`);
      } else {
        toast.error(res.data.message);
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Booking failed';
      toast.error(msg);
    }
  };

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-8 text-center text-gray-500">Loading...</div>;
  if (!offer || !slot) return <div className="max-w-2xl mx-auto px-4 py-8 text-center text-gray-500">Offer or slot not found.</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        {/* Offer Summary */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-5 text-white">
          <h2 className="font-bold text-lg mb-1">{offer.title}</h2>
          <p className="text-blue-100 text-sm mb-3">{offer.businessName} · {offer.businessCity}</p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-2xl font-extrabold">{formatCurrency(offer.offerPrice)}</p>
              <p className="text-blue-200 text-xs line-through">{formatCurrency(offer.originalPrice)}</p>
            </div>
            <div className="bg-white/20 rounded-xl px-3 py-2 text-sm">
              <p className="font-semibold">{slot.slotDate}</p>
              <p className="text-blue-100 text-xs">{slot.startTime} – {slot.endTime}</p>
              <p className="text-green-300 text-xs">{slot.availableCount} seats left</p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-5">Your Details</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name *" placeholder="Enter your full name" icon={<User className="w-4 h-4" />}
              error={errors.customerName?.message} {...register('customerName')} />
            <Input label="Phone Number *" placeholder="10-digit mobile number" icon={<Phone className="w-4 h-4" />}
              error={errors.customerPhone?.message} {...register('customerPhone')} />
            <Input label="Email (optional)" type="email" placeholder="your@email.com" icon={<Mail className="w-4 h-4" />}
              error={errors.customerEmail?.message} {...register('customerEmail')} />
            <Input label="Number of People *" type="number" min={1} max={slot.availableCount}
              icon={<Users className="w-4 h-4" />} error={errors.peopleCount?.message} {...register('peopleCount')} />
            <Textarea label="Special Note (optional)" placeholder="Any special requests or notes..." {...register('specialNote')} />

            {/* Coupon */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Coupon Code (optional)</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input placeholder="e.g. SAVE20" {...register('couponCode')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <Button type="button" variant="outline" size="sm" loading={validatingCoupon} onClick={handleValidateCoupon}>Apply</Button>
              </div>
              {couponResult && (
                <div className={`mt-2 p-3 rounded-xl text-sm flex items-center gap-2 ${couponResult.isValid ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'}`}>
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{couponResult.message}</span>
                  {couponResult.isValid && <span className="ml-auto font-bold">-{formatCurrency(couponResult.discountAmount)}</span>}
                </div>
              )}
            </div>

            {/* Price Summary */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Offer Price</span><span>{formatCurrency(offer.offerPrice)}</span>
              </div>
              {couponResult?.isValid && (
                <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
                  <span>Coupon Discount</span><span>-{formatCurrency(couponResult.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-gray-900 dark:text-white border-t border-gray-200 dark:border-gray-700 pt-2">
                <span>Total</span>
                <span>{formatCurrency(couponResult?.isValid ? couponResult.finalAmount : offer.offerPrice)}</span>
              </div>
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full" size="lg">
              Confirm Booking
            </Button>
            <p className="text-xs text-center text-gray-400">By booking, you agree to the terms and conditions of this offer.</p>
          </form>
        </div>
      </motion.div>
    </div>
  );
};
