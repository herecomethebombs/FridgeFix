import { useEffect, useState } from 'react';
import { CookingModeScreen } from './components/CookingModeScreen';
import { PhotoUploadScreen } from './components/PhotoUploadScreen';
import { PreferencesScreen } from './components/PreferencesScreen';
import { RecipeDetailScreen } from './components/RecipeDetailScreen';
import { RecipesScreen } from './components/RecipesScreen';
import { TourScreen } from './components/TourScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import {
  DEFAULT_DISH_IMAGE,
  DEFAULT_PHOTOS,
  DEFAULT_PREFERENCES,
  SAMPLE_ANALYSIS,
} from './data/defaults';
import type {
  ChatMessage,
  KitchenAnalysis,
  PhotoItem,
  Recipe,
  ScreenId,
  UserPreferences,
} from './types';

const PREFS_STORAGE_KEY = 'pantrylens_preferences_v1';

function loadSavedPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      dietary: Array.isArray(parsed.dietary) ? parsed.dietary : DEFAULT_PREFERENCES.dietary,
      allergies: Array.isArray(parsed.allergies) ? parsed.allergies : DEFAULT_PREFERENCES.allergies,
      customAllergies: Array.isArray(parsed.customAllergies)
        ? parsed.customAllergies
        : DEFAULT_PREFERENCES.customAllergies,
      servings: typeof parsed.servings === 'number' ? parsed.servings : DEFAULT_PREFERENCES.servings,
      staples: Array.isArray(parsed.staples) ? parsed.staples : DEFAULT_PREFERENCES.staples,
      customStaples:
        Array.isArray(parsed.customStaples) && parsed.customStaples.length > 0
          ? parsed.customStaples
          : DEFAULT_PREFERENCES.customStaples,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>('welcome');
  const [isDark, setIsDark] = useState(true);
  const [preferences, setPreferences] = useState<UserPreferences>(loadSavedPreferences);
  const [photos, setPhotos] = useState<PhotoItem[]>(DEFAULT_PHOTOS);
  const [contextNote, setContextNote] = useState('');
  const [analysis, setAnalysis] = useState<KitchenAnalysis>(SAMPLE_ANALYSIS);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe>(SAMPLE_ANALYSIS.recipes[0]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota errors
    }
  }, [preferences]);

  const toggleTheme = () => setIsDark((prev) => !prev);
  const goToWelcome = () => setScreen('welcome');

  const attachVisualPreview = (recipes: Recipe[]): Recipe[] => {
    return recipes.map((r, index) => {
      const lower = r.title.toLowerCase();
      if (lower.includes('wrap') || (lower.includes('spinach') && lower.includes('feta') && index === 0)) {
        return { ...r, imagePath: DEFAULT_DISH_IMAGE };
      }
      return r;
    });
  };

  const handleAnalyzeKitchen = async () => {
    setScreen('recipes');
    setIsAnalyzing(true);
    setErrorMessage(null);
    setChatMessages([]);

    try {
      const response = await fetch('/api/analyze-kitchen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          photos: photos.map((p) => ({
            label: p.label,
            dataUrl: p.dataUrl,
            assetPath: p.assetPath,
          })),
          preferences,
          contextNote,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not analyze kitchen photos.');
      }

      const hydratedRecipes = attachVisualPreview(data.recipes || []);
      const nextAnalysis: KitchenAnalysis = {
        detectedIngredients: data.detectedIngredients || [],
        assistantGreeting: data.assistantGreeting || SAMPLE_ANALYSIS.assistantGreeting,
        clarifyingQuestions: data.clarifyingQuestions || [],
        recipes: hydratedRecipes.length > 0 ? hydratedRecipes : SAMPLE_ANALYSIS.recipes,
      };
      setAnalysis(nextAnalysis);
      setSelectedRecipe(nextAnalysis.recipes[0]);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to reach PantryLens AI right now. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectClarifyingOption = async (
    questionId: string,
    optionValue: string,
    optionLabel: string
  ) => {
    const updatedQuestions = analysis.clarifyingQuestions.map((q) =>
      q.id === questionId ? { ...q, selectedValue: optionValue } : q
    );
    setAnalysis((prev) => ({
      ...prev,
      clarifyingQuestions: updatedQuestions,
    }));

    const targetQuestion = updatedQuestions.find((q) => q.id === questionId);
    const promptMsg = `Updated answer for "${targetQuestion?.question}": ${optionLabel}`;

    setIsChatting(true);
    setErrorMessage(null);
    try {
      const response = await fetch('/api/chat-recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptMsg,
          clarifyingAnswers: updatedQuestions.map((q) => ({
            question: q.question,
            selected:
              q.options.find((o) => o.value === q.selectedValue)?.label || q.selectedValue,
          })),
          detectedIngredients: analysis.detectedIngredients,
          preferences,
          currentRecipes: analysis.recipes,
          chatHistory: chatMessages,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not update recipes.');
      }

      if (data.reply) {
        setChatMessages((prev) => [
          ...prev,
          { id: `ai-${Date.now()}`, role: 'assistant', text: data.reply },
        ]);
      }

      if (data.shouldUpdateRecipes && Array.isArray(data.updatedRecipes) && data.updatedRecipes.length > 0) {
        const refreshed = attachVisualPreview(data.updatedRecipes);
        setAnalysis((prev) => ({ ...prev, recipes: refreshed }));
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not update recipes.');
    } finally {
      setIsChatting(false);
    }
  };

  const handleSendChat = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setIsChatting(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/chat-recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          clarifyingAnswers: analysis.clarifyingQuestions.map((q) => ({
            question: q.question,
            selected:
              q.options.find((o) => o.value === q.selectedValue)?.label || q.selectedValue,
          })),
          detectedIngredients: analysis.detectedIngredients,
          preferences,
          currentRecipes: analysis.recipes,
          chatHistory: nextHistory,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not reach PantryLens AI.');
      }

      if (data.reply) {
        setChatMessages((prev) => [
          ...prev,
          { id: `ai-${Date.now()}`, role: 'assistant', text: data.reply },
        ]);
      }

      if (data.shouldUpdateRecipes && Array.isArray(data.updatedRecipes) && data.updatedRecipes.length > 0) {
        const refreshed = attachVisualPreview(data.updatedRecipes);
        setAnalysis((prev) => ({ ...prev, recipes: refreshed }));
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not reach PantryLens AI.');
    } finally {
      setIsChatting(false);
    }
  };

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        onSkip={() => setScreen('preferences')}
        onNext={() => setScreen('tour-1')}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (screen === 'tour-1') {
    return (
      <TourScreen
        step={1}
        onSkip={() => setScreen('preferences')}
        onNext={() => setScreen('tour-2')}
        onLogoClick={goToWelcome}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (screen === 'tour-2') {
    return (
      <TourScreen
        step={2}
        onSkip={() => setScreen('preferences')}
        onNext={() => setScreen('tour-3')}
        onLogoClick={goToWelcome}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (screen === 'tour-3') {
    return (
      <TourScreen
        step={3}
        onSkip={() => setScreen('preferences')}
        onNext={() => setScreen('preferences')}
        onLogoClick={goToWelcome}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (screen === 'preferences') {
    return (
      <PreferencesScreen
        preferences={preferences}
        onChange={setPreferences}
        onNext={() => setScreen('upload')}
        onLogoClick={goToWelcome}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (screen === 'upload') {
    return (
      <PhotoUploadScreen
        photos={photos}
        contextNote={contextNote}
        onPhotosChange={setPhotos}
        onContextNoteChange={setContextNote}
        onBack={() => setScreen('preferences')}
        onAnalyze={() => void handleAnalyzeKitchen()}
        onLogoClick={goToWelcome}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (screen === 'recipes') {
    return (
      <RecipesScreen
        preferences={preferences}
        photos={photos}
        analysis={analysis}
        chatMessages={chatMessages}
        isAnalyzing={isAnalyzing}
        isChatting={isChatting}
        errorMessage={errorMessage}
        onRetryAnalyze={() => void handleAnalyzeKitchen()}
        onUseSampleRecipes={() => {
          setErrorMessage(null);
          setAnalysis(SAMPLE_ANALYSIS);
          setSelectedRecipe(SAMPLE_ANALYSIS.recipes[0]);
        }}
        onBackToUpload={() => setScreen('upload')}
        onEditPreferences={() => setScreen('preferences')}
        onSelectClarifyingOption={(qId, val, label) =>
          void handleSelectClarifyingOption(qId, val, label)
        }
        onSendChat={(text) => void handleSendChat(text)}
        onSelectRecipe={(recipe) => {
          setSelectedRecipe(recipe);
          setScreen('detail');
        }}
        onLogoClick={goToWelcome}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (screen === 'detail') {
    return (
      <RecipeDetailScreen
        key={selectedRecipe.id}
        recipe={selectedRecipe}
        onBack={() => setScreen('recipes')}
        onAskAi={() => setScreen('recipes')}
        onStartCooking={() => setScreen('cooking')}
        onLogoClick={goToWelcome}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <CookingModeScreen
      key={selectedRecipe.id}
      recipe={selectedRecipe}
      onExit={() => setScreen('detail')}
      onFinishToRecipes={() => setScreen('recipes')}
      onLogoClick={goToWelcome}
      isDark={isDark}
      onToggleTheme={toggleTheme}
    />
  );
}
