import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Bell, User, Phone, Mail, Users, CheckCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { waitlistService, bookingService } from '../../services';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Link } from 'react-router-dom';
import { Home, XCircle } from 'lucide-react';

// ─── Waitlist Page ────────────────────────────────────────────────────────────
const waitlistSchema = z.object({
  customerName: z.string().min(2, 'Name required'),
  phone: z.string().min(10, 'Valid phone required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  peopleCount: z.coerce.number().int().min(1),
});
type WaitlistForm = z.infer<typeof waitlistSchema>;

export const WaitlistPage = () => {
  const { slotId } = useParams<{ slotId: string }>();
  const navigate = useNavigate();
  const [done, setDone] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<WaitlistForm>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: { peopleCount: 1 },
  });

  const onSubmit = async (data: WaitlistForm) => {
    try {
      const res = await waitlistService.add({ slotId, ...data });
      if (res.data.success) { setDone(true); toast.success('Added to waitlist!'); }
      else toast.error(res.data.message);
    } catch { toast.error('Failed to join waitlist'); }
  };

  if (done) return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}
        className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
        <CheckCircle className="w-10 h-10 text-green-500" />
      </motion.div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">You're on the waitlist!</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-6">We'll notify you when a slot opens up.</p>
      <Link to="/"><Button variant="outline" icon={<Home className="w-4 h-4" />}>Back to Offers</Button></Link>
    </div>
  );

  return (
    <div className="max-w-md mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-orange-100 dark:bg-orange-900/30 mb-3">
            <Bell className="w-7 h-7 text-orange-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Join Waitlist</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">This slot is full. Join the waitlist to get notified.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Full Name *" icon={<User className="w-4 h-4" />} error={errors.customerName?.message} {...register('customerName')} />
          <Input label="Phone *" icon={<Phone className="w-4 h-4" />} error={errors.phone?.message} {...register('phone')} />
          <Input label="Email (optional)" type="email" icon={<Mail className="w-4 h-4" />} error={errors.email?.message} {...register('email')} />
          <Input label="People Count" type="number" min={1} icon={<Users className="w-4 h-4" />} error={errors.peopleCount?.message} {...register('peopleCount')} />
          <Button type="submit" loading={isSubmitting} className="w-full" icon={<Bell className="w-4 h-4" />}>Join Waitlist</Button>
        </form>
      </motion.div>
    </div>
  );
};

// ─── Customer Cancellation Page ───────────────────────────────────────────────
export const CancellationPage = () => {
  const { token } = useParams<{ token: string }>();
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleCancel = async () => {
    if (!token) return;
    setStatus('loading');
    try {
      const res = await bookingService.cancelByToken(token);
      if (res.data.success) { setStatus('success'); setMessage(res.data.message); }
      else { setStatus('error'); setMessage(res.data.message); }
    } catch { setStatus('error'); setMessage('Cancellation failed. The link may be invalid or expired.'); }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-8">
        {status === 'success' ? (
          <>
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Booking Cancelled</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">{message}</p>
            <Link to="/"><Button variant="outline" icon={<Home className="w-4 h-4" />}>Browse Offers</Button></Link>
          </>
        ) : status === 'error' ? (
          <>
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Cancellation Failed</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">{message}</p>
            <Link to="/"><Button variant="outline" icon={<Home className="w-4 h-4" />}>Go Home</Button></Link>
          </>
        ) : (
          <>
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Cancel Your Booking</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Are you sure you want to cancel this booking? This action cannot be undone.</p>
            <div className="flex gap-3">
              <Link to="/" className="flex-1"><Button variant="ghost" className="w-full">Keep Booking</Button></Link>
              <Button variant="danger" loading={status === 'loading'} onClick={handleCancel} className="flex-1">Yes, Cancel</Button>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

// ─── 404 Page ─────────────────────────────────────────────────────────────────
export const NotFoundPage = () => (
  <div className="max-w-md mx-auto px-4 py-20 text-center">
    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring' }}>
      <div className="text-8xl mb-6">🔍</div>
      <h1 className="text-6xl font-extrabold text-gray-900 dark:text-white mb-2">404</h1>
      <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-3">Page Not Found</h2>
      <p className="text-gray-500 dark:text-gray-400 mb-8">The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/"><Button size="lg" icon={<Home className="w-5 h-5" />}>Back to Home</Button></Link>
    </motion.div>
  </div>
);
