import { AppShell, BrandHeader } from './AppShell';

interface WelcomeScreenProps {
  onSkip: () => void;
  onNext: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const HIGHLIGHTS = [
  {
    emoji: '🥬',
    title: 'Zero food waste:',
    body: "Half a lemon and two eggs? We'll turn them into a real meal.",
  },
  {
    emoji: '🛡️',
    title: 'Allergy-safe by default:',
    body: 'Your dietary preferences and allergies stay locked in.',
  },
  {
    emoji: '🤖',
    title: 'Friendly AI helper:',
    body: 'If anything in your photo looks unclear, our AI asks one quick question before suggesting recipes.',
  },
  {
    emoji: '🔄',
    title: 'Smart swaps:',
    body: 'Missing an ingredient? Get instant pantry substitutions.',
  },
];

export function WelcomeScreen({
  onSkip,
  onNext,
  isDark,
  onToggleTheme,
}: WelcomeScreenProps) {
  return (
    <AppShell
      header={
        <BrandHeader
          rightLabel="WELCOME"
          isDark={isDark}
          onToggleTheme={onToggleTheme}
        />
      }
      footer={
        <footer className="mt-auto bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-6 lg:px-8 py-gutter-md grid grid-cols-3 gap-gutter-sm">
          <button
            type="button"
            onClick={onSkip}
            className="col-span-1 inline-flex items-center justify-center px-gutter-md py-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg border border-light-outline dark:border-dark-outline hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
          >
            Skip
          </button>
          <button
            type="button"
            onClick={onNext}
            className="col-span-2 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors whitespace-nowrap"
          >
            <span>Next: How it works</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </footer>
      }
    >
      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-center gap-gutter-xl lg:gap-8 lg:my-auto">
        {/* Cartoonish Hero Illustration */}
        <section
          aria-label="Welcome illustration"
          className="lg:col-span-7 rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container"
        >
          <img
            src="/src/assets/images/welcome_cartoon_hero_1796784527182.jpg"
            alt="Friendly cartoon refrigerator character filled with fresh vegetables, eggs, and herbs"
            referrerPolicy="no-referrer"
            className="w-full h-52 md:h-72 lg:h-96 object-cover"
          />
        </section>

        <div className="lg:col-span-5 flex flex-col gap-gutter-xl">
          {/* Friendly Intro Copy */}
          <section aria-labelledby="welcome-heading" className="flex flex-col gap-gutter-sm">
            <span className="self-start px-gutter-md py-gutter-xs rounded-full bg-light-primary/15 dark:bg-dark-primary/15 border border-light-primary/40 dark:border-dark-primary/40 font-body text-label-md text-light-primary dark:text-dark-primary">
              👋 Hey there, chef!
            </span>
            <h1
              id="welcome-heading"
              className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance"
            >
              Turn what&apos;s in your fridge into dinner ✨
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              No stressful meal planning or wasted groceries. Snap a quick photo of your shelves and
              PantryLens builds tasty, personalized recipes around what you already have.
            </p>
          </section>

          {/* Description & Highlights */}
          <section
            aria-label="What PantryLens does"
            className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Why you&apos;ll love it 💚
              </h2>
              <span className="font-body text-label-sm text-light-tertiary dark:text-dark-tertiary md:hidden">
                SCROLL
              </span>
            </div>
            <div className="max-h-36 md:max-h-none overflow-y-auto pr-gutter-xs flex flex-col gap-gutter-sm">
              {HIGHLIGHTS.map((item) => (
                <p
                  key={item.title}
                  className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty"
                >
                  {item.emoji} <strong className="text-light-on-surface dark:text-dark-on-surface">{item.title}</strong>{' '}
                  {item.body}
                </p>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
