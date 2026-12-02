import React from 'react';

interface OnScreenKeyboardProps {
  highlightedKeys: string[];
  pressedKey: string | null;
  onKeyPress: (char: string) => void;
}

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export const OnScreenKeyboard: React.FC<OnScreenKeyboardProps> = ({
  highlightedKeys,
  pressedKey,
  onKeyPress,
}) => {
  const highlightSet = new Set(highlightedKeys.map((k) => k.toLowerCase()));

  return (
    <div className="relative z-30 w-full bg-[#091928]/90 backdrop-blur-md border-t border-white/10 px-2 sm:px-4 py-2.5">
      <div className="max-w-2xl mx-auto flex flex-col items-center gap-1.5">
        {ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex items-center justify-center gap-1 sm:gap-1.5 w-full">
            {row.map((keyChar) => {
              const isHighlighted = highlightSet.has(keyChar);
              const isPressed = pressedKey === keyChar;

              return (
                <button
                  key={keyChar}
                  type="button"
                  onClick={() => onKeyPress(keyChar)}
                  className={`font-typing h-10 sm:h-11 min-w-[30px] sm:min-w-[44px] flex-1 max-w-[52px] rounded-lg text-sm sm:text-base font-bold uppercase transition-all duration-100 cursor-pointer flex items-center justify-center ${
                    isPressed
                      ? 'scale-95 bg-amber-400 text-slate-950 shadow-inner'
                      : isHighlighted
                      ? 'bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.65)] ring-2 ring-amber-200 -translate-y-0.5'
                      : 'bg-[#1a2e42] hover:bg-[#243d57] text-slate-100 border border-white/10 shadow-[0_2px_0_rgba(0,0,0,0.4)]'
                  }`}
                >
                  {keyChar}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
