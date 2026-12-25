import { useEffect, useRef } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { drawPixelCharacter } from '../game/pixelArt';
import { sound } from '../game/sound';

interface TitleScreenProps {
  hasSave: boolean;
  savedName?: string;
  onStartNew: () => void;
  onContinue: () => void;
}

export function TitleScreen({ hasSave, savedName, onStartNew, onContinue }: TitleScreenProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 480;
    const H = 270;
    canvas.width = W;
    canvas.height = H;
    ctx.imageSmoothingEnabled = false;

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      const t = (now - start) / 1000;

      // Cheerful morning sky
      const sky = ctx.createLinearGradient(0, 0, 0, 175);
      sky.addColorStop(0, '#4FA3E3');
      sky.addColorStop(0.65, '#8CD3F5');
      sky.addColorStop(1, '#FFF3C4');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 180);

      // Warm morning sun
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(390, 56, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(390, 56, 15, 0, Math.PI * 2);
      ctx.fill();

      // Drifting pixel clouds
      const drawCloud = (cx: number, cy: number, s = 1) => {
        const x = ((cx + t * 8 * s) % (W + 80)) - 40;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillRect(Math.round(x), cy, Math.round(38 * s), Math.round(10 * s));
        ctx.fillRect(Math.round(x + 8 * s), cy - Math.round(6 * s), Math.round(22 * s), Math.round(8 * s));
      };
      drawCloud(40, 38, 1.1);
      drawCloud(210, 54, 0.85);
      drawCloud(340, 32, 1.0);

      // Distant soft green hills
      ctx.fillStyle = '#5CB85C';
      ctx.beginPath();
      ctx.ellipse(100, 178, 160, 42, 0, 0, Math.PI * 2);
      ctx.ellipse(370, 182, 180, 48, 0, 0, Math.PI * 2);
      ctx.fill();

      // School building silhouette (Classic SD Putih Merah with terracotta roof!)
      ctx.fillStyle = '#D95E38'; // roof
      ctx.fillRect(108, 108, 264, 24);
      ctx.fillStyle = '#B04322';
      ctx.fillRect(104, 130, 272, 6);
      // School cream walls
      ctx.fillStyle = '#FFF8EE';
      ctx.fillRect(116, 136, 248, 52);
      // Red lower wall wainscoting
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(116, 172, 248, 16);
      // Windows
      for (let i = 0; i < 6; i++) {
        if (i === 2 || i === 3) continue;
        const wx = 128 + i * 38;
        ctx.fillStyle = '#7C5332';
        ctx.fillRect(wx, 146, 24, 20);
        ctx.fillStyle = '#93C5FD';
        ctx.fillRect(wx + 2, 148, 20, 16);
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(wx + 4, 150, 6, 5);
      }
      // Center classroom door
      ctx.fillStyle = '#78350F';
      ctx.fillRect(220, 148, 40, 40);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(224, 152, 14, 34);
      ctx.fillRect(242, 152, 14, 34);
      // Little sign above door
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(202, 134, 76, 12);
      ctx.fillStyle = '#2A2135';
      ctx.fillRect(202, 134, 76, 1);
      ctx.fillRect(202, 145, 76, 1);

      // Flagpole on left front
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(80, 96, 3, 96);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(79, 92, 5, 4);
      const fw = Math.round(Math.sin(t * 5) * 1.5);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(83, 98, 18, 6);
      ctx.fillRect(101, 98 + fw, 10, 6);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(83, 104, 18, 6);
      ctx.fillRect(101, 104 + fw, 10, 6);

      // Foreground schoolyard grass & stone walkway
      ctx.fillStyle = '#5EB94F';
      ctx.fillRect(0, 188, W, 82);
      ctx.fillStyle = '#6DC75D';
      ctx.fillRect(0, 188, W, 12);
      ctx.fillStyle = '#E8DCC2';
      ctx.beginPath();
      ctx.moveTo(212, 188);
      ctx.lineTo(268, 188);
      ctx.lineTo(318, 270);
      ctx.lineTo(162, 270);
      ctx.closePath();
      ctx.fill();

      // Cute flowers
      const flowers = ['#FF6B6B', '#FACC15', '#FFFFFF', '#F472B6'];
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = flowers[i % flowers.length];
        const fx = (i * 37 + 16) % W;
        if (fx > 170 && fx < 310) continue;
        const fy = 205 + (i * 19) % 50;
        ctx.fillRect(fx, fy, 4, 4);
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(fx + 1, fy + 1, 2, 2);
      }

      // Waving SD Boy & Girl standing happily in front of school!
      const bob1 = Math.sin(t * 2.5) * 0.5;
      drawPixelCharacter(
        ctx,
        142,
        242,
        {
          gender: 'cowok',
          skinTone: '#EAB887',
          hairStyle: 'spiky',
          hairColor: '#262028',
          outfit: 'sd_merah',
          hat: 'topi_sd',
          backpack: 'biru',
          glasses: false,
          shoesColor: '#232028',
        },
        { scale: 2, facing: 'down', wave: Math.sin(t * 6) > 0, walkPhase: bob1 > 0 ? t * 0.25 : 0 }
      );

      drawPixelCharacter(
        ctx,
        338,
        242,
        {
          gender: 'cewek',
          skinTone: '#F6CFA7',
          hairStyle: 'twin',
          hairColor: '#5A3825',
          outfit: 'sd_merah',
          hat: 'pita_merah',
          backpack: 'merah',
          glasses: false,
          shoesColor: '#232028',
        },
        { scale: 2, facing: 'down', wave: Math.sin(t * 6 + 1) > 0, blink: Math.floor(t * 2) % 9 === 0 }
      );

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#4FA3E3]">
      <canvas
        ref={bgCanvasRef}
        className="pixel-canvas absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#2A2135]/15 via-transparent to-[#2A2135]/25" />

      <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center px-6 text-center">
        <div className="animate-float-slow mb-3">
          <div className="inline-block rounded-2xl border-[3px] border-[#2A2135] bg-[#DC2626] px-4 py-1 font-display text-xs font-bold tracking-wide text-white shadow-[0_3px_0_#2A2135] sm:text-sm">
            GAME SIMULATOR ANAK SD
          </div>
          <h1
            className="mt-2 font-display text-4xl font-bold leading-tight text-white sm:text-6xl"
            style={{
              textShadow:
                '0 4px 0 #2A2135, 2px 0 0 #2A2135, -2px 0 0 #2A2135, 0 -2px 0 #2A2135, 2px 4px 0 #2A2135, -2px 4px 0 #2A2135',
            }}
          >
            SD Ceria Nusantara
          </h1>
        </div>

        <p className="mb-6 max-w-md rounded-2xl border-2 border-[#2A2135] bg-[#FFFDF7]/95 px-4 py-2.5 text-sm font-bold text-[#3A3045] shadow-[0_3px_0_#2A2135] sm:text-base">
          Pakai seragam putih merah, belajar Matematika &amp; Sains, main di jam istirahat, sampai lulus ke SMP!
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {hasSave && (
            <button
              onClick={() => {
                sound.click();
                onContinue();
              }}
              className="game-btn flex cursor-pointer items-center gap-2 rounded-2xl bg-[#FACC15] px-7 py-3.5 text-lg font-bold text-[#2A2135] hover:bg-[#FDE047]"
            >
              <Play className="h-5 w-5 fill-[#2A2135]" />
              <span>Lanjut ({savedName})</span>
            </button>
          )}
          <button
            onClick={() => {
              sound.schoolBell();
              onStartNew();
            }}
            className={`game-btn flex cursor-pointer items-center gap-2 rounded-2xl px-7 py-3.5 text-lg font-bold ${
              hasSave
                ? 'bg-[#FFFDF7] text-[#2A2135] hover:bg-[#F3EDE0]'
                : 'bg-[#DC2626] text-white hover:bg-[#EF4444]'
            }`}
          >
            {hasSave ? <RotateCcw className="h-5 w-5" /> : <Play className="h-5 w-5 fill-white" />}
            <span>{hasSave ? 'Main Baru' : 'Mulai Main'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
