import React from 'react';
import { MatchAnalysis } from '../types';
import { ExternalLink, BookOpen, AlertCircle, Users, Target, Swords, AlignLeft } from 'lucide-react';

interface AnalysisReportProps {
  data: MatchAnalysis;
  onReset: () => void;
}

const AnalysisReport: React.FC<AnalysisReportProps> = ({ data }) => {
  const isOfficial = data.lineupStatus?.toLowerCase().includes('official');

  const renderReportContent = () => {
    // Filter out empty lines
    const lines = data.fullReport.split('\n').filter(line => line.trim() !== '');
    const elements: React.ReactNode[] = [];

    lines.forEach((line, idx) => {
      const cleanLine = line.trim();

      // Check for headers (Bold text starting/ending, or hashtags, or lines ending in colon)
      const isHeader = 
        (cleanLine.startsWith('**') && cleanLine.endsWith('**') && cleanLine.length < 100) ||
        (cleanLine.startsWith('###')) ||
        (cleanLine.endsWith(':') && !cleanLine.includes('.') && cleanLine.length < 60);

      // Check for bullet points
      const isBullet = cleanLine.startsWith('* ') || cleanLine.startsWith('- ') || cleanLine.startsWith('• ');

      if (isHeader) {
        const text = cleanLine.replace(/\*\*/g, '').replace(/^###\s*/, '').replace(/:$/, '');
        elements.push(
          <div key={`header-${idx}`} className="mt-8 mb-4">
            <h4 className="flex items-center text-lg font-bold text-emerald-100 tracking-wide">
              <span className="w-1.5 h-6 bg-emerald-500 rounded-full mr-3 inline-block"></span>
              {text}
            </h4>
          </div>
        );
      } else if (isBullet) {
        const text = cleanLine.replace(/^[\*\-\•]\s*/, '').replace(/\*\*/g, '');
        elements.push(
          <div key={`bullet-${idx}`} className="flex items-start mb-3 ml-1 md:ml-4 group">
             <div className="mt-2 mr-3 w-1.5 h-1.5 rounded-full bg-slate-500 group-hover:bg-emerald-400 transition-colors flex-shrink-0" />
             <p className="text-slate-300 text-sm md:text-base leading-relaxed group-hover:text-slate-200 transition-colors">
               {text}
             </p>
          </div>
        );
      } else {
        // Standard paragraph
        elements.push(
          <p key={`p-${idx}`} className="text-slate-300 leading-relaxed mb-4 text-sm md:text-base">
            {cleanLine.replace(/\*\*/g, '')}
          </p>
        );
      }
    });

    return elements;
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-800/50 border border-slate-700/50 p-6 md:p-8 mb-8 backdrop-blur-md">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <AlignLeft className="w-32 h-32 text-white" />
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
             <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
               {data.homeTeam} 
               <span className="text-slate-600 mx-3 font-light">vs</span> 
               {data.awayTeam}
             </h2>
             <div className={`inline-flex items-center px-4 py-1.5 rounded-full border text-xs font-bold uppercase tracking-wider ${
               isOfficial
                 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                 : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
             }`}>
                <Users className="w-3.5 h-3.5 mr-2" />
                {isOfficial ? 'Official Lineups' : 'Predicted Lineups'}
             </div>
          </div>
          
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-slate-700/50 text-slate-300 text-xs font-medium border border-slate-600">
              <span className="mr-2 opacity-70">🏆</span> {data.league}
          </div>
        </div>
      </div>

      {/* Insight Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        
        {/* Key Battle Card */}
        <div className="group bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-6 rounded-2xl border border-slate-700/50 hover:border-indigo-500/30 transition-all duration-300">
           <div className="flex items-center mb-4">
              <div className="bg-indigo-500/20 p-2.5 rounded-xl mr-4 group-hover:scale-110 transition-transform duration-300">
                 <Swords className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">Key Battle</h3>
           </div>
           
           <div className="pl-1">
              <div className="text-base font-semibold text-indigo-200 mb-2 font-mono">
                {data.keyBattle.players}
              </div>
              <p className="text-sm text-slate-400 leading-relaxed border-l-2 border-indigo-500/20 pl-4">
                {data.keyBattle.analysis}
              </p>
           </div>
        </div>

        {/* Likely Scorers Card */}
        <div className="group bg-gradient-to-br from-slate-800/50 to-slate-900/50 p-6 rounded-2xl border border-slate-700/50 hover:border-rose-500/30 transition-all duration-300">
           <div className="flex items-center mb-4">
              <div className="bg-rose-500/20 p-2.5 rounded-xl mr-4 group-hover:scale-110 transition-transform duration-300">
                 <Target className="w-5 h-5 text-rose-400" />
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">Likely Scorers</h3>
           </div>
           
           <div className="space-y-3 pl-1">
             {data.likelyScorers.length > 0 ? (
               data.likelyScorers.map((player, idx) => (
                 <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800 hover:border-slate-700 transition-colors">
                    <span className="text-slate-200 font-medium text-sm">{player}</span>
                    <span className="text-[10px] bg-rose-500/10 text-rose-400 px-2 py-1 rounded font-bold uppercase tracking-wider">Goal</span>
                 </div>
               ))
             ) : (
                <p className="text-sm text-slate-500 italic">No specific scorer predictions available.</p>
             )}
           </div>
        </div>

      </div>

      {/* Narrative Report */}
      <div className="bg-slate-800/30 rounded-3xl p-6 md:p-10 border border-slate-700/50 shadow-xl backdrop-blur-sm">
        <div className="flex items-center space-x-4 mb-8 pb-6 border-b border-slate-700/50">
          <div className="bg-emerald-500/20 p-3 rounded-2xl">
             <BookOpen className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Match Analysis</h3>
            <p className="text-sm text-slate-500">Comprehensive breakdown and tactical review</p>
          </div>
        </div>
        
        <div className="space-y-2">
          {renderReportContent()}
        </div>
      </div>

      {/* Sources Footer */}
      <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 px-4">
        <span className="font-medium uppercase tracking-widest">Sources & References</span>
        <div className="flex flex-wrap gap-2">
           {data.sources.length > 0 ? (
              data.sources.slice(0, 3).map((source, idx) => (
                <a 
                  key={idx}
                  href={source.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center hover:text-emerald-400 transition-colors"
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  {new URL(source.url).hostname.replace('www.', '')}
                </a>
              ))
           ) : (
             <span className="flex items-center text-yellow-500/70">
               <AlertCircle className="w-3 h-3 mr-1" />
               Offline Model Knowledge
             </span>
           )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisReport;