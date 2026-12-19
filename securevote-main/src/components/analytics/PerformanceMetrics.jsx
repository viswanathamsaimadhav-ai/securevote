import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Trophy, TrendingUp, Users } from 'lucide-react';

const COLORS = ['#3b82f6', '#06b6d4', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export default function PerformanceMetrics({ votes, candidates, selectedElection }) {
  const filteredCandidates = selectedElection === 'all' 
    ? candidates 
    : candidates.filter(c => c.election_id === selectedElection);

  // Calculate candidate performance
  const candidatePerformance = filteredCandidates.map(candidate => {
    const candidateVotes = votes.filter(v => v.candidate_id === candidate.id).length;
    const totalVotes = votes.length;
    const percentage = totalVotes > 0 ? ((candidateVotes / totalVotes) * 100).toFixed(1) : 0;

    return {
      name: candidate.name,
      party: candidate.party,
      votes: candidateVotes,
      percentage: parseFloat(percentage)
    };
  }).sort((a, b) => b.votes - a.votes);

  const pieData = candidatePerformance.map(cp => ({
    name: cp.name,
    value: cp.votes
  }));

  const topCandidate = candidatePerformance[0];
  const avgVotesPerCandidate = candidatePerformance.length > 0 
    ? (votes.length / candidatePerformance.length).toFixed(1) 
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Vote Distribution Pie Chart */}
      <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">Vote Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {votes.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: '1px solid #475569',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-slate-500">
              No vote data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Summary */}
      <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">Performance Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Leading Candidate */}
          {topCandidate && (
            <div className="flex items-start gap-4 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Leading Candidate</p>
                <h3 className="text-lg font-semibold text-white">{topCandidate.name}</h3>
                {topCandidate.party && (
                  <p className="text-sm text-slate-400">{topCandidate.party}</p>
                )}
                <p className="text-2xl font-bold text-blue-400 mt-2">
                  {topCandidate.votes} votes ({topCandidate.percentage}%)
                </p>
              </div>
            </div>
          )}

          {/* Average Votes */}
          <div className="flex items-start gap-4 p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
            <div className="w-10 h-10 rounded-full bg-cyan-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-1">Avg Votes per Candidate</p>
              <p className="text-2xl font-bold text-cyan-400">{avgVotesPerCandidate}</p>
            </div>
          </div>

          {/* Total Candidates */}
          <div className="flex items-start gap-4 p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-slate-400 mb-1">Total Candidates</p>
              <p className="text-2xl font-bold text-purple-400">{filteredCandidates.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}