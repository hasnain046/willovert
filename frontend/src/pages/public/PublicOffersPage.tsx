import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, MapPin, Tag, Zap, X } from 'lucide-react';
import { offerService } from '../../services';
import type { Offer } from '../../types';
import { CountdownTimer } from '../../components/ui/CountdownTimer';
import { SkeletonCard } from '../../components/ui/Modal';
import { formatCurrency, businessTypeIcons } from '../../utils';
import { Button } from '../../components/ui/Button';

const BUSINESS_TYPES = ['Restaurant','Gym','Salon','Clinic','Coaching','Turf','Other'];
const CATEGORIES = ['Fitness','Food','Beauty','Health','Education','Sports','Entertainment'];

export const PublicOffersPage = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: '', businessType: '', category: '', minPrice: '', maxPrice: '', availableOnly: false,
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | boolean> = {};
      if (filters.businessType) params.businessType = filters.businessType;
      if (filters.category) params.category = filters.category;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.availableOnly) params.availableOnly = true;
      const res = await offerService.getAll(params);
      if (res.data.success) {
        const active = res.data.data.filter(o =>
          o.status === 'Active' && new Date(o.endDate) >= new Date()
        );
        setOffers(active);
      }
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, [filters.businessType, filters.category, filters.minPrice, filters.maxPrice, filters.availableOnly]);

  useEffect(() => { load(); }, [load]);

  const filtered = offers.filter(o =>
    !filters.search || o.title.toLowerCase().includes(filters.search.toLowerCase()) ||
    o.businessName.toLowerCase().includes(filters.search.toLowerCase())
  );

  const clearFilters = () => setFilters({ search: '', businessType: '', category: '', minPrice: '', maxPrice: '', availableOnly: false });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-semibold mb-4">
          <Zap className="w-4 h-4" /> Limited Time Offers
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white mb-3">
          Grab Discounted <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Slots</span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
          Book unused time slots at gyms, restaurants, salons & more — at unbeatable prices.
        </p>
      </motion.div>

      {/* Search + Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            placeholder="Search offers, businesses..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm" />
        </div>
        <Button variant="outline" icon={<SlidersHorizontal className="w-4 h-4" />} onClick={() => setShowFilters(!showFilters)}>
          Filters {(filters.businessType || filters.category || filters.minPrice || filters.availableOnly) && <span className="ml-1 w-2 h-2 bg-blue-600 rounded-full inline-block" />}
        </Button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Filter Offers</h3>
            <button onClick={clearFilters} className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              <X className="w-3 h-3" /> Clear all
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Business Type</label>
              <select value={filters.businessType} onChange={e => setFilters(f => ({ ...f, businessType: e.target.value }))}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100">
                <option value="">All Types</option>
                {BUSINESS_TYPES.map(t => <option key={t} value={t}>{businessTypeIcons[t]} {t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Category</label>
              <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
                className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100">
                <option value="">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Min Price (₹)</label>
              <input type="number" value={filters.minPrice} onChange={e => setFilters(f => ({ ...f, minPrice: e.target.value }))}
                placeholder="0" className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5 block">Max Price (₹)</label>
              <input type="number" value={filters.maxPrice} onChange={e => setFilters(f => ({ ...f, maxPrice: e.target.value }))}
                placeholder="9999" className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100" />
            </div>
          </div>
          <label className="flex items-center gap-2 mt-4 cursor-pointer">
            <input type="checkbox" checked={filters.availableOnly} onChange={e => setFilters(f => ({ ...f, availableOnly: e.target.checked }))}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500" />
            <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">Show available slots only</span>
          </label>
        </motion.div>
      )}

      {/* Results count */}
      {!loading && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{filtered.length} offer{filtered.length !== 1 ? 's' : ''} found</p>
      )}

      {/* Offer Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300">No offers found</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Try adjusting your filters</p>
          <Button variant="outline" className="mt-4" onClick={clearFilters}>Clear Filters</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((offer, i) => (
            <motion.div key={offer.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group">
              {/* Gradient Header */}
              <div className="h-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500" />
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{businessTypeIcons[offer.businessType] ?? '🏢'}</span>
                    <div>
                      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{offer.businessName}</p>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <MapPin className="w-3 h-3" />{offer.businessCity}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded-full">
                    {offer.discountPercentage}% OFF
                  </span>
                </div>

                <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                  {offer.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">{offer.description}</p>

                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl font-extrabold text-blue-600 dark:text-blue-400">{formatCurrency(offer.offerPrice)}</span>
                  <span className="text-sm text-gray-400 line-through">{formatCurrency(offer.originalPrice)}</span>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <Tag className="w-3.5 h-3.5" />
                    <span>{offer.availableSlots} slot{offer.availableSlots !== 1 ? 's' : ''} available</span>
                  </div>
                  <CountdownTimer endDate={offer.endDate} />
                </div>

                <Link to={`/offers/${offer.id}`}>
                  <Button className="w-full" size="sm"
                    variant={offer.availableSlots > 0 ? 'primary' : 'ghost'}
                    disabled={offer.availableSlots === 0}>
                    {offer.availableSlots > 0 ? 'Book Now' : 'Join Waitlist'}
                  </Button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
