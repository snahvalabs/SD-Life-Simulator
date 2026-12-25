import { useEffect, useRef } from 'react';
import { SCHOOL_NPCS } from '../game/content';
import { drawPixelCharacter, drawSchoolWorld, drawTree } from '../game/pixelArt';
import { sound } from '../game/sound';
import type { Direction, InteractableSpot, MissionProgress, PlayerAppearance } from '../game/types';
import {
  INTERACTABLE_SPOTS,
  TILE_SIZE,
  WORLD_DATA,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getZoneAt,
  isPositionBlocked,
} from '../game/worldMap';

interface GameCanvasProps {
  appearance: PlayerAppearance;
  progress: MissionProgress;
  playerPosRef: React.MutableRefObject<{ x: number; y: number }>;
  inputEnabled: boolean;
  touchDirRef: React.MutableRefObject<{ x: number; y: number }>;
  interactTriggerRef: React.MutableRefObject<number>;
  onNearbySpotChange: (spot: InteractableSpot | null) => void;
  onZoneChange: (zoneName: string) => void;
  onInteractSpot: (spot: InteractableSpot) => void;
}

export function GameCanvas({
  appearance,
  progress,
  playerPosRef,
  inputEnabled,
  touchDirRef,
  interactTriggerRef,
  onNearbySpotChange,
  onZoneChange,
  onInteractSpot,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ appearance, progress, inputEnabled, onNearbySpotChange, onZoneChange, onInteractSpot });
  propsRef.current = { appearance, progress, inputEnabled, onNearbySpotChange, onZoneChange, onInteractSpot };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const keys = new Set<string>();
    let targetPos: { x: number; y: number; spotId?: string } | null = null;
    let facing: Direction = 'down';
    let walkPhase = 0;
    let stepSoundTimer = 0;
    let lastNearbyId: string | null = null;
    let lastZoneId = '';
    let lastInteractCounter = interactTriggerRef.current;
    let camX = 0;
    let camY = 0;

    // Virtual pixel resolution for crisp charming pixel art zoom
    let viewW = 480;
    let viewH = 270;

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      // Pick pixel zoom factor (~2.5x–3x) so characters look chunky, cute & readable
      const targetScale = w < 640 ? 2.1 : w < 1100 ? 2.6 : 2.9;
      viewW = Math.max(280, Math.round(w / targetScale));
      viewH = Math.max(200, Math.round(h / targetScale));
      canvas.width = viewW;
      canvas.height = viewH;
      ctx.imageSmoothingEnabled = false;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const findNearestSpot = (px: number, py: number): InteractableSpot | null => {
      let best: InteractableSpot | null = null;
      let bestDist = Infinity;
      for (const spot of INTERACTABLE_SPOTS) {
        const dx = px - spot.x;
        const dy = py - spot.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= spot.radius && dist < bestDist) {
          best = spot;
          bestDist = dist;
        }
      }
      return best;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!propsRef.current.inputEnabled) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) {
        e.preventDefault();
      }
      keys.add(k);
      if (k === 'e' || k === ' ' || k === 'enter') {
        const spot = findNearestSpot(playerPosRef.current.x, playerPosRef.current.y);
        if (spot) {
          sound.pop();
          propsRef.current.onInteractSpot(spot);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!propsRef.current.inputEnabled) return;
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const wx = (camX + nx * viewW) / TILE_SIZE;
      const wy = (camY + ny * viewH) / TILE_SIZE;

      // Check if clicked directly on an NPC / interactable spot
      let clickedSpot: InteractableSpot | null = null;
      for (const spot of INTERACTABLE_SPOTS) {
        if (Math.hypot(wx - spot.x, wy - spot.y) <= 1.65) {
          clickedSpot = spot;
          break;
        }
      }

      if (clickedSpot) {
        const dist = Math.hypot(playerPosRef.current.x - clickedSpot.x, playerPosRef.current.y - clickedSpot.y);
        if (dist <= clickedSpot.radius) {
          sound.pop();
          propsRef.current.onInteractSpot(clickedSpot);
          targetPos = null;
          return;
        }
        targetPos = { x: clickedSpot.x, y: clickedSpot.y + 0.6, spotId: clickedSpot.id };
      } else {
        targetPos = { x: wx, y: wy };
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);

    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const t = now / 1000;

      const { appearance: app, progress: prog, inputEnabled: active } = propsRef.current;

      // Handle external touch interact button
      if (interactTriggerRef.current !== lastInteractCounter) {
        lastInteractCounter = interactTriggerRef.current;
        if (active) {
          const spot = findNearestSpot(playerPosRef.current.x, playerPosRef.current.y);
          if (spot) {
            sound.pop();
            propsRef.current.onInteractSpot(spot);
          }
        }
      }

      // Compute movement vector
      let vx = 0;
      let vy = 0;
      if (active) {
        if (keys.has('arrowup') || keys.has('w')) vy -= 1;
        if (keys.has('arrowdown') || keys.has('s')) vy += 1;
        if (keys.has('arrowleft') || keys.has('a')) vx -= 1;
        if (keys.has('arrowright') || keys.has('d')) vx += 1;

        if (Math.abs(touchDirRef.current.x) > 0.1 || Math.abs(touchDirRef.current.y) > 0.1) {
          vx = touchDirRef.current.x;
          vy = touchDirRef.current.y;
          targetPos = null;
        } else if (vx !== 0 || vy !== 0) {
          targetPos = null;
        } else if (targetPos) {
          const dx = targetPos.x - playerPosRef.current.x;
          const dy = targetPos.y - playerPosRef.current.y;
          const d = Math.hypot(dx, dy);
          if (d < 0.35) {
            if (targetPos.spotId) {
              const s = INTERACTABLE_SPOTS.find((it) => it.id === targetPos?.spotId);
              if (s) {
                sound.pop();
                propsRef.current.onInteractSpot(s);
              }
            }
            targetPos = null;
          } else {
            vx = dx / d;
            vy = dy / d;
            // If clicked a spot and now close enough, auto trigger
            if (targetPos.spotId) {
              const s = INTERACTABLE_SPOTS.find((it) => it.id === targetPos?.spotId);
              if (s && Math.hypot(playerPosRef.current.x - s.x, playerPosRef.current.y - s.y) <= s.radius * 0.88) {
                sound.pop();
                propsRef.current.onInteractSpot(s);
                targetPos = null;
                vx = 0;
                vy = 0;
              }
            }
          }
        }
      } else {
        targetPos = null;
      }

      // Normalize & move with axis-separated collision sliding
      const mag = Math.hypot(vx, vy);
      if (mag > 0.01) {
        vx /= mag;
        vy /= mag;
        const speed = 5.4; // tiles per second
        const nextX = playerPosRef.current.x + vx * speed * dt;
        const nextY = playerPosRef.current.y + vy * speed * dt;

        let moved = false;
        if (!isPositionBlocked(nextX, playerPosRef.current.y)) {
          playerPosRef.current.x = nextX;
          moved = true;
        }
        if (!isPositionBlocked(playerPosRef.current.x, nextY)) {
          playerPosRef.current.y = nextY;
          moved = true;
        }
        if (!moved && targetPos) {
          targetPos = null;
        }

        if (Math.abs(vx) > Math.abs(vy)) {
          facing = vx < 0 ? 'left' : 'right';
        } else {
          facing = vy < 0 ? 'up' : 'down';
        }
        walkPhase += dt * 1.3;
        stepSoundTimer -= dt;
        if (moved && stepSoundTimer <= 0) {
          sound.step();
          stepSoundTimer = 0.28;
        }
      } else {
        walkPhase = 0;
        stepSoundTimer = 0;
      }

      // Update zone & nearby interactable
      const zone = getZoneAt(playerPosRef.current.x, playerPosRef.current.y);
      if (zone.id !== lastZoneId) {
        lastZoneId = zone.id;
        propsRef.current.onZoneChange(zone.name);
      }

      const nearby = findNearestSpot(playerPosRef.current.x, playerPosRef.current.y);
      const nextNearbyId = nearby?.id ?? null;
      if (nextNearbyId !== lastNearbyId) {
        lastNearbyId = nextNearbyId;
        propsRef.current.onNearbySpotChange(nearby);
      }

      // Smooth camera centered on player, clamped inside world
      const desiredCamX = playerPosRef.current.x * TILE_SIZE - viewW / 2;
      const desiredCamY = playerPosRef.current.y * TILE_SIZE - viewH / 2 - 8;
      const maxCamX = Math.max(0, WORLD_WIDTH - viewW);
      const maxCamY = Math.max(0, WORLD_HEIGHT - viewH);
      const targetCamX = Math.min(maxCamX, Math.max(0, desiredCamX));
      const targetCamY = Math.min(maxCamY, Math.max(0, desiredCamY));
      camX += (targetCamX - camX) * Math.min(1, dt * 8);
      camY += (targetCamY - camY) * Math.min(1, dt * 8);

      // Clear background
      ctx.fillStyle = '#2E7D32';
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.save();
      ctx.translate(-Math.round(camX), -Math.round(camY));

      const stageUnlocked = prog.examDone;
      drawSchoolWorld(ctx, t, {
        stageUnlocked,
        mathDone: prog.mathDone,
        scienceDone: prog.scienceDone,
      });

      // Click-to-walk target ring
      if (targetPos) {
        const pulse = Math.sin(t * 9) * 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(
          targetPos.x * TILE_SIZE,
          targetPos.y * TILE_SIZE,
          5 + pulse * 0.5,
          3 + pulse * 0.3,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      // Collect Y-sorted entities (Player, NPCs, Trees)
      type Renderable = { y: number; draw: () => void };
      const entities: Renderable[] = [];

      // Player
      entities.push({
        y: playerPosRef.current.y * TILE_SIZE,
        draw: () => {
          const px = playerPosRef.current.x * TILE_SIZE;
          const py = playerPosRef.current.y * TILE_SIZE;
          const blink = Math.floor(t * 2.2) % 10 === 0;
          drawPixelCharacter(ctx, px, py, app, {
            facing,
            walkPhase,
            blink,
            isGraduationToga: prog.graduated,
          });
          // Crisp tiny player name tag
          ctx.font = 'bold 6px Nunito, sans-serif';
          ctx.textAlign = 'center';
          const label = app.name || 'Aku';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(42, 33, 53, 0.78)';
          ctx.fillRect(Math.round(px - tw / 2 - 3), Math.round(py - 33), Math.round(tw + 6), 8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(label, Math.round(px), Math.round(py - 27));
        },
      });

      // NPCs with bob & floating mission marker (!)
      for (const npc of SCHOOL_NPCS) {
        entities.push({
          y: npc.y * TILE_SIZE,
          draw: () => {
            const nx = npc.x * TILE_SIZE;
            const ny = npc.y * TILE_SIZE;
            const blink = Math.floor((t + nx) * 2) % 11 === 0;
            drawPixelCharacter(ctx, nx, ny, npc.appearance, {
              facing: npc.facing,
              blink,
              walkPhase: 0,
            });

            // Determine floating quest marker
            let badgeText = '';
            let badgeColor = '#FACC15';
            if (npc.id === 'bu_sari' && !prog.mathDone) badgeText = '!';
            if (npc.id === 'pak_budi' && !prog.scienceDone) badgeText = '!';
            if (npc.id === 'citra' && !prog.bahasaDone) badgeText = '!';
            if (npc.id === 'bima' && prog.recessPlayed === 0) {
              badgeText = '★';
              badgeColor = '#FB923C';
            }
            if (npc.id === 'bu_rina' && prog.kantinHighScore === 0) {
              badgeText = '★';
              badgeColor = '#34D399';
            }
            if (npc.id === 'sinta' && prog.jumpHighScore === 0) {
              badgeText = '★';
              badgeColor = '#F472B6';
            }
            if (badgeText) {
              const floatY = Math.round(Math.sin(t * 5 + nx) * 2);
              const mx = Math.round(nx);
              const my = Math.round(ny - 34 + floatY);
              ctx.fillStyle = '#2A2135';
              ctx.fillRect(mx - 5, my - 5, 10, 10);
              ctx.fillStyle = badgeColor;
              ctx.fillRect(mx - 4, my - 4, 8, 8);
              ctx.fillStyle = '#2A2135';
              ctx.font = 'bold 7px sans-serif';
              ctx.textAlign = 'center';
              ctx.fillText(badgeText, mx, my + 2.5);
            }

            // Small name label under feet or when nearby
            if (nearby?.npcId === npc.id) {
              ctx.font = 'bold 6px Nunito, sans-serif';
              ctx.textAlign = 'center';
              const tw = ctx.measureText(npc.name).width;
              ctx.fillStyle = '#FEF3C7';
              ctx.fillRect(Math.round(nx - tw / 2 - 3), Math.round(ny + 2), Math.round(tw + 6), 8);
              ctx.fillStyle = '#2A2135';
              ctx.fillText(npc.name, Math.round(nx), Math.round(ny + 8));
            }
          },
        });
      }

      // Trees
      for (const tree of WORLD_DATA.trees) {
        entities.push({
          y: tree.y * TILE_SIZE,
          draw: () => drawTree(ctx, tree.x, tree.y, tree.size, t),
        });
      }

      entities.sort((a, b) => a.y - b.y);
      for (const e of entities) e.draw();

      // World sign labels drawn on top for instant kid-friendly orientation!
      const drawSign = (label: string, sx: number, sy: number, bg: string) => {
        ctx.font = 'bold 6px Fredoka, sans-serif';
        ctx.textAlign = 'center';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = '#2A2135';
        ctx.fillRect(Math.round(sx - tw / 2 - 4), Math.round(sy - 6), Math.round(tw + 8), 10);
        ctx.fillStyle = bg;
        ctx.fillRect(Math.round(sx - tw / 2 - 3), Math.round(sy - 5), Math.round(tw + 6), 8);
        ctx.fillStyle = '#2A2135';
        ctx.fillText(label, Math.round(sx), Math.round(sy + 1));
      };

      drawSign('KELAS 6A', 176, 189, '#FEF3C7');
      drawSign('TAMAN SAINS', 560, 56, '#DCFCE7');
      drawSign('PANGGUNG WISUDA', 376, 44, stageUnlocked ? '#FDE047' : '#FFFFFF');
      drawSign('KANTIN', 160, 294, '#FEF3C7');
      drawSign('LAPANGAN', 526, 260, '#FFEDD5');
      drawSign('LOKER', 280, 200, '#DBEAFE');

      if (prog.mathDone && prog.scienceDone && !prog.examDone) {
        const floatY = Math.round(Math.sin(t * 5) * 2);
        drawSign('UJIAN AKHIR!', 96, 122 + floatY, '#FDE047');
      }
      if (prog.examDone && !prog.graduated) {
        const floatY = Math.round(Math.sin(t * 5) * 2);
        drawSign('WISUDA!', 376, 78 + floatY, '#FDE047');
      }

      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [playerPosRef, touchDirRef, interactTriggerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pixel-canvas block h-full w-full cursor-pointer touch-none"
      aria-label="Dunia Sekolah SD Ceria Nusantara"
    />
  );
}
