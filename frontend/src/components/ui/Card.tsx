import { motion } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
}

export const Card = ({ children, className = '', hover = false, glass = false }: CardProps) => {
  const base = 'rounded-2xl border transition-all duration-300';
  const glassStyle = glass
    ? 'bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border-white/20 dark:border-gray-700/50'
    : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700';
  const hoverStyle = hover ? 'hover:shadow-xl hover:-translate-y-1 cursor-pointer' : 'shadow-sm';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`${base} ${glassStyle} ${hoverStyle} ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  gradient: string;
  subtitle?: string;
}

export const StatCard = ({ title, value, icon, gradient, subtitle }: StatCardProps) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.3 }}
    className={`relative overflow-hidden rounded-2xl p-6 text-white ${gradient} shadow-lg`}
  >
    <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
    <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full bg-white/10 translate-y-6 -translate-x-6" />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-white/20 rounded-xl">{icon}</div>
      </div>
      <p className="text-white/80 text-sm font-medium">{title}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
      {subtitle && <p className="text-white/70 text-xs mt-1">{subtitle}</p>}
    </div>
  </motion.div>
);
