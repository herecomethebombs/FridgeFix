import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import type { GenerateContentResponse } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '25mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please set it in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const recipeStepSchema = {
  type: Type.OBJECT,
  properties: {
    stepNumber: { type: Type.INTEGER },
    pill: {
      type: Type.STRING,
      description: 'Short label with emoji like "🔥 Step 1"',
    },
    title: {
      type: Type.STRING,
      description: 'Concise action headline with an emoji, e.g. "Blister the cherry tomatoes 🍅"',
    },
    instruction: {
      type: Type.STRING,
      description: 'Clear 1-2 sentence hands-free cooking instruction with exact quantities and timings.',
    },
    ingredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Ingredients used in this specific step, each prefixed with a relevant emoji.',
    },
    timerSeconds: {
      type: Type.INTEGER,
      description: 'Recommended timer duration in seconds for this step (e.g. 120 for 2 minutes).',
    },
    upNext: {
      type: Type.STRING,
      description: 'Short preview of the next step, or "All done! Time to eat ✨" on the final step.',
    },
  },
  required: ['stepNumber', 'pill', 'title', 'instruction', 'ingredients', 'timerSeconds', 'upNext'],
};

const recipeSchema = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    emoji: { type: Type.STRING },
    title: { type: Type.STRING },
    prepMinutes: { type: Type.INTEGER },
    servings: { type: Type.INTEGER },
    matchScoreText: {
      type: Type.STRING,
      description: 'Short match indicator like "100% MATCH" or "9/10 MATCH"',
    },
    matchBadgeText: {
      type: Type.STRING,
      description: 'Short footer indicator like "✅ USES 6/6 ITEMS" or "OPTIONAL: CUMIN"',
    },
    isPrimaryMatch: { type: Type.BOOLEAN },
    description: {
      type: Type.STRING,
      description: 'Appetizing 1-2 sentence dish summary.',
    },
    fridgeIngredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Ingredients from the fridge, each prefixed with an emoji and quantity.',
    },
    pantryIngredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Ingredients from pantry staples, each prefixed with an emoji and quantity.',
    },
    easySwaps: {
      type: Type.STRING,
      description: '1-2 sentences suggesting easy substitutions if an item is missing.',
    },
    steps: {
      type: Type.ARRAY,
      items: recipeStepSchema,
    },
  },
  required: [
    'id',
    'emoji',
    'title',
    'prepMinutes',
    'servings',
    'matchScoreText',
    'matchBadgeText',
    'isPrimaryMatch',
    'description',
    'fridgeIngredients',
    'pantryIngredients',
    'easySwaps',
    'steps',
  ],
};

function parseDataUrlToInlineData(dataUrl: string): { mimeType: string; data: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    data: match[2],
  };
}

function loadAssetPathToInlineData(assetPath: string): { mimeType: string; data: string } | null {
  const cleaned = assetPath.replace(/^\/+/, '');
  if (!cleaned.startsWith('src/assets/')) return null;
  const resolved = path.resolve(process.cwd(), cleaned);
  if (!resolved.startsWith(path.resolve(process.cwd(), 'src/assets'))) return null;
  if (!fs.existsSync(resolved)) return null;
  const buffer = fs.readFileSync(resolved);
  const ext = path.extname(resolved).toLowerCase();
  const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  return {
    mimeType,
    data: buffer.toString('base64'),
  };
}

interface IncomingPhoto {
  label?: string;
  dataUrl?: string;
  assetPath?: string;
}

interface IncomingPreferences {
  dietary?: string[];
  allergies?: string[];
  customAllergies?: string[];
  servings?: number;
  staples?: string[];
  customStaples?: string[];
}

