export type ScreenId =
  | 'welcome'
  | 'tour-1'
  | 'tour-2'
  | 'tour-3'
  | 'preferences'
  | 'upload'
  | 'recipes'
  | 'detail'
  | 'cooking';

export interface UserPreferences {
  dietary: string[];
  allergies: string[];
  customAllergies: string[];
  servings: number;
  staples: string[];
  customStaples: string[];
}

export interface PhotoItem {
  id: string;
  label: string;
  slotKey?: string;
  dataUrl?: string;
  assetPath?: string;
  isDefaultSample?: boolean;
}

export interface ClarifyingOption {
  label: string;
  value: string;
}

export interface ClarifyingQuestion {
  id: string;
  question: string;
  options: ClarifyingOption[];
  selectedValue: string;
}

export interface RecipeStep {
  stepNumber: number;
  pill: string;
  title: string;
  instruction: string;
  ingredients: string[];
  timerSeconds: number;
  upNext: string;
}

export interface Recipe {
  id: string;
  emoji: string;
  title: string;
  prepMinutes: number;
  servings: number;
  matchScoreText: string;
  matchBadgeText: string;
  isPrimaryMatch?: boolean;
  description: string;
  fridgeIngredients: string[];
  pantryIngredients: string[];
  easySwaps: string;
  imagePath?: string;
  steps: RecipeStep[];
}

export interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

export interface KitchenAnalysis {
  detectedIngredients: string[];
  assistantGreeting: string;
  clarifyingQuestions: ClarifyingQuestion[];
  recipes: Recipe[];
}
