import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pencil, Trash2, Calendar } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { slotService, offerService } from '../../services';
import type { OfferSlot, Offer } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input, Select } from '../../components/ui/Input';
import { Modal, Badge, EmptyState, SkeletonCard } from '../../components/ui/Modal';
import { Table } from '../../components/ui/Table';

const schema = z.object({
  offerId: z.string().min(1, 'Offer required'),
  slotDate: z.string().min(1, 'Date required'),
  startTime: z.string().min(1, 'Start time required'),
  endTime: z.string().min(1, 'End time required'),
  capacity: z.coerce.number().int().positive('Must be positive'),
  status: z.string(),
});
type FormData = z.infer<typeof schema>;

const SLOT_STATUS_OPTIONS = [
  { value: 'Available', label: 'Available' }, { value: 'Closed', label: 'Closed' },
  { value: 'Cancelled', label: 'Cancelled' },
];

export const SlotManagementPage = () => {
  const [slots, setSlots] = useState<OfferSlot[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<OfferSlot | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Available', capacity: 10 },
  });

  const load = async () => {
    setLoading(true);
    try {
      const [slotRes, offRes] = await Promise.all([slotService.getAll(), offerService.getAll()]);
      if (slotRes.data.success) setSlots(slotRes.data.data);
      if (offRes.data.success) setOffers(offRes.data.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); reset({ status: 'Available', capacity: 10 }); setModalOpen(true); };
  const openEdit = (s: OfferSlot) => {
    setEditing(s);
    reset({ offerId: s.offerId, slotDate: s.slotDate, startTime: s.startTime, endTime: s.endTime, capacity: s.capacity, status: s.status });
    setModalOpen(true);
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editing) {
        const res = await slotService.update(editing.id, data as Partial<OfferSlot>);
        if (res.data.success) { toast.success('Slot updated!'); setModalOpen(false); load(); }
        else toast.error(res.data.message);
      } else {
        const res = await slotService.create(data as Partial<OfferSlot>);
        if (res.data.success) { toast.success('Slot created!'); setModalOpen(false); load(); }
        else toast.error(res.data.message);
      }
    } catch { toast.error('Operation failed'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this slot?')) return;
    setDeleting(id);
    try {
      const res = await slotService.delete(id);
      if (res.data.success) { toast.success('Slot deleted'); load(); }
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(null); }
  };

  const offerOptions = [{ value: '', label: 'Select Offer' }, ...offers.map(o => ({ value: o.id, label: o.title }))];

  const columns = [
    { key: 'offerTitle', header: 'Offer' },
    { key: 'slotDate', header: 'Date' },
    { key: 'time', header: 'Time', render: (s: OfferSlot) => `${s.startTime} - ${s.endTime}` },
    { key: 'capacity', header: 'Capacity', render: (s: OfferSlot) => (
      <span>{s.bookedCount}/{s.capacity} <span className="text-gray-400 text-xs">({s.availableCount} left)</span></span>
    )},
    { key: 'status', header: 'Status', render: (s: OfferSlot) => <Badge status={s.status} /> },
    { key: 'actions', header: 'Actions', render: (s: OfferSlot) => (
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" icon={<Pencil className="w-3.5 h-3.5" />} onClick={() => openEdit(s)}>Edit</Button>
        <Button variant="danger" size="sm" icon={<Trash2 className="w-3.5 h-3.5" />} loading={deleting === s.id} onClick={() => handleDelete(s.id)}>Del</Button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Slot Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{slots.length} total slots</p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openCreate}>Add Slot</Button>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : slots.length === 0 ? (
        <EmptyState icon={<Calendar className="w-8 h-8" />} title="No slots found" description="Create slots for your offers." />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Table columns={columns} data={slots} keyExtractor={s => s.id} />
        </motion.div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Slot' : 'Create New Slot'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select label="Offer" options={offerOptions} error={errors.offerId?.message} {...register('offerId')} />
          <Input label="Slot Date" type="date" error={errors.slotDate?.message} {...register('slotDate')} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Time" type="time" error={errors.startTime?.message} {...register('startTime')} />
            <Input label="End Time" type="time" error={errors.endTime?.message} {...register('endTime')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Capacity" type="number" error={errors.capacity?.message} {...register('capacity')} />
            <Select label="Status" options={SLOT_STATUS_OPTIONS} error={errors.status?.message} {...register('status')} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={isSubmitting} className="flex-1">{editing ? 'Update Slot' : 'Create Slot'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
