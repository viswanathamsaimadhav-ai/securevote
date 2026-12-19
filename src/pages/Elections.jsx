import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Vote, Search, Filter, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ElectionCard from '@/components/voting/ElectionCard';
import SecurityBadge from '@/components/voting/SecurityBadge';

export default function Elections() {
  const [user, setUser] = useState(null);
  const [userVotes, setUserVotes] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadUser = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const me = await base44.auth.me();
        setUser(me);
        const votes = await base44.entities.Vote.filter({ voter_email: me.email });
        setUserVotes(votes);
      }
    };
    loadUser();
  }, []);

  const { data: elections = [], isLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  const hasVotedIn = (electionId) => {
    return userVotes.some(v => v.election_id === electionId);
  };

  const filteredElections = elections.filter(election => {
    const matchesSearch = election.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || election.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-4">
            <SecurityBadge type="shield" text="All Elections Secured" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Elections
          </h1>
          <p className="text-slate-400 text-lg">
            Browse and vote in available elections
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-4 mb-8"
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <Input
              placeholder="Search elections..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 focus:border-blue-500"
            />
          </div>
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="bg-slate-800/50 border border-slate-700">
              <TabsTrigger value="all" className="data-[state=active]:bg-blue-600">All</TabsTrigger>
              <TabsTrigger value="active" className="data-[state=active]:bg-blue-600">Active</TabsTrigger>
              <TabsTrigger value="upcoming" className="data-[state=active]:bg-blue-600">Upcoming</TabsTrigger>
              <TabsTrigger value="closed" className="data-[state=active]:bg-blue-600">Closed</TabsTrigger>
            </TabsList>
          </Tabs>
        </motion.div>

        {/* Elections Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 rounded-2xl bg-slate-800/50 animate-pulse" />
            ))}
          </div>
        ) : filteredElections.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Vote className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Elections Found</h3>
            <p className="text-slate-400">
              {search ? 'Try adjusting your search' : 'Check back later for new elections'}
            </p>
          </motion.div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredElections.map((election, i) => (
              <ElectionCard
                key={election.id}
                election={election}
                hasVoted={hasVotedIn(election.id)}
                index={i}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}