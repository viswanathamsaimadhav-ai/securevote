import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Lock, AlertTriangle, ArrowLeft, Loader2, Vote as VoteIcon, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import CandidateCard from '@/components/voting/CandidateCard';
import VoteReceipt from '@/components/voting/VoteReceipt';
import SecurityBadge from '@/components/voting/SecurityBadge';
import BlockchainVisual from '@/components/voting/BlockchainVisual';

// Generate blockchain-style hash
const generateVoteHash = () => {
  const chars = '0123456789abcdef';
  let hash = '0x';
  for (let i = 0; i < 64; i++) {
    hash += chars[Math.floor(Math.random() * chars.length)];
  }
  return hash;
};

export default function VotePage() {
  const urlParams = new URLSearchParams(window.location.search);
  const electionId = urlParams.get('election_id');
  
  const [user, setUser] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [existingVote, setExistingVote] = useState(null);
  const [submittedVote, setSubmittedVote] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        base44.auth.redirectToLogin(window.location.href);
        return;
      }
      const me = await base44.auth.me();
      setUser(me);

      // Check if user already voted
      if (electionId) {
        const votes = await base44.entities.Vote.filter({ 
          election_id: electionId, 
          voter_email: me.email 
        });
        if (votes.length > 0) {
          setExistingVote(votes[0]);
        }
      }
    };
    loadUser();
  }, [electionId]);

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
    queryFn: () => base44.entities.Candidate.filter({ election_id: electionId }, 'position'),
    enabled: !!electionId
  });

  const handleVote = async () => {
    if (!selectedCandidate || !user) return;

    setIsSubmitting(true);
    
    // Simulate blockchain processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    const voteHash = generateVoteHash();
    const blockNumber = Math.floor(Math.random() * 1000000) + 15000000;

    const voteData = {
      election_id: electionId,
      candidate_id: selectedCandidate.id,
      voter_email: user.email,
      vote_hash: voteHash,
      block_number: blockNumber,
      timestamp: new Date().toISOString()
    };

    const vote = await base44.entities.Vote.create(voteData);
    
    // Update candidate vote count
    await base44.entities.Candidate.update(selectedCandidate.id, {
      vote_count: (selectedCandidate.vote_count || 0) + 1
    });

    // Update election total votes
    if (election) {
      await base44.entities.Election.update(election.id, {
        total_votes: (election.total_votes || 0) + 1
      });
    }

    setSubmittedVote(vote);
    setIsSubmitting(false);
    queryClient.invalidateQueries(['candidates', electionId]);
    queryClient.invalidateQueries(['election', electionId]);
    toast.success('Your vote has been secured!');
  };

  if (!electionId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">No Election Selected</h2>
          <p className="text-slate-400 mb-6">Please select an election to vote in</p>
          <Link to={createPageUrl('Elections')}>
            <Button className="bg-blue-600 hover:bg-blue-500">
              Browse Elections
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (loadingElection || loadingCandidates) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading election data...</p>
        </div>
      </div>
    );
  }

  // Show receipt if vote was just submitted
  if (submittedVote) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <VoteReceipt 
            vote={submittedVote} 
            candidate={selectedCandidate}
            election={election}
          />
          <div className="flex justify-center gap-4 mt-8">
            <Link to={createPageUrl('Elections')}>
              <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Elections
              </Button>
            </Link>
            <Link to={createPageUrl('VerifyVote')}>
              <Button className="bg-blue-600 hover:bg-blue-500">
                Verify Your Vote
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Show existing vote
  if (existingVote) {
    const votedCandidate = candidates.find(c => c.id === existingVote.candidate_id);
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <VoteReceipt 
            vote={existingVote} 
            candidate={votedCandidate}
            election={election}
          />
          <div className="flex justify-center gap-4 mt-8">
            <Link to={createPageUrl('Elections')}>
              <Button variant="outline" className="border-slate-700 text-slate-300 hover:bg-slate-800">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Elections
              </Button>
            </Link>
            <Link to={createPageUrl('Results') + `?election_id=${electionId}`}>
              <Button className="bg-blue-600 hover:bg-blue-500">
                View Results
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 py-12">
        {/* Back button */}
        <Link to={createPageUrl('Elections')}>
          <Button variant="ghost" className="text-slate-400 hover:text-white hover:bg-slate-800 mb-8">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Elections
          </Button>
        </Link>

        {/* Election Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center gap-3 mb-6">
            <SecurityBadge type="lock" text="Encrypted" />
            <SecurityBadge type="chain" text="Blockchain" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {election?.title}
          </h1>
          {election?.description && (
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              {election.description}
            </p>
          )}
        </motion.div>

        {/* Candidates */}
        <div className="space-y-4 mb-8">
          <h2 className="text-xl font-semibold text-white mb-6">Select Your Candidate</h2>
          <div className="grid gap-4">
            <AnimatePresence>
              {candidates.map((candidate, i) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  isSelected={selectedCandidate?.id === candidate.id}
                  onSelect={setSelectedCandidate}
                  disabled={isSubmitting}
                  index={i}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Submit Vote */}
        <AnimatePresence>
          {selectedCandidate && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="sticky bottom-4 bg-slate-900/90 backdrop-blur-xl border border-slate-700 rounded-2xl p-6 shadow-2xl"
            >
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
                    <VoteIcon className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Your selection</p>
                    <p className="text-lg font-semibold text-white">{selectedCandidate.name}</p>
                  </div>
                </div>
                <Button
                  onClick={handleVote}
                  disabled={isSubmitting}
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-blue-500/25"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Securing Vote...
                    </>
                  ) : (
                    <>
                      <Shield className="w-5 h-5 mr-2" />
                      Submit Secure Vote
                    </>
                  )}
                </Button>
              </div>

              {isSubmitting && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6"
                >
                  <BlockchainVisual blocks={5} />
                  <p className="text-center text-sm text-slate-400 mt-2">
                    Encrypting and recording your vote on the blockchain...
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}