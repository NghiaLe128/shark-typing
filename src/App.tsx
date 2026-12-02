import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { GameHeader } from './components/GameHeader';
import { BeeSubmarine, OceanBackdrop, SharkSprite } from './components/OceanArt';
import { OnScreenKeyboard } from './components/OnScreenKeyboard';
import {
  DIFFICULTY_SETTINGS,
  DifficultyMode,
  getEndlessTier,
  pickNextWord,
} from './data/levels';
import { soundManager } from './utils/sound';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface SharkEntity {
  id: number;
  word: string;
  typedIndex: number;
  x: number; // percentage 0..100 from left
  y: number; // percentage 16..82 from top
  lane: number;
  speed: number; // % width per second
  phase: number;
  variant: number;
  hitUntil: number;
}

interface ProjectileEntity {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  createdAt: number;
  durationMs: number;
}

interface PopEffectEntity {
  id: number;
  x: number;
  y: number;
  text: string;
  isPositive: boolean;
  createdAt: number;
}

interface RenderSnapshot {
  sharks: SharkEntity[];
  projectiles: ProjectileEntity[];
  effects: PopEffectEntity[];
  subY: number;
  lockedSharkId: number | null;
  wrongShakeSharkId: number | null;
  isShooting: boolean;
  totalDefeated: number;
  hearts: number;
  xp: number;
  wpm: number;
  accuracy: number;
  combo: number;
  bestCombo: number;
  levelUpBanner: string | null;
}

