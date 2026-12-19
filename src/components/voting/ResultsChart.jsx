import { motion } from 'framer-motion';
import { User } from 'lucide-react';

export default function ResultsChart({ candidates, totalVotes }) {
  const sortedCandidates = [...candidates].sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0));
  const maxVotes = Math.max(...candidates.map(c => c.vote_count || 0), 1);
  
  const colors = [
    'from-blue-500 to-cyan-500',
    'from-violet-500 to-purple-500',
    'from-emerald-500 to-teal-500',
    'from-amber-500 to-orange-500',
    'from-rose-500 to-pink-500',
  ];

  return (
    <div className="space-y-4">
      {sortedCandidates.map((candidate, index) => {
        const percentage = totalVotes > 0 ? ((candidate.vote_count || 0) / totalVotes) * 100 : 0;
        
        return (
          <motion.div
            key={candidate.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative"
          >
            <div className="flex items-center gap-4 mb-2">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
                {candidate.image_url ? (
                  <img src={candidate.image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-5 h-5 text-slate-400" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-white truncate">{candidate.name}</h4>
                  <span className="text-sm text-slate-400 ml-2">
                    {candidate.vote_count || 0} votes
                  </span>
                </div>
                {candidate.party && (
                  <p className="text-xs text-slate-500">{candidate.party}</p>
                )}
              </div>
              <div className="text-right min-w-[60px]">
                <span className={`text-lg font-bold bg-gradient-to-r ${colors[index % colors.length]} bg-clip-text text-transparent`}>
                  {percentage.toFixed(1)}%
                </span>
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ delay: index * 0.1 + 0.3, duration: 0.8, ease: "easeOut" }}
                className={`h-full rounded-full bg-gradient-to-r ${colors[index % colors.length]}`}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}