import type { ReactNode } from 'react';

interface AppShellProps {
  header: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

export function AppShell({ header, footer, children }: AppShellProps) {
  return (
    <div className="min-h-screen w-full max-w-md md:max-w-3xl lg:max-w-5xl mx-auto flex flex-col bg-light-surface dark:bg-dark-surface border-x border-light-outline-variant dark:border-dark-outline-variant shadow-2xl">
      {header}
      <main className="flex-1 px-page-margin md:px-6 lg:px-8 py-gutter-lg md:py-gutter-xl flex flex-col gap-gutter-xl">
        {children}
      </main>
      {footer}
    </div>
  );
}

interface BrandHeaderProps {
  rightLabel: string;
  rightTone?: 'primary' | 'secondary' | 'tertiary';
  onLogoClick?: () => void;
  subBar?: {
    onBack: () => void;
    backAriaLabel: string;
    backIcon?: 'arrow_back' | 'close';
    centerLabel: string;
  };
  progress?: {
    total: number;
    current: number;
    ariaLabel: string;
  };
  title?: string;
  isDark?: boolean;
  onToggleTheme?: () => void;
}

export function BrandHeader({
  rightLabel,
  rightTone = 'primary',
  onLogoClick,
  subBar,
  progress,
  title,
  isDark = true,
  onToggleTheme,
}: BrandHeaderProps) {
  const toneClass =
    rightTone === 'secondary'
      ? 'text-light-secondary dark:text-dark-secondary'
      : rightTone === 'tertiary'
        ? 'text-light-tertiary dark:text-dark-tertiary'
        : 'text-light-primary dark:text-dark-primary';

  return (
    <header className="sticky top-0 z-20 bg-light-surface-container-low/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-6 lg:px-8 py-gutter-md flex flex-col gap-gutter-sm">
      <div
        className={`flex items-center justify-between gap-gutter-sm ${
          subBar ? 'pb-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant' : ''
        }`}
      >
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-gutter-sm text-left rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary"
          aria-label="Go to PantryLens Welcome"
        >
          <div
            className="w-8 h-8 rounded border border-light-primary dark:border-dark-primary bg-light-primary-container/20 dark:bg-dark-primary-container/20 flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary">
              kitchen
            </span>
          </div>
          <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
            PantryLens
          </span>
        </button>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          )}
          <span className={`font-body text-label-sm whitespace-nowrap ${toneClass}`}>
            {rightLabel}
          </span>
        </div>
      </div>

      {subBar && (
        <div className="flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            aria-label={subBar.backAriaLabel}
            onClick={subBar.onBack}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {subBar.backIcon || 'arrow_back'}
            </span>
          </button>
          <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wide">
            {subBar.centerLabel}
          </span>
          <span className="w-9" aria-hidden="true" />
        </div>
      )}

      {progress && (
        <div
          className="grid gap-gutter-xs"
          style={{ gridTemplateColumns: `repeat(${progress.total}, minmax(0, 1fr))` }}
          aria-label={progress.ariaLabel}
        >
          {Array.from({ length: progress.total }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors duration-200 ${
                idx < progress.current
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : 'bg-light-surface-variant dark:bg-dark-surface-variant'
              }`}
            />
          ))}
        </div>
      )}

      {title && (
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          {title}
        </h1>
      )}
    </header>
  );
}
