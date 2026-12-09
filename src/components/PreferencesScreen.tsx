import { useState } from 'react';
import type { UserPreferences } from '../types';
import { AppShell, BrandHeader } from './AppShell';

interface PreferencesScreenProps {
  preferences: UserPreferences;
  onChange: (next: UserPreferences) => void;
  onNext: () => void;
  onLogoClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const DIETARY_OPTIONS = [
  { id: 'vegetarian', label: '🥦 Vegetarian' },
  { id: 'vegan', label: '🌱 Vegan' },
  { id: 'gluten-free', label: '🌾 Gluten-free' },
  { id: 'dairy-free', label: '🥛 Dairy-free' },
  { id: 'low-carb', label: '🥑 Low-carb' },
  { id: 'none', label: '✨ No restrictions' },
];

const ALLERGY_OPTIONS = [
  { id: 'peanuts', label: '🥜 Peanuts' },
  { id: 'tree-nuts', label: '🌰 Tree nuts' },
  { id: 'shellfish', label: '🦐 Shellfish' },
  { id: 'soy', label: '🫘 Soy' },
  { id: 'sesame', label: '🌱 Sesame' },
];

const STAPLE_OPTIONS = [
  { id: 'olive-oil', label: '🫒 Olive oil' },
  { id: 'salt-pepper', label: '🧂 Salt & pepper' },
  { id: 'garlic', label: '🧄 Garlic' },
  { id: 'onion', label: '🧅 Onion' },
  { id: 'butter', label: '🧈 Butter' },
  { id: 'flour', label: '🌾 Flour' },
  { id: 'soy-sauce', label: '🥢 Soy sauce' },
  { id: 'rice', label: '🍚 Rice' },
  { id: 'pasta', label: '🍝 Pasta' },
  { id: 'canned-tomatoes', label: '🍅 Tomatoes' },
];

export function PreferencesScreen({
  preferences,
  onChange,
  onNext,
  onLogoClick,
  isDark,
  onToggleTheme,
}: PreferencesScreenProps) {
  const [customAllergyInput, setCustomAllergyInput] = useState('');

  const toggleDietary = (label: string, id: string) => {
    if (id === 'none') {
      const hasNone = preferences.dietary.includes(label);
      onChange({
        ...preferences,
        dietary: hasNone ? [] : [label],
      });
      return;
    }

    const withoutNone = preferences.dietary.filter((d) => !d.includes('No restrictions'));
    const exists = withoutNone.includes(label);
    onChange({
      ...preferences,
      dietary: exists
        ? withoutNone.filter((d) => d !== label)
        : [...withoutNone, label],
    });
  };

  const toggleAllergy = (label: string) => {
    const exists = preferences.allergies.includes(label);
    onChange({
      ...preferences,
      allergies: exists
        ? preferences.allergies.filter((a) => a !== label)
        : [...preferences.allergies, label],
    });
  };

  const addCustomAllergy = () => {
    const val = customAllergyInput.trim();
    if (!val) return;
    if (!preferences.customAllergies.includes(val)) {
      onChange({
        ...preferences,
        customAllergies: [...preferences.customAllergies, val],
      });
    }
    setCustomAllergyInput('');
  };

  const removeCustomAllergy = (val: string) => {
    onChange({
      ...preferences,
      customAllergies: preferences.customAllergies.filter((a) => a !== val),
    });
  };

  const toggleStaple = (id: string) => {
    const exists = preferences.staples.includes(id);
    onChange({
      ...preferences,
      staples: exists
        ? preferences.staples.filter((s) => s !== id)
        : [...preferences.staples, id],
    });
  };

  const updateCustomStaple = (index: number, value: string) => {
    const next = [...preferences.customStaples];
    next[index] = value;
    onChange({ ...preferences, customStaples: next });
  };

  const addCustomStapleRow = () => {
    onChange({
      ...preferences,
      customStaples: [...preferences.customStaples, ''],
    });
  };

  const removeCustomStapleRow = (index: number) => {
    onChange({
      ...preferences,
      customStaples: preferences.customStaples.filter((_, i) => i !== index),
    });
  };

  return (
    <AppShell
      header={
        <BrandHeader
          rightLabel="STEP 1 OF 3"
          onLogoClick={onLogoClick}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          progress={{
            total: 3,
            current: 1,
            ariaLabel: 'Progress: step 1 of 3',
          }}
          title="Tell us about your meal 🍽️"
        />
      }
      footer={
        <footer className="mt-auto bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-6 lg:px-8 py-gutter-md">
          <button
            type="button"
            onClick={onNext}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg border border-light-primary dark:border-dark-primary transition-colors hover:bg-light-primary-container dark:hover:bg-dark-primary-container whitespace-nowrap"
          >
            <span>Next: Snap your kitchen 📸</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </footer>
      }
    >
      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-start gap-gutter-xl lg:gap-6">
        <div className="lg:col-span-6 flex flex-col gap-gutter-xl">
          {/* Section 1: Dietary Preferences */}
          <section
            aria-labelledby="dietary-heading"
            className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="dietary-heading"
                className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
              >
                🥗 Dietary preferences
              </h2>
              <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 whitespace-nowrap">
                MULTI-SELECT
              </span>
            </div>
            <div className="flex flex-wrap gap-gutter-sm">
              {DIETARY_OPTIONS.map((opt) => {
                const selected = preferences.dietary.includes(opt.label);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleDietary(opt.label, opt.id)}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-body text-label-md transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Section 2: Allergies */}
          <section
            aria-labelledby="allergies-heading"
            className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="allergies-heading"
                className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
              >
                🛡️ Any allergies?
              </h2>
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary shrink-0 whitespace-nowrap">
                SAFETY FIRST
              </span>
            </div>

            <div className="flex flex-wrap gap-gutter-sm">
              {ALLERGY_OPTIONS.map((opt) => {
                const selected = preferences.allergies.includes(opt.label);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleAllergy(opt.label)}
                    className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-body text-label-md transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                        : 'border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                );
              })}

              {preferences.customAllergies.map((custom) => (
                <span
                  key={custom}
                  className="inline-flex items-center gap-gutter-xs pl-gutter-md pr-gutter-sm py-gutter-xs rounded-full border border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md"
                >
                  <span>{custom}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${custom}`}
                    onClick={() => removeCustomAllergy(custom)}
                    className="inline-flex items-center justify-center rounded-full p-0.5 hover:bg-black/15"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-end gap-gutter-sm">
              <label className="flex-1 flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Other allergy
                </span>
                <input
                  type="text"
                  value={customAllergyInput}
                  onChange={(e) => setCustomAllergyInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomAllergy();
                    }
                  }}
                  placeholder="e.g., mustard, sulfites"
                  className="w-full rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline dark:border-dark-outline px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
                />
              </label>
              <button
                type="button"
                onClick={addCustomAllergy}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap min-h-[38px]"
              >
                Add
              </button>
            </div>
          </section>

          {/* Section 3: How many people */}
          <section
            aria-labelledby="servings-heading"
            className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-md"
          >
            <div className="flex flex-col gap-gutter-xs">
              <h2
                id="servings-heading"
                className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
              >
                👨‍👩‍👧‍👦 Cooking for
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                We&apos;ll scale portions to match
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                aria-label="Decrease number of people"
                disabled={preferences.servings <= 1}
                onClick={() =>
                  onChange({ ...preferences, servings: Math.max(1, preferences.servings - 1) })
                }
                className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline transition-colors hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  remove
                </span>
              </button>
              <span className="font-body text-headline-md text-light-primary dark:text-dark-primary tabular-nums min-w-[24px] text-center">
                {preferences.servings}
              </span>
              <button
                type="button"
                aria-label="Increase number of people"
                disabled={preferences.servings >= 12}
                onClick={() =>
                  onChange({ ...preferences, servings: Math.min(12, preferences.servings + 1) })
                }
                className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline dark:border-dark-outline transition-colors hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  add
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Section 4: Pantry Staples on Hand */}
        <section
          aria-labelledby="staples-heading"
          className="lg:col-span-6 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="staples-heading"
              className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
            >
              🧂 Pantry staples on hand
            </h2>
            <span className="font-body text-label-sm text-light-tertiary dark:text-dark-tertiary shrink-0 whitespace-nowrap">
              CHECK ALL
            </span>
          </div>

          <fieldset aria-labelledby="staples-heading" className="grid grid-cols-2 gap-gutter-sm">
            {STAPLE_OPTIONS.map((staple) => {
              const checked = preferences.staples.includes(staple.id);
              return (
                <label
                  key={staple.id}
                  className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container cursor-pointer hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleStaple(staple.id)}
                    className="w-4 h-4 rounded-sm border-light-outline dark:border-dark-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary accent-dark-primary focus:ring-dark-primary"
                  />
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {staple.label}
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex flex-col gap-gutter-sm">
              {preferences.customStaples.map((val, index) =>
                index === 0 ? (
                  <label key={index} className="w-full flex flex-col gap-gutter-xs">
                    <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Other
                    </span>
                    <input
                      type="text"
                      value={val}
                      onChange={(e) => updateCustomStaple(index, e.target.value)}
                      placeholder="e.g., tahini, chili flakes, honey ✨"
                      className="w-full rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline dark:border-dark-outline px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
                    />
                  </label>
                ) : (
                  <div key={index} className="flex items-center gap-gutter-sm">
                    <input
                      type="text"
                      aria-label={`Other pantry staple ${index + 1}`}
                      value={val}
                      onChange={(e) => updateCustomStaple(index, e.target.value)}
                      placeholder={`Other staple #${index + 1}`}
                      className="flex-1 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline dark:border-dark-outline px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={`Remove staple row ${index + 1}`}
                      onClick={() => removeCustomStapleRow(index)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        close
                      </span>
                    </button>
                  </div>
                )
              )}
            </div>

            <button
              type="button"
              onClick={addCustomStapleRow}
              className="self-start inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-body text-label-md border border-dashed border-light-primary/60 dark:border-dark-primary/60 transition-colors hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span>Add another</span>
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
