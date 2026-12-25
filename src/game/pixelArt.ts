import type { Direction, PlayerAppearance } from './types';
import { BACKPACK_OPTIONS } from './content';
import { TILE_SIZE, WORLD_DATA, MAP_COLS, MAP_ROWS } from './worldMap';

const OUTLINE = '#2A2135';

function getBackpackHex(color: PlayerAppearance['backpack']): string {
  const found = BACKPACK_OPTIONS.find((b) => b.id === color);
  return found && found.hex !== 'transparent' ? found.hex : '';
}

function shadeHex(hex: string, amount: number): string {
  if (!hex || !hex.startsWith('#')) return hex;
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + amount));
  const b = Math.min(255, Math.max(0, (num & 255) + amount));
  return `rgb(${r},${g},${b})`;
}

export interface DrawCharOptions {
  facing?: Direction;
  walkPhase?: number; // 0 = idle, continuous phase for walk cycle
  isGraduationToga?: boolean;
  isSmpUniform?: boolean;
  blink?: boolean;
  scale?: number;
  wave?: boolean;
}

/**
 * Draws a crisp, cheerful 2D pixel-art SD character centered at bottom feet (cx, cy).
 * Logical pixel grid is roughly 16x24 pixels scaled by `scale`.
 */
export function drawPixelCharacter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  appearance: Omit<PlayerAppearance, 'name'>,
  opts: DrawCharOptions = {}
) {
  const s = opts.scale ?? 1;
  const facing = opts.facing ?? 'down';
  const walk = opts.walkPhase ?? 0;
  const moving = walk > 0.01;
  const stepA = moving ? Math.round(Math.sin(walk * 10) * 1.6) : 0;
  const bob = moving ? Math.abs(Math.round(Math.sin(walk * 10))) : 0;

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  ctx.scale(s, s);

  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // Ground shadow
  ctx.fillStyle = 'rgba(42, 33, 53, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, -1, 6.2, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outfit color palette
  let shirtMain = '#FFFFFF';
  let shirtShade = '#E2E8F0';
  let bottomMain = '#C8282E'; // SD Merah!
  let bottomShade = '#9B1D22';
  let tieColor = '#D92626';
  let vestColor = '';

  if (opts.isSmpUniform) {
    // Seragam SMP Putih-Biru
    shirtMain = '#FFFFFF';
    shirtShade = '#E2E8F0';
    bottomMain = '#1E4E8C';
    bottomShade = '#153868';
    tieColor = '#1E4E8C';
  } else if (appearance.outfit === 'pramuka') {
    shirtMain = '#D4A76A';
    shirtShade = '#B7894E';
    bottomMain = '#6B4226';
    bottomShade = '#4D2F1A';
    tieColor = '#D92626'; // kacu merah putih
  } else if (appearance.outfit === 'kardigan_kuning') {
    vestColor = '#F5B82E';
  } else if (appearance.outfit === 'rompi_biru') {
    vestColor = '#2E62B5';
  } else if (appearance.outfit === 'jaket_olahraga') {
    shirtMain = '#22A86B';
    shirtShade = '#178251';
    bottomMain = '#1F2937';
    bottomShade = '#111827';
    tieColor = '';
  }

  if (opts.isGraduationToga) {
    vestColor = '#282538';
  }

  const bpHex = opts.isGraduationToga ? '' : getBackpackHex(appearance.backpack);
  const skin = appearance.skinTone;
  const skinShade = shadeHex(skin, -22);
  const hair = appearance.hairColor;
  const hairLight = shadeHex(hair, 34);
  const shoe = appearance.shoesColor || '#232028';

  const by = -bob; // vertical bounce offset

  // Backpack behind when facing down/side
  if (bpHex && facing === 'down') {
    px(-7, -14 + by, 2, 7, OUTLINE);
    px(-6, -13 + by, 2, 5, bpHex);
    px(5, -14 + by, 2, 7, OUTLINE);
    px(4, -13 + by, 2, 5, bpHex);
  }

  // Legs & white socks & shoes
  const leftLegY = -4 + (stepA > 0 ? -1 : 0);
  const rightLegY = -4 + (stepA < 0 ? -1 : 0);

  // Left leg
  px(-4, leftLegY - 2, 3, 2, skin);
  px(-4, leftLegY, 3, 2, '#F8FAFC'); // kaos kaki putih
  px(-4, leftLegY + 2, 3, 2, shoe);
  // Right leg
  px(1, rightLegY - 2, 3, 2, skin);
  px(1, rightLegY, 3, 2, '#F8FAFC');
  px(1, rightLegY + 2, 3, 2, shoe);

  // Pants / Skirt (Celana/Rok Merah SD)
  if (appearance.gender === 'cewek' && !opts.isGraduationToga) {
    // Pleated SD skirt
    px(-5, -8 + by, 10, 4, bottomMain);
    px(-5, -8 + by, 1, 4, OUTLINE);
    px(4, -8 + by, 1, 4, OUTLINE);
    px(-4, -5 + by, 8, 1, bottomShade);
    // pleats
    px(-2, -7 + by, 1, 3, bottomShade);
    px(1, -7 + by, 1, 3, bottomShade);
  } else {
    // SD shorts / toga hem
    const hemColor = opts.isGraduationToga ? '#282538' : bottomMain;
    const hemShade = opts.isGraduationToga ? '#1B1826' : bottomShade;
    px(-4, -8 + by, 8, 3, hemColor);
    px(-5, -8 + by, 1, 3, OUTLINE);
    px(4, -8 + by, 1, 3, OUTLINE);
    px(0, -6 + by, 1, 1, hemShade);
  }

  // Torso outline + Shirt
  px(-5, -14 + by, 10, 6, OUTLINE);
  px(-4, -13 + by, 8, 5, shirtMain);
  px(-4, -9 + by, 8, 1, shirtShade);

  // Optional vest/cardigan/toga
  if (vestColor) {
    px(-4, -13 + by, 8, 5, vestColor);
    if (opts.isGraduationToga) {
      // Gold & red graduation sash (selendang wisuda)
      px(-2, -13 + by, 4, 5, '#D92626');
      px(-1, -13 + by, 2, 5, '#F5B82E');
      px(-4, -13 + by, 8, 1, '#F5B82E');
    } else {
      // Inner white shirt V
      px(-2, -13 + by, 4, 2, shirtMain);
      px(-1, -12 + by, 2, 1, shirtMain);
      px(-4, -9 + by, 8, 1, shadeHex(vestColor, -28));
    }
  }

  // Collar + red SD tie
  if (facing !== 'up' && !opts.isGraduationToga && tieColor) {
    px(-2, -13 + by, 4, 1, '#F1F5F9');
    if (appearance.outfit === 'pramuka') {
      // Red-white triangular kacu
      px(-2, -13 + by, 4, 1, '#FFFFFF');
      px(-1, -12 + by, 2, 2, '#DC2626');
      px(0, -10 + by, 1, 1, '#DC2626');
    } else if (appearance.gender === 'cewek' && appearance.outfit === 'sd_merah') {
      // Cute SD ribbon tie
      px(-2, -12 + by, 4, 1, tieColor);
      px(-1, -11 + by, 2, 2, shadeHex(tieColor, -20));
    } else {
      // Classic SD red tie
      px(0, -12 + by, 1, 3, tieColor);
      px(-1, -12 + by, 2, 1, tieColor);
    }
    // Red SD badge pocket detail
    if (appearance.outfit === 'sd_merah' || opts.isSmpUniform) {
      px(2, -11 + by, 1, 1, opts.isSmpUniform ? '#2563EB' : '#DC2626');
    }
  }

  // Arms
  const armSwing = moving ? Math.round(Math.sin(walk * 10) * 1) : 0;
  const waveOffset = opts.wave ? -4 : 0;
  // Left arm
  px(-7, -13 + by + armSwing, 2, 5, OUTLINE);
  px(-6, -12 + by + armSwing, 1, 2, opts.isGraduationToga ? '#282538' : shirtMain);
  px(-6, -10 + by + armSwing, 1, 1, skin);
  // Right arm (can wave!)
  px(5, -13 + by - armSwing + waveOffset, 2, 5, OUTLINE);
  px(5, -12 + by - armSwing + waveOffset, 1, 2, opts.isGraduationToga ? '#282538' : shirtMain);
  px(5, -10 + by - armSwing + waveOffset, 1, 1, skin);

  // Backpack on back if facing up
  if (bpHex && facing === 'up') {
    px(-4, -14 + by, 8, 7, OUTLINE);
    px(-3, -13 + by, 6, 5, bpHex);
    px(-3, -12 + by, 6, 1, shadeHex(bpHex, 30));
    px(-1, -10 + by, 2, 1, '#F8FAFC');
  }

  // Side backpack peek
  if (bpHex && (facing === 'left' || facing === 'right')) {
    const bx = facing === 'left' ? 3 : -6;
    px(bx, -13 + by, 3, 6, OUTLINE);
    px(bx + (facing === 'left' ? 0 : 1), -12 + by, 2, 4, bpHex);
  }

  // === HEAD ===
  const hy = -23 + by;
  const isHijab = appearance.hairStyle === 'hijab';

  if (isHijab) {
    // Crisp white SD hijab wrapping head neatly
    px(-6, hy, 12, 10, OUTLINE);
    px(-5, hy + 1, 10, 9, '#F8FAFC');
    px(-5, hy + 8, 10, 2, '#E2E8F0');
    px(-4, hy + 9, 8, 1, '#CBD5E1');
    // Face opening
    if (facing !== 'up') {
      const fx = facing === 'left' ? -4 : facing === 'right' ? -2 : -3;
      px(fx, hy + 3, 6, 5, skin);
      px(fx, hy + 2, 6, 1, '#FFFFFF');
      px(fx, hy + 7, 6, 1, skinShade);
    }
  } else {
    // Twin/Ponytail back hair
    if (appearance.hairStyle === 'twin') {
      px(-8, hy + 4, 2, 6, OUTLINE);
      px(-7, hy + 5, 1, 4, hair);
      px(6, hy + 4, 2, 6, OUTLINE);
      px(6, hy + 5, 1, 4, hair);
      // hair ties
      px(-7, hy + 4, 1, 1, '#EF4444');
      px(6, hy + 4, 1, 1, '#EF4444');
    } else if (appearance.hairStyle === 'ponytail' && facing !== 'down') {
      const pxPos = facing === 'left' ? 5 : facing === 'right' ? -7 : -2;
      px(pxPos, hy + 4, 2, 5, OUTLINE);
      px(pxPos, hy + 5, 1, 3, hair);
    }

    // Head skin block
    px(-5, hy + 1, 10, 8, OUTLINE);
    px(-4, hy + 2, 8, 7, skin);
    px(-4, hy + 8, 8, 1, skinShade);

    // Hair cap base
    px(-5, hy, 10, 4, OUTLINE);
    px(-4, hy + 1, 8, 2, hair);
    px(-3, hy + 1, 5, 1, hairLight);

    if (facing === 'up') {
      px(-4, hy + 1, 8, 6, hair);
      px(-3, hy + 2, 5, 1, hairLight);
    } else {
      // Hair style details on front/side
      if (appearance.hairStyle === 'spiky') {
        px(-4, hy - 1, 2, 2, hair);
        px(-1, hy - 2, 2, 2, hair);
        px(2, hy - 1, 2, 2, hair);
        px(-4, hy + 3, 2, 1, hair);
        px(2, hy + 3, 2, 1, hair);
      } else if (appearance.hairStyle === 'parted') {
        px(-4, hy + 3, 4, 1, hair);
        px(3, hy + 3, 1, 2, hair);
      } else if (appearance.hairStyle === 'curly') {
        px(-6, hy + 1, 2, 4, hair);
        px(4, hy + 1, 2, 4, hair);
        px(-2, hy - 1, 4, 1, hair);
      } else if (appearance.hairStyle === 'bob') {
        px(-5, hy + 2, 2, 6, hair);
        px(3, hy + 2, 2, 6, hair);
        px(-3, hy + 3, 6, 1, hair);
      } else if (appearance.hairStyle === 'ponytail' || appearance.hairStyle === 'twin') {
        px(-5, hy + 2, 1, 4, hair);
        px(4, hy + 2, 1, 4, hair);
        px(-3, hy + 3, 6, 1, hair);
        if (appearance.hairStyle === 'ponytail' && facing === 'down') {
          px(4, hy + 4, 2, 4, hair);
          px(4, hy + 3, 1, 1, '#EF4444');
        }
      } else {
        // short
        px(-4, hy + 3, 2, 1, hair);
        px(2, hy + 3, 2, 1, hair);
      }
    }
  }

  // Face features (eyes, rosy cheeks, smile, glasses)
  if (facing !== 'up') {
    const ox = facing === 'left' ? -1 : facing === 'right' ? 1 : 0;
    const eyeY = hy + 5;
    if (opts.blink) {
      px(-3 + ox, eyeY, 2, 1, OUTLINE);
      px(1 + ox, eyeY, 2, 1, OUTLINE);
    } else {
      px(-3 + ox, eyeY, 1, 2, OUTLINE);
      px(2 + ox, eyeY, 1, 2, OUTLINE);
      // eye glint
      px(-3 + ox, eyeY, 1, 1, '#3B2F4A');
      px(2 + ox, eyeY, 1, 1, '#3B2F4A');
    }
    // Rosy cheeks
    px(-4 + ox, eyeY + 2, 1, 1, '#F28B82');
    px(3 + ox, eyeY + 2, 1, 1, '#F28B82');
    // Cheerful smile
    px(-1 + ox, eyeY + 2, 2, 1, '#9A4A43');

    // Glasses option
    if (appearance.glasses) {
      px(-4 + ox, eyeY - 1, 3, 1, '#334155');
      px(1 + ox, eyeY - 1, 3, 1, '#334155');
      px(-1 + ox, eyeY, 2, 1, '#334155');
    }
  }

  // === HATS / TOGA ===
  if (opts.isGraduationToga) {
    // Black mortarboard graduation cap with golden tassel!
    px(-7, hy - 2, 14, 3, OUTLINE);
    px(-6, hy - 1, 12, 2, '#282538');
    px(-5, hy - 3, 10, 1, '#3D3954');
    // Golden tassel
    px(0, hy - 2, 1, 1, '#FACC15');
    px(5, hy - 1, 1, 4, '#FACC15');
    px(5, hy + 3, 2, 2, '#F59E0B');
  } else if (appearance.hat === 'topi_sd') {
    // Classic Indonesian Topi SD Merah Putih
    px(-5, hy - 1, 10, 3, OUTLINE);
    px(-4, hy, 8, 2, '#DC2626');
    px(-2, hy, 4, 1, '#FFFFFF');
    if (facing !== 'up') {
      px(-4, hy + 2, 8, 1, '#991B1B'); // visor
    }
  } else if (appearance.hat === 'pita_merah') {
    px(-2, hy - 1, 4, 2, '#DC2626');
    px(0, hy - 1, 1, 2, '#FACC15');
  } else if (appearance.hat === 'topi_pramuka') {
    px(-7, hy + 1, 14, 2, '#6B4226');
    px(-5, hy - 2, 10, 3, '#8C5A34');
    px(-5, hy, 10, 1, '#D92626');
  } else if (appearance.hat === 'topi_bintang') {
    px(-4, hy - 2, 8, 2, '#F59E0B');
    px(-3, hy - 3, 1, 1, '#FDE047');
    px(0, hy - 4, 1, 2, '#FDE047');
    px(2, hy - 3, 1, 1, '#FDE047');
  }

  ctx.restore();
}

