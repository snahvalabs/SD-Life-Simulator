import type {
  BackpackColor,
  HairStyleBoy,
  HairStyleGirl,
  HatStyle,
  NpcData,
  OutfitStyle,
} from './types';

export const SKIN_TONES = [
  { id: 'cerah', label: 'Cerah', hex: '#F6CFA7' },
  { id: 'kuning', label: 'Kuning Langsat', hex: '#EAB887' },
  { id: 'sawo', label: 'Sawo Matang', hex: '#C98E62' },
  { id: 'coklat', label: 'Manis', hex: '#9A6340' },
];

export const HAIR_COLORS = [
  { id: 'hitam', label: 'Hitam', hex: '#262028' },
  { id: 'coklat', label: 'Coklat', hex: '#5A3825' },
  { id: 'kastanye', label: 'Kastanye', hex: '#8A4B2E' },
  { id: 'biru_tua', label: 'Biru Tua', hex: '#2B3A5E' },
];

export const BOY_HAIR_STYLES: { id: HairStyleBoy; label: string }[] = [
  { id: 'short', label: 'Rapi' },
  { id: 'spiky', label: 'Keren' },
  { id: 'parted', label: 'Belah Samping' },
  { id: 'curly', label: 'Ikal' },
];

export const GIRL_HAIR_STYLES: { id: HairStyleGirl; label: string }[] = [
  { id: 'bob', label: 'Bob Pendek' },
  { id: 'ponytail', label: 'Kuncir Satu' },
  { id: 'twin', label: 'Kepang Dua' },
  { id: 'hijab', label: 'Hijab Putih' },
];

export const OUTFIT_OPTIONS: {
  id: OutfitStyle;
  label: string;
  desc: string;
  costStars: number;
}[] = [
  { id: 'sd_merah', label: 'Putih Merah', desc: 'Seragam SD klasik', costStars: 0 },
  { id: 'kardigan_kuning', label: 'Kardigan Ceria', desc: 'Putih merah + rompi kuning', costStars: 0 },
  { id: 'rompi_biru', label: 'Rompi Rapi', desc: 'Putih merah + rompi biru', costStars: 3 },
  { id: 'pramuka', label: 'Pramuka Siaga', desc: 'Seragam coklat & kacu', costStars: 5 },
  { id: 'jaket_olahraga', label: 'Kaos PJOK', desc: 'Kaos olahraga ceria', costStars: 4 },
];

export const HAT_OPTIONS: {
  id: HatStyle;
  label: string;
  costStars: number;
}[] = [
  { id: 'none', label: 'Tanpa Topi', costStars: 0 },
  { id: 'topi_sd', label: 'Topi SD Merah', costStars: 0 },
  { id: 'pita_merah', label: 'Pita Merah', costStars: 0 },
  { id: 'topi_pramuka', label: 'Topi Rimba', costStars: 3 },
  { id: 'topi_bintang', label: 'Mahkota Bintang', costStars: 6 },
];

export const BACKPACK_OPTIONS: { id: BackpackColor; label: string; hex: string }[] = [
  { id: 'merah', label: 'Merah', hex: '#D93B3B' },
  { id: 'biru', label: 'Biru', hex: '#2F6EDB' },
  { id: 'kuning', label: 'Kuning', hex: '#EAB308' },
  { id: 'hijau', label: 'Hijau', hex: '#16A34A' },
  { id: 'ungu', label: 'Ungu', hex: '#7E57C2' },
  { id: 'none', label: 'Tanpa Tas', hex: 'transparent' },
];

export const SHOES_COLORS = [
  { id: 'hitam', label: 'Hitam SD', hex: '#232028' },
  { id: 'merah', label: 'Merah Putih', hex: '#C83232' },
  { id: 'biru', label: 'Biru Sport', hex: '#2563EB' },
];

