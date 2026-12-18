import { motion } from 'framer-motion';
import { Shield, Copy, CheckCircle2, Link2, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { format } from 'date-fns';
import BlockchainVisual from './BlockchainVisual';

export default function VoteReceipt({ vote, candidate, election }) {
  const copyHash = () => {
    navigator.clipboard.writeText(vote.vote_hash);
    toast.success('Vote hash copied to clipboard');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-lg mx-auto"
    >
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/50 backdrop-blur-xl">
        {/* Success header */}
        <div className="relative p-8 text-center border-b border-slate-700/50">
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-600/10 to-transparent" />
          
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="relative w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30"
          >
            <CheckCircle2 className="w-10 h-10 text-white" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-white mb-2">Vote Secured!</h2>
          <p className="text-slate-400">Your vote has been encrypted and recorded</p>
        </div>

        {/* Blockchain visualization */}
        <div className="px-8 py-4 border-b border-slate-700/50 bg-slate-800/30">
          <BlockchainVisual blocks={5} />
          <p className="text-center text-xs text-slate-500 mt-2">
            Block #{vote.block_number} • Secured on chain
          </p>
        </div>

        {/* Vote details */}
        <div className="p-8 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Election</p>
            <p className="text-white font-medium">{election?.title}</p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Your Vote</p>
            <p className="text-blue-300 font-semibold text-lg">{candidate?.name}</p>
            {candidate?.party && (
              <p className="text-slate-400 text-sm">{candidate.party}</p>
            )}
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Vote Hash</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-cyan-400 text-sm font-mono truncate">
                {vote.vote_hash}
              </code>
              <Button
                variant="outline"
                size="icon"
                onClick={copyHash}
                className="shrink-0 border-slate-700 hover:bg-slate-800"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-slate-400">
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              <span>{format(new Date(vote.timestamp || vote.created_date), 'PPpp')}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-700/50">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <Shield className="w-5 h-5 text-blue-400 shrink-0" />
              <p className="text-sm text-blue-300">
                Save your vote hash to verify your vote anytime
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}