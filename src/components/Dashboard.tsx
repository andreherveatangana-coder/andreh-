import React, { useState, useEffect } from 'react';
import { Waveform } from './Waveform';
import { 
  Activity, 
  Heart, 
  Timer, 
  Brain, 
  Play, 
  Pause, 
  History, 
  TrendingUp,
  Settings,
  AlertCircle,
  Stethoscope
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeECG } from '../services/aiService';

export const Dashboard = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [bpm, setBpm] = useState(72);
  const [rhythm, setRhythm] = useState('Sinusal Normal');
  const [analysis, setAnalysis] = useState<any>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Simulate slight BPM fluctuation
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setBpm(prev => {
        const delta = (Math.random() - 0.5) * 2;
        return Math.max(40, Math.min(180, Math.round(prev + delta)));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeECG(bpm, rhythm);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-[#0C0E12] text-slate-200 p-4 md:p-8 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-10 border-b border-slate-800 pb-8">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-serif italic text-emerald-500 tracking-tighter">Vitalis Pro</h1>
            <div className="h-8 w-px bg-slate-800" />
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">Patient Enregistré</span>
              <span className="text-lg font-medium text-slate-200">Dumont, Jean-Luc — 64 ans</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">Localisation Système</span>
            <span className="text-sm font-mono text-slate-400 tracking-tight">Hôpital St-Pierre, Aile C</span>
          </div>
          <button className="w-10 h-10 rounded-full border border-slate-700 flex items-center justify-center hover:bg-white/5 transition-colors">
            <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500' : 'bg-red-500'}`} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column - Main Monitor */}
        <div className="lg:col-span-8 space-y-8">
          {/* Waveform Card */}
          <div className="bg-[#0F1218] rounded-2xl border border-slate-800/50 p-2 relative group shadow-2xl shadow-emerald-500/5">
            <div className="h-[450px]">
              <Waveform isPlaying={isPlaying} bpm={bpm} />
            </div>
            
            <div className="absolute inset-x-0 bottom-8 flex justify-center pointer-events-none z-30">
              <div className="bg-slate-900/90 backdrop-blur-2xl border border-slate-700/50 px-6 py-3 rounded-2xl flex items-center gap-8 pointer-events-auto shadow-2xl">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-12 h-12 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center hover:bg-white hover:scale-105 transition-all shadow-lg active:scale-95"
                >
                  {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-1" />}
                </button>
                <div className="h-8 w-px bg-slate-800" />
                <div className="flex items-center gap-4 group-hover:cursor-default">
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] uppercase tracking-[0.2em] text-slate-500 font-bold mb-1">Fréquence Cardiaque</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-serif font-light text-emerald-400 tabular-nums tracking-tighter leading-none">{bpm}</span>
                      <span className="text-slate-500 text-xs italic">BPM</span>
                    </div>
                  </div>
                  <Heart className={`text-emerald-500/40 w-6 h-6 ${isPlaying ? 'animate-[pulse_1.5s_infinite]' : ''}`} fill="currentColor" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Intervalle PR', val: '164 ms', trend: 'Optimal' },
              { label: 'Complexe QRS', val: '92 ms', trend: 'Stable' },
              { label: 'Axe QRS', val: '+42°', trend: 'Normal' },
              { label: 'Intervalle QT', val: '380 ms', trend: 'Sain' },
            ].map((stat, i) => (
              <div key={i} className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between group hover:border-slate-700 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-[0.2em]">{stat.label}</span>
                  <span className="text-[9px] text-emerald-500/80 font-mono italic">{stat.trend}</span>
                </div>
                <div className="text-2xl font-mono text-slate-200 font-medium tracking-tighter">{stat.val}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - AI Analysis & History */}
        <div className="lg:col-span-4 space-y-8">
          {/* AI Insights Card */}
          <div className="bg-[#0A0C10] rounded-2xl border border-slate-800 p-8 flex flex-col h-full relative overflow-hidden shadow-xl">
             {/* Decorative mesh background */}
            <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
            
            <div className="relative z-10 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2 text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">
                  <Brain className="w-4 h-4 text-emerald-500" />
                  <span>Analyse Cognitive</span>
                </div>
                <button 
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                >
                  {isAnalyzing ? 'Action...' : 'Diagnostiquer'}
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-hide">
                <AnimatePresence mode="wait">
                  {isAnalyzing ? (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center h-64 space-y-6"
                    >
                      <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ x: '-100%' }}
                          animate={{ x: '100%' }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                          className="w-1/2 h-full bg-emerald-500" 
                        />
                      </div>
                      <p className="text-[10px] text-slate-500 animate-pulse uppercase tracking-[0.4em] font-bold">Traitement RNN</p>
                    </motion.div>
                  ) : analysis ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-8"
                    >
                      <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl relative">
                        <p className="text-xs leading-relaxed text-emerald-100 font-serif italic">
                          "{analysis.summary}"
                        </p>
                        <div className="absolute -top-2 -left-2 text-emerald-500/40 font-serif text-4xl leading-none">“</div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[9px] text-slate-500 uppercase tracking-[0.2em] font-bold">Conclusion Clinique</h4>
                        <p className="text-sm font-medium text-slate-200 leading-relaxed font-sans">{analysis.conclusion}</p>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-[9px] text-slate-500 uppercase tracking-[0.2em] font-bold">Protocole Recommandé</h4>
                        <ul className="space-y-3">
                          {analysis.recommendations.map((rec: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-4 text-xs text-slate-400 group">
                              <span className="text-[10px] font-mono text-emerald-500/60 mt-0.5">{String(idx + 1).padStart(2, '0')}</span>
                              <span className="group-hover:text-slate-200 transition-colors leading-relaxed">{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-slate-700 text-center space-y-6">
                      <Stethoscope size={48} strokeWidth={1} className="text-slate-800" />
                      <p className="text-[11px] font-serif italic max-w-[200px] leading-relaxed">
                        L'intelligence artificielle est prête à analyser les signaux biométriques.
                      </p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
              
              <div className="mt-10">
                <button className="w-full py-5 bg-slate-100 text-slate-900 rounded-2xl font-bold text-[10px] uppercase tracking-[0.3em] hover:bg-white transition-all shadow-xl shadow-white/5 active:scale-[0.98]">
                  Générer Rapport PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer / Control Bar */}
      <footer className="max-w-7xl mx-auto h-20 border-t border-slate-800 mt-12 flex items-center justify-between px-2 gap-10">
        <div className="flex gap-2">
          {['I', 'II', 'III', 'aVR', 'aVL', 'aVF'].map(lead => (
            <span key={lead} className={`px-4 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${lead === 'II' ? 'bg-emerald-500 text-black shadow-[0_0_12px_#10b981]' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'}`}>
              {lead}
            </span>
          ))}
        </div>
        
        <div className="flex-1 flex flex-col items-center gap-2">
          <div className="w-48 h-[2px] bg-slate-800 rounded-full relative overflow-hidden">
             <motion.div 
               animate={{ x: ['-100%', '100%'] }}
               transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
               className="absolute top-0 left-0 w-1/2 h-full bg-emerald-500 blur-[2px]" 
              />
          </div>
          <span className="text-[9px] font-mono text-slate-600 uppercase tracking-widest font-bold">Analyse du Segment ST en Temps Réel</span>
        </div>

        <div className="flex items-center gap-8">
           <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Filtre</span>
              <span className="text-[10px] font-mono text-slate-300 bg-slate-800 px-2 py-0.5 rounded">Pas-bas 50Hz</span>
           </div>
           <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">Recording</span>
           </div>
        </div>
      </footer>

      {/* Background Decorative Element */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[400px] h-[400px] bg-slate-500/5 blur-[150px] pointer-events-none" />
    </div>
  );
};
