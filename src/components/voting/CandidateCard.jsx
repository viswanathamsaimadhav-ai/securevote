import { motion } from 'framer-motion';
import { Check, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CandidateCard({ candidate, isSelected, onSelect, disabled, index = 0 }) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      onClick={() => !disabled && onSelect(candidate)}
      disabled={disabled}
      className={cn(
        "relative w-full p-6 rounded-2xl border-2 transition-all duration-300 text-left group",
        isSelected 
          ? "bg-gradient-to-br from-blue-600/20 to-cyan-500/20 border-blue-500 shadow-lg shadow-blue-500/20" 
          : "bg-slate-800/50 border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/80",
        disabled && !isSelected && "opacity-50 cursor-not-allowed"
      )}
    >
      {/* Selection indicator */}
      <div className={cn(
        "absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
        isSelected 
          ? "bg-blue-500 border-blue-500" 
          : "border-slate-500 group-hover:border-slate-400"
      )}>
        {isSelected && <Check className="w-4 h-4 text-white" />}
      </div>

      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className={cn(
          "w-16 h-16 rounded-xl flex items-center justify-center overflow-hidden",
          "bg-gradient-to-br from-slate-700 to-slate-800 border border-slate-600"
        )}>
          {candidate.image_url ? (
            <img 
              src={candidate.image_url} 
              alt={candidate.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-8 h-8 text-slate-400" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "text-lg font-semibold transition-colors",
            isSelected ? "text-blue-300" : "text-white group-hover:text-blue-300"
          )}>
            {candidate.name}
          </h3>
          {candidate.party && (
            <p className="text-sm text-slate-400 mt-0.5">{candidate.party}</p>
          )}
          {candidate.bio && (
            <p className="text-sm text-slate-500 mt-2 line-clamp-2">{candidate.bio}</p>
          )}
        </div>
      </div>

      {/* Glow effect when selected */}
      {isSelected && (
        <motion.div
          layoutId="selection-glow"
          className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-blue-600/20 to-cyan-500/20 blur-xl"
        />
      )}
    </motion.button>
  );
}