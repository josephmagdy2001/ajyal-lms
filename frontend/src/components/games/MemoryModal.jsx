import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';

const SYMBOLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];
const COLORS  = ['#ef4444','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#8b5cf6','#ec4899','#10b981','#f59e0b','#6366f1','#14b8a6'];
const LABELS  = ['الف','ب','ج','د','هـ','و','ز','ح','ط','ي','ك','ل'];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(pairs) {
  const deck = [];
  for (let i = 0; i < pairs; i++) {
    deck.push({ id: i * 2,     sym: i, label: LABELS[i], color: COLORS[i] });
    deck.push({ id: i * 2 + 1, sym: i, label: LABELS[i], color: COLORS[i] });
  }
  return shuffle(deck);
}

export default function MemoryModal({ isOpen, onClose, onAddPoints }) {
  const [pairs, setPairs]       = useState(6);   // 6, 8, 12 pairs
  const [inGame, setInGame]     = useState(false);
  const [cards, setCards]       = useState([]);
  const [flipped, setFlipped]   = useState([]);  // indices of face-up cards
  const [matched, setMatched]   = useState([]);  // sym ids matched
  const [moves, setMoves]       = useState(0);
  const [lock, setLock]         = useState(false);
  const [won, setWon]           = useState(false);
  const [timer, setTimer]       = useState(0);

  // Timer
  useEffect(() => {
    if (!inGame || won) return;
    const t = setInterval(() => setTimer(p => p + 1), 1000);
    return () => clearInterval(t);
  }, [inGame, won]);

  const startGame = useCallback((p) => {
    setPairs(p);
    setCards(buildDeck(p));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setLock(false);
    setWon(false);
    setTimer(0);
    setInGame(true);
  }, []);

  const handleFlip = (idx) => {
    if (lock) return;
    if (flipped.includes(idx)) return;
    if (matched.includes(cards[idx].sym)) return;

    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      setLock(true);
      const [a, b] = newFlipped;
      if (cards[a].sym === cards[b].sym) {
        // Match!
        const newMatched = [...matched, cards[a].sym];
        setMatched(newMatched);
        setFlipped([]);
        setLock(false);
        if (newMatched.length === pairs) {
          setWon(true);
          const pts = pairs >= 12 ? 50 : pairs >= 8 ? 35 : 20;
          onAddPoints(pts);
        }
      } else {
        setTimeout(() => {
          setFlipped([]);
          setLock(false);
        }, 950);
      }
    }
  };

  const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`;

  const cols = pairs === 6 ? 3 : pairs === 8 ? 4 : 4;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">

        {/* Header */}
        <div className="p-3 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/20 transition">
              <ArrowRight className="w-5 h-5" />
            </button>
            <span className="font-black text-sm">لعبة الذاكرة</span>
          </div>
          {inGame && (
            <div className="flex items-center gap-3 text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
              <span>{fmtTime(timer)}</span>
              <span>|</span>
              <span>{moves} خطوة</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 flex-1 flex flex-col items-center bg-slate-100 overflow-y-auto">
          {!inGame ? (
            <div className="w-full text-center space-y-5 py-4">

              {/* Icon */}
              <div className="w-20 h-20 mx-auto rounded-3xl bg-violet-100 flex items-center justify-center">
                <svg viewBox="0 0 48 48" className="w-12 h-12">
                  <rect x="4" y="8" width="18" height="14" rx="4" fill="#8b5cf6"/>
                  <rect x="26" y="8" width="18" height="14" rx="4" fill="#6366f1"/>
                  <rect x="4" y="26" width="18" height="14" rx="4" fill="#ec4899"/>
                  <rect x="26" y="26" width="18" height="14" rx="4" fill="#f97316"/>
                  <text x="13" y="19" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">A</text>
                  <text x="35" y="19" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">A</text>
                  <text x="13" y="37" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">B</text>
                  <text x="35" y="37" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">?</text>
                </svg>
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-900">لعبة الذاكرة</h3>
                <p className="text-xs text-slate-500 mt-1">اقلب البطاقات وابحث عن الازواج المتطابقة بأقل عدد من الخطوات!</p>
              </div>

              <div className="space-y-2">
                <button onClick={() => startGame(6)} className="w-full py-3 rounded-xl font-bold text-sm bg-emerald-600 text-white shadow-sm">
                  سهل — 6 ازواج (12 بطاقة)
                </button>
                <button onClick={() => startGame(8)} className="w-full py-3 rounded-xl font-bold text-sm bg-amber-500 text-white shadow-sm">
                  متوسط — 8 ازواج (16 بطاقة)
                </button>
                <button onClick={() => startGame(12)} className="w-full py-3 rounded-xl font-bold text-sm bg-rose-600 text-white shadow-sm">
                  صعب — 12 زوج (24 بطاقة)
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-3">

              {/* Progress */}
              <div className="w-full bg-white rounded-xl px-4 py-2 flex items-center justify-between shadow border border-slate-200 text-xs font-bold">
                <span className="text-violet-700">تم: {matched.length}/{pairs} زوج</span>
                <span className="text-slate-500">{fmtTime(timer)}</span>
                <button
                  onClick={() => startGame(pairs)}
                  className="flex items-center gap-1 text-slate-500 hover:text-violet-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>اعادة</span>
                </button>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-violet-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(matched.length / pairs) * 100}%` }}
                />
              </div>

              {/* Card Grid */}
              <div
                className="grid gap-2 w-full"
                style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
              >
                {cards.map((card, idx) => {
                  const isFlipped  = flipped.includes(idx);
                  const isMatched  = matched.includes(card.sym);
                  const faceUp     = isFlipped || isMatched;
                  return (
                    <button
                      key={card.id}
                      onClick={() => handleFlip(idx)}
                      disabled={faceUp || lock}
                      className={`aspect-square rounded-xl font-black text-sm flex items-center justify-center transition-all duration-300 shadow-sm border-2 ${
                        isMatched
                          ? 'opacity-60 cursor-default border-transparent'
                          : faceUp
                          ? 'scale-105 border-white shadow-lg'
                          : 'bg-gradient-to-br from-violet-600 to-indigo-700 text-white/0 border-violet-500 hover:scale-105 active:scale-95'
                      }`}
                      style={faceUp ? { backgroundColor: card.color, color: '#fff', borderColor: card.color } : {}}
                    >
                      {faceUp ? card.label : '?'}
                    </button>
                  );
                })}
              </div>

              {/* Win screen */}
              {won && (
                <div className="w-full p-4 bg-white rounded-2xl shadow-lg border border-slate-200 text-center space-y-3">
                  <div className="text-2xl font-black text-violet-700">احسنت! انهيت اللعبة!</div>
                  <p className="text-sm text-slate-600">
                    الوقت: <strong>{fmtTime(timer)}</strong> — الخطوات: <strong>{moves}</strong>
                  </p>
                  <p className="text-xs text-emerald-700 font-bold">
                    {pairs >= 12 ? 'حصلت على 50 نقطة' : pairs >= 8 ? 'حصلت على 35 نقطة' : 'حصلت على 20 نقطة'}
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => startGame(pairs)} className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm rounded-xl">
                      العب مرة تانية
                    </button>
                    <button onClick={() => setInGame(false)} className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold text-sm rounded-xl">
                      تغيير المستوى
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
