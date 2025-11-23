
import React, { useState, useCallback } from 'react';
import { CameraFeed } from './components/CameraFeed';
import { SentimentCard } from './components/SentimentCard';
import { analyzeFaceFrame } from './services/geminiService';
import { SentimentData } from './types';
import { Play, Square, BrainCircuit } from 'lucide-react';

const App: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [sentimentData, setSentimentData] = useState<SentimentData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleFrameCapture = useCallback(async (base64Image: string) => {
    if (isAnalyzing) return; // Skip if already processing a frame

    setIsAnalyzing(true);
    const startTime = Date.now();

    try {
      // Call Gemini API
      const result = await analyzeFaceFrame(base64Image);
      const apiEndTime = Date.now();
      const latency = apiEndTime - startTime;
      
      // Ensure the skeleton is visible for at least 1.5 seconds for a smooth UX
      // otherwise it might flash too quickly
      const totalElapsedTime = Date.now() - startTime;
      const minLoadingTime = 1500;
      
      if (totalElapsedTime < minLoadingTime) {
        await new Promise(resolve => setTimeout(resolve, minLoadingTime - totalElapsedTime));
      }

      setSentimentData({ ...result, latency });
    } catch (error) {
      console.error("Analysis failed:", error);
      // Optionally handle transient errors silently or show a toast
    } finally {
      setIsAnalyzing(false);
    }
  }, [isAnalyzing]);

  const toggleActive = () => {
    if (isActive) {
      setIsActive(false);
      setSentimentData(null);
      setIsAnalyzing(false);
    } else {
      setIsActive(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-slate-200 flex flex-col items-center p-4 md:p-8">
      
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-8 pb-4 border-b border-slate-700/50">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <BrainCircuit className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-sky-400">
            EmoSense AI
          </h1>
        </div>
        <div className="text-xs md:text-sm text-slate-500 font-mono hidden md:block">
          Powered by Gemini 2.5 Flash
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8 items-start justify-items-center">
        
        {/* Left Column: Camera */}
        <div className="flex flex-col items-center w-full space-y-6">
          <CameraFeed 
            isActive={isActive} 
            onFrameCapture={handleFrameCapture}
            intervalMs={3000} // Reduced to 3s for snappier feeling
          />
          
          <button
            onClick={toggleActive}
            className={`
              flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1
              ${isActive 
                ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/20' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/20'
              }
            `}
          >
            {isActive ? (
              <>
                <Square className="w-5 h-5 fill-current" />
                Parar Análise
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                Iniciar Leitura Facial
              </>
            )}
          </button>

          <p className="text-sm text-slate-500 max-w-xs text-center">
            {isActive 
              ? "A câmera captura microexpressões periodicamente para análise profunda." 
              : "Clique em Iniciar para permitir o acesso à câmera e começar a detecção de emoções."}
          </p>
        </div>

        {/* Right Column: Results */}
        <div className="flex flex-col items-center w-full justify-center h-full min-h-[300px]">
          <SentimentCard 
            data={sentimentData} 
            isLoading={isActive && (isAnalyzing || !sentimentData)} 
          />

          {/* History or Tips could go here */}
          {sentimentData && (
            <div className="mt-8 grid grid-cols-2 gap-4 w-full max-w-md opacity-60 hover:opacity-100 transition-opacity">
              <div className="bg-slate-800/30 p-3 rounded-xl border border-slate-700/50">
                <div className="text-xs text-slate-400 uppercase font-bold mb-1">Modelo</div>
                <div className="text-sm text-sky-300">Gemini 2.5 Flash</div>
              </div>
              <div className="bg-slate-800/30 p-3 rounded-xl border border-slate-700/50">
                <div className="text-xs text-slate-400 uppercase font-bold mb-1">Status</div>
                <div className="text-sm text-emerald-300 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span>
                    Ativo
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
