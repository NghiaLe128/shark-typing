import React from 'react';
import { Flame, Heart, Keyboard, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { DIFFICULTY_SETTINGS, DifficultyMode, EndlessTierInfo } from '../data/levels';

interface GameHeaderProps {
  tierInfo: EndlessTierInfo;
  totalDefeated: number;
  hearts: number;
  maxHearts: number;
  wpm: number;
  xp: number;
  difficulty: DifficultyMode;
  onCycleDifficulty: () => void;
  showKeyboard: boolean;
  onToggleKeyboard: () => void;
  muted: boolean;
  onToggleMute: () => void;
  isPlaying: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
  onOpenMenu: () => void;
}

export const GameHeader: React.FC<GameHeaderProps> = ({
  tierInfo,
  totalDefeated,
  hearts,
  maxHearts,
  wpm,
  xp,
  difficulty,
  onCycleDifficulty,
  showKeyboard,
  onToggleKeyboard,
  muted,
  onToggleMute,
  isPlaying,
  isPaused,
  onTogglePause,
  onOpenMenu,
}) => {
  const progressPct = Math.min(100, Math.round((tierInfo.progressInTier / tierInfo.tierTarget) * 100));

  return (
    <header className="relative z-30 bg-[#1a2636] border-b border-white/10 shadow-md">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-3 pb-3.5 flex items-center justify-between gap-4">
        {/* Left Zone: Game Title, Stage Unit Subtitle & Counter */}
        <div className="min-w-0 flex flex-col">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenMenu}
              className="font-display text-lg sm:text-xl font-bold tracking-tight text-white hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 text-left cursor-pointer"
              title="Về màn hình chính"
            >
              Bắn cá mập
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-300/85 mt-0.5 truncate">
            <span className="truncate">
              Lớp 1 · {tierInfo.code} · {tierInfo.subtitle}
            </span>
          </div>
          <div className="text-xs font-semibold text-slate-200 tabular-nums mt-1">
            {tierInfo.progressInTier}/{tierInfo.tierTarget}
            {totalDefeated > 0 && (
              <span className="text-slate-400 font-normal ml-2">
                · Đã bắn {totalDefeated} cá
              </span>
            )}
          </div>
        </div>

        {/* Right Zone: Hearts, WPM, XP, Difficulty & Functional Toggles */}
        <div className="flex items-center gap-3 sm:gap-5 shrink-0">
          {/* Hearts */}
          <div
            className="flex items-center gap-1"
            aria-label={`Còn ${hearts} trên ${maxHearts} tim`}
          >
            {Array.from({ length: maxHearts }).map((_, idx) => {
              const alive = idx < hearts;
              return (
                <Heart
                  key={idx}
                  className={`w-4 h-4 sm:w-5 sm:h-5 transition-all duration-200 ${
                    alive
                      ? 'fill-rose-400 text-rose-400 drop-shadow-[0_0_6px_rgba(251,113,133,0.45)]'
                      : 'fill-slate-700/70 text-slate-600 scale-90'
                  }`}
                />
              );
            })}
          </div>

          {/* WPM */}
          <div className="hidden sm:flex flex-col items-center leading-tight">
            <span className="text-sm sm:text-base font-bold text-white tabular-nums">
              {wpm}
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-slate-400">
              WPM
            </span>
          </div>

          {/* XP Counter */}
          <div
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fef3c7] text-[#92400e] font-bold text-xs sm:text-sm shadow-sm whitespace-nowrap shrink-0 tabular-nums"
            title="Điểm kinh nghiệm XP"
          >
            <Flame className="w-4 h-4 fill-orange-500 text-orange-500 shrink-0" />
            <span>{xp} XP</span>
          </div>

          {/* Difficulty Selector Button (matches screenshot's right button) */}
          <button
            type="button"
            onClick={onCycleDifficulty}
            className="px-3.5 py-1.5 rounded-lg bg-[#273649] hover:bg-[#32445b] border border-white/10 text-slate-100 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Nhấn để đổi độ khó (Dễ / Vừa / Khó)"
          >
            {DIFFICULTY_SETTINGS[difficulty].label}
          </button>

          {/* Utility Buttons: Keyboard Guide, Sound, Pause */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleKeyboard}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                showKeyboard
                  ? 'bg-sky-500/25 border-sky-400/50 text-sky-200'
                  : 'bg-[#273649] border-white/10 text-slate-300 hover:text-white hover:bg-[#32445b]'
              }`}
              title={showKeyboard ? 'Ẩn bàn phím gợi ý' : 'Hiện bàn phím gợi ý cho bé'}
              aria-label="Bật tắt bàn phím gợi ý"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              className="p-2 rounded-lg bg-[#273649] hover:bg-[#32445b] border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {isPlaying && (
              <button
                type="button"
                onClick={onTogglePause}
                className="p-2 rounded-lg bg-[#273649] hover:bg-[#32445b] border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title={isPaused ? 'Tiếp tục chơi' : 'Tạm dừng'}
                aria-label={isPaused ? 'Tiếp tục chơi' : 'Tạm dừng'}
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Stage Progress Bar along bottom edge of header (matches screenshot) */}
      <div className="w-full h-1.5 bg-[#0f1723]">
        <div
          className="h-full bg-gradient-to-r from-amber-400 to-amber-300 transition-all duration-300 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </header>
  );
};
