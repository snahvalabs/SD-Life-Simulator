import type { InteractableSpot, WorldZone } from './types';

export const TILE_SIZE = 16;
export const MAP_COLS = 46;
export const MAP_ROWS = 28;
export const WORLD_WIDTH = MAP_COLS * TILE_SIZE;
export const WORLD_HEIGHT = MAP_ROWS * TILE_SIZE;

// Tile codes:
// 0 = grass
// 1 = grass_flower
// 2 = stone_path
// 3 = class_floor (warm cream ceramic)
// 4 = wall_brick (red/cream school wall)
// 5 = roof_orange (terracotta trim)
// 6 = court_orange (basketball court)
// 7 = court_green (court apron)
// 8 = lab_floor (light mint lab patio)
// 9 = soil_bed (garden bed)
// 10 = water_pond (small decorative school fish pond)
// 11 = wood_stage (graduation stage deck)
// 12 = canteen_tile (checkered warm cream/peach)
// 13 = fence_hedge (trimmed green hedge border)

export const WORLD_ZONES: WorldZone[] = [
  { id: 'kelas', name: 'Ruang Kelas 6A', subtitle: 'Matematika · Bahasa · Ujian', x1: 2, y1: 2, x2: 18, y2: 12 },
  { id: 'sains', name: 'Taman Sains', subtitle: 'Praktik IPA bersama Pak Budi', x1: 28, y1: 2, x2: 43, y2: 12 },
  { id: 'panggung', name: 'Panggung Upacara', subtitle: 'Kelulusan SD Ceria Nusantara', x1: 19, y1: 2, x2: 27, y2: 9 },
  { id: 'halaman', name: 'Halaman Sekolah', subtitle: 'Tiang Bendera & Loker', x1: 14, y1: 10, x2: 32, y2: 17 },
  { id: 'kantin', name: 'Kantin Bu Rina', subtitle: 'Jajan Sehat & Hitung Kembalian', x1: 3, y1: 17, x2: 17, y2: 25 },
  { id: 'lapangan', name: 'Lapangan Bermain', subtitle: 'Tangkap Bola & Lompat Tali', x1: 28, y1: 16, x2: 43, y2: 25 },
];

export const INTERACTABLE_SPOTS: InteractableSpot[] = [
  { id: 'spot_bu_sari', label: 'Bu Sari (Matematika)', x: 11.5, y: 6.2, radius: 2.3, npcId: 'bu_sari', type: 'npc' },
  { id: 'spot_citra', label: 'Citra (Bahasa)', x: 15.5, y: 9.2, radius: 2.1, npcId: 'citra', type: 'npc' },
  { id: 'spot_exam', label: 'Meja Ujian Akhir', x: 7.5, y: 7.2, radius: 2.0, type: 'exam_desk' },
  { id: 'spot_pak_budi', label: 'Pak Budi (Sains IPA)', x: 34.5, y: 6.4, radius: 2.4, npcId: 'pak_budi', type: 'npc' },
  { id: 'spot_garden', label: 'Kebun Eksperimen', x: 39.2, y: 8.6, radius: 2.1, type: 'garden' },
  { id: 'spot_locker', label: 'Lemari Seragam', x: 17.5, y: 14.3, radius: 1.9, type: 'locker' },
  { id: 'spot_dimas', label: 'Dimas', x: 20.5, y: 16.5, radius: 2.1, npcId: 'dimas', type: 'npc' },
  { id: 'spot_bu_rina', label: 'Bu Rina (Kantin)', x: 9.8, y: 20.6, radius: 2.4, npcId: 'bu_rina', type: 'npc' },
  { id: 'spot_bima', label: 'Bima (Tangkap Bola)', x: 33.0, y: 20.8, radius: 2.3, npcId: 'bima', type: 'npc' },
  { id: 'spot_sinta', label: 'Sinta (Lompat Tali)', x: 39.2, y: 22.8, radius: 2.3, npcId: 'sinta', type: 'npc' },
  { id: 'spot_stage', label: 'Panggung Wisuda', x: 23.0, y: 6.2, radius: 2.5, type: 'stage' },
];

export interface SolidRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface WorldData {
  tiles: number[][];
  solids: SolidRect[];
  trees: { x: number; y: number; size: number }[];
  flowers: { x: number; y: number; color: string }[];
  desks: { x: number; y: number; hasBooks?: boolean }[];
}

