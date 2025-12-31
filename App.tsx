
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Participant, DrawResult } from './types';
import { generateFateDecree, generateSessionSummary } from './services/geminiService';
import WheelOfFate from './components/WheelOfFate';

const INITIAL_NAMES = [
  "愛麗絲", "博斯", "查理", "大衛", "伊娃", "法蘭克", "葛雷絲", "漢娜", "艾薩克", "珍妮"
];

const getInitialParticipants = (): Participant[] => {
  if (typeof window === 'undefined') return [];
  const params = new URLSearchParams(window.location.search);
  const namesParam = params.get('names');
  
  let baseNames = INITIAL_NAMES;
  if (namesParam) {
    try {
      const decoded = decodeURIComponent(namesParam).split(',');
      if (decoded.length === 10) {
        baseNames = decoded;
      }
    } catch (e) {
      console.error("Failed to decode names from URL");
    }
  }
  return baseNames.map((name, i) => ({ id: `p-${i}`, name, result: DrawResult.PENDING }));
};

const App: React.FC = () => {
  // Use lazy initializer for state to ensure it's set correctly on mount
  const [participants, setParticipants] = useState<Participant[]>(getInitialParticipants);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingWinners, setRemainingWinners] = useState(8);
  const [remainingLosers, setRemainingLosers] = useState(2);
  const [showResultModal, setShowResultModal] = useState(false);
  const [lastResult, setLastResult] = useState<{name: string, result: DrawResult, decree: string} | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  
  const outcomesRef = useRef<(DrawResult)[]>([]);

  useEffect(() => {
    shuffleOutcomes();
  }, []);

  const shuffleOutcomes = () => {
    const pool = [...Array(8).fill(DrawResult.WIN), ...Array(2).fill(DrawResult.LOSE)];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    outcomesRef.current = pool;
  };

  const handleNameChange = (id: string, newName: string) => {
    setParticipants(prev => prev.map(p => p.id === id ? { ...p, name: newName } : p));
  };

  const shareSetupLink = () => {
    const names = participants.map(p => p.name).join(',');
    const url = new URL(window.location.href);
    url.searchParams.set('names', names);
    navigator.clipboard.writeText(url.toString()).then(() => {
      alert("🔮 命運名單連結已複製！傳送給朋友即可載入相同名單。");
    });
  };

  const clearAllNames = () => {
    if (isSpinning || currentIndex > 0) return;
    setParticipants(prev => prev.map(p => ({ ...p, name: "" })));
  };

  const resetToDefault = () => {
    if (isSpinning || currentIndex > 0) return;
    setParticipants(INITIAL_NAMES.map((name, i) => ({ id: `p-${i}`, name, result: DrawResult.PENDING })));
  };

  const spin = async () => {
    if (isSpinning || currentIndex >= 10) return;
    if (!participants[currentIndex].name.trim()) {
      alert(`請先為第 ${currentIndex + 1} 位參與者輸入姓名`);
      return;
    }

    setIsSpinning(true);
    const extraRotations = 7 + Math.random() * 5;
    const targetSegment = currentIndex;
    const finalRotation = rotation + (extraRotations * 360) - (targetSegment * 36) - (rotation % 360);
    
    setRotation(finalRotation);

    setTimeout(async () => {
      const result = outcomesRef.current[currentIndex];
      const participantName = participants[currentIndex].name;
      
      const decree = await generateFateDecree(participantName, result);
      
      setParticipants(prev => {
        const next = [...prev];
        next[currentIndex] = { ...next[currentIndex], result, decree };
        return next;
      });

      setLastResult({ name: participantName, result, decree });
      setShowResultModal(true);
      
      if (result === DrawResult.WIN) setRemainingWinners(prev => prev - 1);
      else setRemainingLosers(prev => prev - 1);

      setCurrentIndex(prev => prev + 1);
      setIsSpinning(false);
    }, 5000);
  };

  const shareFinalResults = async () => {
    setIsGeneratingSummary(true);
    try {
      const summary = await generateSessionSummary(participants);
      const winners = participants.filter(p => p.result === DrawResult.WIN).map(p => p.name).join(', ');
      const losers = participants.filter(p => p.result === DrawResult.LOSE).map(p => p.name).join(', ');
      
      const shareText = `🔮 【命運金輪】試煉結果公告 🔮\n\n📜 命運總結：\n${summary}\n\n✨ 獲選之人：${winners}\n🌙 遺珠之人：${losers}\n\n#命運金輪 #命運的抉擇`;
      
      await navigator.clipboard.writeText(shareText);
      alert("✨ 全場命運報告已複製！可以分享給朋友們了。");
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const resetApp = () => {
    if (isSpinning) return;
    if (confirm("確定要重置所有抽籤結果嗎？名單將會保留。")) {
      setParticipants(prev => prev.map(p => ({ ...p, result: DrawResult.PENDING, decree: undefined })));
      setRotation(0);
      setCurrentIndex(0);
      setRemainingWinners(8);
      setRemainingLosers(2);
      setShowResultModal(false);
      setLastResult(null);
      shuffleOutcomes();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-8 px-4 relative z-10">
      <header className="text-center mb-10">
        <h1 className="text-5xl md:text-7xl font-cinzel font-bold text-yellow-500 tracking-[0.2em] gold-text-glow mb-4">
          命運金輪
        </h1>
        <div className="flex items-center justify-center gap-4">
          <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-yellow-500/50"></div>
          <p className="text-yellow-200/60 font-cinzel italic tracking-widest text-sm md:text-base">
            DECIDERE FATUM
          </p>
          <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-yellow-500/50"></div>
        </div>
      </header>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Panel: Participants */}
        <div className="lg:col-span-3 glass-panel rounded-3xl p-6 flex flex-col border-t-yellow-500/30">
          <div className="flex justify-between items-center mb-6 border-b border-yellow-500/20 pb-4">
            <h2 className="text-xl font-cinzel text-yellow-400 font-bold tracking-wider">
              <i className="fa-solid fa-users-rays mr-2"></i> 參與者
            </h2>
            <div className="flex gap-2">
              <button onClick={shareSetupLink} className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all" title="分享名單網址">
                <i className="fa-solid fa-link"></i>
              </button>
              <button onClick={clearAllNames} disabled={currentIndex > 0 || isSpinning} className="p-2 text-gray-500 hover:text-red-400 disabled:opacity-30 transition-all" title="清空名單">
                <i className="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
          
          <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar flex-grow max-h-[60vh] lg:max-h-none">
            {participants.map((p, idx) => (
              <div key={p.id} className={`group flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${currentIndex === idx ? 'bg-yellow-500/20 border-yellow-500/40 shadow-[0_0_15px_rgba(212,175,55,0.1)]' : 'bg-white/5 border border-white/5'}`}>
                <span className="w-6 h-6 flex-shrink-0 flex items-center justify-center rounded-full bg-slate-900 text-yellow-500 font-bold text-[10px] border border-yellow-500/30">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={p.name}
                  onChange={(e) => handleNameChange(p.id, e.target.value)}
                  disabled={idx < currentIndex || isSpinning}
                  className="bg-transparent border-none focus:ring-0 text-white font-medium w-full p-0 placeholder-gray-700 disabled:opacity-50 transition-all"
                  placeholder="輸入靈魂之名..."
                />
                {p.result !== DrawResult.PENDING && (
                  <span className={`animate-in zoom-in duration-500 ${p.result === DrawResult.WIN ? 'text-green-400' : 'text-red-400'}`}>
                    {p.result === DrawResult.WIN ? <i className="fa-solid fa-crown"></i> : <i className="fa-solid fa-ghost"></i>}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Center: The Wheel */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center py-10">
          <div className="mb-10 flex gap-12 bg-black/40 px-8 py-4 rounded-full border border-yellow-500/20 backdrop-blur-md">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-1">獲選</p>
              <p className="text-3xl font-cinzel text-green-500 font-bold drop-shadow-[0_0_10px_rgba(34,197,94,0.3)]">{remainingWinners}</p>
            </div>
            <div className="w-[1px] h-10 bg-yellow-500/10 self-center"></div>
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-1">遺珠</p>
              <p className="text-3xl font-cinzel text-red-500 font-bold drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">{remainingLosers}</p>
            </div>
          </div>

          <div className="relative group">
            <div className="absolute inset-0 bg-yellow-500/10 blur-[100px] rounded-full group-hover:bg-yellow-500/20 transition-all duration-1000"></div>
            <WheelOfFate 
              rotation={rotation} 
              participants={participants.map(p => p.name || `靈魂`)} 
              isSpinning={isSpinning} 
            />
          </div>

          <div className="mt-14 flex items-center gap-6">
            <button
              onClick={spin}
              disabled={isSpinning || currentIndex >= 10}
              className={`group relative overflow-hidden px-12 py-5 rounded-2xl font-cinzel font-bold text-2xl tracking-widest transition-all duration-500
                ${(isSpinning || currentIndex >= 10) 
                  ? 'bg-slate-800 text-gray-600 cursor-not-allowed opacity-50' 
                  : 'bg-yellow-500 text-slate-950 hover:scale-105 active:scale-95 shadow-[0_10px_40px_rgba(212,175,55,0.3)] hover:shadow-[0_15px_60px_rgba(212,175,55,0.4)]'
                }`}
            >
              <span className="relative z-10 flex items-center gap-3">
                {isSpinning ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
                {currentIndex >= 10 ? '試煉結束' : '召喚命運'}
              </span>
              {!isSpinning && currentIndex < 10 && (
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              )}
            </button>
            
            <button
              onClick={resetApp}
              className="w-14 h-14 rounded-2xl border border-yellow-500/20 text-yellow-500/50 hover:text-yellow-500 hover:bg-yellow-500/10 hover:border-yellow-500/50 transition-all flex items-center justify-center"
              title="重置試煉"
            >
              <i className="fa-solid fa-rotate-right text-xl"></i>
            </button>
          </div>
          
          {currentIndex < 10 && !isSpinning && (
            <p className="mt-8 text-yellow-500/40 font-cinzel tracking-[0.5em] animate-pulse text-sm">
              當前待審者：{participants[currentIndex].name || `未知之魂`}
            </p>
          )}
        </div>

        {/* Right Panel: Scroll of Fate */}
        <div className="lg:col-span-3 glass-panel rounded-3xl p-6 flex flex-col border-t-yellow-500/30">
          <h2 className="text-xl font-cinzel text-yellow-400 mb-6 border-b border-yellow-500/20 pb-4 font-bold tracking-wider">
            <i className="fa-solid fa-scroll mr-2"></i> 命運紀事
          </h2>
          <div className="space-y-4 flex-grow overflow-y-auto pr-2 custom-scrollbar">
            {participants.filter(p => p.result !== DrawResult.PENDING).reverse().map((p) => (
              <div key={p.id} className="bg-slate-900/50 p-4 rounded-2xl border border-yellow-500/10 animate-in slide-in-from-right duration-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-white tracking-wide">{p.name}</span>
                  <span className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase tracking-tighter ${p.result === DrawResult.WIN ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {p.result === DrawResult.WIN ? '入選' : '遺珠'}
                  </span>
                </div>
                <p className="text-xs text-yellow-200/40 italic leading-relaxed">「{p.decree}」</p>
              </div>
            ))}
            {participants.every(p => p.result === DrawResult.PENDING) && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-700 opacity-50">
                <i className="fa-solid fa-feather text-4xl mb-4"></i>
                <p className="text-sm italic font-cinzel">The script is unwritten...</p>
              </div>
            )}
          </div>

          {currentIndex === 10 && (
            <button
              onClick={shareFinalResults}
              disabled={isGeneratingSummary}
              className="mt-6 w-full py-4 bg-indigo-900/50 hover:bg-indigo-800 text-indigo-200 rounded-2xl font-bold transition-all border border-indigo-500/30 flex items-center justify-center gap-3 shadow-xl"
            >
              {isGeneratingSummary ? <i className="fa-solid fa-circle-notch fa-spin"></i> : <i className="fa-solid fa-pen-nib"></i>}
              撰寫全場靈諭並複製
            </button>
          )}
        </div>
      </div>

      {/* Result Modal */}
      {showResultModal && lastResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="glass-panel w-full max-w-lg p-10 rounded-[3rem] border-2 border-yellow-500/40 text-center relative overflow-hidden shadow-[0_0_100px_rgba(212,175,55,0.2)]">
            {/* Modal Accents */}
            <div className={`absolute top-0 left-0 w-full h-2 ${lastResult.result === DrawResult.WIN ? 'bg-green-500' : 'bg-red-500'} opacity-50`}></div>
            
            <div className="relative z-10">
              <div className="mb-8">
                {lastResult.result === DrawResult.WIN ? (
                  <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/30 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                    <i className="fa-solid fa-award text-5xl text-green-400 animate-pulse"></i>
                  </div>
                ) : (
                  <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                    <i className="fa-solid fa-eye-slash text-5xl text-red-400"></i>
                  </div>
                )}
                <h3 className="text-4xl font-cinzel text-white font-bold mb-2 tracking-widest">{lastResult.name}</h3>
                <p className={`text-xl font-cinzel tracking-[0.3em] font-bold ${lastResult.result === DrawResult.WIN ? 'text-green-400' : 'text-red-400'}`}>
                  {lastResult.result === DrawResult.WIN ? 'BLESSED' : 'UNSEEN PATH'}
                </p>
              </div>

              <div className="bg-black/40 p-8 rounded-3xl mb-8 border border-white/5 relative group">
                <i className="fa-solid fa-quote-left absolute -top-3 -left-1 text-yellow-500/20 text-4xl"></i>
                <p className="text-xl text-yellow-100/80 italic font-medium leading-loose">
                  {lastResult.decree}
                </p>
                <i className="fa-solid fa-quote-right absolute -bottom-3 -right-1 text-yellow-500/20 text-4xl"></i>
              </div>

              <button
                onClick={() => setShowResultModal(false)}
                className="w-full py-5 bg-gradient-to-b from-yellow-400 to-yellow-600 text-slate-950 font-cinzel font-bold text-xl rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg"
              >
                領旨
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-20 text-yellow-500/20 text-xs tracking-[0.5em] font-cinzel flex flex-col items-center gap-4">
        <p>ORACULUM AUREUM • MMXXIV</p>
        <div className="flex gap-6 text-[10px] opacity-50 uppercase tracking-widest">
          <span>8 Winners</span>
          <span>2 Outcasts</span>
          <span>Eternal Fate</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
