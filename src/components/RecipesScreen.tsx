import { useState } from 'react';
import type {
  ChatMessage,
  KitchenAnalysis,
  PhotoItem,
  Recipe,
  UserPreferences,
} from '../types';
import { AppShell, BrandHeader } from './AppShell';

interface RecipesScreenProps {
  preferences: UserPreferences;
  photos: PhotoItem[];
  analysis: KitchenAnalysis;
  chatMessages: ChatMessage[];
  isAnalyzing: boolean;
  isChatting: boolean;
  errorMessage: string | null;
  onRetryAnalyze: () => void;
  onUseSampleRecipes: () => void;
  onBackToUpload: () => void;
  onEditPreferences: () => void;
  onSelectClarifyingOption: (questionId: string, optionValue: string, optionLabel: string) => void;
  onSendChat: (text: string) => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onLogoClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function RecipesScreen({
  preferences,
  photos,
  analysis,
  chatMessages,
  isAnalyzing,
  isChatting,
  errorMessage,
  onRetryAnalyze,
  onUseSampleRecipes,
  onBackToUpload,
  onEditPreferences,
  onSelectClarifyingOption,
  onSendChat,
  onSelectRecipe,
  onLogoClick,
  isDark,
  onToggleTheme,
}: RecipesScreenProps) {
  const [chatInput, setChatInput] = useState('');

  const dietaryLabel =
    preferences.dietary.length > 0
      ? preferences.dietary.map((d) => d.toUpperCase()).join(' · ')
      : '✨ NO RESTRICTIONS';

  const handleSend = () => {
    const trimmed = chatInput.trim();
    if (!trimmed || isChatting) return;
    onSendChat(trimmed);
    setChatInput('');
  };

  return (
    <AppShell
      header={
        <BrandHeader
          rightLabel="STEP 3 OF 3"
          onLogoClick={onLogoClick}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          subBar={{
            onBack: onBackToUpload,
            backAriaLabel: 'Back to photo upload',
            centerLabel: 'AI KITCHEN BUDDY',
          }}
          progress={{
            total: 3,
            current: 3,
            ariaLabel: 'Progress: step 3 of 3',
          }}
          title="Here's what we can make ✨"
        />
      }
    >
      {/* Context Summary Strip */}
      <section
        aria-label="Session context"
        className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm"
      >
        <span className="font-body text-label-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
          👨‍👩‍👧‍👦 {preferences.servings} {preferences.servings === 1 ? 'PERSON' : 'PEOPLE'} ·{' '}
          {dietaryLabel} · 📸 {photos.length} {photos.length === 1 ? 'PHOTO' : 'PHOTOS'}
        </span>
        <button
          type="button"
          onClick={onEditPreferences}
          className="font-body text-label-md text-light-primary dark:text-dark-primary underline hover:opacity-80 whitespace-nowrap"
        >
          Edit
        </button>
      </section>

      {/* Error State Banner (transparent propagation, never silently masked) */}
      {errorMessage && (
        <section
          role="alert"
          className="rounded-lg bg-light-error-container/30 dark:bg-dark-error-container/40 border border-light-error dark:border-dark-error p-gutter-lg flex flex-col gap-gutter-sm"
        >
          <div className="flex items-start gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[20px] text-light-error dark:text-dark-error shrink-0 mt-0.5"
              aria-hidden="true"
            >
              error_outline
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Couldn&apos;t reach PantryLens AI
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {errorMessage}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={onRetryAnalyze}
              className="px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md whitespace-nowrap"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={onUseSampleRecipes}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md whitespace-nowrap"
            >
              Browse starter sample
            </button>
          </div>
        </section>
      )}

      {isAnalyzing ? (
        <div className="flex flex-col lg:grid lg:grid-cols-12 gap-gutter-xl lg:gap-6">
          <section className="lg:col-span-5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary/50 dark:border-dark-primary/50 p-gutter-lg flex flex-col gap-gutter-md animate-pulse">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-body text-headline-md" aria-hidden="true">
                🤖
              </span>
              <h2 className="font-headline text-headline-sm text-light-primary dark:text-dark-primary">
                Scanning your kitchen photos...
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Spotting ingredients, checking your {preferences.allergies.length + preferences.customAllergies.length > 0 ? 'allergy rules' : 'preferences'}, and crafting recipes for {preferences.servings}.
            </p>
            <div className="h-20 rounded bg-light-surface-container dark:bg-dark-surface-container" />
            <div className="h-20 rounded bg-light-surface-container dark:bg-dark-surface-container" />
          </section>
          <section className="lg:col-span-7 flex flex-col gap-gutter-md">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-40 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant animate-pulse"
              />
            ))}
          </section>
        </div>
      ) : (
        <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-start gap-gutter-xl lg:gap-6">
          {/* AI Assistant Examining & Clarifying Questions */}
          <section
            aria-labelledby="ai-heading"
            className="lg:col-span-5 lg:sticky lg:top-36 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary/50 dark:border-dark-primary/50 p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-body text-headline-md" aria-hidden="true">
                  🤖
                </span>
                <h2
                  id="ai-heading"
                  className="font-headline text-headline-sm text-light-primary dark:text-dark-primary"
                >
                  PantryLens AI
                </h2>
              </div>
              <span className="px-gutter-sm py-0.5 rounded-full bg-light-primary/15 dark:bg-dark-primary/15 font-body text-label-sm text-light-primary dark:text-dark-primary whitespace-nowrap">
                QUICK CHECK
              </span>
            </div>

            <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty">
              {analysis.assistantGreeting}
            </p>

            {/* Clarifying Questions */}
            {analysis.clarifyingQuestions.map((q) => (
              <div
                key={q.id}
                className="rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
              >
                <p className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                  {q.question}
                </p>
                <div className="flex flex-wrap gap-gutter-sm">
                  {q.options.map((opt) => {
                    const selected = q.selectedValue === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        disabled={isChatting}
                        onClick={() => onSelectClarifyingOption(q.id, opt.value, opt.label)}
                        className={`px-gutter-md py-gutter-xs rounded-full border font-body text-label-md transition-colors whitespace-nowrap ${
                          selected
                            ? 'border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                            : 'border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Conversation History */}
            {chatMessages.length > 0 && (
              <div className="flex flex-col gap-gutter-sm max-h-52 overflow-y-auto pr-gutter-xs">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded px-gutter-md py-gutter-sm font-body text-body-sm ${
                      msg.role === 'user'
                        ? 'self-end bg-light-primary/15 dark:bg-dark-primary/15 border border-light-primary/40 dark:border-dark-primary/40 text-light-on-surface dark:text-dark-on-surface max-w-[85%]'
                        : 'self-start bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface max-w-[92%]'
                    }`}
                  >
                    {msg.text}
                  </div>
                ))}
              </div>
            )}

            {/* Freeform reply input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-gutter-sm pt-gutter-xs"
            >
              <label className="flex-1 relative flex items-center">
                <span className="sr-only">Reply to AI assistant</span>
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                >
                  chat_bubble_outline
                </span>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isChatting}
                  placeholder="Ask for swaps or spicy options..."
                  className="w-full rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline dark:border-dark-outline pl-9 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none disabled:opacity-60"
                />
              </label>
              <button
                type="submit"
                disabled={isChatting || !chatInput.trim()}
                aria-label="Send message"
                className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isChatting ? 'hourglass_top' : 'send'}
                </span>
              </button>
            </form>
          </section>

          {/* Suggested Recipes Section */}
          <section
            aria-labelledby="recipes-heading"
            className="lg:col-span-7 flex flex-col gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2
                id="recipes-heading"
                className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
              >
                🍳 Suggested recipes
              </h2>
              <span className="font-body text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums whitespace-nowrap">
                {analysis.recipes.length} MATCHES
              </span>
            </div>

            {analysis.recipes.map((recipe, idx) => {
              const isFeatured = recipe.isPrimaryMatch || idx === 0;
              return (
                <article
                  key={recipe.id}
                  className={`w-full rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border p-gutter-lg flex flex-col gap-gutter-md transition-colors ${
                    isFeatured
                      ? 'border-light-primary/60 dark:border-dark-primary/60'
                      : 'border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <header className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        ⏱️ {recipe.prepMinutes} MIN · {recipe.servings}{' '}
                        {recipe.servings === 1 ? 'SERVING' : 'SERVINGS'}
                      </span>
                      <span
                        className={`px-gutter-sm py-0.5 rounded-full border font-body text-label-sm whitespace-nowrap ${
                          isFeatured
                            ? 'bg-light-primary/20 dark:bg-dark-primary/20 border-light-primary/40 dark:border-dark-primary/40 text-light-primary dark:text-dark-primary'
                            : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant text-light-tertiary dark:text-dark-tertiary'
                        }`}
                      >
                        {recipe.matchScoreText}
                      </span>
                    </div>
                    <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                      {recipe.emoji} {recipe.title}
                    </h3>
                  </header>

                  <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {recipe.description}
                  </p>

                  <footer className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
                    <span
                      className={`font-body text-label-sm ${
                        isFeatured
                          ? 'text-light-primary dark:text-dark-primary'
                          : idx === 1
                            ? 'text-light-secondary dark:text-dark-secondary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {recipe.matchBadgeText}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectRecipe(recipe)}
                      className={`px-gutter-md py-gutter-sm rounded font-body text-label-md transition-colors whitespace-nowrap ${
                        isFeatured
                          ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container'
                          : 'border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high'
                      }`}
                    >
                      View recipe
                    </button>
                  </footer>
                </article>
              );
            })}
          </section>
        </div>
      )}
    </AppShell>
  );
}
