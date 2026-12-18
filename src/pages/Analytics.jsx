import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, Download, Loader2, Calendar } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SecurityBadge from '@/components/voting/SecurityBadge';
import TurnoutChart from '@/components/analytics/TurnoutChart';
import PerformanceMetrics from '@/components/analytics/PerformanceMetrics';
import TrendAnalysis from '@/components/analytics/TrendAnalysis';
import ReportGenerator from '@/components/analytics/ReportGenerator';

export default function Analytics() {
  const [user, setUser] = useState(null);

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

  const { data: elections = [], isLoading: electionsLoading } = useQuery({
    queryKey: ['elections'],
    queryFn: () => base44.entities.Election.list('-created_date')
  });

  const { data: votes = [], isLoading: votesLoading } = useQuery({
    queryKey: ['votes'],
    queryFn: () => base44.entities.Vote.list('-created_date')
  });

  const { data: candidates = [], isLoading: candidatesLoading } = useQuery({
    queryKey: ['candidates'],
    queryFn: () => base44.entities.Candidate.list()
  });

  const isLoading = electionsLoading || votesLoading || candidatesLoading;

  // Calculate overview stats
  const totalVotes = votes.length;
  const activeElections = elections.filter(e => e.status === 'active').length;
  const totalCandidates = candidates.length;
  const avgTurnout = elections.length > 0
    ? Math.round((totalVotes / elections.length) * 100) / 100
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <SecurityBadge type="shield" text="Admin Analytics" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Election Analytics</h1>
          <p className="text-slate-400">Comprehensive insights and performance metrics</p>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : (
          <>
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-400">Total Votes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-white">{totalVotes.toLocaleString()}</div>
                      <Users className="w-8 h-8 text-blue-500 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-400">Active Elections</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-white">{activeElections}</div>
                      <Calendar className="w-8 h-8 text-green-500 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-400">Total Candidates</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-white">{totalCandidates}</div>
                      <Users className="w-8 h-8 text-cyan-500 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-slate-400">Avg. Turnout</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="text-2xl font-bold text-white">{avgTurnout}</div>
                      <TrendingUp className="w-8 h-8 text-amber-500 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Tabs for different analytics views */}
            <Tabs defaultValue="trends" className="space-y-6">
              <TabsList className="bg-slate-800/50 border border-slate-700">
                <TabsTrigger value="trends" className="data-[state=active]:bg-blue-600">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Trends
                </TabsTrigger>
                <TabsTrigger value="turnout" className="data-[state=active]:bg-blue-600">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Turnout
                </TabsTrigger>
                <TabsTrigger value="performance" className="data-[state=active]:bg-blue-600">
                  <Users className="w-4 h-4 mr-2" />
                  Performance
                </TabsTrigger>
                <TabsTrigger value="reports" className="data-[state=active]:bg-blue-600">
                  <Download className="w-4 h-4 mr-2" />
                  Reports
                </TabsTrigger>
              </TabsList>

              <TabsContent value="trends">
                <TrendAnalysis elections={elections} votes={votes} />
              </TabsContent>

              <TabsContent value="turnout">
                <TurnoutChart elections={elections} votes={votes} />
              </TabsContent>

              <TabsContent value="performance">
                <PerformanceMetrics elections={elections} candidates={candidates} votes={votes} />
              </TabsContent>

              <TabsContent value="reports">
                <ReportGenerator elections={elections} votes={votes} candidates={candidates} />
              </TabsContent>
            </Tabs>
          </>
        )}
      </div>
    </div>
  );
}