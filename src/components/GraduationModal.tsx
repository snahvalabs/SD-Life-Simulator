import { useState } from 'react';
import { Award, GraduationCap, RotateCcw, Sparkles, Star } from 'lucide-react';
import { sound } from '../game/sound';
import type { MissionProgress, PlayerAppearance } from '../game/types';
import { PixelAvatar } from './PixelAvatar';

interface GraduationModalProps {
  appearance: PlayerAppearance;
  progress: MissionProgress;
  stars: number;
  onContinueExploring: () => void;
  onNewGame: () => void;
}

export function GraduationModal({
  appearance,
  progress,
  stars,
  onContinueExploring,
  onNewGame,
}: GraduationModalProps) {
  const [showSmp, setShowSmp] = useState(false);

  const avg = Math.round(
    (progress.mathScore +
      progress.scienceScore +
      progress.bahasaScore +
      progress.examScore) /
      4
  );

  const predicate =
    avg >= 90 ? 'Cumlaude / Sangat Memuaskan' : avg >= 80 ? 'Sangat Baik' : 'Lulus dengan Bangga';

  const confettiColors = ['#DC2626', '#FACC15', '#3B82F6', '#16A34A', '#F472B6', '#FFFFFF'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#1E3A8A] via-[#2563EB] to-[#60A5FA] p-4">
      {/* Cheerful falling confetti */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className="confetti-piece absolute top-0 block h-3 w-2 rounded-sm"
            style={{
              left: `${(i * 3.7) % 100}%`,
              backgroundColor: confettiColors[i % confettiColors.length],
              animationDuration: `${2.8 + (i % 5) * 0.7}s`,
              animationDelay: `${(i % 7) * 0.35}s`,
            }}
          />
        ))}
      </div>

      <div className="game-panel animate-pop-in relative z-10 max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-5 sm:p-7">
        {/* Diploma Banner */}
        <div className="text-center">
          <div className="mx-auto mb-2 inline-flex items-center gap-2 rounded-full border-2 border-[#2A2135] bg-[#FACC15] px-4 py-1 text-xs font-bold text-[#2A2135]">
            <GraduationCap className="h-4 w-4" />
            <span>Upacara Kelulusan SD Ceria Nusantara</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-[#2A2135] sm:text-4xl">
            Selamat Lulus SD, {appearance.name}!
          </h1>
          <p className="mt-1 text-sm font-semibold text-[#5C5069]">
            {showSmp
              ? 'Wah, seragam Putih-Biru SMP keren sekali! Kamu siap ke jenjang baru.'
              : 'Kamu telah menyelesaikan semua pelajaran dan siap melanjutkan ke SMP!'}
          </p>
        </div>

        {/* Character Transformation Showcase */}
        <div className="my-5 flex flex-col items-center gap-4 rounded-2xl border-2 border-[#E6DEC8] bg-gradient-to-b from-[#EFF6FF] to-[#FEF3C7] p-4 sm:flex-row sm:justify-around">
          <div className="flex flex-col items-center">
            <PixelAvatar
              appearance={appearance}
              width={108}
              height={132}
              scale={4}
              animate={true}
              isGraduationToga={!showSmp}
              isSmpUniform={showSmp}
              wave={true}
            />
            <button
              onClick={() => {
                sound.star();
                setShowSmp((v) => !v);
              }}
              className="game-btn mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1E4E8C] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#2563EB]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{showSmp ? 'Pakai Toga Wisuda SD' : 'Coba Seragam SMP!'}</span>
            </button>
          </div>

          {/* Report Card */}
          <div className="w-full max-w-xs rounded-2xl border-2 border-[#2A2135] bg-white p-4">
            <div className="mb-2 flex items-center gap-2 border-b border-[#E6DEC8] pb-2 font-display text-sm font-bold text-[#2A2135]">
              <Award className="h-4 w-4 text-[#D97706]" />
              <span>Ringkasan Ijazah &amp; Rapor</span>
            </div>
            <div className="space-y-1.5 text-sm font-bold text-[#3A3045]">
              <div className="flex justify-between">
                <span>Matematika</span>
                <span className="font-mono tabular-nums">{progress.mathScore}</span>
              </div>
              <div className="flex justify-between">
                <span>Sains / IPA</span>
                <span className="font-mono tabular-nums">{progress.scienceScore}</span>
              </div>
              <div className="flex justify-between">
                <span>Bahasa Indonesia</span>
                <span className="font-mono tabular-nums">{progress.bahasaScore}</span>
              </div>
              <div className="flex justify-between">
                <span>Ujian Akhir SD</span>
                <span className="font-mono tabular-nums">{progress.examScore}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-[#E6DEC8] pt-2 text-[#1E4E8C]">
                <span>Rata-rata</span>
                <span className="font-mono text-lg tabular-nums">{avg}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#B45309]">
                <span>Total Bintang</span>
                <span className="flex items-center gap-1 font-mono">
                  {stars} <Star className="h-3.5 w-3.5 fill-[#FACC15]" />
                </span>
              </div>
            </div>
            <div className="mt-3 rounded-lg bg-[#DCFCE7] px-2.5 py-1.5 text-center text-xs font-bold text-[#166534]">
              {predicate}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => {
              sound.click();
              onContinueExploring();
            }}
            className="game-btn cursor-pointer rounded-2xl bg-[#FFFDF7] px-6 py-2.5 text-sm font-bold text-[#2A2135] hover:bg-[#F3EDE0]"
          >
            Jalan-jalan di Sekolah
          </button>
          <button
            onClick={() => {
              sound.schoolBell();
              onNewGame();
            }}
            className="game-btn flex cursor-pointer items-center gap-2 rounded-2xl bg-[#16A34A] px-7 py-2.5 text-sm font-bold text-white hover:bg-[#22C55E]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Siap ke SMP / Main Lagi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
