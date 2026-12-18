import { motion } from 'framer-motion';

export default function BlockchainVisual({ blocks = 5 }) {
  return (
    <div className="flex items-center justify-center gap-1 overflow-hidden py-4">
      {Array.from({ length: blocks }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="flex items-center"
        >
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 border border-blue-400/30 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          </div>
          {i < blocks - 1 && (
            <motion.div 
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.1 + 0.15 }}
              className="w-4 md:w-6 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 origin-left"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
}