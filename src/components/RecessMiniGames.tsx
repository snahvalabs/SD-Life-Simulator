import { useEffect, useRef, useState } from 'react';
import { Coins, Play, Star, X } from 'lucide-react';
import { KANTIN_MENU } from '../game/content';
import { sound } from '../game/sound';

// ======================================================
// 1. MINI-GAME: TANGKAP BOLA (LAPANGAN - BIMA)
// ======================================================
export function CatchBallMiniGame({
  highScore,
  onComplete,
  onClose,
}: {
  highScore: number;
  onComplete: (score: number, stars: number) => void;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'done'>('intro');
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(22);

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 420;
    const H = 260;
    canvas.width = W;
    canvas.height = H;

    let basketX = W / 2;
    let curScore = 0;
    let timer = 22;
    let spawnTimer = 0;
    let rafId = 0;
    let lastTime = performance.now();
    const keys = new Set<string>();

    interface DropItem {
      x: number;
      y: number;
      vy: number;
      kind: 'ball' | 'star' | 'rock';
    }
    const items: DropItem[] = [];

    const onKeyDown = (e: KeyboardEvent) => keys.add(e.key.toLowerCase());
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      basketX = Math.max(36, Math.min(W - 36, nx * W));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onMove);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      timer -= dt;
      setTimeLeft(Math.max(0, Math.ceil(timer)));
      if (timer <= 0) {
        sound.star();
        setScore(curScore);
        setPhase('done');
        return;
      }

      if (keys.has('arrowleft') || keys.has('a')) basketX = Math.max(36, basketX - 280 * dt);
      if (keys.has('arrowright') || keys.has('d')) basketX = Math.min(W - 36, basketX + 280 * dt);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = Math.max(0.38, 0.72 - (22 - timer) * 0.012);
        const r = Math.random();
        const kind: DropItem['kind'] = r < 0.58 ? 'ball' : r < 0.8 ? 'star' : 'rock';
        items.push({
          x: 28 + Math.random() * (W - 56),
          y: -18,
          vy: 115 + Math.random() * 55 + (22 - timer) * 2.5,
          kind,
        });
      }

      // Draw court sky background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#7DD3FC');
      grad.addColorStop(0.76, '#E0F2FE');
      grad.addColorStop(0.76, '#E27D48');
      grad.addColorStop(1, '#C25E2C');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Court line
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(0, H * 0.76, W, 3);

      // Update & draw falling items
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy * dt;

        // Collision with basket
        if (it.y >= H - 54 && it.y <= H - 22 && Math.abs(it.x - basketX) < 38) {
          if (it.kind === 'ball') {
            curScore += 10;
            sound.catch();
          } else if (it.kind === 'star') {
            curScore += 25;
            sound.star();
          } else {
            curScore = Math.max(0, curScore - 15);
            sound.hit();
          }
          setScore(curScore);
          items.splice(i, 1);
          continue;
        }
        if (it.y > H + 20) {
          items.splice(i, 1);
          continue;
        }

        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(it.kind === 'ball' ? '🏀' : it.kind === 'star' ? '⭐' : '🪨', it.x, it.y);
      }

      // Draw cheerful catching basket
      ctx.fillStyle = '#2A2135';
      ctx.fillRect(basketX - 34, H - 44, 68, 22);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(basketX - 32, H - 42, 64, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(basketX - 28, H - 38, 56, 3);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(basketX - 20, H - 31, 40, 4);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onMove);
    };
  }, [phase]);

  const starsEarned = score >= 120 ? 3 : score >= 50 ? 2 : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/70 p-4">
      <div className="game-panel animate-pop-in w-full max-w-lg overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#EA580C] px-5 py-3 text-white">
          <h2 className="font-display text-lg font-bold">Tangkap Bola · Bareng Bima</h2>
          <button onClick={onClose} aria-label="Tutup" className="cursor-pointer rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {phase === 'intro' && (
            <div className="py-4 text-center">
              <div className="text-5xl">🏀</div>
              <h3 className="mt-2 font-display text-xl font-bold text-[#2A2135]">
                Tangkap Bola &amp; Bintang!
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#5C5069]">
                Gerakkan keranjang dengan mouse/sentuh atau tombol panah kiri-kanan. Hindari batu!
              </p>
              {highScore > 0 && (
                <p className="mt-2 text-xs font-bold text-[#B45309]">Rekor terbaik: {highScore} poin</p>
              )}
              <button
                onClick={() => {
                  sound.click();
                  setScore(0);
                  setTimeLeft(22);
                  setPhase('playing');
                }}
                className="game-btn mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#EA580C] px-7 py-3 text-base font-bold text-white"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>Mulai Main!</span>
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-bold text-[#2A2135]">
                <span>Skor: <span className="font-mono text-[#EA580C]">{score}</span></span>
                <span>Waktu: <span className="font-mono">{timeLeft}d</span></span>
              </div>
              <canvas
                ref={canvasRef}
                className="w-full cursor-ew-resize rounded-2xl border-[3px] border-[#2A2135] touch-none"
              />
            </div>
          )}

          {phase === 'done' && (
            <div className="py-5 text-center">
              <div className="text-5xl">🏆</div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#2A2135]">
                Seru Banget! Skor: {score}
              </h3>
              <p className="mt-1 flex items-center justify-center gap-1 text-sm font-bold text-[#B45309]">
                Hadiah: +{starsEarned} <Star className="h-4 w-4 fill-[#FACC15]" />
              </p>
              <button
                onClick={() => {
                  sound.click();
                  onComplete(score, starsEarned);
                }}
                className="game-btn mt-5 cursor-pointer rounded-2xl bg-[#16A34A] px-7 py-2.5 text-sm font-bold text-white"
              >
                Selesai Istirahat
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ======================================================
// 2. MINI-GAME: LOMPAT TALI CERIA (HALAMAN - SINTA)
// ======================================================
export function JumpRopeMiniGame({
  highScore,
  onComplete,
  onClose,
}: {
  highScore: number;
  onComplete: (score: number, stars: number) => void;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const jumpRef = useRef(0);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'done'>('intro');
  const [jumps, setJumps] = useState(0);
  const [lives, setLives] = useState(3);

  const triggerJump = () => {
    jumpRef.current += 1;
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 420;
    const H = 250;
    canvas.width = W;
    canvas.height = H;

    let ropeAngle = 0;
    let speed = 3.2;
    let playerY = 0; // height off ground
    let playerVy = 0;
    let lastJumpTrig = jumpRef.current;
    let curJumps = 0;
    let curLives = 3;
    let checkedThisSwing = false;
    let flashHit = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        triggerJump();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Rope spin
      const prevSin = Math.sin(ropeAngle);
      ropeAngle += speed * dt;
      const curSin = Math.sin(ropeAngle);

      if (ropeAngle > Math.PI * 2) {
        ropeAngle -= Math.PI * 2;
        checkedThisSwing = false;
      }

      // Jump trigger
      if (jumpRef.current !== lastJumpTrig) {
        lastJumpTrig = jumpRef.current;
        if (playerY <= 2) {
          playerVy = 250;
          sound.jump();
        }
      }

      // Gravity
      playerY += playerVy * dt;
      playerVy -= 760 * dt;
      if (playerY < 0) {
        playerY = 0;
        playerVy = 0;
      }

      // When rope crosses bottom (sin passes 0 -> positive peak at PI/2)
      if (!checkedThisSwing && prevSin < 0.92 && curSin >= 0.92) {
        checkedThisSwing = true;
        if (playerY > 14) {
          curJumps += 1;
          setJumps(curJumps);
          sound.correct();
          speed = Math.min(5.6, speed + 0.14);
        } else {
          curLives -= 1;
          setLives(curLives);
          flashHit = 0.25;
          sound.hit();
          if (curLives <= 0) {
            setPhase('done');
            return;
          }
        }
      }

      if (flashHit > 0) flashHit -= dt;

      // Render sunny schoolyard
      ctx.fillStyle = flashHit > 0 ? '#FECACA' : '#93C5FD';
      ctx.fillRect(0, 0, W, 175);
      ctx.fillStyle = '#5EB94F';
      ctx.fillRect(0, 175, W, 75);

      const ropeBehind = Math.cos(ropeAngle) < 0;
      const ropeY = 165 + Math.sin(ropeAngle) * 58;

      const drawRope = () => {
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(68, 152);
        ctx.quadraticCurveTo(W / 2, ropeY, W - 68, 152);
        ctx.stroke();
      };

      if (ropeBehind) drawRope();

      // Holders (Sinta & Dimas icons)
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👧', 56, 178);
      ctx.fillText('👦', W - 56, 178);

      // Player shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(W / 2, 198, Math.max(10, 20 - playerY * 0.2), 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Player jumping sprite
      ctx.font = '38px sans-serif';
      ctx.fillText('😄', W / 2, 175 - playerY);

      if (!ropeBehind) drawRope();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [phase]);

  const starsEarned = jumps >= 10 ? 3 : jumps >= 5 ? 2 : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/70 p-4">
      <div className="game-panel animate-pop-in w-full max-w-lg overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#E11D48] px-5 py-3 text-white">
          <h2 className="font-display text-lg font-bold">Lompat Tali Ceria · Sinta</h2>
          <button onClick={onClose} aria-label="Tutup" className="cursor-pointer rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {phase === 'intro' && (
            <div className="py-4 text-center">
              <div className="text-5xl">🤸</div>
              <h3 className="mt-2 font-display text-xl font-bold text-[#2A2135]">
                Lompat Tepat Waktu!
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#5C5069]">
                Tekan tombol Spasi atau klik tombol Lompat saat tali kuning mendekati tanah!
              </p>
              {highScore > 0 && (
                <p className="mt-2 text-xs font-bold text-[#B45309]">Rekor terbaik: {highScore} lompatan</p>
              )}
              <button
                onClick={() => {
                  sound.click();
                  setJumps(0);
                  setLives(3);
                  setPhase('playing');
                }}
                className="game-btn mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#E11D48] px-7 py-3 text-base font-bold text-white"
              >
                <Play className="h-5 w-5 fill-white" />
                <span>Mulai Lompat!</span>
              </button>
            </div>
          )}

          {phase === 'playing' && (
            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-bold text-[#2A2135]">
                <span>Lompatan: <span className="font-mono text-[#E11D48]">{jumps}</span></span>
                <span>Kesempatan: {'❤️'.repeat(Math.max(0, lives))}</span>
              </div>
              <canvas
                ref={canvasRef}
                onPointerDown={triggerJump}
                className="w-full cursor-pointer rounded-2xl border-[3px] border-[#2A2135]"
              />
              <button
                onPointerDown={triggerJump}
                className="game-btn mt-3 w-full cursor-pointer rounded-2xl bg-[#FACC15] py-3 text-base font-bold text-[#2A2135]"
              >
                LOMPAT! (Spasi)
              </button>
            </div>
          )}

          {phase === 'done' && (
            <div className="py-5 text-center">
              <div className="text-5xl">🎉</div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#2A2135]">
                Hebat! {jumps} Lompatan Berhasil
              </h3>
              <p className="mt-1 flex items-center justify-center gap-1 text-sm font-bold text-[#B45309]">
                Hadiah: +{starsEarned} <Star className="h-4 w-4 fill-[#FACC15]" />
              </p>
              <button
                onClick={() => {
                  sound.click();
                  onComplete(jumps, starsEarned);
                }}
                className="game-btn mt-5 cursor-pointer rounded-2xl bg-[#16A34A] px-7 py-2.5 text-sm font-bold text-white"
              >
                Selesai Main
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ======================================================
// 3. MINI-GAME: HITUNG JAJAN KANTIN (BU RINA)
// ======================================================
export function KantinMiniGame({
  onComplete,
  onClose,
}: {
  onComplete: (score: number, stars: number) => void;
  onClose: () => void;
}) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [given, setGiven] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);

  const orders = [
    { item: KANTIN_MENU[0], qty: 1, paid: 5000 }, // Es Teh 2000, bayar 5000 -> kembali 3000
    { item: KANTIN_MENU[1], qty: 1, paid: 10000 }, // Bakso 5000, bayar 10000 -> kembali 5000
    { item: KANTIN_MENU[3], qty: 1, paid: 10000 }, // Nasi Uduk 4000, bayar 10000 -> kembali 6000
  ];

  const order = orders[round];
  const total = order.item.price * order.qty;
  const expectedChange = order.paid - total;

  const check = () => {
    if (given === expectedChange) {
      sound.correct();
      const ns = score + 1;
      setScore(ns);
      setFeedback('Pas! Terima kasih banyak sudah bantu Bu Rina!');
      setTimeout(() => {
        setFeedback('');
        setGiven(0);
        if (round + 1 < orders.length) {
          setRound((r) => r + 1);
        } else {
          sound.star();
          setDone(true);
        }
      }, 900);
    } else {
      sound.wrong();
      setFeedback(
        given < expectedChange
          ? 'Kembalian masih kurang sedikit, tambah lagi ya!'
          : 'Kembalian kebanyakan nih, tekan Reset untuk ulang.'
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/70 p-4">
      <div className="game-panel animate-pop-in w-full max-w-lg overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#D97706] px-5 py-3 text-white">
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold">Bantu Kantin Bu Rina</h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="cursor-pointer rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          {done ? (
            <div className="py-5 text-center">
              <div className="text-5xl">🍜</div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#2A2135]">
                Kasir Cilik Pintar!
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#5C5069]">
                Semua kembalian uang rupiah tepat sasaran!
              </p>
              <button
                onClick={() => {
                  sound.click();
                  onComplete(score * 30, 3);
                }}
                className="game-btn mt-5 cursor-pointer rounded-2xl bg-[#16A34A] px-7 py-2.5 text-sm font-bold text-white"
              >
                Ambil +3 Bintang
              </button>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#6E627A]">
                <span>Pembeli {round + 1} dari {orders.length}</span>
                <span>Hitung Kembalian</span>
              </div>

              <div className="rounded-2xl border-2 border-[#E6DEC8] bg-[#FFF8EB] p-4 text-center">
                <div className="text-5xl">{order.item.icon}</div>
                <div className="mt-1 font-display text-lg font-bold text-[#2A2135]">
                  {order.item.name} · Rp {total.toLocaleString('id-ID')}
                </div>
                <div className="mt-1 text-sm font-bold text-[#5C5069]">
                  Uang pembeli: <span className="text-[#16A34A]">Rp {order.paid.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="my-4 rounded-xl border-2 border-[#2A2135] bg-[#FAF4E6] px-4 py-2.5 text-center font-mono text-lg font-bold text-[#2A2135]">
                Kembalian: Rp {given.toLocaleString('id-ID')}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[1000, 2000, 5000].map((val) => (
                  <button
                    key={val}
                    onClick={() => {
                      sound.pop();
                      setGiven((g) => g + val);
                    }}
                    className="game-btn cursor-pointer rounded-xl bg-[#DCFCE7] py-2.5 text-xs font-bold text-[#14532D] hover:bg-[#BBF7D0]"
                  >
                    +Rp {val.toLocaleString('id-ID')}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => {
                    sound.click();
                    setGiven(0);
                    setFeedback('');
                  }}
                  className="game-btn cursor-pointer rounded-xl bg-[#F3EDE0] px-4 py-2.5 text-sm font-bold text-[#2A2135]"
                >
                  Reset
                </button>
                <button
                  onClick={check}
                  className="game-btn flex-1 cursor-pointer rounded-xl bg-[#D97706] py-2.5 text-sm font-bold text-white"
                >
                  Berikan Kembalian
                </button>
              </div>

              {feedback && (
                <p className="mt-3 rounded-xl bg-[#FAF4E6] px-3 py-2 text-center text-xs font-bold text-[#2A2135]">
                  {feedback}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
