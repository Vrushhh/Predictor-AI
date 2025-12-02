import React, { useState, useEffect } from 'react';
import { LeagueOption, Fixture } from '../types';
import { Search, Trophy, Calendar, ChevronRight, RefreshCw, Clock } from 'lucide-react';
import { fetchFixtures } from '../services/geminiService';

interface MatchInputProps {
  onAnalyze: (home: string, away: string, league: string) => void;
  isLoading: boolean;
}

const LEAGUES: LeagueOption[] = [
  { id: 'epl', name: 'Premier League', icon: '🦁' },
  { id: 'laliga', name: 'La Liga', icon: '🇪🇸' },
  { id: 'seriea', name: 'Serie A', icon: '🇮🇹' },
  { id: 'bundesliga', name: 'Bundesliga', icon: '🇩🇪' },
  { id: 'ucl', name: 'Champions League', icon: '🇪🇺' },
];

const MatchInput: React.FC<MatchInputProps> = ({ onAnalyze, isLoading }) => {
  const [homeTeam, setHomeTeam] = useState('');
  const [awayTeam, setAwayTeam] = useState('');
  const [selectedLeague, setSelectedLeague] = useState<LeagueOption>(LEAGUES[0]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loadingFixtures, setLoadingFixtures] = useState(false);
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    const loadFixtures = async () => {
      setLoadingFixtures(true);
      setFixtures([]);
      try {
        const data = await fetchFixtures(selectedLeague.name);
        setFixtures(data);
      } catch (error) {
        console.error("Failed to load fixtures", error);
      } finally {
        setLoadingFixtures(false);
      }
    };

    loadFixtures();
  }, [selectedLeague]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (homeTeam && awayTeam) {
      onAnalyze(homeTeam, awayTeam, selectedLeague.name);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-6">
      
      {/* Sidebar / League Selector */}
      <div className="md:w-1/3 space-y-4">
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-sm h-full">
            <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">Leagues</h3>
            <div className="space-y-2">
            {LEAGUES.map((league) => (
                <button
                key={league.id}
                onClick={() => setSelectedLeague(league)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 group ${
                    selectedLeague.id === league.id
                    ? 'bg-emerald-500/10 border border-emerald-500/50 text-white'
                    : 'bg-transparent border border-transparent hover:bg-slate-700/50 text-slate-400 hover:text-white'
                }`}
                >
                <div className="flex items-center space-x-3">
                    <span className="text-xl">{league.icon}</span>
                    <span className="font-medium">{league.name}</span>
                </div>
                {selectedLeague.id === league.id && <ChevronRight className="w-4 h-4 text-emerald-500" />}
                </button>
            ))}
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-700">
               <button 
                 onClick={() => setShowManual(!showManual)}
                 className="w-full py-2 px-4 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm font-medium transition-colors"
               >
                 {showManual ? 'Hide Custom Input' : 'Custom Match Analysis'}
               </button>
            </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="md:w-2/3">
        
        {/* Manual Input Form (Conditionally shown or if no fixtures) */}
        {showManual && (
            <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-sm mb-6 animate-in fade-in slide-in-from-top-4">
               <h3 className="text-white font-semibold mb-4 flex items-center">
                  <Search className="w-4 h-4 mr-2 text-emerald-400" />
                  Custom Match Analysis
               </h3>
               <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <input
                        type="text"
                        value={homeTeam}
                        onChange={(e) => setHomeTeam(e.target.value)}
                        placeholder="Home Team"
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        />
                        <input
                        type="text"
                        value={awayTeam}
                        onChange={(e) => setAwayTeam(e.target.value)}
                        placeholder="Away Team"
                        className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading || !homeTeam || !awayTeam}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                        {isLoading ? 'Analyzing...' : 'Analyze Custom Match'}
                    </button>
               </form>
            </div>
        )}

        {/* Fixtures List */}
        <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700 shadow-xl backdrop-blur-sm min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-emerald-400" />
              Upcoming Fixtures
            </h2>
            <div className="flex items-center space-x-3">
              <span className="text-xs text-slate-500 font-medium flex items-center bg-slate-900/50 px-2 py-1 rounded">
                <Clock className="w-3 h-3 mr-1" /> Time in IST
              </span>
              {loadingFixtures && <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />}
            </div>
          </div>

          {loadingFixtures ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-16 bg-slate-700/30 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : fixtures.length > 0 ? (
            <div className="space-y-3">
              {fixtures.map((fixture, idx) => (
                <button
                  key={idx}
                  disabled={isLoading}
                  onClick={() => onAnalyze(fixture.homeTeam, fixture.awayTeam, selectedLeague.name)}
                  className="w-full group flex items-center justify-between p-4 bg-slate-900/40 hover:bg-slate-800 border border-slate-700/50 hover:border-emerald-500/30 rounded-xl transition-all duration-200"
                >
                  <div className="flex flex-col items-start w-24 border-r border-slate-700/50 mr-4">
                    <span className="text-xs text-slate-500 font-medium">{fixture.date}</span>
                    <span className="text-sm text-white font-bold">{fixture.time}</span>
                  </div>
                  
                  <div className="flex-1 flex items-center justify-between px-2">
                     <span className="text-base font-medium text-white text-right w-1/3">{fixture.homeTeam}</span>
                     <span className="text-xs text-slate-500 font-bold bg-slate-800 px-2 py-1 rounded mx-2">VS</span>
                     <span className="text-base font-medium text-white text-left w-1/3">{fixture.awayTeam}</span>
                  </div>

                  <div className="pl-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="p-2 bg-emerald-500/20 rounded-lg">
                          <Search className="w-4 h-4 text-emerald-400" />
                      </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
               <p>No upcoming fixtures found for this week.</p>
               <button 
                 onClick={() => setShowManual(true)} 
                 className="mt-2 text-emerald-400 hover:underline"
               >
                 Use custom input instead
               </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default MatchInput;