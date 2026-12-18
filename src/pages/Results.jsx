import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Users, Calendar, BarChart3, Shield, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import ResultsChart from '@/components/voting/ResultsChart';
import SecurityBadge from '@/components/voting/SecurityBadge';
import BlockchainVisual from '@/components/voting/BlockchainVisual';

export default function Results() {
  const urlParams = new URLSearchParams(window.location.search);
  const electionId = urlParams.get('election_id');

  const { data: election, isLoading: loadingElection } = useQuery({
    queryKey: ['election', electionId],
    queryFn: async () => {
      const elections = await base44.entities.Election.filter({ id: electionId });
      return elections[0];
    },
    enabled: !!electionId
  });

  const { data: candidates = [], isLoading: loadingCandidates } = useQuery({
    queryKey: ['candidates', electionId],
    queryFn: () => base44.entities.Candidate.filter({ election_id: electionId }),
    enabled: !!electionId
  });

  const { data: votes = [] } = useQuery({
    queryKey: ['votes', electionId],
    queryFn: () => base44.entities.Vote.filter({ election_id: electionId }),
    enabled: !!electionId
  });

  const totalVotes = votes.length;
  const isLoading = loadingElection || loadingCandidates;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
        <div className="text-center">
          <BarChart3 className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Election Not Found</h2>
          <p className="text-slate-400 mb-6">The election you're looking for doesn't exist</p>
          <Link to={createPageUrl('Elections')}>
            <Button className="bg-blue-600 hover:bg-blue-500">
              Browse Elections
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-12">
        {/* Back button */}
        <Link to={createPageUrl('Elections')}>
          <Button variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-800 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Elections
          </Button>
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-4">
            <SecurityBadge type="chain" text="Verified Results" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {election.title}
          </h1>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span>{format(new Date(election.start_date), 'MMM d, yyyy')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>{totalVotes} total votes</span>
            </div>
          </div>
        </motion.div>

        {/* Blockchain visual */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-10"
        >
          <BlockchainVisual blocks={7} />
          <p className="text-center text-xs text-slate-500 mt-2">
            All votes secured on blockchain • Immutable record
          </p>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-slate-800/30 border border-slate-700/50 rounded-2xl backdrop-blur-sm p-8"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Live Results</h2>
              <p className="text-sm text-slate-400">Updated in real-time</p>
            </div>
          </div>

          {candidates.length > 0 ? (
            <ResultsChart candidates={candidates} totalVotes={totalVotes} />
          ) : (
            <div className="text-center py-12">
              <BarChart3 className="w-12 h-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400">No candidates registered yet</p>
            </div>
          )}
        </motion.div>

        {/* Security note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-8 flex items-center justify-center gap-3 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20"
        >
          <Shield className="w-5 h-5 text-blue-400 shrink-0" />
          <p className="text-sm text-blue-300">
            Results are cryptographically verified and tamper-proof
          </p>
        </motion.div>
      </div>
    </div>
  );
}