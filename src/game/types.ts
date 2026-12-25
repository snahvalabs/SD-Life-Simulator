export type Gender = 'cowok' | 'cewek';

export type Direction = 'down' | 'up' | 'left' | 'right';

export type HairStyleBoy = 'short' | 'spiky' | 'parted' | 'curly';
export type HairStyleGirl = 'bob' | 'ponytail' | 'twin' | 'hijab';
export type HairStyle = HairStyleBoy | HairStyleGirl;

export type OutfitStyle = 'sd_merah' | 'pramuka' | 'kardigan_kuning' | 'rompi_biru' | 'jaket_olahraga';

export type HatStyle = 'none' | 'topi_sd' | 'pita_merah' | 'topi_pramuka' | 'topi_bintang';

export type BackpackColor = 'merah' | 'biru' | 'kuning' | 'hijau' | 'ungu' | 'none';

export interface PlayerAppearance {
  name: string;
  gender: Gender;
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  outfit: OutfitStyle;
  hat: HatStyle;
  backpack: BackpackColor;
  glasses: boolean;
  shoesColor: string;
}

export type GameScreen = 'TITLE' | 'CUSTOMIZE' | 'PLAYING' | 'GRADUATION';

export type ActiveActivity =
  | null
  | 'WARDROBE'
  | 'MATH'
  | 'SCIENCE'
  | 'BAHASA'
  | 'FINAL_EXAM'
  | 'MINIGAME_BALL'
  | 'MINIGAME_JUMP'
  | 'MINIGAME_KANTIN';

export type MissionId =
  | 'math'
  | 'science'
  | 'bahasa'
  | 'recess'
  | 'exam'
  | 'graduate';

export interface MissionProgress {
  mathDone: boolean;
  mathScore: number;
  scienceDone: boolean;
  scienceScore: number;
  bahasaDone: boolean;
  bahasaScore: number;
  ballHighScore: number;
  jumpHighScore: number;
  kantinHighScore: number;
  recessPlayed: number;
  examDone: boolean;
  examScore: number;
  graduated: boolean;
}

export interface SaveData {
  appearance: PlayerAppearance;
  stars: number;
  progress: MissionProgress;
  unlockedOutfits: OutfitStyle[];
  unlockedHats: HatStyle[];
  playerPos: { x: number; y: number };
  muted: boolean;
}

export type NpcRole = 'teacher' | 'friend' | 'vendor';

export interface NpcData {
  id: string;
  name: string;
  title: string;
  role: NpcRole;
  x: number; // tile coordinates
  y: number;
  facing: Direction;
  appearance: Omit<PlayerAppearance, 'name'>;
  dialogColor: string;
  zone: string;
}

export interface DialogState {
  speakerId: string;
  speakerName: string;
  speakerTitle: string;
  text: string;
  appearance?: Omit<PlayerAppearance, 'name'>;
  isPlayer?: boolean;
  actions?: {
    label: string;
    variant?: 'primary' | 'secondary' | 'gold';
    onClick: () => void;
  }[];
}

export interface InteractableSpot {
  id: string;
  label: string;
  x: number; // center tile x
  y: number; // center tile y
  radius: number; // in tiles
  npcId?: string;
  type: 'npc' | 'locker' | 'exam_desk' | 'stage' | 'hoop' | 'rope' | 'canteen' | 'garden';
}

export interface WorldZone {
  id: string;
  name: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  subtitle: string;
}
