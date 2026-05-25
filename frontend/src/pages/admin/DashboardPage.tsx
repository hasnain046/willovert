import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Tag, CheckCircle, BookOpen, Calendar, Users, TrendingUp, Download, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services';
import type { DashboardSummary, Booking } from '../../types';
import { StatCard } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { SkeletonCard } from '../../components/ui/Modal';
import { formatDate, downloadBlob } from '../../utils';

const PIE_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export const DashboardPage = () => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await dashboardService.getSummary();
      if (res.data.success) setData(res.data.data);
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await dashboardService.exportCsv();
      downloadBlob(res.data as Blob, `bookings_${new Date().toISOString().slice(0, 10)}.csv`);
      toast.success('CSV exported successfully!');
    } catch { toast.error('Export failed'); }
    finally { setExporting(false); }
  };

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );

  if (!data) return null;

  const stats = [
    { title: 'Total Offers', value: data.totalOffers, icon: <Tag className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-blue-500 to-blue-700' },
    { title: 'Active Offers', value: data.activeOffers, icon: <CheckCircle className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-green-500 to-emerald-700' },
    { title: 'Total Bookings', value: data.totalBookings, icon: <BookOpen className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-purple-500 to-purple-700' },
    { title: "Today's Bookings", value: data.todaysBookings, icon: <Calendar className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-orange-500 to-orange-700' },
    { title: 'Total Capacity', value: data.totalCapacity, icon: <Users className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-cyan-500 to-cyan-700' },
    { title: 'Booked Seats', value: data.bookedSeats, icon: <CheckCircle className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-pink-500 to-pink-700' },
    { title: 'Available Seats', value: data.availableSeats, icon: <Tag className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-teal-500 to-teal-700' },
    { title: 'Conversion Rate', value: `${data.conversionRate}%`, icon: <TrendingUp className="w-5 h-5" />, gradient: 'bg-gradient-to-br from-indigo-500 to-indigo-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Welcome back! Here's what's happening.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={load}>Refresh</Button>
          <Button variant="outline" size="sm" icon={<Download className="w-4 h-4" />} loading={exporting} onClick={handleExport}>Export CSV</Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Trends */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Booking Trends (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data.bookingTrends}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} fill="url(#colorCount)" name="Bookings" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Offer Performance */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Offer Performance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.offerPerformance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="offerTitle" type="category" tick={{ fontSize: 10 }} width={100} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="bookings" fill="#8b5cf6" radius={[0, 6, 6, 0]} name="Bookings" />
              <Bar dataKey="capacity" fill="#e5e7eb" radius={[0, 6, 6, 0]} name="Capacity" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Slot Utilization Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Slot Utilization</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={[{ name: 'Booked', value: data.bookedSeats }, { name: 'Available', value: data.availableSeats }]}
                cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                <Cell fill="#3b82f6" />
                <Cell fill="#e5e7eb" />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Bookings */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Recent Bookings</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  {['Customer', 'Offer', 'Slot Time', 'People', 'Status', 'Action'].map(h => (
                    <th key={h} className="pb-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {data.recentBookings.map((b: Booking) => (
                  <tr key={b.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="py-3 font-medium text-gray-900 dark:text-white">{b.customerName}</td>
                    <td className="py-3 text-gray-600 dark:text-gray-400 max-w-[120px] truncate">{b.offerTitle}</td>
                    <td className="py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">{b.slotDate} {b.slotStartTime}</td>
                    <td className="py-3 text-center text-gray-700 dark:text-gray-300">{b.peopleCount}</td>
                    <td className="py-3"><Badge status={b.status} /></td>
                    <td className="py-3">
                      <a href={`/admin/bookings`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium">View</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.recentBookings.length === 0 && (
              <p className="text-center text-gray-400 py-8 text-sm">No bookings yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
