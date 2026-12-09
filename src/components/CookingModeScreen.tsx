import { useEffect, useRef, useState } from 'react';
import type { Recipe } from '../types';
import { AppShell, BrandHeader } from './AppShell';

interface CookingModeScreenProps {
  recipe: Recipe;
  onExit: () => void;
  onFinishToRecipes: () => void;
  onLogoClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

function formatTime(sec: number): string {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function playTimerChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  } catch {
    // Ignore audio context block
  }
}

export function CookingModeScreen({
  recipe,
  onExit,
  onFinishToRecipes,
  onLogoClick,
  isDark,
  onToggleTheme,
}: CookingModeScreenProps) {
  const steps = recipe.steps;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(steps[0]?.timerSeconds ?? 120);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const activeStep = steps[currentIndex] || steps[0];
  const shortBadgeTitle = recipe.title.split(' ').slice(0, 2).join(' ').toUpperCase();

  // Request screen wake lock while in cooking mode
  useEffect(() => {
    let mounted = true;
    const acquireWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          const sentinel = await navigator.wakeLock.request('screen');
          if (mounted) {
            wakeLockRef.current = sentinel;
            setWakeLockActive(true);
            sentinel.addEventListener('release', () => {
              if (mounted) setWakeLockActive(false);
            });
          } else {
            await sentinel.release();
          }
        }
      } catch {
        if (mounted) setWakeLockActive(false);
      }
    };
    void acquireWakeLock();
    return () => {
      mounted = false;
      if (wakeLockRef.current) {
        void wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Countdown timer loop
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setTimerRunning(false);
          setTimerFinished(true);
          playTimerChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const goToStep = (nextIndex: number) => {
    setTimerRunning(false);
    setTimerFinished(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setCurrentIndex(nextIndex);
    setRemainingSeconds(steps[nextIndex]?.timerSeconds ?? 60);
  };

  const toggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${activeStep.title.replace(/[\u{1F300}-\u{1FAFF}]/gu, '')}. ${activeStep.instruction}`
    );
    utterance.rate = 0.96;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (isCompleted) {
    return (
      <AppShell
        header={
          <BrandHeader
            rightLabel="COOKING MODE"
            onLogoClick={onLogoClick}
            isDark={isDark}
            onToggleTheme={onToggleTheme}
            subBar={{
              onBack: onExit,
              backAriaLabel: 'Back to recipe',
              backIcon: 'close',
              centerLabel: `COMPLETE · ${shortBadgeTitle}`,
            }}
          />
        }
      >
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-gutter-xl py-gutter-xl">
          <div className="w-20 h-20 rounded-full bg-light-primary/15 dark:bg-dark-primary/15 border border-light-primary dark:border-dark-primary flex items-center justify-center text-4xl">
            🎉
          </div>
          <div className="flex flex-col gap-gutter-sm max-w-md">
            <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
              All done! Time to enjoy {recipe.emoji}
            </h1>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              You just cooked <strong>{recipe.title}</strong> for {recipe.servings}{' '}
              {recipe.servings === 1 ? 'person' : 'people'}.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-gutter-md">
            <button
              type="button"
              onClick={onExit}
              className="px-gutter-lg py-gutter-md rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
            >
              Back to recipe
            </button>
            <button
              type="button"
              onClick={onFinishToRecipes}
              className="px-gutter-lg py-gutter-md rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors"
            >
              Explore more recipes ✨
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      header={
        <BrandHeader
          rightLabel="COOKING MODE"
          onLogoClick={onLogoClick}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          subBar={{
            onBack: onExit,
            backAriaLabel: 'Exit cooking mode',
            backIcon: 'close',
            centerLabel: `STEP ${currentIndex + 1} OF ${steps.length} · ${shortBadgeTitle}`,
          }}
          progress={{
            total: steps.length,
            current: currentIndex + 1,
            ariaLabel: `Cooking progress: step ${currentIndex + 1} of ${steps.length}`,
          }}
        />
      }
      footer={
        <footer className="mt-auto bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-6 lg:px-8 py-gutter-md grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => goToStep(currentIndex - 1)}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-lg rounded-lg bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg border border-light-outline dark:border-dark-outline hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Previous</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (currentIndex < steps.length - 1) {
                goToStep(currentIndex + 1);
              } else {
                setTimerRunning(false);
                setIsCompleted(true);
              }
            }}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-lg rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors whitespace-nowrap"
          >
            <span>{currentIndex === steps.length - 1 ? 'Finish 🎉' : 'Next step'}</span>
            {currentIndex < steps.length - 1 && (
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            )}
          </button>
        </footer>
      }
    >
      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:items-center justify-between gap-gutter-xl lg:gap-6">
        {/* Active Step Card */}
        <section
          aria-labelledby="active-step-title"
          className="lg:col-span-7 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary/60 dark:border-dark-primary/60 p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-light-primary/15 dark:bg-dark-primary/15 border border-light-primary/40 dark:border-dark-primary/40 font-body text-label-md text-light-primary dark:text-dark-primary whitespace-nowrap">
              {activeStep.pill}
            </span>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={toggleSpeak}
                aria-label={isSpeaking ? 'Stop reading step' : 'Read step aloud'}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-1 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container font-body text-label-sm text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {isSpeaking ? 'stop_circle' : 'volume_up'}
                </span>
                <span>{isSpeaking ? 'Stop' : 'Read'}</span>
              </button>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                {wakeLockActive ? 'SCREEN AWAKE' : 'STAY AWAKE'}
              </span>
            </div>
          </div>

          <h1
            id="active-step-title"
            className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
          >
            {activeStep.title}
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {activeStep.instruction}
          </p>

          <div className="pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap gap-gutter-sm">
            {activeStep.ingredients.map((item, idx) => (
              <span
                key={idx}
                className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-body text-label-md text-light-on-surface dark:text-dark-on-surface"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        <div className="lg:col-span-5 flex flex-col gap-gutter-xl">
          {/* Built-In Step Timer */}
          <section
            aria-label="Step timer"
            className={`rounded-xl bg-light-surface-container dark:bg-dark-surface-container border p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors ${
              timerFinished
                ? 'border-light-primary dark:border-dark-primary'
                : 'border-light-secondary/40 dark:border-dark-secondary/40'
            }`}
          >
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary uppercase">
                {timerFinished ? '🔔 TIMER DONE' : '⏱️ STEP TIMER'}
              </span>
              <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {formatTime(remainingSeconds)}
              </span>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                aria-label="Reset timer"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerFinished(false);
                  setRemainingSeconds(activeStep.timerSeconds);
                }}
                className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline dark:border-dark-outline text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  replay
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (remainingSeconds === 0) {
                    setRemainingSeconds(activeStep.timerSeconds);
                    setTimerFinished(false);
                    setTimerRunning(true);
                  } else {
                    setTimerFinished(false);
                    setTimerRunning((prev) => !prev);
                  }
                }}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-lg bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary font-body text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {timerRunning ? 'pause' : 'play_arrow'}
                </span>
                <span>{timerRunning ? 'Pause' : 'Start'}</span>
              </button>
            </div>
          </section>

          {/* Up Next Strip */}
          <button
            type="button"
            disabled={currentIndex >= steps.length - 1}
            onClick={() => {
              if (currentIndex < steps.length - 1) goToStep(currentIndex + 1);
            }}
            aria-label="Up next step"
            className="w-full text-left rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors disabled:opacity-90"
          >
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-tertiary dark:text-dark-tertiary uppercase">
                UP NEXT
              </span>
              <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                {activeStep.upNext}
              </span>
            </div>
            <span
              className="material-symbols-outlined text-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0"
              aria-hidden="true"
            >
              chevron_right
            </span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
