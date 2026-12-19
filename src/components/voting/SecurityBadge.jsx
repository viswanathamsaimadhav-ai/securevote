import { Shield, Lock, Link2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SecurityBadge({ type = 'shield', text, className = '' }) {
  const icons = {
    shield: Shield,
    lock: Lock,
    chain: Link2
  };
  
  const Icon = icons[type] || Shield;
  
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-blue-600/20 to-cyan-500/20 border border-blue-500/30 backdrop-blur-sm ${className}`}
    >
      <Icon className="w-4 h-4 text-cyan-400" />
      <span className="text-xs font-medium text-cyan-300">{text}</span>
    </motion.div>
  );
}