import React, { useState, useEffect } from 'react';
import { ArrowRight, RotateCcw, Trophy, CheckCircle, Sparkles } from 'lucide-react';

export default function PuzzleModal({ isOpen, onClose, onAddPoints }) {
  const [size, setSize] = useState(3); // 2, 3, 4
  const [tiles, setTiles] = useState([]);
  const [moves, setMoves] = useState(0);
  const [isWon, setIsWon] = useState(false);

  const initGame = (n = size) => {
    const total = n * n;
    let arr = [...Array(total).keys()]; // [0, 1, 2, ..., n*n-1] where 0 is blank

    // Shuffle solvable puzzle
    for (let i = 0; i < 200; i++) {
      const emptyIdx = arr.indexOf(0);
      const neighbors = [];
      if (emptyIdx % n > 0) neighbors.push(emptyIdx - 1); // left
      if (emptyIdx % n < n - 1) neighbors.push(emptyIdx + 1); // right
      if (emptyIdx >= n) neighbors.push(emptyIdx - n); // up
      if (emptyIdx < total - n) neighbors.push(emptyIdx + n); // down

      const randomNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];
      [arr[emptyIdx], arr[randomNeighbor]] = [arr[randomNeighbor], arr[emptyIdx]];
    }

    setTiles(arr);
    setMoves(0);
    setIsWon(false);
  };

  useEffect(() => {
    if (isOpen) {
      initGame(size);
    }
  }, [isOpen, size]);

  if (!isOpen) return null;

  const handleTileClick = (index) => {
    if (isWon) return;
    const emptyIdx = tiles.indexOf(0);
    const n = size;

    // Check adjacency
    const isAdjacent = (
      (Math.abs(index - emptyIdx) === 1 && Math.floor(index / n) === Math.floor(emptyIdx / n)) ||
      Math.abs(index - emptyIdx) === n
    );

    if (isAdjacent) {
      const newTiles = [...tiles];
      [newTiles[index], newTiles[emptyIdx]] = [newTiles[emptyIdx], newTiles[index]];
      setTiles(newTiles);
      setMoves(prev => prev + 1);

      // Check win condition: [1, 2, ..., total-1, 0]
      const win = newTiles.every((val, i) => val === (i + 1) % (n * n));
      if (win) {
        setIsWon(true);
        onAddPoints(25);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-3 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/20 text-white transition"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 font-black text-sm">
              <span>البازل بالمربعات المنزلقة</span>
              <span className="text-xl"></span>
            </div>
          </div>

          <div className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
            الحركات: {moves}
          </div>
        </div>

        {/* Level Controls */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-600">الشبكة:</span>
            <select
              value={size}
              onChange={(e) => {
                const s = +e.target.value;
                setSize(s);
                initGame(s);
              }}
              className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800"
            >
              <option value="2">2×2 (سهل)</option>
              <option value="3">3×3 (متوسط)</option>
              <option value="4">4×4 (صعب)</option>
            </select>
          </div>

          <button
            onClick={() => initGame(size)}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1 shadow-xs transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>لعبة جديدة</span>
          </button>
        </div>

        {/* Puzzle Board */}
        <div className="p-6 flex-1 flex flex-col items-center justify-center bg-slate-100">
          
          <div 
            className="grid gap-2 bg-slate-200 p-3 rounded-2xl shadow-inner max-w-[280px] w-full aspect-square"
            style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
          >
            {tiles.map((val, idx) => {
              if (val === 0) {
                return (
                  <div 
                    key={idx} 
                    className="w-full aspect-square bg-slate-300/40 rounded-xl border border-dashed border-slate-400"
                  />
                );
              }
              return (
                <button
                  key={idx}
                  onClick={() => handleTileClick(idx)}
                  className="w-full aspect-square bg-gradient-to-br from-amber-500 to-orange-600 text-white font-black text-xl sm:text-2xl rounded-xl shadow-md border-2 border-amber-300 active:scale-95 transition-transform flex items-center justify-center"
                >
                  {val}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 mt-4 text-center leading-relaxed">
            اضغط على المربع المجاور للمساحة الفارغة لتحريكه وترتيب الأرقام تصاعدياً.
          </p>

          {isWon && (
            <div className="mt-4 p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-center space-y-2 w-full animate-bounce">
              <h4 className="font-black text-base text-emerald-800 flex items-center justify-center gap-1.5">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>أحسنت يا عبقري! تم حل البازل </span>
              </h4>
              <p className="text-xs text-emerald-700 font-bold">
                أنجزت البازل في {moves} حركة | +25 نقطة تميز 
              </p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
