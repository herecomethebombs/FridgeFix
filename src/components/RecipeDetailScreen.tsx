import { useState } from 'react';
import type { Recipe } from '../types';
import { AppShell, BrandHeader } from './AppShell';

interface RecipeDetailScreenProps {
  recipe: Recipe;
  onBack: () => void;
  onAskAi: () => void;
  onStartCooking: () => void;
  onLogoClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function RecipeDetailScreen({
  recipe,
  onBack,
  onAskAi,
  onStartCooking,
  onLogoClick,
  isDark,
  onToggleTheme,
}: RecipeDetailScreenProps) {
  const [checkedFridge, setCheckedFridge] = useState<Record<number, boolean>>({});
  const [checkedPantry, setCheckedPantry] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    recipe.pantryIngredients.forEach((_, idx) => {
      initial[idx] = true;
    });
    return initial;
  });
  const [imgFailed, setImgFailed] = useState(false);

  const totalItems = recipe.fridgeIngredients.length + recipe.pantryIngredients.length;
  const matchedFraction = `${totalItems} / ${totalItems}`;

  return (
    <AppShell
      header={
        <BrandHeader
          rightLabel="RECIPE"
          onLogoClick={onLogoClick}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          subBar={{
            onBack,
            backAriaLabel: 'Back to recipe matches',
            centerLabel: "LET'S COOK",
          }}
          title={`${recipe.emoji} ${recipe.title}`}
        />
      }
      footer={
        <footer className="mt-auto bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-6 lg:px-8 py-gutter-md grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            onClick={onAskAi}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md border border-light-outline dark:border-dark-outline hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
          >
            <span>🤖 Ask AI</span>
          </button>
          <button
            type="button"
            onClick={onStartCooking}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors whitespace-nowrap"
          >
            <span>🔥 Start cooking</span>
          </button>
        </footer>
      }
    >
      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-start gap-gutter-xl lg:gap-6">
        <div className="lg:col-span-5 flex flex-col gap-gutter-xl">
          {/* Dish Preview Photography or Styled Culinary Card */}
          <section
            aria-label="Dish preview"
            className="rounded-lg overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container"
          >
            {recipe.imagePath && !imgFailed ? (
              <img
                src={recipe.imagePath}
                alt={recipe.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-48 md:h-56 object-cover"
              />
            ) : (
              <div className="w-full h-48 md:h-56 bg-gradient-to-br from-dark-surface-container-high via-dark-surface-container to-dark-surface-container-lowest p-gutter-xl flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-4xl" aria-hidden="true">
                    {recipe.emoji}
                  </span>
                  <span className="px-gutter-sm py-0.5 rounded-full bg-dark-primary/15 border border-dark-primary/40 font-body text-label-sm text-dark-primary">
                    {recipe.matchScoreText}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-headline text-headline-md text-dark-on-surface">
                    {recipe.title}
                  </span>
                  <span className="font-body text-body-sm text-dark-on-surface-variant line-clamp-2">
                    {recipe.description}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Recipe Metadata Strip */}
          <section aria-label="Recipe summary" className="grid grid-cols-3 gap-gutter-sm">
            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs text-center">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ⏱️ TIME
              </span>
              <span className="font-headline text-headline-sm text-light-primary dark:text-dark-primary tabular-nums">
                {recipe.prepMinutes} min
              </span>
            </div>
            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs text-center">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                🍽️ SERVES
              </span>
              <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {recipe.servings} {recipe.servings === 1 ? 'person' : 'people'}
              </span>
            </div>
            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-xs text-center">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ✅ MATCH
              </span>
              <span className="font-headline text-headline-sm text-light-tertiary dark:text-dark-tertiary tabular-nums">
                {matchedFraction}
              </span>
            </div>
          </section>

          {/* Missing-Item Swaps / Substitutions */}
          <section
            aria-labelledby="swaps-heading"
            className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-secondary/40 dark:border-dark-secondary/40 p-gutter-md flex items-start gap-gutter-md"
          >
            <span className="font-body text-headline-md shrink-0" aria-hidden="true">
              🔄
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2
                id="swaps-heading"
                className="font-headline text-headline-sm text-light-secondary dark:text-dark-secondary"
              >
                Easy swaps
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {recipe.easySwaps}
              </p>
            </div>
          </section>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-gutter-xl">
          {/* Ingredients Checklist */}
          <section
            aria-labelledby="ingredients-heading"
            className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="ingredients-heading"
                className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
              >
                🛒 Ingredients checklist
              </h2>
              <span className="font-body text-label-sm text-light-primary dark:text-dark-primary whitespace-nowrap">
                TAP TO CHECK
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                FROM YOUR FRIDGE
              </span>
              {recipe.fridgeIngredients.map((item, idx) => {
                const isChecked = !!checkedFridge[idx];
                return (
                  <label
                    key={idx}
                    className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container cursor-pointer hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() =>
                        setCheckedFridge((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary accent-dark-primary focus:ring-dark-primary"
                    />
                    <span
                      className={`font-body text-body-md transition-opacity ${
                        isChecked
                          ? 'line-through opacity-60 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          : 'text-light-on-surface dark:text-dark-on-surface'
                      }`}
                    >
                      {item}
                    </span>
                  </label>
                );
              })}
            </div>

            {recipe.pantryIngredients.length > 0 && (
              <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
                <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                  FROM PANTRY STAPLES
                </span>
                {recipe.pantryIngredients.map((item, idx) => {
                  const isChecked = !!checkedPantry[idx];
                  return (
                    <label
                      key={idx}
                      className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container cursor-pointer hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() =>
                          setCheckedPantry((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary accent-dark-primary focus:ring-dark-primary"
                      />
                      <span
                        className={`font-body text-body-md transition-opacity ${
                          isChecked
                            ? 'line-through opacity-75 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {item}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>

          {/* Step-by-Step Instructions */}
          <section
            aria-labelledby="steps-heading"
            className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="steps-heading"
                className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
              >
                👩‍🍳 Let&apos;s cook!
              </h2>
              <span className="font-body text-label-sm text-light-tertiary dark:text-dark-tertiary tabular-nums whitespace-nowrap">
                {recipe.steps.length} STEPS
              </span>
            </div>

            <ol className="flex flex-col gap-gutter-md">
              {recipe.steps.map((step) => (
                <li key={step.stepNumber} className="flex items-start gap-gutter-md">
                  <span className="w-6 h-6 rounded-full bg-light-primary/15 dark:bg-dark-primary/15 border border-light-primary/40 dark:border-dark-primary/40 flex items-center justify-center font-body text-label-sm text-light-primary dark:text-dark-primary shrink-0 tabular-nums">
                    {step.stepNumber}
                  </span>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
                    {step.instruction}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
