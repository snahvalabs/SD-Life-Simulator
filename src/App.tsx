import { useCallback, useEffect, useRef, useState } from 'react';
import { CustomizeModal } from './components/CustomizeModal';
import { DialogBox } from './components/DialogBox';
import { GameCanvas } from './components/GameCanvas';
import { GraduationModal } from './components/GraduationModal';
import { HudOverlay } from './components/HudOverlay';
import {
  CatchBallMiniGame,
  JumpRopeMiniGame,
  KantinMiniGame,
} from './components/RecessMiniGames';
import {
  BahasaGameModal,
  FinalExamModal,
  MathGameModal,
  ScienceGameModal,
} from './components/SubjectModals';
import { TitleScreen } from './components/TitleScreen';
import { SCHOOL_NPCS } from './game/content';
import { sound } from './game/sound';
import type {
  ActiveActivity,
  DialogState,
  GameScreen,
  HatStyle,
  InteractableSpot,
  MissionProgress,
  OutfitStyle,
  PlayerAppearance,
  SaveData,
} from './game/types';

const STORAGE_KEY = 'sd_ceria_nusantara_save_v1';

const DEFAULT_APPEARANCE: PlayerAppearance = {
  name: 'Raka',
  gender: 'cowok',
  skinTone: '#EAB887',
  hairStyle: 'short',
  hairColor: '#262028',
  outfit: 'sd_merah',
  hat: 'topi_sd',
  backpack: 'merah',
  glasses: false,
  shoesColor: '#232028',
};

const DEFAULT_PROGRESS: MissionProgress = {
  mathDone: false,
  mathScore: 0,
  scienceDone: false,
  scienceScore: 0,
  bahasaDone: false,
  bahasaScore: 0,
  ballHighScore: 0,
  jumpHighScore: 0,
  kantinHighScore: 0,
  recessPlayed: 0,
  examDone: false,
  examScore: 0,
  graduated: false,
};

function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveData;
    if (!parsed.appearance || !parsed.progress) return null;
    return parsed;
  } catch {
    return null;
  }
}

