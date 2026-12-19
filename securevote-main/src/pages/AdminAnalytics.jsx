import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Download, Loader2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SecurityBadge from '@/components/voting/SecurityBadge';
import TurnoutChart from '@/components/analytics/TurnoutChart';
import PerformanceMetrics from '@/components/analytics/PerformanceMetrics';
import TrendAnalysis from '@/components/analytics/TrendAnalysis';
import ReportGenerator from '@/components/analytics/ReportGenerator';

export default function AdminAnalytics() {
  const [user, setUser] = useState(null);
  const [selectedElection, setSelectedElection] = useState('all');

  useEffect(() => {
    const loadUser = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        base44.auth.redirectToLogin();
        return;
      }
      const me = await base44.auth.me();
      if (me.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(me);
    };
    loadUser();
  }, []);

  const { data: elections = [], isLoading: loadingElections } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  const { data: votes = [], isLoading: loadingVotes } = useQuery({
    queryKey: ['votes', selectedElection],
    queryFn: () => base44.entities.Vote.list('-created_date')
  });

  const { data: candidates = [], isLoading: loadingCandidates } = useQuery({
    queryKey: ['candidates'],
    queryFn: () => base44.entities.Candidate.list()
  });

  const filteredVotes = selectedElection === 'all' 
    ? votes 
    : votes.filter(v => v.election_id === selectedElection);

  const filteredElection = selectedElection === 'all' 
    ? null 
    : elections.find(e => e.id === selectedElection);

  const isLoading = loadingElections || loadingVotes || loadingCandidates;

  // Calculate overall stats
  const totalVotes = filteredVotes.length;
  const uniqueVoters = new Set(filteredVotes.map(v => v.voter_email)).size;
  const activeElections = elections.filter(e => e.status === 'active').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-3">
            <SecurityBadge type="shield" text="Admin Analytics" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Analytics Dashboard</h1>
              <p className="text-slate-400">Comprehensive election insights and trends</p>
            </div>
            <ReportGenerator 
              elections={elections}
              votes={filteredVotes}
              candidates={candidates}
              selectedElection={filteredElection}
            />
          </div>
        </motion.div>

        {/* Election Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Select value={selectedElection} onValueChange={setSelectedElection}>
            <SelectTrigger className="w-64 bg-slate-800/50 border-slate-700 text-white">
              <Calendar className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Select election" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              <SelectItem value="all">All Elections</SelectItem>
              {elections.map(election => (
                <SelectItem key={election.id} value={election.id}>
                  {election.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-400">Total Votes</CardTitle>
                    <BarChart3 className="w-4 h-4 text-blue-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{totalVotes}</div>
                    <p className="text-xs text-slate-500 mt-1">Across all selected elections</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-400">Unique Voters</CardTitle>
                    <Users className="w-4 h-4 text-cyan-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{uniqueVoters}</div>
                    <p className="text-xs text-slate-500 mt-1">Registered participants</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-slate-400">Active Elections</CardTitle>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{activeElections}</div>
                    <p className="text-xs text-slate-500 mt-1">Currently running</p>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Turnout Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <TurnoutChart votes={filteredVotes} elections={elections} />
            </motion.div>

            {/* Performance Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <PerformanceMetrics 
                votes={filteredVotes} 
                candidates={candidates}
                selectedElection={selectedElection}
              />
            </motion.div>

            {/* Trend Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
            >
              <TrendAnalysis 
                votes={filteredVotes} 
                elections={elections}
                candidates={candidates}
              />
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}