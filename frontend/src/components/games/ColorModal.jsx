import React, { useState } from 'react';
import { ArrowRight, CheckCircle, RotateCcw } from 'lucide-react';

const DRAWINGS = [
  { id: 'house',      label: 'بيت' },
  { id: 'fish',       label: 'سمكة' },
  { id: 'flower',     label: 'زهرة' },
  { id: 'cat',        label: 'قطة' },
  { id: 'butterfly',  label: 'فراشة' },
  { id: 'rocket',     label: 'صاروخ' },
  { id: 'tree',       label: 'شجرة' },
  { id: 'star',       label: 'نجمة' },
];

const PALETTE = [
  '#fef08a','#eab308','#fde047','#fed7aa','#ea580c','#fb923c','#fbbf24','#ef4444','#dc2626','#fca5a5',
  '#67e8f9','#22d3ee','#34d399','#10b981','#4ade80','#22c55e','#86efac','#a3e635','#facc15','#f97316',
  '#c084fc','#a855f7','#818cf8','#6366f1','#3b82f6','#60a5fa','#93c5fd','#38bdf8','#0ea5e9','#06b6d4',
  '#ffffff','#000000','#64748b','#cbd5e1','#f472b6','#78350f','#a16207','#db2777','#f43f5e','#e879f9',
];

