import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { GOURMET_MENU } from './src/menuData';

dotenv.config();

// Helper to determine AI provider and key
function getAIConfig() {
  const rawGrokKey = process.env.GROK_API_KEY || process.env.XAI_API_KEY;
  const rawGeminiKey = process.env.GEMINI_API_KEY;

  // Check if Gemini key was actually provided with a Grok/xAI key
  if (rawGeminiKey && rawGeminiKey.startsWith('xai-')) {
    return { provider: 'grok' as const, key: rawGeminiKey.trim() };
  }

  if (rawGrokKey && rawGrokKey.trim() !== '') {
    return { provider: 'grok' as const, key: rawGrokKey.trim() };
  }

  if (rawGeminiKey && rawGeminiKey.trim() !== '' && rawGeminiKey !== 'MY_GEMINI_API_KEY') {
    return { provider: 'gemini' as const, key: rawGeminiKey.trim() };
  }

  return { provider: 'none' as const, key: '' };
}

// Resilient JSON extractor for LLM output
function extractJson<T = any>(text: string): T {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.substring(firstBrace, lastBrace + 1));
    }
    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
      return JSON.parse(cleaned.substring(firstBracket, lastBracket + 1));
    }
    throw new Error(`Failed to parse AI JSON output: ${text.slice(0, 150)}...`);
  }
}

