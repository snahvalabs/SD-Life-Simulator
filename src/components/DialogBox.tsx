import { X } from 'lucide-react';
import type { DialogState } from '../game/types';
import { PixelAvatar } from './PixelAvatar';

interface DialogBoxProps {
  dialog: DialogState;
  onClose: () => void;
}

export function DialogBox({ dialog, onClose }: DialogBoxProps) {
  return (
    <div className="pointer-events-auto fixed inset-x-0 bottom-4 z-40 mx-auto max-w-2xl px-4 animate-pop-in">
      <div className="game-panel flex items-end gap-4 rounded-2xl p-4 sm:p-5">
        {dialog.appearance && (
          <div className="hidden shrink-0 items-center justify-center rounded-xl border-2 border-[#2A2135] bg-[#E8F4FA] p-1 sm:flex">
            <PixelAvatar
              appearance={dialog.appearance}
              width={64}
              height={72}
              scale={2.2}
              animate={true}
            />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 text-sm">
              <span className="font-display text-lg font-bold text-[#2A2135]">
                {dialog.speakerName}
              </span>
              <span className="text-xs font-semibold text-[#6E627A]">
                {dialog.speakerTitle}
              </span>
            </div>
            <button
              onClick={onClose}
              aria-label="Tutup dialog"
              className="rounded-lg p-1 text-[#6E627A] transition-colors hover:bg-[#F3EDE0] hover:text-[#2A2135]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-3 text-sm font-semibold leading-relaxed text-[#3A3045] sm:text-base">
            {dialog.text}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {dialog.actions?.map((act, i) => (
              <button
                key={i}
                onClick={act.onClick}
                className={`game-btn cursor-pointer rounded-xl px-4 py-2 text-sm font-bold whitespace-nowrap shrink-0 ${
                  act.variant === 'gold'
                    ? 'bg-[#FACC15] text-[#2A2135] hover:bg-[#FDE047]'
                    : act.variant === 'secondary'
                      ? 'bg-[#F3EDE0] text-[#2A2135] hover:bg-[#E8DEC9]'
                      : 'bg-[#DC2626] text-white hover:bg-[#EF4444]'
                }`}
              >
                {act.label}
              </button>
            ))}
            {(!dialog.actions || dialog.actions.length === 0) && (
              <button
                onClick={onClose}
                className="game-btn cursor-pointer rounded-xl bg-[#F3EDE0] px-4 py-1.5 text-sm font-bold text-[#2A2135] hover:bg-[#E8DEC9]"
              >
                Oke!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
