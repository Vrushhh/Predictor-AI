
import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { MatchAnalysis, FormMatch } from '../types';
import { TrendingUp, ShieldCheck, Flag, CheckCircle, DollarSign, History, ArrowDown, ArrowUp, Minus } from 'lucide-react';

interface PredictionChartsProps {
  data: MatchAnalysis;
}

const PredictionCharts: React.FC<PredictionChartsProps> = ({ data }) => {
  const pieData = [
    { name: data.homeTeam, value: data.probabilities.homeWin, color: '#10b981' }, // Emerald 500
    { name: 'Draw', value: data.probabilities.draw, color: '#64748b' }, // Slate 500
    { name: data.awayTeam, value: data.probabilities.awayWin, color: '#0ea5e9' }, // Sky Blue
  ];

  // Helper to calculate Value
  const calculateValue = (probability: number, odds: number) => {
    // Implied Probability = 1 / Odds
    // Value = (Probability / 100) > (1 / Odds)
    const impliedProb = (1 / odds) * 100;
    const isValue = probability > impliedProb;
    const ev = ((probability / 100) * odds) - 1; // Expected Value
    return { isValue, ev: ev.toFixed(2), implied: impliedProb.toFixed(1) };
  };

  const FormBadge: React.FC<{ match: FormMatch }> = ({ match }) => {
    let bg = 'bg-slate-700 text-slate-400';
    const r = match.result.toUpperCase();
    if (r === 'W') bg = 'bg-emerald-500 text-white';
    if (r === 'L') bg = 'bg-red-500 text-white';
    if (r === 'D') bg = 'bg-slate-500 text-white';

    return (
      <div className="flex flex-col items-center gap-1.5">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${bg} border border-slate-900 shadow-sm ring-1 ring-slate-800`}>
          {r}
        </div>
        {match.score && (
          <span className="text-[10px] sm:text-xs text-slate-300 font-medium font-mono tracking-tight bg-slate-800/50 px-1 rounded">
            {match.score}
          </span>
        )}
      </div>
    );
  };

  const OddsCell: React.FC<{ current: number, opening?: number, isValue: boolean }> = ({ current, opening, isValue }) => {
    let movement = 'stable';
    if (opening) {
      if (current < opening) movement = 'shortening'; // Good for backer (confidence up)
      if (current > opening) movement = 'drifting';   // Bad for backer (confidence down)
    }

    return (
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-1">
          <span className={`font-bold text-lg ${isValue ? 'text-emerald-400' : 'text-white'}`}>
            {current.toFixed(2)}
          </span>
          {movement === 'shortening' && <ArrowDown className="w-3 h-3 text-emerald-500" />}
          {movement === 'drifting' && <ArrowUp className="w-3 h-3 text-red-500" />}
        </div>
        
        {opening && opening !== current && (
          <span className="text-[10px] text-slate-500 line-through">
             Was {opening.toFixed(2)}
          </span>
        )}
        
        {isValue && (
          <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded uppercase mt-1">
            Value
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 mb-8">
      {/* Form Guide (Recent 5 Matches) */}
      {(data.recentForm.home.length > 0 || data.recentForm.away.length > 0) && (
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm">
           <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-4 flex items-center">
             <History className="w-4 h-4 mr-2 text-emerald-400" />
             Recent Form (Last 5)
           </h3>
           <div className="flex flex-col md:flex-row justify-between gap-6">
             {/* Home Form */}
             <div className="flex-1 flex items-center justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-800">
               <span className="font-semibold text-white truncate mr-4 text-sm sm:text-base">{data.homeTeam}</span>
               <div className="flex space-x-2 sm:space-x-3">
                  {data.recentForm.home.map((match, i) => (
                    <FormBadge key={i} match={match} />
                  ))}
                  {data.recentForm.home.length === 0 && <span className="text-slate-500 text-sm">N/A</span>}
               </div>
             </div>
             
             {/* Away Form */}
             <div className="flex-1 flex items-center justify-between bg-slate-900/40 p-4 rounded-xl border border-slate-800">
               <span className="font-semibold text-white truncate mr-4 text-sm sm:text-base">{data.awayTeam}</span>
               <div className="flex space-x-2 sm:space-x-3">
                  {data.recentForm.away.map((match, i) => (
                    <FormBadge key={i} match={match} />
                  ))}
                  {data.recentForm.away.length === 0 && <span className="text-slate-500 text-sm">N/A</span>}
               </div>
             </div>
           </div>
           <p className="text-[10px] text-slate-500 mt-2 text-right">Matches: Oldest → Newest</p>
        </div>
      )}

      {/* Top Row: Win Prob & Score */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Win Probability Ring */}
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm flex flex-col items-center relative overflow-hidden">
          <h3 className="text-lg font-medium text-slate-300 mb-4 w-full text-left">Win Probability</h3>
          <div className="h-56 w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Text */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
              <span className="text-3xl font-bold text-white">{data.probabilities.homeWin}%</span>
              <p className="text-xs text-slate-400 font-medium tracking-wider uppercase truncate max-w-[100px] mx-auto">{data.homeTeam}</p>
            </div>
          </div>
          
          <div className="flex w-full justify-between mt-2 px-4 text-xs sm:text-sm">
            {pieData.map((item) => (
              <div key={item.name} className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full mb-1" style={{ backgroundColor: item.color }} />
                <span className="text-slate-400 font-medium">{item.name === data.homeTeam || item.name === data.awayTeam ? (item.name.length > 3 ? item.name.substring(0,3).toUpperCase() : item.name) : 'Draw'}</span>
                <span className="text-white font-bold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2 bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm flex flex-col justify-center items-center text-center">
             <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">Predicted Score</h3>
             <div className="text-5xl font-extrabold text-white tracking-tight">{data.predictedScore}</div>
             <p className="text-emerald-400 text-xs mt-2 font-medium bg-emerald-500/10 px-3 py-1 rounded-full">High Confidence</p>
          </div>
          
          <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700 backdrop-blur-sm flex flex-col justify-between">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Total Goals</h3>
              <div className="text-xl font-bold text-emerald-400">{data.totalGoalsPrediction}</div>
          </div>
          <div className="bg-slate-800/50 p-5 rounded-2xl border border-slate-700 backdrop-blur-sm flex flex-col justify-between">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">Cards exp.</h3>
              <div className="text-xl font-bold text-yellow-400">{data.cardsPrediction}</div>
          </div>
        </div>
      </div>

      {/* Betting Insights Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Betting Parameters */}
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm">
           <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
             <TrendingUp className="w-5 h-5 mr-2 text-emerald-400" />
             Betting Markets
           </h3>
           
           <div className="space-y-6">
             {/* BTTS Bar */}
             <div>
               <div className="flex justify-between text-sm mb-2">
                 <span className="text-slate-300">Both Teams To Score (BTTS)</span>
                 <span className="text-white font-bold">{data.bttsProbability}% Yes</span>
               </div>
               <div className="w-full bg-slate-700 rounded-full h-2.5">
                 <div 
                    className="bg-blue-500 h-2.5 rounded-full transition-all duration-1000" 
                    style={{ width: `${data.bttsProbability}%` }}
                 ></div>
               </div>
             </div>

             {/* Corners */}
             <div className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg border border-slate-700/50">
               <div className="flex items-center text-slate-300">
                 <Flag className="w-4 h-4 mr-2 text-yellow-500" />
                 <span className="text-sm">Corner Prediction</span>
               </div>
               <span className="text-white font-bold">{data.cornersPrediction}</span>
             </div>
           </div>
        </div>

        {/* Safe Accumulator Picks */}
        <div className="bg-gradient-to-br from-emerald-900/20 to-slate-800 p-6 rounded-2xl border border-emerald-500/30 backdrop-blur-sm">
           <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
             <ShieldCheck className="w-5 h-5 mr-2 text-emerald-400" />
             Safe Accumulator Picks
           </h3>
           
           <div className="space-y-3">
             {data.safeBets.length > 0 ? (
               data.safeBets.map((bet, idx) => (
                 <div key={idx} className="flex items-start p-3 bg-slate-900/60 rounded-xl border border-slate-700/50">
                   <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 mr-3 flex-shrink-0" />
                   <div>
                     <p className="text-white font-medium">{bet}</p>
                     <p className="text-xs text-slate-500 mt-0.5">Recommended for Acca</p>
                   </div>
                 </div>
               ))
             ) : (
               <p className="text-slate-400 text-sm">No specific accumulator tips found for this match.</p>
             )}
           </div>
        </div>
      </div>

      {/* Odds Comparison & Value Finder */}
      {data.odds.length > 0 && (
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm">
           <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
             <DollarSign className="w-5 h-5 mr-2 text-emerald-400" />
             Odds Comparison & Value Finder
           </h3>
           <div className="overflow-x-auto">
             <table className="w-full text-sm text-left">
               <thead className="text-xs text-slate-400 uppercase bg-slate-700/30 rounded-t-lg">
                 <tr>
                   <th className="px-4 py-3 rounded-tl-lg">Bookmaker</th>
                   <th className="px-4 py-3 text-center">{data.homeTeam}</th>
                   <th className="px-4 py-3 text-center">Draw</th>
                   <th className="px-4 py-3 text-center rounded-tr-lg">{data.awayTeam}</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-700/50">
                 {data.odds.map((odd, idx) => {
                   const homeVal = calculateValue(data.probabilities.homeWin, odd.home);
                   const drawVal = calculateValue(data.probabilities.draw, odd.draw);
                   const awayVal = calculateValue(data.probabilities.awayWin, odd.away);

                   return (
                     <tr key={idx} className="bg-slate-800/20 hover:bg-slate-700/30 transition-colors">
                       <td className="px-4 py-4 font-medium text-slate-200">{odd.provider}</td>
                       
                       <td className="px-4 py-4 text-center">
                          <OddsCell current={odd.home} opening={odd.openingHome} isValue={homeVal.isValue} />
                       </td>
                       
                       <td className="px-4 py-4 text-center">
                          <OddsCell current={odd.draw} opening={odd.openingDraw} isValue={drawVal.isValue} />
                       </td>
                       
                       <td className="px-4 py-4 text-center">
                          <OddsCell current={odd.away} opening={odd.openingAway} isValue={awayVal.isValue} />
                       </td>
                     </tr>
                   );
                 })}
               </tbody>
             </table>
           </div>
           <p className="text-xs text-slate-500 mt-3 text-center">
             "Value" indicates AI prob > Bookmaker prob. Arrows indicate market movement from opening odds.
           </p>
        </div>
      )}

      {/* Dynamic Insights */}
      <div className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
          <h3 className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-3">Analyst Insights</h3>
          <ul className="space-y-3">
            {data.keyInsights.map((insight, idx) => (
              <li key={idx} className="flex items-start text-sm text-slate-300">
                <span className="mr-3 text-emerald-500 text-lg leading-none">•</span>
                {insight}
              </li>
            ))}
          </ul>
      </div>
    </div>
  );
};

export default PredictionCharts;
