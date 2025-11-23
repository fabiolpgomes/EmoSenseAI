
import React from 'react';
import { SentimentData } from '../types';
import { Zap, Timer } from 'lucide-react';

interface SentimentCardProps {
  data: SentimentData | null;
  isLoading: boolean;
}

export const SentimentCard: React.FC<SentimentCardProps> = ({ data, isLoading }) => {
  // State: Idle (Camera off / No data yet and not loading)
  if (!data && !isLoading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6 w-full max-w-md text-center shadow-xl min-h-[380px] flex flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center space-y-4 text-slate-400">
          <div className="p-4 bg-slate-700/30 rounded-full mb-2">
            <Zap className="w-10 h-10 opacity-70" />
          </div>
          <p className="text-lg font-medium">Aguardando...</p>
          <p className="text-sm opacity-60 max-w-[200px]">Inicie a câmera para começar a análise emocional.</p>
        </div>
      </div>
    );
  }

  // State: Loading (Analyzing or Initial Load) - Detailed Skeleton
  if (isLoading) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-xl animate-pulse min-h-[380px] flex flex-col">
        {/* Skeleton Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="h-3 w-32 bg-slate-500/50 rounded"></div>
          <div className="h-3 w-20 bg-slate-500/50 rounded"></div>
        </div>
        
        {/* Skeleton Content */}
        <div className="flex flex-col items-center w-full flex-grow justify-center space-y-6">
          {/* Emoji Placeholder */}
          <div className="h-24 w-24 bg-slate-500/50 rounded-full shadow-inner"></div>
          
          {/* Emotion Title Placeholder */}
          <div className="h-8 w-48 bg-slate-500/60 rounded"></div>
          
          {/* Description Placeholders */}
          <div className="w-full space-y-3 max-w-xs">
            <div className="h-3 w-full bg-slate-500/40 rounded"></div>
            <div className="h-3 w-5/6 mx-auto bg-slate-500/40 rounded"></div>
            <div className="h-3 w-4/6 mx-auto bg-slate-500/40 rounded"></div>
          </div>

          {/* Confidence Bar Placeholder */}
          <div className="w-full mt-4 space-y-3">
             <div className="h-4 w-full bg-slate-500/50 rounded-full"></div>
             <div className="flex justify-between w-full">
                <div className="h-3 w-16 bg-slate-500/40 rounded"></div>
                <div className="h-3 w-8 bg-slate-500/40 rounded"></div>
             </div>
          </div>
        </div>
      </div>
    );
  }

  // State: Data Display
  return (
    <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-600 rounded-2xl p-6 w-full max-w-md shadow-2xl transition-all duration-500 min-h-[380px] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase tracking-widest text-slate-400 font-semibold">Emoção Detectada</h2>
        <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Online
        </span>
      </div>
      
      <div className="flex flex-col items-center text-center flex-grow justify-center">
        <div className="text-8xl mb-4 filter drop-shadow-2xl transform hover:scale-110 transition-transform duration-300 cursor-default select-none">
          {data?.emoji || '😐'}
        </div>
        
        <h3 className="text-3xl font-bold text-white mb-2 tracking-tight">
          {data?.emotion || 'Neutro'}
        </h3>
        
        <p className="text-sky-200 text-sm italic mb-8 opacity-90 leading-relaxed max-w-xs">
          "{data?.description}"
        </p>

        <div className="w-full mt-auto">
          <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden relative shadow-inner">
            <div 
              className="bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-1000 ease-out relative"
              style={{ width: `${data?.confidence || 0}%` }}
            >
                <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
            </div>
          </div>
          <div className="flex justify-between w-full mt-2 text-xs text-slate-400 font-mono">
            <span>Confiança: {data?.confidence}%</span>
            {data?.latency && (
              <span className="flex items-center gap-1 text-slate-500">
                <Timer className="w-3 h-3" />
                {(data.latency / 1000).toFixed(1)}s
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
