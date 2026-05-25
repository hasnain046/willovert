import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Search, Download, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService, dashboardService } from '../../services';
import type { Booking } from '../../types';
import { Button } from '../../components/ui/Button';
import { Badge, EmptyState, SkeletonCard, Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Input';
import { formatDate, formatDateTime, downloadBlob } from '../../utils';

const STATUS_OPTIONS = [
  { value: 'Confirmed', label: 'Confirmed' }, { value: 'Pending', label: 'Pending' },
  { value: 'Cancelled', label: 'Cancelled' }, { value: 'Completed', label: 'Completed' },
  { value: 'NoShow', label: 'No Show' },
];
const PAYMENT_OPTIONS = [
  { value: 'Unpaid', label: 'Unpaid' }, { value: 'Paid', label: 'Paid' }, { value: 'Refunded', label: 'Refunded' },
];

export const ManageBookingsPage = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [newPayment, setNewPayment] = useState('');
  const [updating, setUpdating] = useState(false);
  const [exporting, setExporting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await bookingService.getAll();
      if (res.data.success) setBookings(res.data.data);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleUpdateStatus = async () => {
    if (!selectedBooking || !newStatus) return;
    setUpdating(true);
    try {
      const res = await bookingService.updateStatus(selectedBooking.id, { status: newStatus, paymentStatus: newPayment || undefined });
      if (res.data.success) { toast.success('Booking updated!'); setSelectedBooking(null); load(); }
      else toast.error(res.data.message);
    } catch { toast.error('Update failed'); }
    finally { setUpdating(false); }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await dashboardService.exportCsv();
      downloadBlob(res.data as Blob, `bookings_${new Date().toISOString().slice(0, 10)}.csv`);
      toast.success('CSV exported!');
    } catch { toast.error('Export failed'); }
    finally { setExporting(false); }
  };

  const filtered = bookings.filter(b => {
    const matchSearch = b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.bookingReference.toLowerCase().includes(search.toLowerCase()) ||
      b.offerTitle.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage Bookings</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">{bookings.length} total bookings</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={load}>Refresh</Button>
          <Button variant="outline" size="sm" icon={<Download className="w-4 h-4" />} loading={exporting} onClick={handleExport}>Export CSV</Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, ref, offer..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}</div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={<BookOpen className="w-8 h-8" />} title="No bookings found" />
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-700">
                {['Reference', 'Customer', 'Offer', 'Slot', 'People', 'Status', 'Payment', 'Date', 'Action'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filtered.map(b => (
                <tr key={b.id} className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-blue-600 dark:text-blue-400 font-semibold">{b.bookingReference}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-900 dark:text-white">{b.customerName}</div>
                    <div className="text-xs text-gray-500">{b.customerPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-700 dark:text-gray-300 max-w-[140px] truncate">{b.offerTitle}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap text-xs">{b.slotDate}<br />{b.slotStartTime}–{b.slotEndTime}</td>
                  <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">{b.peopleCount}</td>
                  <td className="px-4 py-3"><Badge status={b.status} /></td>
                  <td className="px-4 py-3"><Badge status={b.paymentStatus} /></td>
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{formatDate(b.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Button variant="outline" size="sm" onClick={() => { setSelectedBooking(b); setNewStatus(b.status); setNewPayment(b.paymentStatus); }}>
                      Update
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      <Modal isOpen={!!selectedBooking} onClose={() => setSelectedBooking(null)} title="Update Booking Status" size="sm">
        {selectedBooking && (
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
              <p className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400">{selectedBooking.bookingReference}</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{selectedBooking.customerName} · {selectedBooking.offerTitle}</p>
              <p className="text-xs text-gray-500 mt-0.5">{selectedBooking.slotDate} {selectedBooking.slotStartTime} · {selectedBooking.peopleCount} people</p>
            </div>
            <Select label="Booking Status" options={STATUS_OPTIONS} value={newStatus} onChange={e => setNewStatus(e.target.value)} />
            <Select label="Payment Status" options={PAYMENT_OPTIONS} value={newPayment} onChange={e => setNewPayment(e.target.value)} />
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => setSelectedBooking(null)} className="flex-1">Cancel</Button>
              <Button loading={updating} onClick={handleUpdateStatus} className="flex-1">Update</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
