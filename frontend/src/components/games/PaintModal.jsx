import React, { useRef, useState, useEffect } from 'react';
import { 
  Palette, 
  Trash2, 
  Eraser, 
  PenTool, 
  CheckCircle, 
  ArrowRight,
  Download,
  Sparkles
} from 'lucide-react';

export default function PaintModal({ isOpen, onClose, onAddPoints }) {
  const canvasRef = useRef(null);
  const [color, setColor] = useState('#1b7f4b');
  const [lineWidth, setLineWidth] = useState(6);
  const [isDrawing, setIsDrawing] = useState(false);
  const [mode, setMode] = useState('draw'); // 'draw' | 'erase'

  const palette = [
    '#14365d', '#1b7f4b', '#f08a1c', '#d63031', 
    '#6c5ce7', '#f4b73f', '#000000', '#ffffff', 
    '#00cec9', '#e84393', '#fdcb6e', '#2d3436'
  ];

  useEffect(() => {
    if (isOpen && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = mode === 'erase' ? '#ffffff' : color;
    ctx.lineWidth = lineWidth;
    setIsDrawing(true);
  };

  const draw = (e) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  const handleFinish = () => {
    onAddPoints(15);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header directly inspired by image: rainbow banner + icon + score */}
        <div className="p-3 bg-gradient-to-r from-pink-200 via-purple-200 to-blue-200 flex items-center justify-between border-b border-purple-200">
          <div className="flex items-center gap-2">
            <button 
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/60 text-slate-700 transition"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1.5 font-black text-slate-800 text-base">
              <span>لوحة الرسم</span>
              <span className="text-xl"></span>
            </div>
          </div>

          <div className="px-3 py-1 bg-amber-400 text-amber-950 rounded-full font-black text-xs shadow-xs">
             15 نقطة
          </div>
        </div>

        {/* Banner emojis */}
        <div className="py-2 bg-gradient-to-r from-pink-100 via-purple-100 to-indigo-100 flex justify-center items-center gap-4 text-2xl border-b border-purple-100">
          <span></span>
          <span>️</span>
          <span></span>
          <span>️</span>
        </div>

        {/* Tools & Palette */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2">
          {/* Colors */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            {palette.map((c) => (
              <button
                key={c}
                onClick={() => { setColor(c); setMode('draw'); }}
                className={`w-7 h-7 rounded-full shadow-2xs border-2 transition-transform ${
                  color === c && mode === 'draw' ? 'scale-125 border-emerald-600' : 'border-white hover:scale-110'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>

          {/* Size slider & Clear / Erase */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <span>الحجم:</span>
              <input 
                type="range" 
                min="3" 
                max="24" 
                value={lineWidth} 
                onChange={(e) => setLineWidth(+e.target.value)} 
                className="w-24 accent-emerald-600"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setMode(mode === 'draw' ? 'erase' : 'draw')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                  mode === 'erase' ? 'bg-amber-500 text-white' : 'bg-white border border-slate-300 text-slate-700'
                }`}
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{mode === 'erase' ? 'الممحاة مفعلة' : 'ممحاة'}</span>
              </button>

              <button
                onClick={clearCanvas}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-300 text-rose-600 hover:bg-rose-50 transition flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح</span>
              </button>
            </div>
          </div>
        </div>

        {/* Canvas Area */}
        <div className="p-3 flex-1 flex justify-center bg-slate-100">
          <canvas
            ref={canvasRef}
            width={380}
            height={400}
            onPointerDown={startDrawing}
            onPointerMove={draw}
            onPointerUp={stopDrawing}
            onPointerLeave={stopDrawing}
            className="w-full max-w-[380px] h-[340px] sm:h-[400px] bg-white rounded-2xl border-2 border-slate-300 shadow-sm touch-none cursor-crosshair"
          />
        </div>

        {/* Footer CTA */}
        <div className="p-3 bg-white border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">ارسم وعبر عن إبداعك بألوانك المفضلة!</span>
          <button
            onClick={handleFinish}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow transition flex items-center gap-1.5"
          >
            <span>حفظ الإنجاز</span>
            <CheckCircle className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