app.post('/api/analyze-kitchen', async (req, res) => {
  try {
    const ai = getGeminiClient();
    const {
      photos = [],
      preferences = {},
      contextNote = '',
    } = req.body as {
      photos?: IncomingPhoto[];
      preferences?: IncomingPreferences;
      contextNote?: string;
    };

    const imageParts: Array<{ inlineData: { mimeType: string; data: string } } | { text: string }> = [];

    for (const photo of photos) {
      let inlineData: { mimeType: string; data: string } | null = null;
      if (photo.dataUrl) {
        inlineData = parseDataUrlToInlineData(photo.dataUrl);
      } else if (photo.assetPath) {
        inlineData = loadAssetPathToInlineData(photo.assetPath);
      }
      if (inlineData) {
        imageParts.push({ text: `Kitchen photo (${photo.label || 'Fridge/Pantry'}):` });
        imageParts.push({ inlineData });
      }
    }

    const allAllergies = [
      ...(preferences.allergies || []),
      ...(preferences.customAllergies || []),
    ].filter(Boolean);

    const allStaples = [
      ...(preferences.staples || []),
      ...(preferences.customStaples || []),
    ].filter(Boolean);

    const dietary = (preferences.dietary || []).filter(Boolean);
    const servings = preferences.servings || 2;

    const promptText = `Analyze the attached kitchen/fridge/pantry photos and create 3 delicious, practical recipes tailored to what you see and the user's preferences.

User Preferences:
- Servings: ${servings} people (scale all ingredient amounts strictly for ${servings} servings)
- Dietary preferences: ${dietary.length > 0 ? dietary.join(', ') : 'No restrictions'}
- Allergies (MUST STRICTLY EXCLUDE ALL OF THESE AND THEIR DERIVATIVES): ${allAllergies.length > 0 ? allAllergies.join(', ') : 'None'}
- Pantry staples on hand: ${allStaples.length > 0 ? allStaples.join(', ') : 'Basic salt and oil'}
- User context note: ${contextNote ? contextNote : 'None provided'}

Instructions:
1. List the main visible ingredients detected in the photos.
2. Write a warm, enthusiastic 1-2 sentence greeting mentioning what you spotted and introducing 2 quick clarifying questions.
3. Provide 2 helpful clarifying questions with 2-3 short tappable emoji options each (e.g., cooking time preference, texture/preparation choice, or ambiguous ingredient check).
4. Provide 3 distinct, well-matched recipes (the first one marked isPrimaryMatch: true) with 4 clear hands-free cooking steps each, realistic timerSeconds per step, and helpful easySwaps.
5. Keep tone friendly, approachable, and concise.`;

    const contents =
      imageParts.length > 0
        ? { parts: [...imageParts, { text: promptText }] }
        : promptText;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction:
          'You are PantryLens AI, a friendly, allergy-aware home kitchen assistant. Always honor allergies with 100% safety and strictly match dietary preferences and serving sizes.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedIngredients: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            assistantGreeting: {
              type: Type.STRING,
              description: 'Friendly observation mentioning detected ingredients and introducing the quick check questions.',
            },
            clarifyingQuestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  question: { type: Type.STRING },
                  selectedValue: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        value: { type: Type.STRING },
                      },
                      required: ['label', 'value'],
                    },
                  },
                },
                required: ['id', 'question', 'selectedValue', 'options'],
              },
            },
            recipes: {
              type: Type.ARRAY,
              items: recipeSchema,
            },
          },
          required: ['detectedIngredients', 'assistantGreeting', 'clarifyingQuestions', 'recipes'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to analyze kitchen photos';
    console.error('Error in /api/analyze-kitchen:', err);
    res.status(500).json({ error: message });
  }
});

app.post('/api/chat-recipes', async (req, res) => {
  try {
    const ai = getGeminiClient();
    const {
      message = '',
      clarifyingAnswers = [],
      detectedIngredients = [],
      preferences = {},
      currentRecipes = [],
      chatHistory = [],
      focusedRecipeTitle = '',
    } = req.body as {
      message?: string;
      clarifyingAnswers?: Array<{ question: string; selected: string }>;
      detectedIngredients?: string[];
      preferences?: IncomingPreferences;
      currentRecipes?: unknown[];
      chatHistory?: Array<{ role: string; text: string }>;
      focusedRecipeTitle?: string;
    };

    const allAllergies = [
      ...(preferences.allergies || []),
      ...(preferences.customAllergies || []),
    ].filter(Boolean);

    const dietary = (preferences.dietary || []).filter(Boolean);
    const servings = preferences.servings || 2;

    const prompt = `You are PantryLens AI helping the user refine their recipes or answer cooking/swap questions.

Context:
- Detected kitchen ingredients: ${detectedIngredients.join(', ') || 'spinach, eggs, feta, cherry tomatoes, tortillas'}
- Servings: ${servings}
- Dietary preferences: ${dietary.join(', ') || 'None'}
- Allergies (STRICTLY FORBIDDEN): ${allAllergies.join(', ') || 'None'}
- Selected clarifying choices: ${clarifyingAnswers.map((a) => `${a.question} -> ${a.selected}`).join('; ') || 'None'}
- Focused recipe (if asking about a specific dish): ${focusedRecipeTitle || 'General recipe suggestions'}
- Recent chat history: ${chatHistory.slice(-4).map((m) => `${m.role}: ${m.text}`).join(' | ')}
- Current recipes summary: ${JSON.stringify(currentRecipes).slice(0, 3500)}

User message / updated preference: "${message}"

Respond warmly and concisely in "reply" (1-3 sentences with practical kitchen tips or swaps). If the user asked for different recipes, spicy variations, swaps, or updated clarifying answers that affect the recipes, return 3 refreshed recipes in "updatedRecipes" (otherwise set "shouldUpdateRecipes" to false and return an empty array).`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are PantryLens AI, a friendly, allergy-safe culinary assistant. Always obey allergy exclusions and dietary preferences.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            shouldUpdateRecipes: { type: Type.BOOLEAN },
            updatedRecipes: {
              type: Type.ARRAY,
              items: recipeSchema,
            },
          },
          required: ['reply', 'shouldUpdateRecipes', 'updatedRecipes'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to reach PantryLens AI';
    console.error('Error in /api/chat-recipes:', err);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PantryLens server listening on http://localhost:${PORT}`);
  });
}

startServer();
