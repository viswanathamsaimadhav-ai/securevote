import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Shield, Lock, Link2, Vote, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ElectionCard from '@/components/voting/ElectionCard';
import SecurityBadge from '@/components/voting/SecurityBadge';
import BlockchainVisual from '@/components/voting/BlockchainVisual';

export default function Home() {
  const { user } = useAuth();
  const [userVotes, setUserVotes] = useState([]);

  useEffect(() => {
    const loadVotes = async () => {
      if (!user) {
        setUserVotes([]);
        return;
      }
      const { data } = await supabase
        .from('votes')
        .select('election_id')
        .eq('voter_id', user.id);
      setUserVotes(Array.isArray(data) ? data : []);
    };
    loadVotes();
  }, [user]);

  const { data: elections = [] } = useQuery({
    queryKey: ['elections'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('elections')
        .select('*')
        .order('created_at', { ascending: false });
      if (error || !Array.isArray(data)) return [];
      return data;
    },
  });

  const safeElections = Array.isArray(elections) ? elections : [];

  const hasVotedIn = (electionId) => {
    return userVotes.some((v) => v.election_id === electionId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Ambient background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-center gap-3 flex-wrap">
              <SecurityBadge type="chain" text="Blockchain Secured" />
              <SecurityBadge type="lock" text="End-to-End Encrypted" />
              <SecurityBadge type="shield" text="Tamper Proof" />
            </div>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold">
              <span className="text-white">Secure </span>
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Digital Voting
              </span>
            </h1>

            <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
              Cast your vote with confidence. Every vote is encrypted, hashed, and secured on an immutable blockchain ledger.
            </p>

            <BlockchainVisual blocks={7} />

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              {user ? (
                <Link to={createPageUrl('Elections')}>
                  <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-blue-500/25">
                    <Vote className="w-5 h-5 mr-2" />
                    View Elections
                  </Button>
                </Link>
              ) : (
                <Link to="/login">
                  <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white px-8 py-6 text-lg rounded-xl shadow-lg shadow-blue-500/25">
                    <Shield className="w-5 h-5 mr-2" />
                    Get Started
                  </Button>
                </Link>
              )}
              <Link to={createPageUrl('VerifyVote')}>
                <Button
                  variant="outline"
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 px-8 py-6 text-lg rounded-xl"
                >
                  <Link2 className="w-5 h-5 mr-2" />
                  Verify a Vote
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-20 px-4 border-t border-slate-800/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Lock,
                title: 'One Vote Per Voter',
                description:
                  'Each authenticated voter can cast exactly one vote per election, preventing fraud.',
                gradient: 'from-blue-600 to-blue-800',
              },
              {
                icon: Link2,
                title: 'Blockchain Secured',
                description:
                  'Every vote receives a unique hash and is recorded on an immutable ledger.',
                gradient: 'from-cyan-600 to-cyan-800',
              },
              {
                icon: Shield,
                title: 'Fully Transparent',
                description:
                  'Verify your vote anytime using your unique vote hash. Complete audit trail.',
                gradient: 'from-violet-600 to-violet-800',
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative group p-8 rounded-2xl bg-slate-800/30 border border-slate-700/50 backdrop-blur-sm hover:border-blue-500/30 transition-all duration-300"
              >
                <div
                  className={`w-14 h-14 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg`}
                >
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Active Elections */}
      {safeElections.length > 0 && (
        <section className="relative py-20 px-4 border-t border-slate-800/50">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  Active Elections
                </h2>
                <p className="text-slate-400">
                  Cast your vote in ongoing elections
                </p>
              </div>
              <Link to={createPageUrl('Elections')}>
                <Button
                  variant="ghost"
                  className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10"
                >
                  View All
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {safeElections.slice(0, 3).map((election, i) => (
                <ElectionCard
                  key={election.id}
                  election={election}
                  hasVoted={hasVotedIn(election.id)}
                  index={i}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
