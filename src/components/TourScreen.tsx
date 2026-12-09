import { AppShell, BrandHeader } from './AppShell';

interface TourScreenProps {
  step: 1 | 2 | 3;
  onSkip: () => void;
  onNext: () => void;
  onLogoClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const TOUR_STEPS = {
  1: {
    rightTone: 'primary' as const,
    image: '/src/assets/images/step1_cartoon_tastes_1796784527120.jpg',
    alt: 'Playful cartoon illustration of pantry jars, olive oil, garlic, and colorful vegetables',
    badge: '🥗 Step 1 · Personalize',
    badgeClass:
      'bg-light-primary/15 dark:bg-dark-primary/15 border-light-primary/40 dark:border-dark-primary/40 text-light-primary dark:text-dark-primary',
    title: 'Share your tastes & pantry staples',
    body: "Pick any dietary preferences or allergies, tell us how many hungry people you're cooking for, and check off basics like olive oil, garlic, or spices you already keep around.",
    cta: 'Next',
    showArrow: true,
  },
  2: {
    rightTone: 'secondary' as const,
    image: '/src/assets/images/step2_cartoon_camera_1796784526723.jpg',
    alt: 'Playful cartoon illustration of a smartphone taking a glowing photo of an open fridge shelf',
    badge: '📸 Step 2 · Capture',
    badgeClass:
      'bg-light-secondary/15 dark:bg-dark-secondary/15 border-light-secondary/40 dark:border-dark-secondary/40 text-light-secondary dark:text-dark-secondary',
    title: 'Snap a couple of quick photos',
    body: 'Take 2–3 angles of your fridge shelves, crisper drawer, or pantry. More context helps our AI spot condiments and hidden ingredients!',
    cta: 'Next',
    showArrow: true,
  },
  3: {
    rightTone: 'tertiary' as const,
    image: '/src/assets/images/step3_cartoon_cooking_1796784527366.jpg',
    alt: 'Playful cartoon AI chef robot holding a wooden spoon beside a steaming skillet',
    badge: '🍳 Step 3 · Cook',
    badgeClass:
      'bg-light-tertiary/15 dark:bg-dark-tertiary/15 border-light-tertiary/40 dark:border-dark-tertiary/40 text-light-tertiary dark:text-dark-tertiary',
    title: 'Chat & start cooking in minutes',
    body: 'Our AI examines your photos, asks a quick clarifying question if needed, and serves up tailored recipes with easy ingredient swaps.',
    cta: "Let's get started! 🚀",
    showArrow: false,
  },
};

export function TourScreen({
  step,
  onSkip,
  onNext,
  onLogoClick,
  isDark,
  onToggleTheme,
}: TourScreenProps) {
  const data = TOUR_STEPS[step];

  return (
    <AppShell
      header={
        <BrandHeader
          rightLabel={`TOUR · ${step} OF 3`}
          rightTone={data.rightTone}
          onLogoClick={onLogoClick}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          progress={{
            total: 3,
            current: step,
            ariaLabel: `Onboarding step ${step} of 3`,
          }}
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
            <span>{data.cta}</span>
            {data.showArrow && (
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            )}
          </button>
        </footer>
      }
    >
      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:items-center justify-center gap-gutter-xl lg:gap-8">
        <section
          aria-label={`Step ${step} illustration`}
          className="lg:col-span-7 rounded-xl overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container"
        >
          <img
            src={data.image}
            alt={data.alt}
            referrerPolicy="no-referrer"
            className="w-full h-56 md:h-72 lg:h-96 object-cover"
          />
        </section>

        <section className="lg:col-span-5 flex flex-col gap-gutter-md">
          <span
            className={`self-start px-gutter-md py-gutter-xs rounded-full border font-body text-label-md ${data.badgeClass}`}
          >
            {data.badge}
          </span>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            {data.title}
          </h1>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            {data.body}
          </p>
        </section>
      </div>
    </AppShell>
  );
}
