import type { KitchenAnalysis, PhotoItem, UserPreferences } from '../types';

export const DEFAULT_PREFERENCES: UserPreferences = {
  dietary: ['🥦 Vegetarian'],
  allergies: [],
  customAllergies: [],
  servings: 2,
  staples: ['olive-oil', 'salt-pepper', 'garlic', 'onion', 'soy-sauce', 'rice'],
  customStaples: [''],
};

export const DEFAULT_PHOTOS: PhotoItem[] = [
  {
    id: 'main-fridge-sample',
    label: 'Main fridge',
    assetPath: '/src/assets/images/fridge_contents_photo_1796784527340.jpg',
    isDefaultSample: true,
  },
];

export const DEFAULT_DISH_IMAGE =
  '/src/assets/images/spinach_feta_wraps_dish_1796784527753.jpg';

export const SAMPLE_ANALYSIS: KitchenAnalysis = {
  detectedIngredients: [
    'baby spinach',
    'eggs',
    'feta',
    'cherry tomatoes',
    'tortillas',
  ],
  assistantGreeting:
    'Ooh, great combo! I spotted baby spinach, eggs, feta, cherry tomatoes, and tortillas. Two quick questions so I nail the vibe:',
  clarifyingQuestions: [
    {
      id: 'tortilla-type',
      question: '1. Are those tortillas corn or flour? 🌮',
      selectedValue: 'flour',
      options: [
        { label: '🌽 Corn', value: 'corn' },
        { label: '🫓 Flour', value: 'flour' },
        { label: '🤷 Not sure', value: 'not-sure' },
      ],
    },
    {
      id: 'time-budget',
      question: '2. How much time do you have? ⏱️',
      selectedValue: 'under-20',
      options: [
        { label: '⚡ Under 20 min', value: 'under-20' },
        { label: '🍲 30–45 min', value: '30-45' },
      ],
    },
  ],
  recipes: [
    {
      id: 'warm-spinach-feta-wraps',
      emoji: '🌯',
      title: 'Warm Spinach & Feta Egg Wraps',
      prepMinutes: 15,
      servings: 2,
      matchScoreText: '100% MATCH',
      matchBadgeText: '✅ USES 6/6 ITEMS',
      isPrimaryMatch: true,
      description:
        'Soft-scrambled eggs wilted with baby spinach, crumbled feta, and blistered cherry tomatoes in toasted flour tortillas.',
      imagePath: DEFAULT_DISH_IMAGE,
      fridgeIngredients: [
        '🥚 4 large eggs',
        '🥬 2 cups baby spinach',
        '🧀 1/3 cup crumbled feta',
        '🍅 1/2 cup cherry tomatoes, halved',
        '🫓 2 large flour tortillas',
      ],
      pantryIngredients: ['🫒 1 tbsp olive oil + salt & pepper'],
      easySwaps:
        'Out of flour tortillas? Warm corn tortillas or serve open-faced on toasted bread!',
      steps: [
        {
          stepNumber: 1,
          pill: '🔥 Step 1',
          title: 'Blister the cherry tomatoes 🍅',
          instruction:
            'Heat 1 tbsp olive oil in a nonstick skillet over medium heat. Add halved cherry tomatoes and cook for 2 minutes until softened and fragrant.',
          ingredients: ['🫒 1 tbsp olive oil', '🍅 1/2 cup cherry tomatoes'],
          timerSeconds: 120,
          upNext: 'Step 2 · Wilt spinach & scramble eggs 🥬',
        },
        {
          stepNumber: 2,
          pill: '🥬 Step 2',
          title: 'Wilt spinach & fold in eggs 🥚',
          instruction:
            'Toss in baby spinach and stir 1 minute until wilted. Pour in whisked eggs, season with salt and pepper, and fold gently until just set.',
          ingredients: ['🥬 2 cups baby spinach', '🥚 4 large eggs', '🧂 Salt & pepper'],
          timerSeconds: 180,
          upNext: 'Step 3 · Fold in crumbled feta 🧀',
        },
        {
          stepNumber: 3,
          pill: '🧀 Step 3',
          title: 'Fold in the crumbled feta',
          instruction:
            'Remove the skillet from heat and fold in crumbled feta so it softens slightly into creamy pockets without melting completely away.',
          ingredients: ['🧀 1/3 cup crumbled feta'],
          timerSeconds: 45,
          upNext: 'Step 4 · Warm tortillas & wrap 🌯',
        },
        {
          stepNumber: 4,
          pill: '🌯 Step 4',
          title: 'Warm tortillas, wrap & enjoy! 🎉',
          instruction:
            'Warm flour tortillas for 20 seconds, spoon the filling down the center, roll tightly, and slice in half.',
          ingredients: ['🫓 2 large flour tortillas'],
          timerSeconds: 20,
          upNext: 'All done! Time to eat ✨',
        },
      ],
    },
    {
      id: 'garlic-tomato-spinach-skillet',
      emoji: '🍳',
      title: 'Garlic Tomato & Spinach Skillet',
      prepMinutes: 20,
      servings: 2,
      matchScoreText: '9/10 MATCH',
      matchBadgeText: 'OPTIONAL: CUMIN',
      isPrimaryMatch: false,
      description:
        'Simmered cherry tomatoes, garlic, and olive oil topped with poached eggs and feta. Serve with toasted tortilla strips.',
      fridgeIngredients: [
        '🥚 4 large eggs',
        '🥬 2 cups baby spinach',
        '🍅 1 cup cherry tomatoes',
        '🧀 1/3 cup crumbled feta',
        '🫓 2 tortillas, cut into strips',
      ],
      pantryIngredients: ['🫒 2 tbsp olive oil', '🧄 2 cloves garlic, minced', '🧂 Salt & pepper'],
      easySwaps:
        'Add a pinch of cumin or chili flakes for extra warmth, or swap feta for grated parmesan.',
      steps: [
        {
          stepNumber: 1,
          pill: '🧄 Step 1',
          title: 'Sauté garlic & tomatoes 🍅',
          instruction:
            'Warm olive oil in a skillet over medium heat. Add minced garlic and cherry tomatoes, cooking 4 minutes until tomatoes burst into a quick sauce.',
          ingredients: ['🫒 2 tbsp olive oil', '🧄 2 cloves garlic', '🍅 1 cup cherry tomatoes'],
          timerSeconds: 240,
          upNext: 'Step 2 · Wilt spinach & make egg wells 🥬',
        },
        {
          stepNumber: 2,
          pill: '🥬 Step 2',
          title: 'Wilt spinach into the sauce',
          instruction:
            'Stir in baby spinach for 1 minute until tender, then season with salt and pepper and make 4 small wells with a spoon.',
          ingredients: ['🥬 2 cups baby spinach', '🧂 Salt & pepper'],
          timerSeconds: 60,
          upNext: 'Step 3 · Poach eggs under cover 🥚',
        },
        {
          stepNumber: 3,
          pill: '🥚 Step 3',
          title: 'Crack & gently poach eggs',
          instruction:
            'Crack one egg into each well, cover the skillet with a lid, and simmer 4–5 minutes until whites are set and yolks stay runny.',
          ingredients: ['🥚 4 large eggs'],
          timerSeconds: 270,
          upNext: 'Step 4 · Top with feta & tortilla strips 🧀',
        },
        {
          stepNumber: 4,
          pill: '🧀 Step 4',
          title: 'Finish with feta & crisp strips 🎉',
          instruction:
            'Scatter crumbled feta on top and serve right from the pan with warm toasted tortilla strips for scooping.',
          ingredients: ['🧀 1/3 cup crumbled feta', '🫓 2 tortillas'],
          timerSeconds: 30,
          upNext: 'All done! Time to eat ✨',
        },
      ],
    },
    {
      id: 'crispy-rice-spinach-bowl',
      emoji: '🍚',
      title: 'Crispy Rice & Spinach Bowl',
      prepMinutes: 18,
      servings: 2,
      matchScoreText: '8/9 MATCH',
      matchBadgeText: 'USES PANTRY RICE',
      isPrimaryMatch: false,
      description:
        'Pan-crisped pantry rice tossed with garlic, soy-glazed spinach, cherry tomatoes, and a jammy fried egg.',
      fridgeIngredients: [
        '🥚 2 large eggs',
        '🥬 2 cups baby spinach',
        '🍅 1/2 cup cherry tomatoes, halved',
        '🧀 2 tbsp crumbled feta (optional finish)',
      ],
      pantryIngredients: [
        '🍚 2 cups cooked rice',
        '🥢 1 tbsp soy sauce',
        '🧄 2 cloves garlic',
        '🫒 2 tbsp olive oil',
      ],
      easySwaps:
        'No cooked rice ready? Quick-simmered quinoa or toasted diced tortillas make a crunchy substitute!',
      steps: [
        {
          stepNumber: 1,
          pill: '🍚 Step 1',
          title: 'Crisp the rice in olive oil 🔥',
          instruction:
            'Heat 1.5 tbsp olive oil in a wide skillet over medium-high heat. Press rice into an even layer and cook untouched 4 minutes until golden and crisp underneath.',
          ingredients: ['🍚 2 cups cooked rice', '🫒 1.5 tbsp olive oil'],
          timerSeconds: 240,
          upNext: 'Step 2 · Toss in garlic, tomatoes & soy 🥢',
        },
        {
          stepNumber: 2,
          pill: '🥬 Step 2',
          title: 'Glaze spinach & tomatoes 🍅',
          instruction:
            'Add garlic, halved cherry tomatoes, baby spinach, and soy sauce. Toss 2 minutes until spinach is glossy and tomatoes soften.',
          ingredients: ['🧄 2 cloves garlic', '🍅 1/2 cup cherry tomatoes', '🥬 2 cups spinach', '🥢 1 tbsp soy sauce'],
          timerSeconds: 120,
          upNext: 'Step 3 · Fry jammy eggs 🥚',
        },
        {
          stepNumber: 3,
          pill: '🥚 Step 3',
          title: 'Fry two jammy eggs',
          instruction:
            'In the corner of the pan (or a small skillet), fry eggs in remaining oil for 3 minutes until edges are lacy and yolks are jammy.',
          ingredients: ['🥚 2 large eggs', '🫒 1/2 tbsp olive oil'],
          timerSeconds: 180,
          upNext: 'Step 4 · Bowl up & serve 🎉',
        },
        {
          stepNumber: 4,
          pill: '🎉 Step 4',
          title: 'Assemble bowls & enjoy!',
          instruction:
            'Divide crispy rice and veggies between two bowls, top each with a fried egg and optional crumbled feta.',
          ingredients: ['🧀 2 tbsp crumbled feta'],
          timerSeconds: 20,
          upNext: 'All done! Time to eat ✨',
        },
      ],
    },
  ],
};