export const SCHOOL_NPCS: NpcData[] = [
  {
    id: 'bu_sari',
    name: 'Bu Sari',
    title: 'Wali Kelas',
    role: 'teacher',
    x: 11.5,
    y: 5.5,
    facing: 'down',
    zone: 'kelas',
    dialogColor: '#D93B3B',
    appearance: {
      gender: 'cewek',
      skinTone: '#EAB887',
      hairStyle: 'hijab',
      hairColor: '#262028',
      outfit: 'rompi_biru',
      hat: 'none',
      backpack: 'none',
      glasses: true,
      shoesColor: '#232028',
    },
  },
  {
    id: 'pak_budi',
    name: 'Pak Budi',
    title: 'Guru Sains & IPA',
    role: 'teacher',
    x: 34.5,
    y: 6.2,
    facing: 'down',
    zone: 'sains',
    dialogColor: '#16A34A',
    appearance: {
      gender: 'cowok',
      skinTone: '#C98E62',
      hairStyle: 'parted',
      hairColor: '#262028',
      outfit: 'pramuka',
      hat: 'none',
      backpack: 'none',
      glasses: true,
      shoesColor: '#232028',
    },
  },
  {
    id: 'citra',
    name: 'Citra',
    title: 'Ketua Kelas',
    role: 'friend',
    x: 15.5,
    y: 9.2,
    facing: 'left',
    zone: 'kelas',
    dialogColor: '#9333EA',
    appearance: {
      gender: 'cewek',
      skinTone: '#F6CFA7',
      hairStyle: 'twin',
      hairColor: '#5A3825',
      outfit: 'sd_merah',
      hat: 'pita_merah',
      backpack: 'kuning',
      glasses: false,
      shoesColor: '#232028',
    },
  },
  {
    id: 'bima',
    name: 'Bima',
    title: 'Teman Main',
    role: 'friend',
    x: 33.0,
    y: 20.8,
    facing: 'left',
    zone: 'lapangan',
    dialogColor: '#EA580C',
    appearance: {
      gender: 'cowok',
      skinTone: '#C98E62',
      hairStyle: 'spiky',
      hairColor: '#262028',
      outfit: 'sd_merah',
      hat: 'topi_sd',
      backpack: 'biru',
      glasses: false,
      shoesColor: '#C83232',
    },
  },
  {
    id: 'sinta',
    name: 'Sinta',
    title: 'Jago Lompat Tali',
    role: 'friend',
    x: 39.2,
    y: 22.8,
    facing: 'down',
    zone: 'lapangan',
    dialogColor: '#E11D48',
    appearance: {
      gender: 'cewek',
      skinTone: '#EAB887',
      hairStyle: 'ponytail',
      hairColor: '#262028',
      outfit: 'kardigan_kuning',
      hat: 'none',
      backpack: 'ungu',
      glasses: false,
      shoesColor: '#232028',
    },
  },
  {
    id: 'dimas',
    name: 'Dimas',
    title: 'Teman Sebangku',
    role: 'friend',
    x: 20.5,
    y: 16.5,
    facing: 'down',
    zone: 'halaman',
    dialogColor: '#2563EB',
    appearance: {
      gender: 'cowok',
      skinTone: '#F6CFA7',
      hairStyle: 'curly',
      hairColor: '#5A3825',
      outfit: 'sd_merah',
      hat: 'none',
      backpack: 'hijau',
      glasses: false,
      shoesColor: '#232028',
    },
  },
  {
    id: 'bu_rina',
    name: 'Bu Rina',
    title: 'Ibu Kantin',
    role: 'vendor',
    x: 9.8,
    y: 20.3,
    facing: 'down',
    zone: 'kantin',
    dialogColor: '#D97706',
    appearance: {
      gender: 'cewek',
      skinTone: '#EAB887',
      hairStyle: 'bob',
      hairColor: '#262028',
      outfit: 'kardigan_kuning',
      hat: 'none',
      backpack: 'none',
      glasses: false,
      shoesColor: '#232028',
    },
  },
];