const SAFETY_LINE_X = 13.5; // % from left
const SUB_X = 6.2; // % from left
const LANE_YS = [20, 38, 56, 74];
const PRAISE_WORDS = ['Giỏi quá!', 'Tuyệt vời!', 'Chuẩn luôn!', 'Siêu đỉnh!'];

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<DifficultyMode>('de');
  const [showKeyboard, setShowKeyboard] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const diffConfig = DIFFICULTY_SETTINGS[difficulty];

  const [snapshot, setSnapshot] = useState<RenderSnapshot>({
    sharks: [],
    projectiles: [],
    effects: [],
    subY: 48,
    lockedSharkId: null,
    wrongShakeSharkId: null,
    isShooting: false,
    totalDefeated: 0,
    hearts: DIFFICULTY_SETTINGS.de.hearts,
    xp: 0,
    wpm: 0,
    accuracy: 100,
    combo: 0,
    bestCombo: 0,
    levelUpBanner: null,
  });

  const tierInfo = useMemo(
    () => getEndlessTier(snapshot.totalDefeated),
    [snapshot.totalDefeated]
  );

  // Authoritative simulation ref for 60fps loop
  const simRef = useRef({
    sharks: [] as SharkEntity[],
    projectiles: [] as ProjectileEntity[],
    effects: [] as PopEffectEntity[],
    subY: 48,
    lockedSharkId: null as number | null,
    wrongShakeSharkId: null as number | null,
    wrongShakeUntil: 0,
    shootingUntil: 0,
    totalDefeated: 0,
    hearts: DIFFICULTY_SETTINGS.de.hearts,
    xp: 0,
    combo: 0,
    bestCombo: 0,
    correctChars: 0,
    totalKeystrokes: 0,
    activePlayMs: 0,
    lastSpawnAt: 0,
    nextId: 1,
    recentWords: [] as string[],
    difficulty: 'de' as DifficultyMode,
    levelUpBanner: null as string | null,
    levelUpUntil: 0,
  });

  useEffect(() => {
    simRef.current.difficulty = difficulty;
  }, [difficulty]);

  const syncSnapshot = useCallback((now: number) => {
    const s = simRef.current;
    const minutes = Math.max(s.activePlayMs / 60000, 0.08);
    const wpm = s.correctChars > 0 ? Math.round(s.correctChars / 5 / minutes) : 0;
    const accuracy =
      s.totalKeystrokes > 0 ? Math.round((s.correctChars / s.totalKeystrokes) * 100) : 100;

    setSnapshot({
      sharks: s.sharks.map((sh) => ({ ...sh })),
      projectiles: [...s.projectiles],
      effects: [...s.effects],
      subY: s.subY,
      lockedSharkId: s.lockedSharkId,
      wrongShakeSharkId: now < s.wrongShakeUntil ? s.wrongShakeSharkId : null,
      isShooting: now < s.shootingUntil,
      totalDefeated: s.totalDefeated,
      hearts: s.hearts,
      xp: s.xp,
      wpm,
      accuracy,
      combo: s.combo,
      bestCombo: s.bestCombo,
      levelUpBanner: now < s.levelUpUntil ? s.levelUpBanner : null,
    });
  }, []);

  const spawnShark = useCallback((now: number) => {
    const s = simRef.current;
    const tier = getEndlessTier(s.totalDefeated);
    const diff = DIFFICULTY_SETTINGS[s.difficulty];
    const maxConcurrent = tier.maxConcurrent + diff.maxConcurrentBonus;

    if (s.sharks.length >= maxConcurrent) return;

    const busyRightLanes = new Set(s.sharks.filter((sh) => sh.x > 68).map((sh) => sh.lane));
    const availableLanes = [0, 1, 2, 3].filter((l) => !busyRightLanes.has(l));
    const lane =
      availableLanes.length > 0
        ? availableLanes[Math.floor(Math.random() * availableLanes.length)]
        : Math.floor(Math.random() * LANE_YS.length);

    const activeWords = s.sharks.map((sh) => sh.word);
    const word = pickNextWord(
      Math.min(tier.tier, 5),
      'progression',
      activeWords,
      s.recentWords
    );
    s.recentWords.push(word);
    if (s.recentWords.length > 16) s.recentWords.shift();

    const jitter = 0.92 + Math.random() * 0.16;

    const shark: SharkEntity = {
      id: s.nextId++,
      word,
      typedIndex: 0,
      x: 97,
      y: LANE_YS[lane],
      lane,
      speed: tier.baseSpeed * diff.speedMultiplier * jitter,
      phase: Math.random() * Math.PI * 2,
      variant: Math.floor(Math.random() * 3),
      hitUntil: 0,
    };

    s.sharks.push(shark);
    s.lastSpawnAt = now;
  }, []);

  const startEndlessGame = useCallback(() => {
    const now = performance.now();
    const s = simRef.current;
    const diff = DIFFICULTY_SETTINGS[difficulty];

    s.sharks = [];
    s.projectiles = [];
    s.effects = [];
    s.subY = 48;
    s.lockedSharkId = null;
    s.wrongShakeSharkId = null;
    s.wrongShakeUntil = 0;
    s.shootingUntil = 0;
    s.totalDefeated = 0;
    s.hearts = diff.hearts;
    s.xp = 0;
    s.combo = 0;
    s.bestCombo = 0;
    s.correctChars = 0;
    s.totalKeystrokes = 0;
    s.activePlayMs = 0;
    s.recentWords = [];
    s.levelUpBanner = null;
    s.levelUpUntil = 0;
    s.lastSpawnAt = now - 5000;

    setGameState('PLAYING');
    spawnShark(now);
    syncSnapshot(now);
  }, [difficulty, spawnShark, syncSnapshot]);

  // Main 60fps Endless Game Loop
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dtMs = Math.min(now - lastTime, 50);
      const dt = dtMs / 1000;
      lastTime = now;

      const s = simRef.current;
      const tier = getEndlessTier(s.totalDefeated);
      const diff = DIFFICULTY_SETTINGS[s.difficulty];
      s.activePlayMs += dtMs;

      // Move sharks left & check safety line collision
      let heartLost = false;
      const remainingSharks: SharkEntity[] = [];
      for (const shark of s.sharks) {
        const nextX = shark.x - shark.speed * dt;
        if (nextX <= SAFETY_LINE_X) {
          heartLost = true;
          if (s.lockedSharkId === shark.id) {
            s.lockedSharkId = null;
          }
          s.combo = 0;
          s.effects.push({
            id: s.nextId++,
            x: SAFETY_LINE_X + 2,
            y: shark.y,
            text: '-1 ♥',
            isPositive: false,
            createdAt: now,
          });
        } else {
          remainingSharks.push({
            ...shark,
            x: nextX,
          });
        }
      }
      s.sharks = remainingSharks;

      if (heartLost) {
        s.hearts = Math.max(0, s.hearts - 1);
        soundManager.playLoseHeart();
        if (s.hearts <= 0) {
          syncSnapshot(now);
          setGameState('GAME_OVER');
          return;
        }
      }

      // Smoothly aim Bee Submarine toward locked or nearest shark
      const focusShark =
        s.sharks.find((sh) => sh.id === s.lockedSharkId) ||
        [...s.sharks].sort((a, b) => a.x - b.x)[0];
      const desiredSubY = focusShark ? focusShark.y : 48;
      s.subY += (desiredSubY - s.subY) * Math.min(1, dt * 6);

      // Spawn sharks endlessly with gradually decreasing interval
      const spawnInterval = tier.spawnIntervalMs * diff.spawnMultiplier;
      if (s.sharks.length === 0 || now - s.lastSpawnAt >= spawnInterval) {
        spawnShark(now);
      }

      // Prune expired projectiles & floating effects
      s.projectiles = s.projectiles.filter((p) => now - p.createdAt < p.durationMs);
      s.effects = s.effects.filter((ef) => now - ef.createdAt < 850);

      syncSnapshot(now);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [gameState, spawnShark, syncSnapshot]);

  // Core typing handler
  const handleLetterInput = useCallback(
    (rawChar: string) => {
      if (gameState !== 'PLAYING') return;
      const char = rawChar.toLowerCase();
      if (!/^[a-z]$/.test(char)) return;

      const now = performance.now();
      const s = simRef.current;
      const currentTier = getEndlessTier(s.totalDefeated);
      s.totalKeystrokes += 1;

      setPressedKey(char);
      window.setTimeout(() => {
        setPressedKey((prev) => (prev === char ? null : prev));
      }, 110);

      let targetShark =
        s.lockedSharkId !== null
          ? s.sharks.find((sh) => sh.id === s.lockedSharkId)
          : undefined;

      if (!targetShark) {
        const candidates = s.sharks
          .filter((sh) => sh.word[0] === char)
          .sort((a, b) => a.x - b.x);
        if (candidates.length > 0) {
          targetShark = candidates[0];
          s.lockedSharkId = targetShark.id;
        }
      }

      if (!targetShark) {
        s.combo = 0;
        soundManager.playWrongKey();
        syncSnapshot(now);
        return;
      }

      const expectedChar = targetShark.word[targetShark.typedIndex];
      if (char !== expectedChar) {
        s.combo = 0;
        s.wrongShakeSharkId = targetShark.id;
        s.wrongShakeUntil = now + 280;
        soundManager.playWrongKey();
        syncSnapshot(now);
        return;
      }

      // Correct hit!
      s.correctChars += 1;
      s.combo += 1;
      s.bestCombo = Math.max(s.bestCombo, s.combo);
      s.shootingUntil = now + 150;
      targetShark.typedIndex += 1;
      targetShark.hitUntil = now + 220;

      s.projectiles.push({
        id: s.nextId++,
        startX: SUB_X + 4.5,
        startY: s.subY,
        targetX: targetShark.x,
        targetY: targetShark.y,
        createdAt: now,
        durationMs: 155,
      });

      soundManager.playShoot();

      // Check if shark word is completed
      if (targetShark.typedIndex >= targetShark.word.length) {
        const bonus = s.combo >= 5 ? 5 : 0;
        const gainedXp = currentTier.xpPerWord + bonus;
        s.xp += gainedXp;
        s.totalDefeated += 1;
        s.lockedSharkId = null;

        const praise =
          s.totalDefeated % 3 === 0
            ? `${PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)]} +${gainedXp}`
            : `+${gainedXp} XP`;

        s.effects.push({
          id: s.nextId++,
          x: targetShark.x,
          y: targetShark.y,
          text: praise,
          isPositive: true,
          createdAt: now,
        });

        s.sharks = s.sharks.filter((sh) => sh.id !== targetShark!.id);

        // Seamless level-up in endless mode (never pauses gameplay!)
        const nextTier = getEndlessTier(s.totalDefeated);
        if (nextTier.tier > currentTier.tier) {
          soundManager.playLevelUp();
          const maxHearts = DIFFICULTY_SETTINGS[s.difficulty].hearts;
          s.hearts = Math.min(maxHearts, s.hearts + 1);
          s.levelUpBanner = `Lên ${nextTier.code} · ${nextTier.subtitle}!`;
          s.levelUpUntil = now + 2300;
        } else {
          soundManager.playSharkClear();
        }
      }

      syncSnapshot(now);
    },
    [gameState, syncSnapshot]
  );

  // Global Keyboard Listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'Escape') {
        if (gameState === 'PLAYING') {
          setGameState('PAUSED');
        } else if (gameState === 'PAUSED') {
          setGameState('PLAYING');
        }
        return;
      }

      if (e.key === 'Enter') {
        if (gameState === 'TITLE_MENU' || gameState === 'GAME_OVER') {
          startEndlessGame();
        } else if (gameState === 'PAUSED') {
          setGameState('PLAYING');
        }
        return;
      }

      if (gameState === 'PLAYING' && e.key.length === 1) {
        const normalized = e.key.toLowerCase();
        if (/^[a-z]$/.test(normalized)) {
          e.preventDefault();
          handleLetterInput(normalized);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, handleLetterInput, startEndlessGame]);

  const handleCycleDifficulty = () => {
    const order: DifficultyMode[] = ['de', 'vua', 'kho'];
    const next = order[(order.indexOf(difficulty) + 1) % order.length];
    setDifficulty(next);
    const nextHearts = DIFFICULTY_SETTINGS[next].hearts;
    if (gameState === 'TITLE_MENU') {
      simRef.current.hearts = nextHearts;
      setSnapshot((prev) => ({ ...prev, hearts: nextHearts }));
    } else if (simRef.current.hearts > nextHearts) {
      simRef.current.hearts = nextHearts;
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    soundManager.muted = next;
    setMuted(next);
  };

  const handleTogglePause = () => {
    if (gameState === 'PLAYING') setGameState('PAUSED');
    else if (gameState === 'PAUSED') setGameState('PLAYING');
  };

  const highlightedKeys = useMemo(() => {
    if (gameState !== 'PLAYING') return [];
    const locked = snapshot.sharks.find((sh) => sh.id === snapshot.lockedSharkId);
    if (locked) {
      const nextChar = locked.word[locked.typedIndex];
      return nextChar ? [nextChar] : [];
    }
    return snapshot.sharks.map((sh) => sh.word[0]).filter(Boolean);
  }, [gameState, snapshot.sharks, snapshot.lockedSharkId]);

  const nowRender = performance.now();

  return (
    <div className="h-screen w-screen flex flex-col bg-[#081c2e] overflow-hidden select-none">
      {/* Top Game HUD */}
      <GameHeader
        tierInfo={tierInfo}
        totalDefeated={snapshot.totalDefeated}
        hearts={snapshot.hearts}
        maxHearts={diffConfig.hearts}
        wpm={snapshot.wpm}
        xp={snapshot.xp}
        difficulty={difficulty}
        onCycleDifficulty={handleCycleDifficulty}
        showKeyboard={showKeyboard}
        onToggleKeyboard={() => setShowKeyboard((v) => !v)}
        muted={muted}
        onToggleMute={handleToggleMute}
        isPlaying={gameState === 'PLAYING' || gameState === 'PAUSED'}
        isPaused={gameState === 'PAUSED'}
        onTogglePause={handleTogglePause}
        onOpenMenu={() => setGameState('TITLE_MENU')}
      />

      {/* Main Underwater Ocean Arena */}
      <main className="relative flex-1 overflow-hidden">
        <OceanBackdrop />

        {/* Stage Label (Top-Left, matches screenshot) */}
        <div className="absolute top-4 left-5 z-10 pointer-events-none">
          <p className="text-xs font-semibold tracking-wider text-sky-100/60">
            {tierInfo.code} · {tierInfo.name}
          </p>
          {gameState === 'PLAYING' && snapshot.combo >= 3 && (
            <p className="text-xs font-bold text-amber-300 mt-1 tabular-nums">
              Chuỗi đúng: {snapshot.combo}
            </p>
          )}
        </div>

        {/* Non-blocking Level-Up Notification during Endless Play */}
        {gameState === 'PLAYING' && snapshot.levelUpBanner && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="px-5 py-2 rounded-full bg-amber-400 text-slate-950 font-display font-extrabold text-sm sm:text-base shadow-[0_6px_24px_rgba(251,191,36,0.45)] whitespace-nowrap">
              {snapshot.levelUpBanner}
            </div>
          </div>
        )}

        {/* Vertical Safety Zone Boundary */}
        <div
          className="absolute top-0 bottom-0 z-10 pointer-events-none flex items-end pb-8"
          style={{ left: `${SAFETY_LINE_X}%` }}
        >
          <div className="h-full border-l border-dashed border-sky-200/20" />
          <span
            className="ml-2 text-[10px] font-semibold tracking-[0.22em] text-sky-200/35 uppercase"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            Vùng an toàn
          </span>
        </div>

        {/* Bee Submarine on Left */}
        <div
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-[top] duration-150 ease-out"
          style={{
            left: `${SUB_X}%`,
            top: `${snapshot.subY}%`,
          }}
        >
          <BeeSubmarine isShooting={snapshot.isShooting} />
        </div>

        {/* Laser / Bubble Projectiles */}
        {snapshot.projectiles.map((proj) => {
          const progress = Math.min(1, (nowRender - proj.createdAt) / proj.durationMs);
          const curX = proj.startX + (proj.targetX - proj.startX) * progress;
          const curY = proj.startY + (proj.targetY - proj.startY) * progress;
          const dx = proj.targetX - proj.startX;
          const dy = proj.targetY - proj.startY;
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

          return (
            <div
              key={proj.id}
              className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${curX}%`,
                top: `${curY}%`,
                transform: `translate(-50%, -50%) rotate(${angleDeg}deg)`,
              }}
            >
              <div className="w-10 h-2 rounded-full bg-gradient-to-r from-sky-300/20 via-white to-amber-200 shadow-[0_0_12px_rgba(186,230,253,0.95)]" />
            </div>
          );
        })}

        {/* Swimming Sharks + Word Plates */}
        {snapshot.sharks.map((shark) => {
          const isTargeted = shark.id === snapshot.lockedSharkId;
          const isHit = nowRender < shark.hitUntil;
          const isShaking = shark.id === snapshot.wrongShakeSharkId;
          const bobOffsetPx = Math.sin(nowRender / 420 + shark.phase) * 7;

          return (
            <div
              key={shark.id}
              onClick={() => {
                if (gameState === 'PLAYING') {
                  simRef.current.lockedSharkId = shark.id;
                  syncSnapshot(performance.now());
                }
              }}
              className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer ${
                isShaking ? 'animate-wrong-shake' : ''
              }`}
              style={{
                left: `${shark.x}%`,
                top: `calc(${shark.y}% + ${bobOffsetPx}px)`,
              }}
            >
              <SharkSprite isTargeted={isTargeted} isHit={isHit} variant={shark.variant} />

              <div
                className={`mt-1 px-3.5 py-1.5 rounded-xl bg-[#0a1624]/95 border-2 transition-colors duration-150 shadow-[0_6px_18px_rgba(0,0,0,0.45)] ${
                  isShaking
                    ? 'border-rose-400 shadow-[0_0_16px_rgba(251,113,133,0.55)]'
                    : isTargeted
                    ? 'border-amber-400 shadow-[0_0_18px_rgba(251,146,60,0.5)]'
                    : 'border-white/15'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {shark.word.split('').map((ch, idx) => {
                    const isTyped = idx < shark.typedIndex;
                    const isNext = idx === shark.typedIndex && isTargeted;

                    return (
                      <span
                        key={idx}
                        className={`font-typing inline-flex items-center justify-center min-w-[20px] sm:min-w-[24px] pb-0.5 text-lg sm:text-2xl font-extrabold leading-none border-b-2 transition-colors ${
                          isTyped
                            ? 'text-emerald-300 border-emerald-400'
                            : isNext
                            ? 'text-amber-300 border-amber-400'
                            : 'text-white border-white/35'
                        }`}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Floating Pop & Score Effects */}
        {snapshot.effects.map((ef) => (
          <div
            key={ef.id}
            className="absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
            style={{ left: `${ef.x}%`, top: `${ef.y}%` }}
          >
            {ef.isPositive && (
              <div className="animate-pop-ring absolute w-14 h-14 rounded-full border-2 border-amber-300/80" />
            )}
            <span
              className={`animate-float-score font-display text-base sm:text-lg font-extrabold whitespace-nowrap drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] ${
                ef.isPositive ? 'text-amber-300' : 'text-rose-400'
              }`}
            >
              {ef.text}
            </span>
          </div>
        ))}

        {/* MINIMAL START OVERLAY: ONLY "Bắt đầu chơi" */}
        {gameState === 'TITLE_MENU' && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-4">
            <button
              type="button"
              onClick={startEndlessGame}
              className="inline-flex items-center gap-3 px-9 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-xl sm:text-2xl shadow-[0_14px_40px_rgba(251,191,36,0.45)] transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-6 h-6 fill-slate-950" />
              <span>Bắt đầu chơi</span>
            </button>
          </div>
        )}

        {/* PAUSED OVERLAY */}
        {gameState === 'PAUSED' && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-[#061524]/75 backdrop-blur-sm">
            <div className="w-full max-w-sm bg-[#0e2236] border border-white/15 rounded-2xl p-6 text-center shadow-2xl">
              <h2 className="font-display text-2xl font-extrabold text-white">Tạm dừng</h2>
              <p className="text-sm text-sky-200/80 mt-1">
                Bé nghỉ tay một chút nhé! Nhấn Tiếp tục để bắn cá mập tiếp.
              </p>
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setGameState('PLAYING')}
                  className="w-full py-2.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold cursor-pointer"
                >
                  Tiếp tục chơi
                </button>
                <button
                  type="button"
                  onClick={startEndlessGame}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#19334d] hover:bg-[#224363] text-white font-semibold cursor-pointer"
                >
                  Chơi lại từ đầu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GAME OVER OVERLAY */}
        {gameState === 'GAME_OVER' && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-[#061524]/80 backdrop-blur-sm">
            <div className="w-full max-w-md bg-[#0e2236] border border-rose-400/35 rounded-2xl p-6 sm:p-7 text-center shadow-2xl">
              <h2 className="font-display text-2xl font-extrabold text-white">
                Hết tim rồi!
              </h2>
              <p className="text-sm text-sky-200/85 mt-1">
                Bé đã bắn được {snapshot.totalDefeated} chú cá mập ở {tierInfo.code}!
              </p>

              <div className="mt-5 grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-[#132b43] border border-white/10">
                  <div className="text-lg font-extrabold text-amber-300 tabular-nums">
                    {snapshot.xp} XP
                  </div>
                  <div className="text-[11px] text-slate-300">Điểm đạt được</div>
                </div>
                <div className="p-3 rounded-xl bg-[#132b43] border border-white/10">
                  <div className="text-lg font-extrabold text-emerald-300 tabular-nums">
                    {snapshot.accuracy}%
                  </div>
                  <div className="text-[11px] text-slate-300">Chính xác</div>
                </div>
                <div className="p-3 rounded-xl bg-[#132b43] border border-white/10">
                  <div className="text-lg font-extrabold text-sky-300 tabular-nums">
                    {snapshot.wpm}
                  </div>
                  <div className="text-[11px] text-slate-300">Tốc độ WPM</div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={startEndlessGame}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-base cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Chơi lại</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Optional On-Screen Kid Keyboard Guide */}
      {showKeyboard && (
        <OnScreenKeyboard
          highlightedKeys={highlightedKeys}
          pressedKey={pressedKey}
          onKeyPress={handleLetterInput}
        />
      )}
    </div>
  );
}
