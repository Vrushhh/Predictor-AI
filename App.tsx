import React, { useState } from 'react';
import { AppState, MatchAnalysis } from './types';
import MatchInput from './components/MatchInput';
import AnalysisReport from './components/AnalysisReport';
import PredictionCharts from './components/PredictionCharts';
import { analyzeMatch } from './services/geminiService';
import { Activity, ChevronLeft, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysisData, setAnalysisData] = useState<MatchAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAnalyze = async (home: string, away: string, league: string) => {
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);
    try {
      const result = await analyzeMatch(home, away, league);
      setAnalysisData(result);
      setAppState(AppState.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong during analysis.");
      setAppState(AppState.ERROR);
    }
  };

  const handleBack = () => {
    setAnalysisData(null);
    setAppState(AppState.IDLE);
    setErrorMsg(null);
  };

  return (
    <div 
      className="min-h-screen bg-slate-900 text-slate-200 selection:bg-emerald-500/30 selection:text-emerald-200 pb-20"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2" role="button" onClick={handleBack}>
             <div className="bg-gradient-to-tr from-emerald-500 to-teal-400 p-2 rounded-lg">
               <Activity className="w-5 h-5 text-white" />
             </div>
             <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
               PitchPerfect AI
             </span>
          </div>
          <div className="text-xs font-medium px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-emerald-400">
            Powered by Gemini
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* HOME VIEW (Match Input & Fixtures) */}
        <div className={appState === AppState.IDLE ? 'block animate-in fade-in duration-500' : 'hidden'}>
            <div className="text-center mb-12 max-w-2xl mx-auto pt-4">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-6 tracking-tight">
                Deep Football <br/>
                <span className="text-emerald-400">Intelligence.</span>
                </h1>
                <p className="text-lg text-slate-400 leading-relaxed">
                Analyze any match with AI-powered deep research. Get win probabilities, tactical insights, and form guides based on real-time data from the web.
                </p>
            </div>
            <MatchInput onAnalyze={handleAnalyze} isLoading={false} />
        </div>

        {/* DETAIL VIEW (Loading, Error, Results) */}
        {appState !== AppState.IDLE && (
            <div className="animate-in slide-in-from-right-8 duration-500">
                
                {/* Back Button */}
                <button 
                    onClick={handleBack}
                    className="mb-6 flex items-center text-slate-400 hover:text-white transition-colors group"
                >
                    <div className="bg-slate-800 p-2 rounded-full mr-3 group-hover:bg-slate-700 transition-colors border border-slate-700">
                        <ChevronLeft className="w-5 h-5" />
                    </div>
                    <span className="font-medium">Back to Fixtures</span>
                </button>

                {/* Loading State */}
                {appState === AppState.ANALYZING && (
                    <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full"></div>
                            <Loader2 className="w-16 h-16 text-emerald-400 animate-spin relative z-10" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-bold text-white">Analyzing Matchup...</h3>
                            <p className="text-slate-400 max-w-md mx-auto">
                                Deep diving into team news, tactical setups, and recent form guides.
                            </p>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {appState === AppState.ERROR && (
                    <div className="max-w-md mx-auto bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center mt-12">
                        <h3 className="text-red-400 font-bold text-lg mb-2">Analysis Failed</h3>
                        <p className="text-red-200/80 mb-4">{errorMsg}</p>
                        <button 
                        onClick={handleBack}
                        className="px-6 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-full text-sm font-medium transition-colors"
                        >
                        Try Again
                        </button>
                    </div>
                )}

                {/* Results Section */}
                {appState === AppState.COMPLETED && analysisData && (
                    <div className="space-y-8">
                        <PredictionCharts data={analysisData} />
                        <AnalysisReport data={analysisData} onReset={handleBack} />
                    </div>
                )}
            </div>
        )}
      </main>
      
      {/* Footer */}
      {appState === AppState.IDLE && (
        <footer className="border-t border-slate-800 mt-auto py-8 text-center text-slate-600 text-sm">
            <p>&copy; {new Date().getFullYear()} PitchPerfect AI. Data provided by Gemini with Google Search.</p>
        </footer>
      )}
    </div>
  );
};

export default App;