export default function ColorModal({ isOpen, onClose, onAddPoints }) {
  const [selectedImg, setSelectedImg] = useState('house');
  const [activeColor, setActiveColor] = useState('#e74c3c');
  const [fills, setFills] = useState({});

  if (!isOpen) return null;

  const handleFill = (partId) => setFills(prev => ({ ...prev, [partId]: activeColor }));
  const handleReset = () => setFills({});
  const handleFinish = () => { onAddPoints(20); onClose(); };

  const f = (id) => fills[id] || '#ffffff';
  const fp = (id, e) => { e.stopPropagation(); handleFill(id); };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">

        {/* Header */}
        <div className="p-3 bg-gradient-to-r from-pink-200 via-purple-200 to-blue-200 flex items-center justify-between border-b border-purple-200">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/60 text-slate-700 transition">
              <ArrowRight className="w-5 h-5" />
            </button>
            <span className="font-black text-slate-800 text-base">تلوين الصور</span>
          </div>
          <div className="px-3 py-1 bg-amber-400 text-amber-950 rounded-full font-black text-xs shadow-xs">
            20 نقطة
          </div>
        </div>

        {/* Drawing Selector */}
        <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-xs">
          {DRAWINGS.map(d => (
            <button
              key={d.id}
              onClick={() => { setSelectedImg(d.id); setFills({}); }}
              className={`px-3 py-1 rounded-xl font-bold transition flex-shrink-0 ${selectedImg === d.id ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white border text-slate-700'}`}
            >
              {d.label}
            </button>
          ))}
        </div>

        {/* 40-Color Palette */}
        <div className="p-3 bg-slate-50 border-b border-slate-200">
          <div className="grid grid-cols-10 gap-1.5 justify-items-center">
            {PALETTE.map((c, i) => (
              <button
                key={i}
                onClick={() => setActiveColor(c)}
                className={`w-6 h-6 rounded-full border transition-transform ${
                  activeColor === c ? 'scale-125 border-emerald-800 ring-2 ring-emerald-500' : 'border-slate-300 hover:scale-110'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-200">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <span>اللون النشط:</span>
              <div className="w-8 h-5 rounded border border-slate-300 shadow-xs" style={{ backgroundColor: activeColor }} />
            </div>
            <button onClick={handleReset} className="px-3 py-1 bg-white border border-slate-300 hover:bg-rose-50 text-rose-600 font-bold text-xs rounded-xl flex items-center gap-1 transition">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>مسح الكل</span>
            </button>
          </div>
        </div>

        {/* SVG Canvas */}
        <div className="p-4 flex-1 flex flex-col items-center justify-center bg-slate-100 select-none overflow-y-auto">
          <div className="w-full max-w-[380px] bg-white rounded-2xl border-2 border-slate-300 p-3 shadow-sm flex items-center justify-center">

            {/* ── HOUSE ── */}
            {selectedImg === 'house' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                <circle cx="310" cy="60" r="32" fill={f('sun')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('sun', e)} />
                <ellipse cx="85" cy="58" rx="45" ry="20" fill={f('cloud')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('cloud', e)} />
                <polygon points="200,58 88,148 312,148" fill={f('roof')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('roof', e)} />
                <rect x="105" y="148" width="190" height="112" fill={f('body')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('body', e)} />
                <rect x="122" y="162" width="37" height="37" fill={f('win1')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('win1', e)} />
                <rect x="241" y="162" width="37" height="37" fill={f('win2')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('win2', e)} />
                <rect x="183" y="177" width="34" height="83" fill={f('door')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('door', e)} />
                <line x1="20" y1="260" x2="380" y2="260" stroke="#1e293b" strokeWidth="4" />
              </svg>
            )}

            {/* ── FISH ── */}
            {selectedImg === 'fish' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                <polygon points="85,150 25,98 25,202" fill={f('tail')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('tail', e)} />
                <ellipse cx="225" cy="150" rx="115" ry="72" fill={f('body')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('body', e)} />
                <circle cx="288" cy="133" r="11" fill="#0f172a" />
                <ellipse cx="200" cy="130" rx="30" ry="18" fill={f('stripe')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('stripe', e)} />
                <polygon points="210,150 165,182 165,118" fill={f('fin')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('fin', e)} />
                <ellipse cx="225" cy="185" rx="55" ry="18" fill={f('belly')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('belly', e)} />
              </svg>
            )}

            {/* ── FLOWER ── */}
            {selectedImg === 'flower' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                <line x1="200" y1="175" x2="200" y2="285" stroke="#1e293b" strokeWidth="6" />
                <ellipse cx="162" cy="225" rx="30" ry="14" fill={f('leaf1')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('leaf1', e)} />
                <ellipse cx="238" cy="245" rx="30" ry="14" fill={f('leaf2')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('leaf2', e)} />
                <ellipse cx="200" cy="82" rx="30" ry="40" fill={f('p1')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('p1', e)} />
                <ellipse cx="200" cy="175" rx="30" ry="40" fill={f('p2')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('p2', e)} />
                <ellipse cx="148" cy="128" rx="40" ry="30" fill={f('p3')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('p3', e)} />
                <ellipse cx="252" cy="128" rx="40" ry="30" fill={f('p4')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('p4', e)} />
                <circle cx="200" cy="130" r="30" fill={f('center')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('center', e)} />
              </svg>
            )}

            {/* ── CAT ── */}
            {selectedImg === 'cat' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                <polygon points="130,100 108,38 162,80" fill={f('ear1')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('ear1', e)} />
                <polygon points="270,100 292,38 238,80" fill={f('ear2')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('ear2', e)} />
                <circle cx="200" cy="118" r="62" fill={f('head')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('head', e)} />
                <ellipse cx="200" cy="222" rx="72" ry="56" fill={f('body')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('body', e)} />
                <circle cx="178" cy="112" r="7" fill="#0f172a" />
                <circle cx="222" cy="112" r="7" fill="#0f172a" />
                <polygon points="200,130 193,122 207,122" fill="#e11d48" />
                <line x1="200" y1="130" x2="200" y2="145" stroke="#1e293b" strokeWidth="2" />
                <line x1="200" y1="145" x2="180" y2="155" stroke="#1e293b" strokeWidth="2" />
                <line x1="200" y1="145" x2="220" y2="155" stroke="#1e293b" strokeWidth="2" />
                {/* Tail */}
                <path d="M270 260 Q320 230 310 200" stroke="#1e293b" strokeWidth="4" fill="none" />
              </svg>
            )}

            {/* ── BUTTERFLY ── */}
            {selectedImg === 'butterfly' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                {/* Body */}
                <ellipse cx="200" cy="150" rx="8" ry="55" fill={f('body')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('body', e)} />
                {/* Top left wing */}
                <ellipse cx="140" cy="110" rx="68" ry="55" fill={f('wTL')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('wTL', e)} />
                {/* Top right wing */}
                <ellipse cx="260" cy="110" rx="68" ry="55" fill={f('wTR')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('wTR', e)} />
                {/* Bottom left wing */}
                <ellipse cx="148" cy="192" rx="52" ry="40" fill={f('wBL')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('wBL', e)} />
                {/* Bottom right wing */}
                <ellipse cx="252" cy="192" rx="52" ry="40" fill={f('wBR')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('wBR', e)} />
                {/* Wing spots */}
                <circle cx="148" cy="110" r="15" fill={f('spot1')} stroke="#1e293b" strokeWidth="2" onClick={e => fp('spot1', e)} />
                <circle cx="252" cy="110" r="15" fill={f('spot2')} stroke="#1e293b" strokeWidth="2" onClick={e => fp('spot2', e)} />
                {/* Antennae */}
                <line x1="195" y1="96" x2="168" y2="62" stroke="#1e293b" strokeWidth="2" />
                <circle cx="166" cy="60" r="4" fill="#1e293b" />
                <line x1="205" y1="96" x2="232" y2="62" stroke="#1e293b" strokeWidth="2" />
                <circle cx="234" cy="60" r="4" fill="#1e293b" />
              </svg>
            )}

            {/* ── ROCKET ── */}
            {selectedImg === 'rocket' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                {/* Rocket body */}
                <rect x="165" y="80" width="70" height="130" rx="12" fill={f('rocketBody')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('rocketBody', e)} />
                {/* Nose cone */}
                <polygon points="200,30 165,80 235,80" fill={f('nose')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('nose', e)} />
                {/* Window */}
                <circle cx="200" cy="130" r="22" fill={f('window')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('window', e)} />
                {/* Left fin */}
                <polygon points="165,160 130,215 165,210" fill={f('finL')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('finL', e)} />
                {/* Right fin */}
                <polygon points="235,160 270,215 235,210" fill={f('finR')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('finR', e)} />
                {/* Flame */}
                <ellipse cx="200" cy="225" rx="22" ry="14" fill={f('flame')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('flame', e)} />
                <ellipse cx="200" cy="240" rx="12" ry="10" fill={f('flame2')} stroke="#1e293b" strokeWidth="2" onClick={e => fp('flame2', e)} />
                {/* Stars */}
                {[[60,55],[330,45],[350,160],[48,190]].map(([sx,sy],i) => (
                  <polygon key={i}
                    points={`${sx},${sy-8} ${sx+3},${sy-2} ${sx+9},${sy-2} ${sx+4},${sy+2} ${sx+6},${sy+9} ${sx},${sy+5} ${sx-6},${sy+9} ${sx-4},${sy+2} ${sx-9},${sy-2} ${sx-3},${sy-2}`}
                    fill={f(`star${i}`)} stroke="#1e293b" strokeWidth="1.5"
                    onClick={e => fp(`star${i}`, e)}
                  />
                ))}
              </svg>
            )}

            {/* ── TREE ── */}
            {selectedImg === 'tree' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                {/* Trunk */}
                <rect x="180" y="210" width="40" height="65" fill={f('trunk')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('trunk', e)} />
                {/* Bottom leaves */}
                <polygon points="200,140 100,235 300,235" fill={f('leaves3')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('leaves3', e)} />
                {/* Middle leaves */}
                <polygon points="200,100 115,195 285,195" fill={f('leaves2')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('leaves2', e)} />
                {/* Top leaves */}
                <polygon points="200,45 128,150 272,150" fill={f('leaves1')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('leaves1', e)} />
                {/* Fruits/ornaments */}
                {[[155,185],[245,185],[170,210],[230,210],[200,165]].map(([fx,fy],i) => (
                  <circle key={i} cx={fx} cy={fy} r="10" fill={f(`fruit${i}`)} stroke="#1e293b" strokeWidth="2" onClick={e => fp(`fruit${i}`, e)} />
                ))}
                {/* Ground */}
                <line x1="20" y1="275" x2="380" y2="275" stroke="#1e293b" strokeWidth="4" />
              </svg>
            )}

            {/* ── STAR ── */}
            {selectedImg === 'star' && (
              <svg viewBox="0 0 400 300" className="w-full cursor-pointer">
                {/* Big star */}
                <polygon
                  points="200,30 225,105 305,105 242,152 265,228 200,182 135,228 158,152 95,105 175,105"
                  fill={f('bigStar')} stroke="#1e293b" strokeWidth="4" onClick={e => fp('bigStar', e)}
                />
                {/* Inner circle decoration */}
                <circle cx="200" cy="145" r="30" fill={f('innerCircle')} stroke="#1e293b" strokeWidth="3" onClick={e => fp('innerCircle', e)} />
                {/* Small stars around */}
                {[[68,55,16],[332,55,16],[48,215,13],[352,215,13],[200,272,12]].map(([sx,sy,sr],i) => (
                  <circle key={i} cx={sx} cy={sy} r={sr} fill={f(`smallStar${i}`)} stroke="#1e293b" strokeWidth="2" onClick={e => fp(`smallStar${i}`, e)} />
                ))}
                {/* Sparkle lines */}
                {[[80,30],[320,30],[50,170],[350,170]].map(([lx,ly],i) => (
                  <g key={i}>
                    <line x1={lx} y1={ly} x2={lx+12} y2={ly+12} stroke="#1e293b" strokeWidth="2" />
                    <line x1={lx+12} y1={ly} x2={lx} y2={ly+12} stroke="#1e293b" strokeWidth="2" />
                  </g>
                ))}
              </svg>
            )}

          </div>
          <p className="text-[11px] text-slate-500 mt-2 text-center">
            اختر لونك واضغط على اي جزء من الصورة لتلوينه
          </p>
        </div>

        {/* Footer */}
        <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">تم تلوين {Object.keys(fills).length} جزء</span>
          <button
            onClick={handleFinish}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
          >
            <span>انهيت التلوين</span>
            <CheckCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
