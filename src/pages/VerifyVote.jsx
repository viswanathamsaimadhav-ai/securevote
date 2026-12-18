import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Search, Shield, CheckCircle2, XCircle, ArrowLeft, Loader2, Link2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import SecurityBadge from '@/components/voting/SecurityBadge';
import BlockchainVisual from '@/components/voting/BlockchainVisual';

export default function VerifyVote() {
  const [voteHash, setVoteHash] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const handleVerify = async () => {
    if (!voteHash.trim()) return;

    setIsSearching(true);
    setSearchResult(null);
    setNotFound(false);

    // Simulate blockchain lookup
    await new Promise(resolve => setTimeout(resolve, 1500));

    const votes = await base44.entities.Vote.filter({ vote_hash: voteHash.trim() });
    
    if (votes.length > 0) {
      const vote = votes[0];
      // Get election and candidate info
      const elections = await base44.entities.Election.filter({ id: vote.election_id });
      const candidates = await base44.entities.Candidate.filter({ id: vote.candidate_id });
      
      setSearchResult({
        vote,
        election: elections[0],
        candidate: candidates[0]
      });
    } else {
      setNotFound(true);
    }

    setIsSearching(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-2xl mx-auto px-4 py-12">
        {/* Back button */}
        <Link to={createPageUrl('Home')}>
          <Button variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-800 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-4">
            <SecurityBadge type="chain" text="Blockchain Verification" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Verify Your Vote
          </h1>
          <p className="text-slate-400 text-lg">
            Enter your vote hash to verify it was recorded correctly
          </p>
        </motion.div>

        {/* Search form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-800/30 border border-slate-700/50 rounded-2xl backdrop-blur-sm p-8 mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Link2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <Input
                placeholder="Enter vote hash (0x...)"
                value={voteHash}
                onChange={(e) => setVoteHash(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                className="pl-12 h-12 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500 font-mono text-sm"
              />
            </div>
            <Button
              onClick={handleVerify}
              disabled={isSearching || !voteHash.trim()}
              className="h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8"
            >
              {isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 mr-2" />
                  Verify
                </>
              )}
            </Button>
          </div>
        </motion.div>

        {/* Blockchain animation during search */}
        {isSearching && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8"
          >
            <BlockchainVisual blocks={7} />
            <p className="text-center text-sm text-slate-400 mt-4">
              Searching blockchain records...
            </p>
          </motion.div>
        )}

        {/* Search result */}
        {searchResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-emerald-900/20 to-slate-800/30 border border-emerald-500/30 rounded-2xl backdrop-blur-sm overflow-hidden"
          >
            <div className="p-6 border-b border-slate-700/50 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" }}
                className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center"
              >
                <CheckCircle2 className="w-8 h-8 text-white" />
              </motion.div>
              <h2 className="text-2xl font-bold text-white mb-2">Vote Verified!</h2>
              <p className="text-emerald-400">This vote exists on the blockchain</p>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Election</p>
                <p className="text-white font-medium">{searchResult.election?.title}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Vote Cast For</p>
                <p className="text-blue-300 font-semibold text-lg">{searchResult.candidate?.name}</p>
                {searchResult.candidate?.party && (
                  <p className="text-slate-400 text-sm">{searchResult.candidate.party}</p>
                )}
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Block Number</p>
                <p className="text-cyan-400 font-mono">#{searchResult.vote.block_number}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">Timestamp</p>
                <p className="text-white">
                  {format(new Date(searchResult.vote.timestamp || searchResult.vote.created_date), 'PPpp')}
                </p>
              </div>

              <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <Shield className="w-5 h-5 text-emerald-400 shrink-0" />
                <p className="text-sm text-emerald-300">
                  Vote is cryptographically secured and immutable
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Not found */}
        {notFound && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-800/30 border border-red-500/30 rounded-2xl backdrop-blur-sm p-8 text-center"
          >
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
              <XCircle className="w-8 h-8 text-red-400" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Vote Not Found</h2>
            <p className="text-slate-400 mb-6">
              No vote with this hash exists on the blockchain. Please check the hash and try again.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setVoteHash('');
                setNotFound(false);
              }}
              className="border-slate-700 text-slate-300 hover:bg-slate-800"
            >
              Try Again
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}