function buildWorld(): WorldData {
  const tiles: number[][] = Array.from({ length: MAP_ROWS }, () => Array(MAP_COLS).fill(0));
  const solids: SolidRect[] = [];

  const fillRect = (x1: number, y1: number, x2: number, y2: number, tile: number) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        if (y >= 0 && y < MAP_ROWS && x >= 0 && x < MAP_COLS) {
          tiles[y][x] = tile;
        }
      }
    }
  };

  // Perimeter green hedges
  fillRect(0, 0, MAP_COLS - 1, 0, 13);
  fillRect(0, MAP_ROWS - 1, MAP_COLS - 1, MAP_ROWS - 1, 13);
  fillRect(0, 0, 0, MAP_ROWS - 1, 13);
  fillRect(MAP_COLS - 1, 0, MAP_COLS - 1, MAP_ROWS - 1, 13);

  // Outer hedge collision
  solids.push({ x: 0, y: 0, w: MAP_COLS, h: 1.2 });
  solids.push({ x: 0, y: MAP_ROWS - 1, w: MAP_COLS, h: 1 });
  solids.push({ x: 0, y: 0, w: 1, h: MAP_ROWS });
  solids.push({ x: MAP_COLS - 1, y: 0, w: 1, h: MAP_ROWS });

  // Stone paths connecting every zone cleanly
  fillRect(21, 7, 25, 25, 2); // vertical center spine
  fillRect(6, 13, 40, 15, 2); // horizontal courtyard spine
  fillRect(9, 11, 12, 14, 2); // path into classroom
  fillRect(34, 11, 37, 14, 2); // path into science garden
  fillRect(8, 15, 11, 20, 2); // path into canteen
  fillRect(25, 20, 31, 22, 2); // path into playground

  // === RUANG KELAS 6A (top-left) ===
  fillRect(2, 2, 18, 2, 5); // terracotta roof top
  fillRect(2, 3, 18, 4, 4); // back wall with chalkboard
  fillRect(3, 5, 17, 11, 3); // warm cream floor
  fillRect(2, 12, 8, 12, 4); // front left wall
  fillRect(13, 12, 18, 12, 4); // front right wall
  fillRect(2, 3, 2, 12, 4); // left wall
  fillRect(18, 3, 18, 12, 4); // right wall
  fillRect(9, 12, 12, 12, 3); // wide open classroom door

  // Classroom walls collision
  solids.push({ x: 2, y: 2, w: 17, h: 2.9 });
  solids.push({ x: 2, y: 2, w: 1, h: 11 });
  solids.push({ x: 18, y: 2, w: 1, h: 11 });
  solids.push({ x: 2, y: 12, w: 7, h: 1 });
  solids.push({ x: 13, y: 12, w: 6, h: 1 });

  // Student desks in Classroom
  const desks: { x: number; y: number; hasBooks?: boolean }[] = [
    { x: 5.2, y: 8.2, hasBooks: true },
    { x: 8.8, y: 8.2, hasBooks: true },
    { x: 13.0, y: 8.2, hasBooks: true },
    { x: 5.2, y: 10.4 },
    { x: 8.8, y: 10.4, hasBooks: true },
    { x: 13.0, y: 10.4 },
  ];
  for (const d of desks) {
    solids.push({ x: d.x, y: d.y, w: 1.8, h: 0.9 });
  }
  // Teacher desk
  solids.push({ x: 10.2, y: 5.8, w: 2.6, h: 0.9 });
  // Bookshelf in classroom
  solids.push({ x: 3.1, y: 4.8, w: 1.8, h: 0.9 });
  solids.push({ x: 15.8, y: 4.8, w: 1.8, h: 0.9 });

  // === PANGGUNG UPACARA KELULUSAN (center-top) ===
  fillRect(20, 3, 26, 6, 11); // wooden stage
  solids.push({ x: 20, y: 2.3, w: 7, h: 1.3 }); // back backdrop board

  // === TIANG BENDERA ===
  solids.push({ x: 22.6, y: 10.6, w: 0.8, h: 0.7 });

  // === LOKER SERAGAM ===
  solids.push({ x: 16.8, y: 13.0, w: 1.4, h: 0.9 });

  // === TAMAN SAINS & MINI LAB (top-right) ===
  fillRect(28, 2, 43, 2, 5); // canopy roof
  fillRect(28, 3, 43, 4, 4); // back wall
  fillRect(29, 5, 42, 11, 8); // bright mint patio
  // Garden raised soil beds inside science area
  fillRect(30, 8, 33, 10, 9);
  fillRect(38, 8, 41, 10, 9);
  solids.push({ x: 28, y: 2, w: 16, h: 2.9 });
  solids.push({ x: 28, y: 2, w: 1, h: 10 });
  solids.push({ x: 43, y: 2, w: 1, h: 10 });
  solids.push({ x: 28, y: 12, w: 6, h: 0.9 });
  solids.push({ x: 38, y: 12, w: 6, h: 0.9 });
  // Lab tables & beds collision
  solids.push({ x: 33.2, y: 5.1, w: 2.8, h: 0.9 });
  solids.push({ x: 30, y: 8.2, w: 4, h: 1.7 });
  solids.push({ x: 38, y: 8.2, w: 4, h: 1.7 });
  // Small fish pond inside right corner
  fillRect(40, 5, 42, 6, 10);
  solids.push({ x: 40, y: 5, w: 3, h: 2 });

  // === KANTIN CERIA BU RINA (bottom-left) ===
  fillRect(4, 18, 16, 24, 12); // warm checkered tile
  // Canteen counter solid
  solids.push({ x: 5.5, y: 18.6, w: 8.5, h: 1.4 });
  // Canteen picnic tables
  solids.push({ x: 5.2, y: 22.3, w: 2.8, h: 1.1 });
  solids.push({ x: 11.2, y: 22.3, w: 2.8, h: 1.1 });

  // === LAPANGAN BERMAIN (bottom-right) ===
  fillRect(28, 17, 43, 25, 7); // green apron
  fillRect(29, 18, 36, 24, 6); // terracotta basketball court
  // Basketball hoop pole
  solids.push({ x: 32.1, y: 17.2, w: 0.8, h: 0.9 });

  // Trees around campus borders & scenic grass
  const trees = [
    { x: 1.8, y: 15.2, size: 1.2 },
    { x: 17.5, y: 20.5, size: 1.1 },
    { x: 18.0, y: 24.5, size: 1.0 },
    { x: 26.8, y: 16.5, size: 1.05 },
    { x: 26.8, y: 24.6, size: 1.1 },
    { x: 44.0, y: 15.0, size: 1.0 },
    { x: 2.0, y: 24.8, size: 1.1 },
    { x: 19.6, y: 2.8, size: 0.9 },
    { x: 27.1, y: 2.8, size: 0.9 },
  ];
  for (const t of trees) {
    solids.push({ x: t.x - 0.35, y: t.y - 0.2, w: 0.7, h: 0.6 });
  }

  // Cheerful flowers scattered in grass
  const flowerColors = ['#FF6B6B', '#FFD93D', '#FFFFFF', '#F472B6', '#60A5FA'];
  const flowers: { x: number; y: number; color: string }[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 42; i++) {
    const fx = Math.floor(rand() * (MAP_COLS - 2)) + 1;
    const fy = Math.floor(rand() * (MAP_ROWS - 2)) + 1;
    if (tiles[fy][fx] === 0) {
      tiles[fy][fx] = 1;
      flowers.push({
        x: fx * TILE_SIZE + 4 + rand() * 8,
        y: fy * TILE_SIZE + 4 + rand() * 8,
        color: flowerColors[i % flowerColors.length],
      });
    }
  }

  return { tiles, solids, trees, flowers, desks };
}

export const WORLD_DATA = buildWorld();

export function isPositionBlocked(x: number, y: number, halfW = 0.32, halfH = 0.26): boolean {
  const minX = x - halfW;
  const maxX = x + halfW;
  const minY = y - halfH;
  const maxY = y + halfH;

  if (minX < 0.8 || maxX > MAP_COLS - 0.8 || minY < 1.0 || maxY > MAP_ROWS - 0.8) {
    return true;
  }

  for (const s of WORLD_DATA.solids) {
    if (maxX > s.x && minX < s.x + s.w && maxY > s.y && minY < s.y + s.h) {
      return true;
    }
  }
  return false;
}

export function getZoneAt(x: number, y: number): WorldZone {
  for (const z of WORLD_ZONES) {
    if (x >= z.x1 && x <= z.x2 && y >= z.y1 && y <= z.y2) {
      return z;
    }
  }
  return WORLD_ZONES[3]; // halaman default
}