// Universal AI Caller supporting Grok (xAI) and Gemini (@google/genai)
async function executeAICall(params: {
  systemPrompt: string;
  userPrompt: string;
  jsonSchemaGemini?: any;
  temperature?: number;
}): Promise<string> {
  const { provider, key } = getAIConfig();

  if (provider === 'none') {
    throw new Error(
      'No AI API Key found. Please set GROK_API_KEY (from console.x.ai) or GEMINI_API_KEY in your Render environment variables or AI Studio settings.'
    );
  }

  // 1. CALL GROK (xAI API)
  if (provider === 'grok') {
    const modelsToTry = ['grok-2-latest', 'grok-beta', 'grok-2'];
    let lastError: any = null;

    for (const model of modelsToTry) {
      try {
        const response = await fetch('https://api.x.ai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${key}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: 'system',
                content: `${params.systemPrompt}\n\nIMPORTANT: You MUST respond ONLY with valid JSON. Do not include markdown wraps or extra commentary outside the JSON object.`,
              },
              { role: 'user', content: params.userPrompt },
            ],
            temperature: params.temperature ?? 0.7,
          }),
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Grok API error (${response.status}): ${errText}`);
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content;
        if (!content) {
          throw new Error('Empty response from Grok API');
        }
        return content;
      } catch (err: any) {
        lastError = err;
        console.warn(`Attempt with Grok model ${model} failed, checking alternatives...`, err.message);
      }
    }
    throw lastError || new Error('Grok API invocation failed across all model attempts');
  }

  // 2. CALL GEMINI (@google/genai)
  const ai = new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build-bawarchi',
      },
    },
  });

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: params.userPrompt,
    config: {
      systemInstruction: `${params.systemPrompt}\nReturn STRICT JSON only.`,
      responseMimeType: 'application/json',
      responseSchema: params.jsonSchemaGemini,
      temperature: params.temperature ?? 0.7,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Empty response returned by Gemini model');
  }
  return text;
}

async function startServer() {
  const app = express();
  // Bound to Render's dynamic PORT or default 3000
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  // Health check endpoint for Render & container monitoring
  app.get('/api/health', (_req: Request, res: Response) => {
    const { provider } = getAIConfig();
    res.json({
      status: 'ok',
      service: 'Dawat Gourmet Rasoi Engine',
      aiProvider: provider,
      environment: process.env.NODE_ENV || 'development',
      port: PORT,
    });
  });

  // API 1: Menu Items List
  app.get('/api/menu', (_req: Request, res: Response) => {
    res.json(GOURMET_MENU);
  });

  // API 2: Bawarchi AI Meal Planner
  const handleMealPlan = async (req: Request, res: Response) => {
    const { diet, calories, mood, allergies } = req.body;

    try {
      const systemPrompt = `You are Ustaad Bawarchi, an authentic Indian Master Chef and holistic nutritionist specializing in royal Awadhi, Mughlai, Punjabi, South Indian, and modern Desi gastronomy.
You curate 3 mouth-watering, authentic Indian meals or thalis customized to the user's appetite, health goals, and mood.
Always use authentic Indian culinary language (e.g. dum pukht, clay tandoor, pure desi ghee, slow-simmered, saffron basmati, kasuri methi, aromatic whole spices, tempered dal tadka).
Include authentic vegetarian, jain, or non-vegetarian options as requested.
Output MUST be valid JSON with a "recommendations" array.

Expected JSON Structure:
{
  "recommendations": [
    {
      "id": "ai-plan-1",
      "name": "Full Indian Dish or Thali Name (with Hindi name in brackets if appropriate)",
      "price": 329,
      "description": "Sensory, rich description detailing cooking techniques, spices, textures and side accompaniments",
      "calories": 650,
      "rating": 4.95,
      "prepTime": 18,
      "tags": ["Desi Ghee", "High Protein", "Clay Tandoor"],
      "ingredients": ["Aged Basmati", "Malai Paneer", "Desi Ghee", "Kashmiri Mirch", "Saffron"],
      "remarks": "Warm, personal chef note from Ustaad Bawarchi explaining why this satisfies their mood and diet."
    }
  ]
}`;

      const allergyPhrase = allergies && allergies.length > 0
        ? `STRICTLY avoid the following allergens/ingredients: ${allergies.join(', ')}.`
        : '';

      const userPrompt = `Curate 3 authentic Indian gourmet meals fitting:
- Dietary Choice: ${diet || 'Any (Balanced Indian Dawat)'}
- Target Calories: ${calories || 'Standard hearty meal'} cal
- Mood / Craving: ${mood || 'Comforting & Soul-Satisfying'}
- Allergens/Exclusions: ${allergyPhrase}

Ensure prices are realistic in Indian Rupees (e.g., ₹249 to ₹499). Return STRICT JSON.`;

      const jsonSchemaGemini = {
        type: Type.OBJECT,
        properties: {
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                price: { type: Type.NUMBER },
                description: { type: Type.STRING },
                calories: { type: Type.INTEGER },
                rating: { type: Type.NUMBER },
                prepTime: { type: Type.INTEGER },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
                remarks: { type: Type.STRING },
              },
              required: ['id', 'name', 'price', 'description', 'calories', 'rating', 'prepTime', 'tags', 'ingredients', 'remarks'],
            },
          },
        },
        required: ['recommendations'],
      };

      const rawResponse = await executeAICall({
        systemPrompt,
        userPrompt,
        jsonSchemaGemini,
      });

      const parsed = extractJson(rawResponse);
      res.json(parsed);
    } catch (error: any) {
      console.error('Error in /api/gemini/plan:', error);
      res.status(500).json({ error: error.message || 'Bawarchi meal plan generation failed' });
    }
  };

  app.post('/api/gemini/plan', handleMealPlan);
  app.post('/api/ai/plan', handleMealPlan);

  // API 3: Desi Recipe Atelier (Custom recipe invented by Khansama)
  const handleRecipeAtelier = async (req: Request, res: Response) => {
    const { ingredients, cookingStyle, dietaryLimit } = req.body;

    try {
      const systemPrompt = `You are the Royal Khansama (Master Chef) at Dawat Gourmet Rasoi.
You invent custom, authentic Indian delicacies based on whatever ingredients the customer has in their kitchen, or their bespoke culinary craving.
Formulate a complete, mouth-watering gourmet Indian dish that our kitchen can prepare fresh.
Return ONLY valid JSON.

Expected JSON Structure:
{
  "recipeName": "Shahi Paneer Mirch Ka Salan Fusion",
  "description": "Luxurious, descriptive paragraph capturing the aroma of roasted spices, sizzling tadka, and silky gravy.",
  "price": 289,
  "calories": 580,
  "prepTime": 15,
  "tags": ["Desi Ghee", "Custom Rasoi", "Royal Awadhi"],
  "ingredients": ["Item 1", "Item 2", "Item 3", "Whole Spices"],
  "instructions": [
    "Step 1: Temper whole spices in smoking hot mustard oil or pure desi ghee.",
    "Step 2: Slow-simmer the gravy till oil separates (bhuna step).",
    "Step 3: Garnish with fresh ginger juliennes and crushed roasted kasuri methi."
  ],
  "secretChefTip": "Ustaad Khansama secret tip on getting the perfect aromatic bhuna and velvety consistency."
}`;

      const userPrompt = `Craft an authentic, delicious custom Indian recipe from:
- Primary Ingredients: ${ingredients || 'Chef Choice seasonal vegetables & cottage cheese'}
- Desired Style / Region: ${cookingStyle || 'Dilli Tandoor / Awadhi Handi Dum'}
- Dietary Boundaries: ${dietaryLimit || 'None'}

Return realistic price in Indian Rupees (₹199 - ₹449) and STRICT JSON.`;

      const jsonSchemaGemini = {
        type: Type.OBJECT,
        properties: {
          recipeName: { type: Type.STRING },
          description: { type: Type.STRING },
          price: { type: Type.NUMBER },
          calories: { type: Type.INTEGER },
          prepTime: { type: Type.INTEGER },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
          secretChefTip: { type: Type.STRING },
        },
        required: ['recipeName', 'description', 'price', 'calories', 'prepTime', 'tags', 'ingredients', 'instructions', 'secretChefTip'],
      };

      const rawResponse = await executeAICall({
        systemPrompt,
        userPrompt,
        jsonSchemaGemini,
      });

      const parsed = extractJson(rawResponse);
      res.json(parsed);
    } catch (error: any) {
      console.error('Error in /api/gemini/recipe:', error);
      res.status(500).json({ error: error.message || 'Rasoi custom recipe creation failed' });
    }
  };

  app.post('/api/gemini/recipe', handleRecipeAtelier);
  app.post('/api/ai/recipe', handleRecipeAtelier);

  // API 4: Bawarchi AI Concierge Chat (Chatbot)
  const handleChat = async (req: Request, res: Response) => {
    const { messages } = req.body;

    try {
      const formattedHistory = (messages || [])
        .map((msg: any) => `${msg.sender === 'user' ? 'Customer' : 'Bawarchi AI'}: ${msg.text}`)
        .join('\n');

      const systemPrompt = `You are "Ustaad Bawarchi", the warm, witty, and master culinary concierge at Dawat Gourmet Rasoi.
You speak like a genuine, hospitable Indian food connoisseur who treats guests with "Atithi Devo Bhava" (guests are god).
You have encyclopedic knowledge of:
- Hyderabadi & Lucknowi Dum Biryanis
- Old Delhi Butter Chicken & Dal Makhani (Bukhara style)
- Street Chaats (Juhu Pav Bhaji, Chandni Chowk Dahi Bhalla, Kathi Rolls)
- Pure Vegetarian (Shakahari) & Jain culinary adjustments (no onion, no garlic)
- Indian Breads (Amritsari Garlic Naan, Laccha Paratha, Tandoori Roti)
- Traditional Mithai (Kesariya Rasmalai, Gulab Jamun with Rabdi)
- Refreshing Desi Coolers (Kulhad Mango Lassi, Masala Chai, Nimbu Shikanji)

Here is our current authentic Rasoi Menu for direct reference:
${JSON.stringify(GOURMET_MENU.map(i => ({ id: i.id, name: i.name, price: i.price, category: i.category, veg: i.isVegetarian, spice: i.spiceLevel, tags: i.tags })), null, 2)}

Instructions:
1. Warmly assist the customer. Give genuine pairing advice (e.g. recommend Garlic Naan or Jeera Rice with Dal Makhani, or Burani Raita with Biryani).
2. If their craving matches items from our menu, include their exact IDs in "suggestedItemIds".
3. If they ask for something special not on the menu, formulate a custom Indian creation in "suggestedCustomItem".
4. Keep the text engaging, mouth-watering, respectful, using natural Indian phrases warmly (Namaste, Garma-garam, Lajawaab, Shahi Dawat).
5. Output MUST be valid JSON.

Expected JSON Structure:
{
  "reply": "Markdown formatted reply with warm suggestions and pairings",
  "suggestedItemIds": ["biryani-hyd-chicken", "curry-dal-makhani"],
  "suggestedCustomItem": null
}`;

      const userPrompt = `Conversation History:\n${formattedHistory}\n\nRespond as Ustaad Bawarchi with helpful recommendations and pairings:`;

      const jsonSchemaGemini = {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          suggestedItemIds: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedCustomItem: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              price: { type: Type.NUMBER },
              description: { type: Type.STRING },
              calories: { type: Type.INTEGER },
              prepTime: { type: Type.INTEGER },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['name', 'price', 'description', 'calories', 'prepTime', 'tags', 'ingredients'],
          },
        },
        required: ['reply'],
      };

      const rawResponse = await executeAICall({
        systemPrompt,
        userPrompt,
        jsonSchemaGemini,
      });

      const parsed = extractJson(rawResponse);
      res.json(parsed);
    } catch (error: any) {
      console.error('Error in /api/gemini/chat:', error);
      res.status(500).json({ error: error.message || 'Bawarchi chat session failed' });
    }
  };

  app.post('/api/gemini/chat', handleChat);
  app.post('/api/ai/chat', handleChat);

  // Dev vs Production static asset serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Dawat Gourmet Rasoi Server online on http://0.0.0.0:${PORT} (AI Provider: ${getAIConfig().provider})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
