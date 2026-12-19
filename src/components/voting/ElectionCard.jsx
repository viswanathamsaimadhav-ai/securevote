import { motion } from 'framer-motion';
import { Calendar, Users, Clock, ChevronRight, Lock, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';

export default function ElectionCard({ election, hasVoted, index = 0 }) {
  const statusColors = {
    upcoming: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    active: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    closed: 'bg-slate-500/20 text-slate-300 border-slate-500/30'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 backdrop-blur-xl hover:border-blue-500/50 transition-all duration-500"
    >
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <Badge className={`${statusColors[election.status]} border`}>
            {election.status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-2 animate-pulse" />}
            {election.status?.charAt(0).toUpperCase() + election.status?.slice(1)}
          </Badge>
          {hasVoted && (
            <div className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-xs font-medium">Voted</span>
            </div>
          )}
        </div>

        <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-blue-300 transition-colors">
          {election.title}
        </h3>
        
        <p className="text-slate-400 text-sm line-clamp-2 mb-4">
          {election.description || 'Cast your vote in this election'}
        </p>

        <div className="flex flex-wrap gap-4 text-sm text-slate-400 mb-6">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span>{format(new Date(election.start_date), 'MMM d, yyyy')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>{election.total_votes || 0} votes</span>
          </div>
        </div>

        <Link to={createPageUrl('Vote') + `?election_id=${election.id}`}>
          <Button 
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white border-0 group/btn"
            disabled={election.status === 'closed'}
          >
            {election.status === 'closed' ? (
              <>
                <Lock className="w-4 h-4 mr-2" />
                Voting Closed
              </>
            ) : hasVoted ? (
              <>
                View Results
                <ChevronRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            ) : (
              <>
                Cast Your Vote
                <ChevronRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </>
            )}
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}