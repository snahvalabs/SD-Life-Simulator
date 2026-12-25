import { useState } from 'react';
import { Check, Lock, Star, X } from 'lucide-react';
import {
  BACKPACK_OPTIONS,
  BOY_HAIR_STYLES,
  GIRL_HAIR_STYLES,
  HAIR_COLORS,
  HAT_OPTIONS,
  OUTFIT_OPTIONS,
  SHOES_COLORS,
  SKIN_TONES,
} from '../game/content';
import { sound } from '../game/sound';
import type { Direction, Gender, HatStyle, OutfitStyle, PlayerAppearance } from '../game/types';
import { PixelAvatar } from './PixelAvatar';

interface CustomizeModalProps {
  mode: 'create' | 'wardrobe';
  initialAppearance: PlayerAppearance;
  stars: number;
  unlockedOutfits: OutfitStyle[];
  unlockedHats: HatStyle[];
  onUnlockOutfit?: (id: OutfitStyle, cost: number) => void;
  onUnlockHat?: (id: HatStyle, cost: number) => void;
  onConfirm: (appearance: PlayerAppearance) => void;
  onCancel?: () => void;
}

export function CustomizeModal({
  mode,
  initialAppearance,
  stars,
  unlockedOutfits,
  unlockedHats,
  onUnlockOutfit,
  onUnlockHat,
  onConfirm,
  onCancel,
}: CustomizeModalProps) {
  const [app, setApp] = useState<PlayerAppearance>(initialAppearance);
  const [previewFacing, setPreviewFacing] = useState<Direction>('down');
  const [previewSmp, setPreviewSmp] = useState(false);

  const hairStyles = app.gender === 'cowok' ? BOY_HAIR_STYLES : GIRL_HAIR_STYLES;

  const setGender = (g: Gender) => {
    sound.click();
    setApp((prev) => ({
      ...prev,
      gender: g,
      hairStyle: g === 'cowok' ? 'short' : 'bob',
      hat: g === 'cewek' && prev.hat === 'topi_sd' ? 'pita_merah' : prev.hat,
    }));
  };

  const handleOutfitClick = (id: OutfitStyle, cost: number) => {
    const unlocked = cost === 0 || unlockedOutfits.includes(id);
    if (unlocked) {
      sound.click();
      setApp((p) => ({ ...p, outfit: id }));
    } else if (mode === 'wardrobe' && stars >= cost && onUnlockOutfit) {
      sound.star();
      onUnlockOutfit(id, cost);
      setApp((p) => ({ ...p, outfit: id }));
    } else {
      sound.wrong();
    }
  };

  const handleHatClick = (id: HatStyle, cost: number) => {
    const unlocked = cost === 0 || unlockedHats.includes(id);
    if (unlocked) {
      sound.click();
      setApp((p) => ({ ...p, hat: id }));
    } else if (mode === 'wardrobe' && stars >= cost && onUnlockHat) {
      sound.star();
      onUnlockHat(id, cost);
      setApp((p) => ({ ...p, hat: id }));
    } else {
      sound.wrong();
    }
  };

  const handleSave = () => {
    sound.correct();
    onConfirm({
      ...app,
      name: app.name.trim() || (app.gender === 'cowok' ? 'Raka' : 'Nadia'),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/65 p-3 sm:p-5">
      <div className="game-panel animate-pop-in flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#DC2626] px-5 py-3.5 text-white">
          <div>
            <h2 className="font-display text-xl font-bold sm:text-2xl">
              {mode === 'create' ? 'Buat Karakter Siswa SD' : 'Lemari Seragam & Aksesoris'}
            </h2>
            <p className="text-xs font-semibold text-white/90">
              {mode === 'create'
                ? 'Pilih cowok atau cewek dan atur penampilanmu!'
                : 'Ganti pakaian kapan saja atau buka seragam spesial dengan bintang.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {mode === 'wardrobe' && (
              <div className="flex items-center gap-1 rounded-xl border-2 border-[#2A2135] bg-[#FACC15] px-3 py-1 text-sm font-bold text-[#2A2135]">
                <Star className="h-4 w-4 fill-[#2A2135]" />
                <span className="font-mono tabular-nums">{stars}</span>
              </div>
            )}
            {onCancel && (
              <button
                onClick={onCancel}
                aria-label="Tutup"
                className="cursor-pointer rounded-xl bg-white/15 p-1.5 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:grid-cols-[260px_1fr]">
          {/* Left live preview */}
          <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-[#E6DEC8] bg-[#EFF8FC] p-4">
            <div className="flex w-full gap-1.5">
              <button
                onClick={() => setGender('cowok')}
                className={`game-btn flex-1 cursor-pointer rounded-xl py-2 text-sm font-bold ${
                  app.gender === 'cowok'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white text-[#2A2135]'
                }`}
              >
                Cowok
              </button>
              <button
                onClick={() => setGender('cewek')}
                className={`game-btn flex-1 cursor-pointer rounded-xl py-2 text-sm font-bold ${
                  app.gender === 'cewek'
                    ? 'bg-[#E11D48] text-white'
                    : 'bg-white text-[#2A2135]'
                }`}
              >
                Cewek
              </button>
            </div>

            <div className="relative flex h-44 w-full items-center justify-center rounded-2xl border-2 border-[#2A2135]/20 bg-gradient-to-b from-[#BCE3FA] to-[#87CE72]">
              <PixelAvatar
                appearance={app}
                width={120}
                height={144}
                scale={4.4}
                facing={previewFacing}
                animate={true}
                isSmpUniform={previewSmp}
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(['down', 'left', 'right', 'up'] as Direction[]).map((dir) => (
                <button
                  key={dir}
                  onClick={() => {
                    sound.click();
                    setPreviewFacing(dir);
                  }}
                  className={`cursor-pointer rounded-lg border border-[#2A2135]/30 px-2.5 py-1 text-xs font-bold ${
                    previewFacing === dir ? 'bg-[#2A2135] text-white' : 'bg-white text-[#2A2135]'
                  }`}
                >
                  {dir === 'down' ? 'Depan' : dir === 'up' ? 'Blkg' : dir === 'left' ? 'Kiri' : 'Kanan'}
                </button>
              ))}
            </div>

            <button
              onClick={() => setPreviewSmp((v) => !v)}
              className="w-full cursor-pointer rounded-xl border border-[#2563EB]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#1E4E8C] hover:bg-[#EFF6FF]"
            >
              {previewSmp ? 'Kembali ke Seragam SD' : 'Intip Seragam SMP'}
            </button>

            <div className="w-full">
              <label className="mb-1 block text-xs font-bold text-[#4C3F5A]">
                Nama Panggilan
              </label>
              <input
                type="text"
                maxLength={14}
                value={app.name}
                onChange={(e) => setApp((p) => ({ ...p, name: e.target.value }))}
                placeholder={app.gender === 'cowok' ? 'Raka' : 'Nadia'}
                className="w-full rounded-xl border-2 border-[#2A2135] bg-white px-3 py-2 text-sm font-bold text-[#2A2135] outline-none focus:border-[#DC2626]"
              />
            </div>
          </div>

          {/* Right customization options */}
          <div className="space-y-4">
            {/* Skin tone & Hair Color */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-bold text-[#4C3F5A]">Warna Kulit</div>
                <div className="flex gap-2">
                  {SKIN_TONES.map((st) => (
                    <button
                      key={st.id}
                      title={st.label}
                      onClick={() => {
                        sound.click();
                        setApp((p) => ({ ...p, skinTone: st.hex }));
                      }}
                      style={{ backgroundColor: st.hex }}
                      className={`h-9 w-9 cursor-pointer rounded-xl border-2 transition-transform hover:scale-105 ${
                        app.skinTone === st.hex
                          ? 'border-[#2A2135] ring-2 ring-[#DC2626]'
                          : 'border-[#2A2135]/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 text-xs font-bold text-[#4C3F5A]">Warna Rambut</div>
                <div className="flex gap-2">
                  {HAIR_COLORS.map((hc) => (
                    <button
                      key={hc.id}
                      title={hc.label}
                      onClick={() => {
                        sound.click();
                        setApp((p) => ({ ...p, hairColor: hc.hex }));
                      }}
                      style={{ backgroundColor: hc.hex }}
                      className={`h-9 w-9 cursor-pointer rounded-xl border-2 transition-transform hover:scale-105 ${
                        app.hairColor === hc.hex
                          ? 'border-[#2A2135] ring-2 ring-[#DC2626]'
                          : 'border-[#2A2135]/40'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Hair Style */}
            <div>
              <div className="mb-2 text-xs font-bold text-[#4C3F5A]">
                Gaya Rambut ({app.gender === 'cowok' ? 'Cowok' : 'Cewek'})
              </div>
              <div className="flex flex-wrap gap-2">
                {hairStyles.map((hs) => (
                  <button
                    key={hs.id}
                    onClick={() => {
                      sound.click();
                      setApp((p) => ({ ...p, hairStyle: hs.id }));
                    }}
                    className={`game-btn cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold ${
                      app.hairStyle === hs.id
                        ? 'bg-[#2A2135] text-white'
                        : 'bg-white text-[#2A2135]'
                    }`}
                  >
                    {hs.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Uniform & Outfit */}
            <div>
              <div className="mb-2 text-xs font-bold text-[#4C3F5A]">
                Seragam &amp; Pakaian
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {OUTFIT_OPTIONS.map((o) => {
                  const unlocked = o.costStars === 0 || unlockedOutfits.includes(o.id);
                  const active = app.outfit === o.id;
                  return (
                    <button
                      key={o.id}
                      onClick={() => handleOutfitClick(o.id, o.costStars)}
                      className={`game-btn flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold ${
                        active
                          ? 'bg-[#FEF3C7] text-[#2A2135] ring-2 ring-[#DC2626]'
                          : unlocked
                            ? 'bg-white text-[#2A2135]'
                            : 'bg-[#F3EDE0] text-[#6E627A]'
                      }`}
                    >
                      <span className="truncate">
                        {o.label}
                        <span className="block text-[10px] font-semibold text-[#6E627A]">
                          {o.desc}
                        </span>
                      </span>
                      {unlocked ? (
                        active ? <Check className="h-4 w-4 shrink-0 text-[#DC2626]" /> : null
                      ) : (
                        <span className="ml-1 flex shrink-0 items-center gap-0.5 text-[#B45309]">
                          <Lock className="h-3 w-3" />
                          {o.costStars}★
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hats & Glasses */}
            <div>
              <div className="mb-2 text-xs font-bold text-[#4C3F5A]">Topi &amp; Aksesoris</div>
              <div className="flex flex-wrap gap-2">
                {HAT_OPTIONS.map((h) => {
                  const unlocked = h.costStars === 0 || unlockedHats.includes(h.id);
                  const active = app.hat === h.id;
                  return (
                    <button
                      key={h.id}
                      onClick={() => handleHatClick(h.id, h.costStars)}
                      className={`game-btn flex cursor-pointer items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold ${
                        active
                          ? 'bg-[#FACC15] text-[#2A2135]'
                          : unlocked
                            ? 'bg-white text-[#2A2135]'
                            : 'bg-[#F3EDE0] text-[#6E627A]'
                      }`}
                    >
                      <span>{h.label}</span>
                      {!unlocked && (
                        <span className="text-[#B45309]">({h.costStars}★)</span>
                      )}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    sound.click();
                    setApp((p) => ({ ...p, glasses: !p.glasses }));
                  }}
                  className={`game-btn cursor-pointer rounded-xl px-3 py-2 text-xs font-bold ${
                    app.glasses ? 'bg-[#2563EB] text-white' : 'bg-white text-[#2A2135]'
                  }`}
                >
                  Kacamata: {app.glasses ? 'Pakai' : 'Tidak'}
                </button>
              </div>
            </div>

            {/* Backpack & Shoes */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-2 text-xs font-bold text-[#4C3F5A]">Tas Ransel</div>
                <div className="flex flex-wrap gap-2">
                  {BACKPACK_OPTIONS.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        sound.click();
                        setApp((p) => ({ ...p, backpack: b.id }));
                      }}
                      className={`game-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
                        app.backpack === b.id
                          ? 'bg-[#2A2135] text-white'
                          : 'bg-white text-[#2A2135]'
                      }`}
                    >
                      {b.hex !== 'transparent' && (
                        <span
                          className="h-3 w-3 rounded-full border border-black/30"
                          style={{ backgroundColor: b.hex }}
                        />
                      )}
                      <span>{b.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 text-xs font-bold text-[#4C3F5A]">Warna Sepatu</div>
                <div className="flex flex-wrap gap-2">
                  {SHOES_COLORS.map((sc) => (
                    <button
                      key={sc.id}
                      onClick={() => {
                        sound.click();
                        setApp((p) => ({ ...p, shoesColor: sc.hex }));
                      }}
                      className={`game-btn flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
                        app.shoesColor === sc.hex
                          ? 'bg-[#2A2135] text-white'
                          : 'bg-white text-[#2A2135]'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-black/30"
                        style={{ backgroundColor: sc.hex }}
                      />
                      <span>{sc.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer action */}
        <div className="flex items-center justify-end gap-3 border-t-2 border-[#E6DEC8] bg-[#FAF4E6] px-5 py-3.5">
          {onCancel && (
            <button
              onClick={onCancel}
              className="game-btn cursor-pointer rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#2A2135]"
            >
              Batal
            </button>
          )}
          <button
            onClick={handleSave}
            className="game-btn cursor-pointer rounded-xl bg-[#16A34A] px-7 py-2.5 text-sm font-bold text-white hover:bg-[#22C55E] sm:text-base"
          >
            {mode === 'create' ? 'Masuk ke Sekolah!' : 'Simpan Seragam'}
          </button>
        </div>
      </div>
    </div>
  );
}