export default function App() {
  const initialSave = loadSave();

  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [hasSave, setHasSave] = useState(Boolean(initialSave));
  const [appearance, setAppearance] = useState<PlayerAppearance>(
    initialSave?.appearance ?? DEFAULT_APPEARANCE
  );
  const [stars, setStars] = useState<number>(initialSave?.stars ?? 0);
  const [progress, setProgress] = useState<MissionProgress>(
    initialSave?.progress ?? DEFAULT_PROGRESS
  );
  const [unlockedOutfits, setUnlockedOutfits] = useState<OutfitStyle[]>(
    initialSave?.unlockedOutfits ?? ['sd_merah', 'kardigan_kuning']
  );
  const [unlockedHats, setUnlockedHats] = useState<HatStyle[]>(
    initialSave?.unlockedHats ?? ['none', 'topi_sd', 'pita_merah']
  );
  const [muted, setMuted] = useState<boolean>(initialSave?.muted ?? false);

  const [activity, setActivity] = useState<ActiveActivity>(null);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [nearbySpot, setNearbySpot] = useState<InteractableSpot | null>(null);
  const [zoneName, setZoneName] = useState('Halaman Sekolah');
  const [toast, setToast] = useState<string | null>(null);

  const playerPosRef = useRef<{ x: number; y: number }>(
    initialSave?.playerPos ?? { x: 22.8, y: 15.2 }
  );
  const touchDirRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const interactTriggerRef = useRef<number>(0);

  // Sync mute state
  useEffect(() => {
    sound.muted = muted;
  }, [muted]);

  // Auto-save progress to localStorage whenever core state changes
  useEffect(() => {
    if (screen === 'TITLE' || screen === 'CUSTOMIZE') return;
    const payload: SaveData = {
      appearance,
      stars,
      progress,
      unlockedOutfits,
      unlockedHats,
      playerPos: { x: playerPosRef.current.x, y: playerPosRef.current.y },
      muted,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setHasSave(true);
    } catch {
      // ignore quota errors
    }
  }, [screen, appearance, stars, progress, unlockedOutfits, unlockedHats, muted]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const handleStartNew = () => {
    setAppearance(DEFAULT_APPEARANCE);
    setStars(0);
    setProgress(DEFAULT_PROGRESS);
    setUnlockedOutfits(['sd_merah', 'kardigan_kuning']);
    setUnlockedHats(['none', 'topi_sd', 'pita_merah']);
    playerPosRef.current = { x: 22.8, y: 15.2 };
    setDialog(null);
    setActivity(null);
    setScreen('CUSTOMIZE');
  };

  const handleContinue = () => {
    setDialog(null);
    setActivity(null);
    setScreen('PLAYING');
    sound.schoolBell();
    showToast(`Selamat datang kembali, ${appearance.name}!`);
  };

  const handleFinishCreate = (chosen: PlayerAppearance) => {
    setAppearance(chosen);
    setScreen('PLAYING');
    sound.schoolBell();
    setTimeout(() => {
      setDialog({
        speakerId: 'system',
        speakerName: 'Dimas',
        speakerTitle: 'Teman Sebangku',
        appearance: SCHOOL_NPCS.find((n) => n.id === 'dimas')?.appearance,
        text: `Hai ${chosen.name}! Selamat datang di SD Ceria Nusantara! Yuk masuk ke Kelas 6A menemui Bu Sari untuk tugas Matematika, ke Taman Sains bertemu Pak Budi, atau main bareng di Lapangan!`,
        actions: [
          {
            label: 'Siap, Ayo!',
            variant: 'primary',
            onClick: () => {
              sound.click();
              setDialog(null);
            },
          },
        ],
      });
    }, 350);
  };

  const openActivityClean = (act: ActiveActivity) => {
    sound.click();
    setDialog(null);
    setActivity(act);
  };

  const handleInteractSpot = useCallback(
    (spot: InteractableSpot) => {
      if (spot.type === 'locker') {
        openActivityClean('WARDROBE');
        return;
      }

      if (spot.type === 'exam_desk') {
        if (progress.mathDone && progress.scienceDone) {
          setDialog({
            speakerId: 'exam',
            speakerName: 'Meja Ujian Akhir SD',
            speakerTitle: 'Kelas 6A',
            text: progress.examDone
              ? 'Kamu sudah lulus Ujian Akhir SD! Mau mengulang untuk mendapatkan nilai lebih tinggi?'
              : 'Semua syarat belajar sudah siap! Yuk kerjakan Ujian Akhir SD supaya bisa lanjut ke Panggung Wisuda dan SMP!',
            actions: [
              {
                label: 'Kerjakan Ujian',
                variant: 'gold',
                onClick: () => openActivityClean('FINAL_EXAM'),
              },
              {
                label: 'Nanti Dulu',
                variant: 'secondary',
                onClick: () => setDialog(null),
              },
            ],
          });
        } else {
          setDialog({
            speakerId: 'exam',
            speakerName: 'Meja Ujian Akhir SD',
            speakerTitle: 'Terkunci',
            text: 'Selesaikan dulu tugas Matematika (Bu Sari) dan praktik Sains IPA (Pak Budi) sebelum mengikuti Ujian Akhir SD ya!',
          });
        }
        return;
      }

      if (spot.type === 'garden') {
        setDialog({
          speakerId: 'pak_budi',
          speakerName: 'Kebun Eksperimen',
          speakerTitle: 'Taman Sains',
          appearance: SCHOOL_NPCS.find((n) => n.id === 'pak_budi')?.appearance,
          text: 'Di sini tanaman tumbuh dengan bantuan air, tanah subur, dan cahaya matahari. Yuk coba praktik Sains bersama Pak Budi!',
          actions: [
            {
              label: 'Mulai Praktik Sains',
              variant: 'primary',
              onClick: () => openActivityClean('SCIENCE'),
            },
          ],
        });
        return;
      }

      if (spot.type === 'stage') {
        if (progress.examDone) {
          sound.fanfare();
          setProgress((p) => ({ ...p, graduated: true }));
          setScreen('GRADUATION');
        } else {
          setDialog({
            speakerId: 'stage',
            speakerName: 'Panggung Wisuda',
            speakerTitle: 'Upacara Kelulusan',
            text: 'Panggung ini disiapkan untuk upacara kelulusan SD menuju SMP! Selesaikan tugas belajar dan lulus Ujian Akhir SD di Kelas 6A terlebih dahulu ya.',
          });
        }
        return;
      }

      const npc = SCHOOL_NPCS.find((n) => n.id === spot.npcId);
      if (!npc) return;

      switch (npc.id) {
        case 'bu_sari':
          setDialog({
            speakerId: npc.id,
            speakerName: npc.name,
            speakerTitle: npc.title,
            appearance: npc.appearance,
            text: progress.mathDone
              ? `Wah, nilai Matematikamu ${progress.mathScore}! Hebat sekali, ${appearance.name}. Mau latihan soal lagi?`
              : `Selamat pagi, ${appearance.name}! Seragam putih merahmu rapi sekali. Yuk kerjakan tugas Matematika seru tentang penjumlahan, perkalian, dan pecahan!`,
            actions: [
              {
                label: progress.mathDone ? 'Latihan Lagi' : 'Kerjakan Matematika',
                variant: 'primary',
                onClick: () => openActivityClean('MATH'),
              },
              { label: 'Nanti', variant: 'secondary', onClick: () => setDialog(null) },
            ],
          });
          break;
        case 'pak_budi':
          setDialog({
            speakerId: npc.id,
            speakerName: npc.name,
            speakerTitle: npc.title,
            appearance: npc.appearance,
            text: progress.scienceDone
              ? `Bunga mataharimu mekar indah, nilai IPA kamu ${progress.scienceScore}! Mau eksperimen lagi di Taman Sains?`
              : `Halo ilmuwan cilik! Di Taman Sains kita akan memilah wujud benda padat, cair, dan gas, lalu merawat bibit bunga matahari hingga mekar.`,
            actions: [
              {
                label: progress.scienceDone ? 'Eksperimen Lagi' : 'Mulai Sains IPA',
                variant: 'primary',
                onClick: () => openActivityClean('SCIENCE'),
              },
              { label: 'Nanti', variant: 'secondary', onClick: () => setDialog(null) },
            ],
          });
          break;
        case 'citra':
          setDialog({
            speakerId: npc.id,
            speakerName: npc.name,
            speakerTitle: npc.title,
            appearance: npc.appearance,
            text: progress.bahasaDone
              ? `Keren banget, nilai Bahasa Indonesiamu ${progress.bahasaScore}! Yuk tetap rajin membaca buku.`
              : `Hai ${appearance.name}! Mau ikut tantangan Bahasa Indonesia? Kita akan menebak sinonim, antonim, dan kalimat sopan!`,
            actions: [
              {
                label: progress.bahasaDone ? 'Main Lagi' : 'Mulai Bahasa Indonesia',
                variant: 'primary',
                onClick: () => openActivityClean('BAHASA'),
              },
              { label: 'Nanti', variant: 'secondary', onClick: () => setDialog(null) },
            ],
          });
          break;
        case 'bima':
          setDialog({
            speakerId: npc.id,
            speakerName: npc.name,
            speakerTitle: npc.title,
            appearance: npc.appearance,
            text: `Jam istirahat nih! Ayo main Tangkap Bola di lapangan. Tangkap bola basket dan bintang emas, tapi awas jangan kena batu ya!`,
            actions: [
              {
                label: 'Main Tangkap Bola',
                variant: 'gold',
                onClick: () => openActivityClean('MINIGAME_BALL'),
              },
              { label: 'Istirahat Dulu', variant: 'secondary', onClick: () => setDialog(null) },
            ],
          });
          break;
        case 'sinta':
          setDialog({
            speakerId: npc.id,
            speakerName: npc.name,
            speakerTitle: npc.title,
            appearance: npc.appearance,
            text: `Ayo main Lompat Tali Ceria bareng aku dan Dimas! Tekan Spasi tepat saat tali kuning mendekati tanah supaya tidak tersangkut.`,
            actions: [
              {
                label: 'Main Lompat Tali',
                variant: 'gold',
                onClick: () => openActivityClean('MINIGAME_JUMP'),
              },
              { label: 'Nanti Ya', variant: 'secondary', onClick: () => setDialog(null) },
            ],
          });
          break;
        case 'bu_rina':
          setDialog({
            speakerId: npc.id,
            speakerName: npc.name,
            speakerTitle: npc.title,
            appearance: npc.appearance,
            text: `Selamat datang di Kantin Ceria! Mau bantu Bu Rina menghitung kembalian uang jajan teman-teman? Kalau tepat dapat bintang lho!`,
            actions: [
              {
                label: 'Bantu Kasir Kantin',
                variant: 'gold',
                onClick: () => openActivityClean('MINIGAME_KANTIN'),
              },
              { label: 'Lihat-lihat Saja', variant: 'secondary', onClick: () => setDialog(null) },
            ],
          });
          break;
        case 'dimas':
          setDialog({
            speakerId: npc.id,
            speakerName: npc.name,
            speakerTitle: npc.title,
            appearance: npc.appearance,
            text: progress.examDone
              ? `Selamat ${appearance.name}! Panggung Wisuda sudah berkilau! Cepat naik ke sana untuk foto kelulusan SD dan bersiap ke SMP!`
              : `Seru kan sekolah hari ini? Kalau mau ganti warna tas atau buka seragam Pramuka, cek Lemari Seragam di sebelah kiri halaman ya!`,
            actions: progress.examDone
              ? [
                  {
                    label: 'Ke Panggung Wisuda!',
                    variant: 'gold',
                    onClick: () => {
                      sound.fanfare();
                      setDialog(null);
                      setProgress((p) => ({ ...p, graduated: true }));
                      setScreen('GRADUATION');
                    },
                  },
                ]
              : [
                  {
                    label: 'Buka Lemari Seragam',
                    variant: 'secondary',
                    onClick: () => openActivityClean('WARDROBE'),
                  },
                  {
                    label: 'Oke Dimas!',
                    variant: 'primary',
                    onClick: () => setDialog(null),
                  },
                ],
          });
          break;
      }
    },
    [appearance.name, progress]
  );

  const handleQuickTravel = (x: number, y: number) => {
    sound.pop();
    playerPosRef.current = { x, y };
  };

  if (screen === 'TITLE') {
    return (
      <TitleScreen
        hasSave={hasSave}
        savedName={initialSave?.appearance.name ?? appearance.name}
        onStartNew={handleStartNew}
        onContinue={handleContinue}
      />
    );
  }

  if (screen === 'CUSTOMIZE') {
    return (
      <CustomizeModal
        mode="create"
        initialAppearance={appearance}
        stars={stars}
        unlockedOutfits={unlockedOutfits}
        unlockedHats={unlockedHats}
        onConfirm={handleFinishCreate}
        onCancel={() => setScreen('TITLE')}
      />
    );
  }

  if (screen === 'GRADUATION') {
    return (
      <GraduationModal
        appearance={appearance}
        progress={progress}
        stars={stars}
        onContinueExploring={() => setScreen('PLAYING')}
        onNewGame={handleStartNew}
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#2E7D32]">
      <GameCanvas
        appearance={appearance}
        progress={progress}
        playerPosRef={playerPosRef}
        inputEnabled={!activity && !dialog}
        touchDirRef={touchDirRef}
        interactTriggerRef={interactTriggerRef}
        onNearbySpotChange={setNearbySpot}
        onZoneChange={setZoneName}
        onInteractSpot={handleInteractSpot}
      />

      <HudOverlay
        appearance={appearance}
        stars={stars}
        zoneName={zoneName}
        progress={progress}
        nearbySpot={!activity && !dialog ? nearbySpot : null}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        onOpenWardrobe={() => openActivityClean('WARDROBE')}
        onOpenGraduationView={() => setScreen('GRADUATION')}
        onTriggerInteract={() => {
          interactTriggerRef.current += 1;
        }}
        onTouchDir={(x, y) => {
          touchDirRef.current = { x, y };
        }}
        onQuickTravel={handleQuickTravel}
      />

      {/* Toast notification banner */}
      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-4 z-30 -translate-x-1/2 animate-pop-in">
          <div className="rounded-2xl border-[2.5px] border-[#2A2135] bg-[#FACC15] px-5 py-2 font-display text-sm font-bold text-[#2A2135] shadow-[0_4px_0_#2A2135]">
            {toast}
          </div>
        </div>
      )}

      {dialog && !activity && (
        <DialogBox dialog={dialog} onClose={() => setDialog(null)} />
      )}

      {activity === 'WARDROBE' && (
        <CustomizeModal
          mode="wardrobe"
          initialAppearance={appearance}
          stars={stars}
          unlockedOutfits={unlockedOutfits}
          unlockedHats={unlockedHats}
          onUnlockOutfit={(id, cost) => {
            setStars((s) => Math.max(0, s - cost));
            setUnlockedOutfits((list) => [...new Set([...list, id])]);
            showToast('Seragam baru berhasil dibuka!');
          }}
          onUnlockHat={(id, cost) => {
            setStars((s) => Math.max(0, s - cost));
            setUnlockedHats((list) => [...new Set([...list, id])]);
            showToast('Topi baru berhasil dibuka!');
          }}
          onConfirm={(app) => {
            setAppearance(app);
            setActivity(null);
            showToast('Penampilan baru tersimpan!');
          }}
          onCancel={() => setActivity(null)}
        />
      )}

      {activity === 'MATH' && (
        <MathGameModal
          onClose={() => setActivity(null)}
          onComplete={(score, earned) => {
            setStars((s) => s + earned);
            setProgress((p) => ({
              ...p,
              mathDone: true,
              mathScore: Math.max(p.mathScore, score),
            }));
            setActivity(null);
            showToast(`Matematika selesai! +${earned} bintang`);
          }}
        />
      )}

      {activity === 'SCIENCE' && (
        <ScienceGameModal
          onClose={() => setActivity(null)}
          onComplete={(score, earned) => {
            setStars((s) => s + earned);
            setProgress((p) => ({
              ...p,
              scienceDone: true,
              scienceScore: Math.max(p.scienceScore, score),
            }));
            setActivity(null);
            showToast(`Praktik Sains selesai! +${earned} bintang`);
          }}
        />
      )}

      {activity === 'BAHASA' && (
        <BahasaGameModal
          onClose={() => setActivity(null)}
          onComplete={(score, earned) => {
            setStars((s) => s + earned);
            setProgress((p) => ({
              ...p,
              bahasaDone: true,
              bahasaScore: Math.max(p.bahasaScore, score),
            }));
            setActivity(null);
            showToast(`Bahasa Indonesia selesai! +${earned} bintang`);
          }}
        />
      )}

      {activity === 'FINAL_EXAM' && (
        <FinalExamModal
          onClose={() => setActivity(null)}
          onComplete={(score, earned) => {
            setStars((s) => s + earned);
            setProgress((p) => ({
              ...p,
              examDone: true,
              examScore: Math.max(p.examScore, score),
            }));
            setActivity(null);
            showToast('Lulus Ujian! Ayo ke Panggung Wisuda!');
          }}
        />
      )}

      {activity === 'MINIGAME_BALL' && (
        <CatchBallMiniGame
          highScore={progress.ballHighScore}
          onClose={() => setActivity(null)}
          onComplete={(score, earned) => {
            setStars((s) => s + earned);
            setProgress((p) => ({
              ...p,
              ballHighScore: Math.max(p.ballHighScore, score),
              recessPlayed: p.recessPlayed + 1,
            }));
            setActivity(null);
            showToast(`Tangkap Bola selesai! +${earned} bintang`);
          }}
        />
      )}

      {activity === 'MINIGAME_JUMP' && (
        <JumpRopeMiniGame
          highScore={progress.jumpHighScore}
          onClose={() => setActivity(null)}
          onComplete={(score, earned) => {
            setStars((s) => s + earned);
            setProgress((p) => ({
              ...p,
              jumpHighScore: Math.max(p.jumpHighScore, score),
              recessPlayed: p.recessPlayed + 1,
            }));
            setActivity(null);
            showToast(`Lompat Tali selesai! +${earned} bintang`);
          }}
        />
      )}

      {activity === 'MINIGAME_KANTIN' && (
        <KantinMiniGame
          onClose={() => setActivity(null)}
          onComplete={(score, earned) => {
            setStars((s) => s + earned);
            setProgress((p) => ({
              ...p,
              kantinHighScore: Math.max(p.kantinHighScore, score),
              recessPlayed: p.recessPlayed + 1,
            }));
            setActivity(null);
            showToast(`Bantu Kantin selesai! +${earned} bintang`);
          }}
        />
      )}
    </div>
  );
}
