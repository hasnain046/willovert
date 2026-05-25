import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Tag, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { offerService, businessService } from '../../services';
import type { Offer, Business } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Modal, Badge, EmptyState, SkeletonCard } from '../../components/ui/Modal';
import { formatCurrency, formatDate } from '../../utils';

const schema = z.object({
  businessId: z.string().min(1, 'Business is required'),
  title: z.string().min(3, 'Title required'),
  description: z.string().min(10, 'Description required'),
  category: z.string().min(2, 'Category required'),
  originalPrice: z.coerce.number().positive('Must be positive'),
  offerPrice: z.coerce.number().positive('Must be positive'),
  startDate: z.string().min(1, 'Start date required'),
  endDate: z.string().min(1, 'End date required'),
  startTime: z.string().min(1, 'Start time required'),
  endTime: z.string().min(1, 'End time required'),
  totalCapacity: z.coerce.number().int().positive('Must be positive'),
  maxBookingPerCustomer: z.coerce.number().int().positive('Must be positive'),
  termsAndConditions: z.string().optional(),
  status: z.string(),
}).refine(d => d.offerPrice < d.originalPrice, { message: 'Offer price must be less than original price', path: ['offerPrice'] });

type FormData = z.infer<typeof schema>;

const STATUS_OPTIONS = [
  { value: 'Draft', label: 'Draft' }, { value: 'Active', label: 'Active' },
  { value: 'Paused', label: 'Paused' }, { value: 'Cancelled', label: 'Cancelled' },
];

export const ManageOffersPage = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Draft', maxBookingPerCustomer: 1, totalCapacity: 10 },
  });

  const load = async () => {
    setLoading(true);
    try {
      const [offRes, bizRes] = await Promise.all([offerService.getAll(), businessService.getAll()]);
      if (offRes.data.success) setOffers(offRes.data.data);
      if (bizRes.data.success) setBusinesses(bizRes.data.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); reset({ status: 'Draft', maxBookingPerCustomer: 1, totalCapacity: 10 }); setModalOpen(true); };
  const openEdit = (o: Offer) => {
    setEditing(o);
    reset({
      businessId: o.businessId, title: o.title, description: o.description, category: o.category,
      originalPrice: o.originalPrice, offerPrice: o.offerPrice,
      startDate: o.startDate.slice(0, 10), endDate: o.endDate.slice(0, 10),
      startTime: o.startTime, endTime: o.endTime,
      totalCapacity: o.totalCapacity, maxBookingPerCustomer: o.maxBookingPerCustomer,
      termsAndConditions: o.termsAndConditions ?? '', status: o.status,
    });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const payload = { ...data, startDate: new Date(data.startDate).toISOString(), endDate: new Date(data.endDate).toISOString() };
      if (editing) {
        const res = await offerService.update(editing.id, payload as Partial<Offer>);
        if (res.data.success) { toast.success('Offer updated!'); setModalOpen(false); load(); }
        else toast.error(res.data.message);
      } else {
        const res = await offerService.create(payload as Partial<Offer>);
        if (res.data.success) { toast.success('Offer created!'); setModalOpen(false); load(); }
        else toast.error(res.data.message);
      }
    } catch { toast.error('Operation failed'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this offer?')) return;
    setDeleting(id);
    try {
      const res = await offerService.delete(id);
      if (res.data.success) { toast.success('Offer deleted'); load(); }
      else toast.error(res.data.message);
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(null); }
  };

  const filtered = offers.filter(o =>
    o.title.toLowerCase().includes(search.toLowerCase()) ||
    o.businessName.toLowerCase().includes(search.toLowerCase())
  );

  const bizOptions = [{ value: '', label: 'Select Business' }, ...businesses.map(b => ({ value: b.id, label: b.name }))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Offers</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{offers.length} total offers</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Create Offer</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search offers..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<Tag className="w-8 h-8" />} title="No offers found" description="Create your first offer to get started." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((offer, i) => (
            <motion.div key={offer.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-lg transition-all duration-300">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 dark:text-white truncate">{offer.title}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{offer.businessName} · {offer.businessType}</p>
                </div>
                <Badge status={offer.status} />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-3">{offer.description}</p>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-xl font-bold text-blue-600 dark:text-blue-400">{formatCurrency(offer.offerPrice)}</span>
                <span className="text-sm text-gray-400 line-through">{formatCurrency(offer.originalPrice)}</span>
                <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full">
                  {offer.discountPercentage}% OFF
                </span>
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                <span>{formatDate(offer.startDate)} → {formatDate(offer.endDate)}</span>
                <span className="ml-2">· {offer.availableSlots}/{offer.totalSlots} slots</span>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" icon={<Pencil className="w-3.5 h-3.5" />} onClick={() => openEdit(offer)} className="flex-1">Edit</Button>
                <Button variant="danger" size="sm" icon={<Trash2 className="w-3.5 h-3.5" />}
                  loading={deleting === offer.id} onClick={() => handleDelete(offer.id)} className="flex-1">Delete</Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Offer' : 'Create New Offer'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select label="Business" options={bizOptions} error={errors.businessId?.message} {...register('businessId')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Offer Title" placeholder="e.g. Afternoon Gym Session" error={errors.title?.message} {...register('title')} />
            <Input label="Category" placeholder="e.g. Fitness, Food" error={errors.category?.message} {...register('category')} />
          </div>
          <Textarea label="Description" placeholder="Describe the offer..." error={errors.description?.message} {...register('description')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Original Price (₹)" type="number" error={errors.originalPrice?.message} {...register('originalPrice')} />
            <Input label="Offer Price (₹)" type="number" error={errors.offerPrice?.message} {...register('offerPrice')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" error={errors.startDate?.message} {...register('startDate')} />
            <Input label="End Date" type="date" error={errors.endDate?.message} {...register('endDate')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Time" type="time" error={errors.startTime?.message} {...register('startTime')} />
            <Input label="End Time" type="time" error={errors.endTime?.message} {...register('endTime')} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Input label="Total Capacity" type="number" error={errors.totalCapacity?.message} {...register('totalCapacity')} />
            <Input label="Max Per Customer" type="number" error={errors.maxBookingPerCustomer?.message} {...register('maxBookingPerCustomer')} />
            <Select label="Status" options={STATUS_OPTIONS} error={errors.status?.message} {...register('status')} />
          </div>
          <Textarea label="Terms & Conditions (optional)" placeholder="Enter terms..." {...register('termsAndConditions')} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={isSubmitting} className="flex-1">{editing ? 'Update Offer' : 'Create Offer'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
