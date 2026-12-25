import React, { useRef, useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

const TIME_OPTIONS = [30, 60, 90, 120];

export default function FootballModal({ isOpen, onClose, onAddPoints }) {
  const canvasRef = useRef(null);
  const [level, setLevel] = useState(1);
  const [inGame, setInGame] = useState(false);
  const [scoreUser, setScoreUser] = useState(0);
  const [scoreAndy, setScoreAndy] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [selectedTime, setSelectedTime] = useState(60);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    if (!inGame || !isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const W = 360;
    const H = 540;

    // Goal dimensions
    const GW = 120;   // goal width
    const GD = 28;    // goal depth (net area)
    const gx = (W - GW) / 2;   // goal left edge

    // Top goal (Andy's): net from y=0 to y=GD
    // Bottom goal (User's): net from y=H-GD to y=H

    const sp  = [2.4, 3.1, 3.9][level - 1];   // player speed
    const asp = [1.3, 2.2, 3.1][level - 1];   // Andy speed

    let P  = { x: W / 2, y: H - 100 };
    let A  = { x: W / 2, y: 110 };
    let B  = { x: W / 2, y: H / 2, vx: 0, vy: 0 };
    let tg = { x: P.x, y: P.y };
    let AT = { x: W / 2, y: 110 };

    let ms = 0;   // user score (mirror of scoreUser)
    let ma = 0;   // andy score
    let hold = 35;
    let end = false;
    let animId;

    const resetBall = (kickOff) => {
      B.x = W / 2;
      B.y = H / 2;
      B.vx = kickOff === 'user' ? 0 : 0;
      B.vy = kickOff === 'user' ? -1.5 : 1.5;
      hold = 50;
    };

    // Pointer tracking
    const handlePointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      tg.x = (cx - rect.left) * (W / rect.width);
      tg.y = (cy - rect.top)  * (H / rect.height);
    };

    canvas.addEventListener('pointerdown', (e) => { handlePointer(e); canvas.addEventListener('pointermove', handlePointer); }, { passive: true });
    canvas.addEventListener('pointerup', () => canvas.removeEventListener('pointermove', handlePointer));
    canvas.addEventListener('touchstart', (e) => { handlePointer(e); canvas.addEventListener('touchmove', handlePointer, { passive: true }); }, { passive: true });
    canvas.addEventListener('touchend', () => canvas.removeEventListener('touchmove', handlePointer));

    const timerInterval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerInterval);
          end = true;
          setGameOver(true);
          const pts = ms > ma ? 35 : ms === ma ? 15 : 5;
          onAddPoints(pts);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // ── Draw helpers ──────────────────────────────────
    const drawField = () => {
      // Green pitch
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(0, 0, W, H);

      // Alternating stripes
      ctx.fillStyle = '#15803d';
      for (let i = 0; i < H; i += 54) ctx.fillRect(0, i, W, 27);

      // Top goal net (Andy's) – blue shaded
      ctx.fillStyle = 'rgba(37,99,235,0.18)';
      ctx.fillRect(gx, 0, GW, GD);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      // vertical lines in net
      for (let nx = gx; nx <= gx + GW; nx += 15) {
        ctx.beginPath(); ctx.moveTo(nx, 0); ctx.lineTo(nx, GD); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(gx, GD); ctx.lineTo(gx + GW, GD); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(gx, 0, GW, GD);
      // Label
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('مرمى Theador', W / 2, 20);

      // Bottom goal net (User's) – red shaded
      ctx.fillStyle = 'rgba(220,38,38,0.18)';
      ctx.fillRect(gx, H - GD, GW, GD);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fff';
      for (let nx = gx; nx <= gx + GW; nx += 15) {
        ctx.beginPath(); ctx.moveTo(nx, H - GD); ctx.lineTo(nx, H); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(gx, H - GD); ctx.lineTo(gx + GW, H - GD); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(gx, H - GD, GW, GD);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('مرمى أنت', W / 2, H - 10);

      // Field boundary
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.strokeRect(10, GD + 5, W - 20, H - (GD + 5) * 2);

      // Center line
      ctx.beginPath();
      ctx.moveTo(10, H / 2);
      ctx.lineTo(W - 10, H / 2);
      ctx.stroke();

      // Center circle
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 42, 0, Math.PI * 2);
      ctx.stroke();

      // Center dot
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawCirclePlayer = (x, y, color, label) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Cairo, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y);
    };

    const drawBall = () => {
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(B.x + 2, B.y + 4, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Ball
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(B.x, B.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Pentagon pattern
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(B.x, B.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    };

    const loop = () => {
      // 1. Move player toward finger
      const dx = tg.x - P.x;
      const dy = tg.y - P.y;
      const d  = Math.hypot(dx, dy);
      if (d > 3) {
        P.x += (dx / d) * Math.min(sp * 1.6, d);
        P.y += (dy / d) * Math.min(sp * 1.6, d);
      }
      P.x = Math.max(18, Math.min(W - 18, P.x));
      P.y = Math.max(GD + 18, Math.min(H - GD - 18, P.y));

      // 2. Andy AI chases ball aggressively toward user goal
      if (B.y > H * 0.5) {
        AT = { x: B.x * 0.5 + W * 0.25, y: 110 };
      } else if (A.y > B.y - 15) {
        AT = { x: B.x + (A.x < B.x ? -50 : 50), y: B.y - 30 };
      } else {
        AT = { x: B.x, y: B.y - 20 };
      }
      const adx = AT.x - A.x;
      const ady = AT.y - A.y;
      const ad  = Math.hypot(adx, ady);
      if (ad > 3) {
        A.x += (adx / ad) * Math.min(asp, ad);
        A.y += (ady / ad) * Math.min(asp, ad);
      }
      A.x = Math.max(18, Math.min(W - 18, A.x));
      A.y = Math.max(GD + 18, Math.min(H - GD - 18, A.y));

      // 3. Ball physics
      if (hold <= 0 && !end) {
        // Player pushes ball
        const bdx = B.x - P.x;
        const bdy = B.y - P.y;
        const bd  = Math.hypot(bdx, bdy) || 1;
        if (bd < 29) {
          B.vx = (bdx / bd) * (8 + sp);
          B.vy = (bdy / bd) * (8 + sp);
          B.x  = P.x + (bdx / bd) * 30;
          B.y  = P.y + (bdy / bd) * 30;
        }

        // Andy pushes ball
        const abdx = B.x - A.x;
        const abdy = B.y - A.y;
        const abd  = Math.hypot(abdx, abdy) || 1;
        if (abd < 29) {
          B.vx = (abdx / abd) * (8 + asp);
          B.vy = (abdy / abd) * (8 + asp);
          B.x  = A.x + (abdx / abd) * 30;
          B.y  = A.y + (abdy / abd) * 30;
        }

        B.x += B.vx;
        B.y += B.vy;
        B.vx *= 0.982;
        B.vy *= 0.982;

        // Side walls bounce
        if (B.x < 11)      { B.x = 11;    B.vx =  Math.abs(B.vx); }
        if (B.x > W - 11)  { B.x = W - 11; B.vx = -Math.abs(B.vx); }

        const inGoalX = B.x >= gx && B.x <= gx + GW;

        // ── TOP GOAL – User scores ──────────────────────
        if (B.y <= GD) {
          if (inGoalX) {
            // GOAL!
            ms++;
            setScoreUser(ms);
            resetBall('andy'); // Andy kicks off
          } else {
            // Hit the post/crossbar outside goal
            B.y = GD;
            B.vy = Math.abs(B.vy);
          }
        }

        // ── BOTTOM GOAL – Andy scores ──────────────────
        if (B.y >= H - GD) {
          if (inGoalX) {
            // GOAL!
            ma++;
            setScoreAndy(ma);
            resetBall('user'); // User kicks off
          } else {
            B.y = H - GD;
            B.vy = -Math.abs(B.vy);
          }
        }

        // Back wall of net (ball goes all the way in)
        if (B.y < 0)  { B.y = 0; B.vy = Math.abs(B.vy); }
        if (B.y > H)  { B.y = H; B.vy = -Math.abs(B.vy); }
      } else {
        hold--;
      }

      // ── Render ──────────────────────────────────────
      drawField();
      drawBall();
      drawCirclePlayer(P.x, P.y, '#2563eb', 'أنت');
      drawCirclePlayer(A.x, A.y, '#dc2626', 'Theador');

      if (!end) animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(timerInterval);
    };
  }, [inGame, isOpen, level, onAddPoints]);

  if (!isOpen) return null;

  const handleStartMatch = (lv) => {
    setLevel(lv);
    setScoreUser(0);
    setScoreAndy(0);
    setTimeLeft(selectedTime);
    setGameOver(false);
    setInGame(true);
  };

  const winner =
    scoreUser > scoreAndy ? 'user' : scoreUser === scoreAndy ? 'draw' : 'andy';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh]">

        {/* Header */}
        <div className="p-3 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/20 transition">
              <ArrowRight className="w-5 h-5" />
            </button>
            <span className="font-black text-sm">ماتش كورة ضد Theador</span>
          </div>
          {inGame && (
            <div className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full font-mono">
              {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-4 flex-1 flex flex-col items-center bg-slate-100 overflow-y-auto">
          {!inGame ? (
            <div className="w-full text-center space-y-5 py-4">

              {/* Icon */}
              <div className="w-20 h-20 mx-auto rounded-3xl bg-emerald-100 flex items-center justify-center">
                <svg viewBox="0 0 48 48" className="w-12 h-12">
                  <circle cx="24" cy="24" r="22" fill="#16a34a" stroke="#fff" strokeWidth="2"/>
                  <circle cx="24" cy="24" r="8" fill="#fff" stroke="#1e293b" strokeWidth="1.5"/>
                  <line x1="2" y1="24" x2="46" y2="24" stroke="#fff" strokeWidth="1.5"/>
                  <line x1="24" y1="2" x2="24" y2="46" stroke="#fff" strokeWidth="1.5"/>
                </svg>
              </div>

              <div>
                <h3 className="text-lg font-black text-slate-900">ماتش كورة ضد Theador</h3>
                <p className="text-xs text-slate-500 mt-1">حرك اصبعك على الملعب لتسجل اهداف في مرمى Theador وتفوز!</p>
              </div>

              {/* Time picker */}
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">مدة الماتش</p>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_OPTIONS.map(t => (
                    <button
                      key={t}
                      onClick={() => setSelectedTime(t)}
                      className={`py-2 rounded-xl text-xs font-black transition ${
                        selectedTime === t
                          ? 'bg-emerald-600 text-white shadow'
                          : 'bg-white border border-slate-200 text-slate-700'
                      }`}
                    >
                      {t < 60 ? `${t}ث` : `${t / 60}د`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Level picker */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">المستوى</p>
                <button onClick={() => handleStartMatch(1)} className="w-full py-3 rounded-xl font-bold text-xs bg-emerald-600 text-white shadow-sm">
                  سهل — Theador بطيء
                </button>
                <button onClick={() => handleStartMatch(2)} className="w-full py-3 rounded-xl font-bold text-xs bg-amber-500 text-white shadow-sm">
                  متوسط — Theador ذكي
                </button>
                <button onClick={() => handleStartMatch(3)} className="w-full py-3 rounded-xl font-bold text-xs bg-rose-600 text-white shadow-sm">
                  صعب — Theador سريع جدا
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center gap-2">

              {/* Score bar */}
              <div className="w-full flex items-center justify-between bg-white rounded-xl px-4 py-2 shadow border border-slate-200 text-sm font-black">
                <span className="text-blue-700">انت  {scoreUser}</span>
                <span className="text-slate-400 text-xs">VS</span>
                <span className="text-rose-700">{scoreAndy}  Theador</span>
              </div>

              {/* Canvas */}
              <canvas
                ref={canvasRef}
                width={360}
                height={540}
                className="w-full max-w-[320px] rounded-2xl border-2 border-white shadow-md touch-none cursor-pointer"
                style={{ touchAction: 'none' }}
              />

              <p className="text-[11px] text-slate-500 text-center leading-snug">
                حرك اصبعك على الملعب ليجري لاعبك الازرق ويضرب الكرة نحو مرمى Theador الاحمر في الاعلى
              </p>

              {/* Game Over */}
              {gameOver && (
                <div className="w-full p-4 bg-white rounded-2xl shadow-lg border border-slate-200 text-center space-y-3">
                  <div className="text-3xl font-black text-slate-900">
                    {winner === 'user' ? 'فزت على Theador!' : winner === 'draw' ? 'تعادل بطولي!' : 'فاز Theador!'}
                  </div>
                  <p className="text-lg font-black text-emerald-700">
                    {scoreUser} - {scoreAndy}
                  </p>
                  <p className="text-xs text-slate-500">
                    {winner === 'user' ? 'احسنت! حصلت على 35 نقطة' : winner === 'draw' ? 'حصلت على 15 نقطة' : 'حصلت على 5 نقاط. حاول تاني!'}
                  </p>
                  <button
                    onClick={() => setInGame(false)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl"
                  >
                    العب ماتش جديد
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