/**
 * Renders the pixel-art character onto a standalone preview canvas (used in UI).
 */
export function renderPortraitCanvas(
  canvas: HTMLCanvasElement,
  appearance: Omit<PlayerAppearance, 'name'>,
  opts: DrawCharOptions = {}
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const scale = opts.scale ?? Math.max(2, Math.floor(canvas.height / 30));
  drawPixelCharacter(ctx, canvas.width / 2, canvas.height - 6, appearance, {
    ...opts,
    scale,
  });
}

/**
 * Renders the seamless SD school tile world onto the main game canvas.
 */
export function drawSchoolWorld(
  ctx: CanvasRenderingContext2D,
  time: number,
  options: { stageUnlocked: boolean; mathDone: boolean; scienceDone: boolean }
) {
  const T = TILE_SIZE;

  // 1. Base tiles
  for (let y = 0; y < MAP_ROWS; y++) {
    for (let x = 0; x < MAP_COLS; x++) {
      const t = WORLD_DATA.tiles[y][x];
      const px = x * T;
      const py = y * T;
      const alt = (x + y) % 2 === 0;

      switch (t) {
        case 0: // grass
        case 1: // grass_flower
          ctx.fillStyle = alt ? '#6FC258' : '#66B850';
          ctx.fillRect(px, py, T, T);
          if ((x * 7 + y * 13) % 5 === 0) {
            ctx.fillStyle = '#5CA847';
            ctx.fillRect(px + 3, py + 4, 2, 2);
            ctx.fillRect(px + 10, py + 11, 2, 1);
          }
          break;
        case 2: // stone_path
          ctx.fillStyle = alt ? '#E8DCC2' : '#DFD2B6';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#C9BA9A';
          ctx.fillRect(px, py + T - 1, T, 1);
          ctx.fillRect(px + T - 1, py, 1, T);
          if ((x + y * 3) % 4 === 0) {
            ctx.fillStyle = '#F2E9D5';
            ctx.fillRect(px + 2, py + 2, 5, 3);
          }
          break;
        case 3: // class_floor
          ctx.fillStyle = alt ? '#FFF7E6' : '#F4E8CE';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#E5D5B5';
          ctx.fillRect(px, py + T - 1, T, 1);
          ctx.fillRect(px + T - 1, py, 1, T);
          break;
        case 4: // wall_brick (school white-cream + red wainscoting)
          ctx.fillStyle = '#FFF8EE';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#DC4A40';
          ctx.fillRect(px, py + 10, T, 6);
          ctx.fillStyle = '#B83229';
          ctx.fillRect(px, py + 14, T, 2);
          ctx.fillStyle = '#E6D8C5';
          ctx.fillRect(px, py + 9, T, 1);
          break;
        case 5: // terracotta roof
          ctx.fillStyle = '#D95E38';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#E9774C';
          ctx.fillRect(px + 1, py + 2, 6, 4);
          ctx.fillRect(px + 9, py + 8, 6, 4);
          ctx.fillStyle = '#B04322';
          ctx.fillRect(px, py + 13, T, 3);
          break;
        case 6: // basketball court terracotta
          ctx.fillStyle = alt ? '#E27D48' : '#DA7440';
          ctx.fillRect(px, py, T, T);
          break;
        case 7: // court apron green
          ctx.fillStyle = alt ? '#3B9E78' : '#35936F';
          ctx.fillRect(px, py, T, T);
          break;
        case 8: // lab patio mint
          ctx.fillStyle = alt ? '#E3F5E8' : '#D5EEDD';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#BFE0C9';
          ctx.fillRect(px, py + T - 1, T, 1);
          break;
        case 9: // soil bed
          ctx.fillStyle = '#7D5132';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#653F25';
          ctx.fillRect(px + 2, py + 3, T - 4, 2);
          ctx.fillRect(px + 2, py + 9, T - 4, 2);
          break;
        case 10: // fish pond
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#7DD3FC';
          const waveX = Math.floor(Math.sin(time * 2 + x) * 2);
          ctx.fillRect(px + 3 + waveX, py + 5, 6, 2);
          ctx.fillStyle = '#0284C7';
          ctx.fillRect(px, py, T, 2);
          break;
        case 11: // wooden graduation stage
          ctx.fillStyle = alt ? '#C98A4B' : '#BC7E41';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#9C632C';
          ctx.fillRect(px, py + T - 1, T, 1);
          break;
        case 12: // canteen tile
          ctx.fillStyle = alt ? '#FFE8C2' : '#FFD49B';
          ctx.fillRect(px, py, T, T);
          break;
        case 13: // green hedge border
          ctx.fillStyle = '#2E7D32';
          ctx.fillRect(px, py, T, T);
          ctx.fillStyle = '#3FA045';
          ctx.fillRect(px + 1, py + 1, 14, 10);
          ctx.fillStyle = '#55B85A';
          ctx.fillRect(px + 3, py + 2, 5, 3);
          ctx.fillRect(px + 9, py + 4, 4, 3);
          ctx.fillStyle = '#1E5422';
          ctx.fillRect(px, py + 13, T, 3);
          break;
      }
    }
  }

  // 2. Flowers on grass
  for (const f of WORLD_DATA.flowers) {
    ctx.fillStyle = f.color;
    ctx.fillRect(Math.round(f.x), Math.round(f.y), 3, 3);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(Math.round(f.x + 1), Math.round(f.y + 1), 1, 1);
  }

  // 3. === CLASSROOM PROPS ===
  // Windows on back wall
  const drawWindow = (wx: number, wy: number) => {
    ctx.fillStyle = '#7C5332';
    ctx.fillRect(wx, wy, 20, 14);
    ctx.fillStyle = '#93C5FD';
    ctx.fillRect(wx + 2, wy + 2, 16, 10);
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(wx + 3, wy + 3, 5, 4);
    ctx.fillStyle = '#7C5332';
    ctx.fillRect(wx + 9, wy + 2, 2, 10);
  };
  drawWindow(66, 50);
  drawWindow(220, 50);

  // Green Chalkboard (Papan Tulis)
  ctx.fillStyle = '#6B4226';
  ctx.fillRect(114, 47, 88, 28);
  ctx.fillStyle = '#1F5C3D';
  ctx.fillRect(117, 50, 82, 22);
  // Chalk text scribble ("2+3=5")
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(124, 55, 16, 2);
  ctx.fillRect(124, 60, 28, 2);
  ctx.fillRect(160, 55, 18, 2);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(160, 61, 26, 2);
  // Chalkboard tray
  ctx.fillStyle = '#8C5A34';
  ctx.fillRect(112, 74, 92, 3);

  // Small Indonesian flag / Garuda poster above chalkboard
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(150, 35, 16, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(150, 40, 16, 5);

  // Classroom sign on front facade
  ctx.fillStyle = '#2A2135';
  ctx.fillRect(142, 182, 68, 12);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(144, 184, 64, 8);

  // Bookshelves
  const drawBookshelf = (bx: number, by: number) => {
    ctx.fillStyle = '#5C3A21';
    ctx.fillRect(bx, by, 28, 16);
    const colors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981', '#A855F7'];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(bx + 3 + i * 5, by + 3, 4, 8);
    }
  };
  drawBookshelf(50, 74);
  drawBookshelf(252, 74);

  // Teacher desk
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(164, 92, 42, 14);
  ctx.fillStyle = '#B47B42';
  ctx.fillRect(166, 94, 38, 8);
  // Red apple & book on teacher desk
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(172, 93, 5, 5);
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(186, 93, 10, 6);

  // Student wooden desks
  for (const d of WORLD_DATA.desks) {
    const dx = Math.round(d.x * T);
    const dy = Math.round(d.y * T);
    ctx.fillStyle = 'rgba(42,33,53,0.18)';
    ctx.fillRect(dx + 1, dy + 13, 28, 4);
    ctx.fillStyle = '#784824';
    ctx.fillRect(dx, dy, 28, 14);
    ctx.fillStyle = '#C99053';
    ctx.fillRect(dx + 2, dy + 2, 24, 8);
    if (d.hasBooks) {
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(dx + 5, dy + 3, 8, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(dx + 15, dy + 4, 6, 4);
    }
    // chairs below
    ctx.fillStyle = '#8C5A34';
    ctx.fillRect(dx + 4, dy + 14, 7, 4);
    ctx.fillRect(dx + 17, dy + 14, 7, 4);
  }

  // Highlight sparkle on Exam Desk (left-front desk)
  if (options.mathDone && options.scienceDone) {
    const pulse = Math.sin(time * 5) * 0.5 + 0.5;
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.5 + pulse * 0.5})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(82, 130, 32, 18);
  }

  // === GRADUATION STAGE (center-top) ===
  // Stage red carpet trim
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(320, 48, 112, 50);
  ctx.fillStyle = '#C98A4B';
  ctx.fillRect(326, 52, 100, 44);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(326, 94, 100, 2);
  // Stage banner backdrop
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(322, 34, 108, 20);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(324, 36, 104, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(326, 38, 100, 12);
  // Banner bunting flags
  const bunting = ['#EF4444', '#FFFFFF', '#F59E0B', '#3B82F6', '#10B981'];
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = bunting[i % bunting.length];
    ctx.fillRect(328 + i * 10, 41, 6, 6);
  }
  // Podium
  ctx.fillStyle = '#78350F';
  ctx.fillRect(368, 66, 16, 14);
  ctx.fillStyle = '#B45309';
  ctx.fillRect(370, 68, 12, 8);
  // Glowing border when graduation unlocked!
  if (options.stageUnlocked) {
    const glow = Math.sin(time * 5) * 0.5 + 0.5;
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.55 + glow * 0.45})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(324, 52, 104, 46);
    // Animated balloons on stage edges
    const bOff = Math.round(Math.sin(time * 3) * 2);
    const drawBalloon = (bx: number, by: number, col: string) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx + 3, by + 8, 1, 14);
      ctx.fillStyle = col;
      ctx.fillRect(bx, by, 7, 8);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + 1, by + 1, 2, 2);
    };
    drawBalloon(316, 40 + bOff, '#EF4444');
    drawBalloon(430, 40 - bOff, '#3B82F6');
    drawBalloon(312, 58 - bOff, '#FACC15');
    drawBalloon(434, 58 + bOff, '#10B981');
  }

  // === TIANG BENDERA MERAH PUTIH ===
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(362, 168, 12, 9);
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(364, 170, 8, 5);
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(367, 108, 3, 64);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(366, 105, 5, 4);
  // Animated waving Merah Putih flag
  const fw = Math.round(Math.sin(time * 5) * 1.5);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(370, 108, 16, 6);
  ctx.fillRect(386, 108 + fw, 10, 6);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(370, 114, 16, 6);
  ctx.fillRect(386, 114 + fw, 10, 6);

  // === LOKER SERAGAM ===
  ctx.fillStyle = '#1E40AF';
  ctx.fillRect(269, 206, 22, 16);
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(271, 208, 8, 12);
  ctx.fillRect(281, 208, 8, 12);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(277, 213, 1, 2);
  ctx.fillRect(282, 213, 1, 2);

  // === TAMAN SAINS PROPS ===
  // Lab banner on back wall
  ctx.fillStyle = '#15803D';
  ctx.fillRect(500, 48, 120, 18);
  ctx.fillStyle = '#DCFCE7';
  ctx.fillRect(504, 52, 112, 10);
  // Lab table with microscope & beakers
  ctx.fillStyle = '#64748B';
  ctx.fillRect(531, 80, 44, 14);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(533, 82, 40, 8);
  // Beakers
  ctx.fillStyle = '#22D3EE';
  ctx.fillRect(538, 76, 5, 7);
  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(546, 74, 5, 9);
  ctx.fillStyle = '#F472B6';
  ctx.fillRect(558, 77, 6, 6);
  // Growing plants & sunflowers in raised soil beds
  const drawSprout = (sx: number, sy: number, bloom: boolean) => {
    ctx.fillStyle = '#16A34A';
    ctx.fillRect(sx + 3, sy + 2, 2, 8);
    ctx.fillRect(sx + 1, sy + 5, 6, 2);
    if (bloom) {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx + 1, sy - 2, 6, 6);
      ctx.fillStyle = '#92400E';
      ctx.fillRect(sx + 3, sy, 2, 2);
    }
  };
  for (let i = 0; i < 3; i++) {
    drawSprout(488 + i * 20, 134, i % 2 === 0 || options.scienceDone);
    drawSprout(616 + i * 20, 134, options.scienceDone);
  }
  // Tiny swimming orange fish in pond
  const fx = Math.round(Math.sin(time * 1.8) * 10);
  ctx.fillStyle = '#FB923C';
  ctx.fillRect(656 + fx, 90, 5, 3);
  ctx.fillStyle = '#FDE047';
  ctx.fillRect(664 - fx, 98, 4, 2);

  // === KANTIN CERIA BU RINA ===
  // Striped canopy awning
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#FFFFFF';
    ctx.fillRect(88 + i * 16, 286, 16, 16);
  }
  ctx.fillStyle = '#991B1B';
  ctx.fillRect(88, 302, 144, 3);
  // Counter desk
  ctx.fillStyle = '#78350F';
  ctx.fillRect(88, 305, 136, 15);
  ctx.fillStyle = '#FDE68A';
  ctx.fillRect(92, 307, 128, 7);
  // Tiny colorful snacks on counter
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(102, 305, 8, 5);
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(120, 305, 6, 6);
  ctx.fillStyle = '#10B981';
  ctx.fillRect(136, 304, 6, 7);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(188, 304, 6, 7);
  // Picnic tables
  const drawPicnicTable = (tx: number, ty: number) => {
    ctx.fillStyle = '#92400E';
    ctx.fillRect(tx, ty, 44, 16);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(tx + 2, ty + 2, 40, 10);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(tx - 2, ty + 16, 48, 3);
  };
  drawPicnicTable(84, 356);
  drawPicnicTable(180, 356);

  // === LAPANGAN BERMAIN ===
  // Court white lines
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(468, 292, 116, 104);
  ctx.beginPath();
  ctx.moveTo(468, 344);
  ctx.lineTo(584, 344);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(526, 344, 16, 0, Math.PI * 2);
  ctx.stroke();
  // Basketball hoop
  ctx.fillStyle = '#334155';
  ctx.fillRect(518, 276, 6, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(508, 268, 26, 12);
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(516, 274, 10, 6);
  // Jump rope painted circle on right of playground
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(630, 366, 26, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Swinging rope animation behind Sinta!
  const ropeY = Math.round(Math.sin(time * 5.2) * 10);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(604, 366);
  ctx.quadraticCurveTo(630, 366 + ropeY, 656, 366);
  ctx.stroke();

  // Gentle fluttering butterflies
  const drawButterfly = (bx: number, by: number, color: string, phase: number) => {
    const x = Math.round(bx + Math.sin(time * 1.1 + phase) * 16);
    const y = Math.round(by + Math.cos(time * 1.9 + phase) * 8);
    const wing = Math.sin(time * 14 + phase) > 0 ? 3 : 1;
    ctx.fillStyle = color;
    ctx.fillRect(x - wing, y, wing, 2);
    ctx.fillRect(x + 1, y, wing, 2);
  };
  drawButterfly(310, 240, '#FACC15', 0);
  drawButterfly(520, 210, '#F472B6', 2);
  drawButterfly(430, 140, '#FFFFFF', 4);
}

/**
 * Draws lush mango/schoolyard trees with slight wind sway.
 */
export function drawTree(ctx: CanvasRenderingContext2D, tx: number, ty: number, scale: number, time: number) {
  const px = Math.round(tx * TILE_SIZE);
  const py = Math.round(ty * TILE_SIZE);
  const sway = Math.sin(time * 1.6 + tx) * 1.2;

  ctx.save();
  ctx.translate(px, py);
  ctx.scale(scale, scale);

  // Shadow
  ctx.fillStyle = 'rgba(42, 33, 53, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trunk
  ctx.fillStyle = '#6D4C41';
  ctx.fillRect(-4, -10, 8, 14);
  ctx.fillStyle = '#8D6E63';
  ctx.fillRect(-2, -10, 3, 14);

  // Canopy puffs
  ctx.translate(sway, 0);
  ctx.fillStyle = '#2E7D32';
  ctx.beginPath();
  ctx.arc(-8, -16, 11, 0, Math.PI * 2);
  ctx.arc(8, -16, 11, 0, Math.PI * 2);
  ctx.arc(0, -24, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#43A047';
  ctx.beginPath();
  ctx.arc(-6, -18, 9, 0, Math.PI * 2);
  ctx.arc(7, -18, 8, 0, Math.PI * 2);
  ctx.arc(0, -26, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#66BB6A';
  ctx.beginPath();
  ctx.arc(-4, -27, 5, 0, Math.PI * 2);
  ctx.arc(4, -21, 4, 0, Math.PI * 2);
  ctx.fill();

  // Little mangoes!
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-7, -16, 3, 3);
  ctx.fillRect(5, -20, 3, 3);

  ctx.restore();
}
