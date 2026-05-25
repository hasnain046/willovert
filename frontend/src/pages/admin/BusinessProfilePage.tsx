import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Building2, Plus, Pencil } from 'lucide-react';
import toast from 'react-hot-toast';
import { businessService } from '../../services';
import type { Business } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Modal, Badge, EmptyState, SkeletonCard } from '../../components/ui/Modal';

const BIZ_TYPES = ['Restaurant','Gym','Salon','Clinic','Coaching','Turf','Other'].map(v => ({ value: v, label: v }));

const schema = z.object({
  name: z.string().min(2, 'Name required'),
  businessType: z.string().min(1, 'Type required'),
  ownerName: z.string().min(2, 'Owner name required'),
  phone: z.string().min(10, 'Valid phone required'),
  email: z.string().email('Valid email required'),
  address: z.string().min(5, 'Address required'),
  city: z.string().min(2, 'City required'),
  logoUrl: z.string().optional(),
  openingTime: z.string().min(1, 'Opening time required'),
  closingTime: z.string().min(1, 'Closing time required'),
});
type FormData = z.infer<typeof schema>;

const BIZ_ICONS: Record<string, string> = { Restaurant:'🍽️', Gym:'💪', Salon:'✂️', Clinic:'🏥', Coaching:'📚', Turf:'⚽', Other:'🏢' };

export const BusinessProfilePage = () => {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Business | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { businessType: 'Gym', openingTime: '09:00', closingTime: '21:00' },
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await businessService.getAll();
      if (res.data.success) setBusinesses(res.data.data);
    } catch { toast.error('Failed to load businesses'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); reset({ businessType: 'Gym', openingTime: '09:00', closingTime: '21:00' }); setModalOpen(true); };
  const openEdit = (b: Business) => {
    setEditing(b);
    reset({ name: b.name, businessType: b.businessType, ownerName: b.ownerName, phone: b.phone, email: b.email, address: b.address, city: b.city, logoUrl: b.logoUrl ?? '', openingTime: b.openingTime, closingTime: b.closingTime });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editing) {
        const res = await businessService.update(editing.id, data as Partial<Business>);
        if (res.data.success) { toast.success('Business updated!'); setModalOpen(false); load(); }
        else toast.error(res.data.message);
      } else {
        const res = await businessService.create(data as Partial<Business>);
        if (res.data.success) { toast.success('Business created!'); setModalOpen(false); load(); }
        else toast.error(res.data.message);
      }
    } catch { toast.error('Operation failed'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Business Profile</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{businesses.length} businesses registered</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Add Business</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : businesses.length === 0 ? (
        <EmptyState icon={<Building2 className="w-8 h-8" />} title="No businesses yet" description="Add your first business to start creating offers." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {businesses.map((b, i) => (
            <motion.div key={b.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center text-2xl flex-shrink-0">
                  {BIZ_ICONS[b.businessType] ?? '🏢'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">{b.name}</h3>
                    <Badge status={b.businessType} />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{b.ownerName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{b.address}, {b.city}</p>
                  <div className="flex gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                    <span>📞 {b.phone}</span>
                    <span>🕐 {b.openingTime}–{b.closingTime}</span>
                  </div>
                </div>
                <Button variant="ghost" size="sm" icon={<Pencil className="w-3.5 h-3.5" />} onClick={() => openEdit(b)}>Edit</Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Business' : 'Add Business'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Business Name" placeholder="e.g. FitZone Gym" error={errors.name?.message} {...register('name')} />
            <Select label="Business Type" options={BIZ_TYPES} error={errors.businessType?.message} {...register('businessType')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Owner Name" placeholder="Full name" error={errors.ownerName?.message} {...register('ownerName')} />
            <Input label="Phone" placeholder="10-digit number" error={errors.phone?.message} {...register('phone')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Email" type="email" placeholder="business@email.com" error={errors.email?.message} {...register('email')} />
            <Input label="City" placeholder="e.g. Bangalore" error={errors.city?.message} {...register('city')} />
          </div>
          <Input label="Address" placeholder="Full address" error={errors.address?.message} {...register('address')} />
          <Input label="Logo URL (optional)" placeholder="https://..." {...register('logoUrl')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Opening Time" type="time" error={errors.openingTime?.message} {...register('openingTime')} />
            <Input label="Closing Time" type="time" error={errors.closingTime?.message} {...register('closingTime')} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={isSubmitting} className="flex-1">{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
