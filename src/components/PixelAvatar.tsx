import { useEffect, useRef } from 'react';
import { renderPortraitCanvas } from '../game/pixelArt';
import type { Direction, PlayerAppearance } from '../game/types';

interface PixelAvatarProps {
  appearance: Omit<PlayerAppearance, 'name'>;
  width?: number;
  height?: number;
  scale?: number;
  facing?: Direction;
  animate?: boolean;
  isGraduationToga?: boolean;
  isSmpUniform?: boolean;
  wave?: boolean;
  className?: string;
}

export function PixelAvatar({
  appearance,
  width = 84,
  height = 96,
  scale = 3,
  facing = 'down',
  animate = true,
  isGraduationToga = false,
  isSmpUniform = false,
  wave = false,
  className = '',
}: PixelAvatarProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      const blink = animate ? Math.floor(elapsed * 2.5) % 9 === 0 : false;
      const walkPhase = animate ? elapsed * 0.65 : 0;
      renderPortraitCanvas(canvas, appearance, {
        facing,
        walkPhase: animate && wave ? 0 : walkPhase,
        scale,
        blink,
        isGraduationToga,
        isSmpUniform,
        wave,
      });
      if (animate) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw(start);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [appearance, facing, animate, scale, isGraduationToga, isSmpUniform, wave]);

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      className={`pixel-canvas block ${className}`}
    />
  );
}
