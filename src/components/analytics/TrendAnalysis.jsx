import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format, parseISO, differenceInDays } from 'date-fns';
import { TrendingUp, AlertCircle } from 'lucide-react';

export default function TrendAnalysis({ votes, elections, candidates }) {
  // Generate hourly voting trends
  const votesByHour = votes.reduce((acc, vote) => {
    const hour = format(new Date(vote.created_date), 'HH:00');
    acc[hour] = (acc[hour] || 0) + 1;
    return acc;
  }, {});

  const hourlyData = Object.entries(votesByHour)
    .map(([hour, count]) => ({ hour, votes: count }))
    .sort((a, b) => a.hour.localeCompare(b.hour));

  // Forecast calculation (simple linear projection)
  const forecast = () => {
    const activeElections = elections.filter(e => e.status === 'active');
    if (activeElections.length === 0) return null;

    const election = activeElections[0];
    const electionVotes = votes.filter(v => v.election_id === election.id);
    
    const daysElapsed = differenceInDays(new Date(), parseISO(election.start_date)) || 1;
    const daysRemaining = differenceInDays(parseISO(election.end_date), new Date());
    
    if (daysRemaining <= 0) return null;

    const currentRate = electionVotes.length / daysElapsed;
    const projectedTotal = Math.round(electionVotes.length + (currentRate * daysRemaining));
    const projectedIncrease = ((projectedTotal / electionVotes.length - 1) * 100).toFixed(1);

    return {
      election: election.title,
      current: electionVotes.length,
      projected: projectedTotal,
      increase: projectedIncrease,
      daysRemaining
    };
  };

  const forecastData = forecast();

  // Peak voting times
  const peakHour = hourlyData.length > 0 
    ? hourlyData.reduce((max, curr) => curr.votes > max.votes ? curr : max, hourlyData[0])
    : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Voting Trend Line Chart */}
      <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-white">Voting Trends (Hourly)</CardTitle>
        </CardHeader>
        <CardContent>
          {hourlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="hour" stroke="#94a3b8" style={{ fontSize: '12px' }} />
                <YAxis stroke="#94a3b8" style={{ fontSize: '12px' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: '1px solid #475569',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="votes" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-slate-500">
              Insufficient data for trend analysis
            </div>
          )}
        </CardContent>
      </Card>

      {/* Insights & Forecasts */}
      <Card className="bg-slate-800/30 border-slate-700/50 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-white">Insights & Forecasts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Forecast */}
          {forecastData ? (
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <p className="text-xs text-slate-400">Projected Turnout</p>
              </div>
              <h4 className="text-sm font-medium text-white mb-3 line-clamp-2">{forecastData.election}</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">Current Votes</span>
                  <span className="text-sm font-semibold text-white">{forecastData.current}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">Projected Total</span>
                  <span className="text-sm font-semibold text-emerald-400">{forecastData.projected}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-slate-400">Expected Growth</span>
                  <span className="text-sm font-semibold text-emerald-400">+{forecastData.increase}%</span>
                </div>
                <div className="pt-2 border-t border-slate-700">
                  <p className="text-xs text-slate-500">{forecastData.daysRemaining} days remaining</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <p className="text-xs text-amber-400">No Active Elections</p>
              </div>
              <p className="text-xs text-slate-400">Forecasting requires an active election</p>
            </div>
          )}

          {/* Peak Voting Time */}
          {peakHour && (
            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <p className="text-xs text-slate-400 mb-1">Peak Voting Time</p>
              <p className="text-2xl font-bold text-blue-400">{peakHour.hour}</p>
              <p className="text-sm text-slate-400 mt-1">{peakHour.votes} votes cast</p>
            </div>
          )}

          {/* Participation Rate */}
          <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <p className="text-xs text-slate-400 mb-1">Avg Votes per Election</p>
            <p className="text-2xl font-bold text-purple-400">
              {elections.length > 0 ? Math.round(votes.length / elections.length) : 0}
            </p>
            <p className="text-sm text-slate-400 mt-1">Across {elections.length} election{elections.length !== 1 ? 's' : ''}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}