// Matematika Questions
export interface MathQuestion {
  id: string;
  topic: string;
  prompt: string;
  visual?: {
    kind: 'add' | 'sub' | 'mult' | 'fraction';
    a: number;
    b: number;
    emoji: string;
    label: string;
  };
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MATH_QUESTIONS: MathQuestion[] = [
  {
    id: 'm1',
    topic: 'Penjumlahan',
    prompt: 'Dimas membawa 7 apel, lalu Bima memberi 5 apel lagi. Berapa jumlah apel Dimas sekarang?',
    visual: { kind: 'add', a: 7, b: 5, emoji: '🍎', label: 'Apel' },
    options: ['11', '12', '13', '14'],
    correctIndex: 1,
    explanation: '7 + 5 = 12 apel. Hebat sekali!',
  },
  {
    id: 'm2',
    topic: 'Pengurangan',
    prompt: 'Di kotak ada 15 kelereng. Sinta meminjam 6 kelereng. Sisa berapa kelereng?',
    visual: { kind: 'sub', a: 15, b: 6, emoji: '🔵', label: 'Kelereng' },
    options: ['8', '9', '10', '7'],
    correctIndex: 1,
    explanation: '15 − 6 = 9 kelereng yang tersisa di kotak.',
  },
  {
    id: 'm3',
    topic: 'Perkalian',
    prompt: 'Ada 4 keranjang jeruk, setiap keranjang berisi 3 jeruk. Berapa total semua jeruk?',
    visual: { kind: 'mult', a: 4, b: 3, emoji: '🍊', label: 'Jeruk' },
    options: ['7', '10', '12', '15'],
    correctIndex: 2,
    explanation: '4 × 3 = 3 + 3 + 3 + 3 = 12 jeruk!',
  },
  {
    id: 'm4',
    topic: 'Pecahan',
    prompt: 'Sebuah semangka dipotong jadi 4 bagian sama besar. Jika 1 bagian dimakan, berapa bagian yang sudah dimakan?',
    visual: { kind: 'fraction', a: 1, b: 4, emoji: '🍉', label: 'Semangka' },
    options: ['1/2', '1/3', '1/4', '3/4'],
    correctIndex: 2,
    explanation: '1 dari 4 potong sama besar ditulis pecahan 1/4.',
  },
  {
    id: 'm5',
    topic: 'Soal Cerita',
    prompt: 'Buku tulis harganya Rp 3.000. Jika Citra membeli 2 buku, berapa total uang yang harus dibayar?',
    options: ['Rp 5.000', 'Rp 6.000', 'Rp 7.000', 'Rp 8.000'],
    correctIndex: 1,
    explanation: '2 × Rp 3.000 = Rp 6.000. Pandai berhitung!',
  },
];

// Sains: Wujud Benda Sorting
export type MatterState = 'padat' | 'cair' | 'gas';

export interface MatterItem {
  id: string;
  name: string;
  icon: string;
  state: MatterState;
  hint: string;
}

export const MATTER_ITEMS: MatterItem[] = [
  { id: 'pensil', name: 'Pensil Kayu', icon: '✏️', state: 'padat', hint: 'Bentuknya tetap dan keras dipegang.' },
  { id: 'air', name: 'Air Minum', icon: '💧', state: 'cair', hint: 'Mengalir dan mengikuti bentuk gelas.' },
  { id: 'uap', name: 'Uap Air Panas', icon: '💨', state: 'gas', hint: 'Melayang bebas di udara!' },
  { id: 'buku', name: 'Buku Pelajaran', icon: '📕', state: 'padat', hint: 'Memiliki bentuk tetap di meja.' },
  { id: 'susu', name: 'Susu Kotak', icon: '🥛', state: 'cair', hint: 'Bisa dituang ke dalam mangkuk.' },
  { id: 'udara', name: 'Udara Balon', icon: '🎈', state: 'gas', hint: 'Mengisi seluruh ruang di dalam balon.' },
];

export interface ScienceQuizItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const SCIENCE_QUIZ: ScienceQuizItem[] = [
  {
    id: 's1',
    prompt: 'Bagian tumbuhan manakah yang berfungsi menyerap air dan zat hara dari dalam tanah?',
    options: ['Akar', 'Bunga', 'Buah', 'Daun'],
    correctIndex: 0,
    explanation: 'Akar menyerap air dari tanah agar tumbuhan tetap subur.',
  },
  {
    id: 's2',
    prompt: 'Apa yang dibutuhkan daun hijau untuk membuat makanan (fotosintesis)?',
    options: ['Batu dan pasir', 'Cahaya matahari & air', 'Garam dan gula', 'Minyak dan kertas'],
    correctIndex: 1,
    explanation: 'Dengan cahaya matahari, air, dan udara, daun melakukan fotosintesis!',
  },
  {
    id: 's3',
    prompt: 'Hewan yang makan tumbuhan saja seperti kambing dan kelinci disebut...',
    options: ['Karnivora', 'Omnivora', 'Herbivora', 'Insektivora'],
    correctIndex: 2,
    explanation: 'Herbivora adalah hewan pemakan tumbuhan.',
  },
];

// Bahasa Indonesia
export interface BahasaQuestion {
  id: string;
  kind: 'sinonim' | 'antonim' | 'kalimat';
  prompt: string;
  target?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const BAHASA_QUESTIONS: BahasaQuestion[] = [
  {
    id: 'b1',
    kind: 'sinonim',
    prompt: 'Apa persamaan kata (sinonim) dari kata "Ceria"?',
    target: 'CERIA',
    options: ['Sedih', 'Gembira', 'Marah', 'Mengantuk'],
    correctIndex: 1,
    explanation: 'Ceria artinya sama dengan gembira atau riang!',
  },
  {
    id: 'b2',
    kind: 'antonim',
    prompt: 'Apa lawan kata (antonim) dari kata "Rajin"?',
    target: 'RAJIN',
    options: ['Pintar', 'Sopan', 'Malas', 'Cepat'],
    correctIndex: 2,
    explanation: 'Lawan kata rajin adalah malas. Ayo tetap rajin belajar!',
  },
  {
    id: 'b3',
    kind: 'kalimat',
    prompt: 'Pilih kalimat yang paling rapi dan sopan:',
    options: [
      'bu sari saya mau pinjam buku',
      'Bu Sari, bolehkah saya meminjam buku cerita?',
      'pinjam buku dong sekarang!',
      'Buku saya pinjam Bu Sari boleh.',
    ],
    correctIndex: 1,
    explanation: 'Kalimat santun diawali huruf kapital, kata "bolehkah", dan tanda tanya.',
  },
  {
    id: 'b4',
    kind: 'sinonim',
    prompt: 'Apa sinonim dari kata "Pandai"?',
    target: 'PANDAI',
    options: ['Pintar', 'Lelah', 'Kecil', 'Lambat'],
    correctIndex: 0,
    explanation: 'Pandai artinya pintar atau cerdas!',
  },
];

// Ujian Akhir SD (Menuju Kelulusan ke SMP)
export interface FinalExamQuestion {
  id: string;
  subject: 'Matematika' | 'Sains' | 'Bahasa Indonesia' | 'PPKn';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const FINAL_EXAM_QUESTIONS: FinalExamQuestion[] = [
  {
    id: 'e1',
    subject: 'Matematika',
    prompt: 'Sebuah taman berbentuk persegi dengan panjang sisi 6 meter. Berapa keliling taman tersebut?',
    options: ['12 meter', '18 meter', '24 meter', '36 meter'],
    correctIndex: 2,
    explanation: 'Keliling persegi = 4 × sisi = 4 × 6 = 24 meter.',
  },
  {
    id: 'e2',
    subject: 'Sains',
    prompt: 'Perubahan air menjadi uap saat dipanaskan di atas kompor disebut proses...',
    options: ['Membeku', 'Menguap', 'Mencair', 'Mengembun'],
    correctIndex: 1,
    explanation: 'Air cair berubah menjadi gas (uap air) disebut menguap.',
  },
  {
    id: 'e3',
    subject: 'Bahasa Indonesia',
    prompt: 'Tanda baca yang tepat di akhir kalimat seru "Hore, aku lulus SD__" adalah...',
    options: ['Tanda titik (.)', 'Tanda tanya (?)', 'Tanda seru (!)', 'Tanda koma (,)'],
    correctIndex: 2,
    explanation: 'Kalimat yang menunjukkan kegembiraan memakai tanda seru (!).',
  },
  {
    id: 'e4',
    subject: 'PPKn',
    prompt: 'Semboyan bangsa Indonesia yang artinya berbeda-beda tetapi tetap satu jua adalah...',
    options: ['Tut Wuri Handayani', 'Bhinneka Tunggal Ika', 'Gotong Royong', 'Pancasila Jaya'],
    correctIndex: 1,
    explanation: 'Bhinneka Tunggal Ika mengajarkan kita untuk hidup rukun walau berbeda.',
  },
];

// Kantin Menu
export interface SnackItem {
  id: string;
  name: string;
  icon: string;
  price: number;
}

export const KANTIN_MENU: SnackItem[] = [
  { id: 'esteh', name: 'Es Teh Manis', icon: '🧋', price: 2000 },
  { id: 'bakso', name: 'Bakso Hangat', icon: '🍜', price: 5000 },
  { id: 'gorengan', name: 'Pisang Goreng', icon: '🍌', price: 1000 },
  { id: 'nasiuduk', name: 'Nasi Uduk', icon: '🍙', price: 4000 },
  { id: 'jus', name: 'Jus Jeruk', icon: '🧃', price: 3000 },
  { id: 'roti', name: 'Roti Coklat', icon: '🥐', price: 2000 },
];
