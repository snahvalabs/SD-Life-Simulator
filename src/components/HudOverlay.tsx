import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  GraduationCap,
  MapPin,
  Shirt,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { InteractableSpot, MissionProgress, PlayerAppearance } from '../game/types';
import { PixelAvatar } from './PixelAvatar';

interface HudOverlayProps {
  appearance: PlayerAppearance;
  stars: number;
  zoneName: string;
  progress: MissionProgress;
  nearbySpot: InteractableSpot | null;
  muted: boolean;
  onToggleMute: () => void;
  onOpenWardrobe: () => void;
  onOpenGraduationView: () => void;
  onTriggerInteract: () => void;
  onTouchDir: (x: number, y: number) => void;
  onQuickTravel: (x: number, y: number) => void;
}

export function HudOverlay({
  appearance,
  stars,
  zoneName,
  progress,
  nearbySpot,
  muted,
  onToggleMute,
  onOpenWardrobe,
  onOpenGraduationView,
  onTriggerInteract,
  onTouchDir,
  onQuickTravel,
}: HudOverlayProps) {
  const [missionsOpen, setMissionsOpen] = useState(true);

  const tasks = [
    {
      label: 'Matematika (Bu Sari)',
      done: progress.mathDone,
      target: { x: 11.5, y: 7.4 },
    },
    {
      label: 'Sains IPA (Pak Budi)',
      done: progress.scienceDone,
      target: { x: 34.5, y: 7.6 },
    },
    {
      label: 'Bahasa (Citra)',
      done: progress.bahasaDone,
      target: { x: 15.2, y: 9.7 },
    },
    {
      label: 'Jam Istirahat (1 Mini-game)',
      done: progress.recessPlayed > 0,
      target: { x: 32.0, y: 21.6 },
    },
    {
      label: 'Ujian Akhir SD',
      done: progress.examDone,
      target: { x: 7.5, y: 7.5 },
      locked: !(progress.mathDone && progress.scienceDone),
    },
    {
      label: 'Wisuda di Panggung',
      done: progress.graduated,
      target: { x: 23.0, y: 7.2 },
      locked: !progress.examDone,
    },
  ];

  const completedCount = tasks.filter((t) => t.done).length;

  return (
    <>
      {/* Top-left compact player & location card */}
      <div className="pointer-events-none fixed left-3 top-3 z-20 flex flex-col gap-2 sm:left-4 sm:top-4">
        <div className="game-panel pointer-events-auto flex items-center gap-3 rounded-2xl px-3 py-2">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-[#2A2135] bg-[#E8F4FA]">
            <PixelAvatar
              appearance={appearance}
              width={40}
              height={46}
              scale={1.55}
              animate={false}
              isGraduationToga={progress.graduated}
            />
          </div>
          <div className="min-w-0">
            <div className="truncate font-display text-base font-bold leading-tight text-[#2A2135]">
              {appearance.name}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs font-bold text-[#6E627A]">
              <Star className="h-3.5 w-3.5 fill-[#FACC15] text-[#B45309]" />
              <span className="font-mono tabular-nums text-[#2A2135]">{stars}</span>
              <span aria-hidden="true">·</span>
              <MapPin className="h-3 w-3 text-[#DC2626]" />
              <span className="truncate max-w-[115px]">{zoneName}</span>
            </div>
          </div>
        </div>

        {/* Collapsible mission checklist */}
        <div className="game-panel pointer-events-auto hidden w-60 rounded-2xl p-2.5 sm:block">
          <button
            onClick={() => setMissionsOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between text-left"
          >
            <span className="font-display text-sm font-bold text-[#2A2135]">
              Misi Sekolah · {completedCount}/{tasks.length}
            </span>
            {missionsOpen ? (
              <ChevronUp className="h-4 w-4 text-[#6E627A]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[#6E627A]" />
            )}
          </button>

          {missionsOpen && (
            <ul className="mt-2 space-y-1.5 border-t border-[#E6DEC8] pt-2">
              {tasks.map((task, idx) => (
                <li key={idx}>
                  <button
                    onClick={() => onQuickTravel(task.target.x, task.target.y)}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left text-xs font-bold transition-colors hover:bg-[#F3EDE0] ${
                      task.done
                        ? 'text-[#16A34A] line-through'
                        : task.locked
                          ? 'text-[#9A8EA6]'
                          : 'text-[#2A2135]'
                    }`}
                  >
                    {task.done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
                    ) : (
                      <Circle className="h-3.5 w-3.5 shrink-0 text-[#9A8EA6]" />
                    )}
                    <span className="truncate">{task.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Top-right compact utility buttons */}
      <div className="fixed right-3 top-3 z-20 flex items-center gap-2 sm:right-4 sm:top-4">
        {progress.graduated && (
          <button
            onClick={onOpenGraduationView}
            className="game-btn flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FACC15] px-3 text-xs font-bold text-[#2A2135] whitespace-nowrap"
          >
            <GraduationCap className="h-4 w-4" />
            <span className="hidden sm:inline">Ijazah SD</span>
          </button>
        )}
        <button
          onClick={onOpenWardrobe}
          aria-label="Ganti Seragam"
          className="game-btn flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#FFFDF7] px-3 text-xs font-bold text-[#2A2135] hover:bg-[#F3EDE0] whitespace-nowrap"
        >
          <Shirt className="h-4 w-4 text-[#DC2626]" />
          <span className="hidden sm:inline">Seragam</span>
        </button>
        <button
          onClick={onToggleMute}
          aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
          className="game-btn flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#FFFDF7] text-[#2A2135] hover:bg-[#F3EDE0]"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile mission counter chip (top center on very small screens) */}
      <div className="pointer-events-none fixed left-3 top-[74px] z-20 sm:hidden">
        <div className="game-panel rounded-xl px-2.5 py-1 text-xs font-bold text-[#2A2135]">
          Misi {completedCount}/{tasks.length}
        </div>
      </div>

      {/* Nearby interactive prompt button (center-bottom) */}
      {nearbySpot && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4 sm:bottom-6">
          <button
            onClick={onTriggerInteract}
            className="game-btn pointer-events-auto flex cursor-pointer items-center gap-2 rounded-2xl bg-[#FACC15] px-5 py-2.5 text-sm font-bold text-[#2A2135] hover:bg-[#FDE047] sm:text-base whitespace-nowrap"
          >
            <span className="rounded bg-[#2A2135] px-1.5 py-0.5 font-mono text-xs text-white">
              Spasi
            </span>
            <span>{nearbySpot.label}</span>
          </button>
        </div>
      )}

      {/* Subtle desktop control tip */}
      {!nearbySpot && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 z-10 hidden -translate-x-1/2 rounded-xl bg-[#2A2135]/75 px-3.5 py-1.5 text-xs font-semibold text-white/95 sm:block">
          Gerak: Panah / WASD atau Klik Tanah · Interaksi: Spasi / Klik Teman
        </div>
      )}

      {/* Touch D-Pad for mobile / narrow viewports */}
      <div className="fixed bottom-4 left-4 z-20 grid grid-cols-3 gap-1 sm:hidden">
        <div />
        <button
          aria-label="Jalan ke atas"
          onPointerDown={() => onTouchDir(0, -1)}
          onPointerUp={() => onTouchDir(0, 0)}
          onPointerLeave={() => onTouchDir(0, 0)}
          onPointerCancel={() => onTouchDir(0, 0)}
          className="game-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFDF7]/90 text-lg font-bold text-[#2A2135]"
        >
          ▲
        </button>
        <div />
        <button
          aria-label="Jalan ke kiri"
          onPointerDown={() => onTouchDir(-1, 0)}
          onPointerUp={() => onTouchDir(0, 0)}
          onPointerLeave={() => onTouchDir(0, 0)}
          onPointerCancel={() => onTouchDir(0, 0)}
          className="game-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFDF7]/90 text-lg font-bold text-[#2A2135]"
        >
          ◀
        </button>
        <button
          aria-label="Jalan ke bawah"
          onPointerDown={() => onTouchDir(0, 1)}
          onPointerUp={() => onTouchDir(0, 0)}
          onPointerLeave={() => onTouchDir(0, 0)}
          onPointerCancel={() => onTouchDir(0, 0)}
          className="game-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFDF7]/90 text-lg font-bold text-[#2A2135]"
        >
          ▼
        </button>
        <button
          aria-label="Jalan ke kanan"
          onPointerDown={() => onTouchDir(1, 0)}
          onPointerUp={() => onTouchDir(0, 0)}
          onPointerLeave={() => onTouchDir(0, 0)}
          onPointerCancel={() => onTouchDir(0, 0)}
          className="game-btn flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFFDF7]/90 text-lg font-bold text-[#2A2135]"
        >
          ▶
        </button>
      </div>
    </>
  );
}
