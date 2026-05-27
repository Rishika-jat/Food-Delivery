import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { GOURMET_MENU } from './src/menuData';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Safe lazy initializer for Gemini API Client
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY is missing or unconfigured. Please configure it in the AI Studio Settings > Secrets panel.');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // API 1: Get Standard Menu Items
  app.get('/api/menu', (req: Request, res: Response) => {
    res.json(GOURMET_MENU);
  });

  // API 2: AI Meal Planner (Custom meal suggestions based on preferences)
  app.post('/api/gemini/plan', async (req: Request, res: Response) => {
    const { diet, calories, mood, allergies } = req.body;

    try {
      const ai = getGeminiClient();
      const allergyPhrase = allergies && allergies.length > 0 
        ? `STRICTLY avoid the following allergens: ${allergies.join(', ')}.` 
        : '';
        
      const prompt = `You are an elite Michelin-star personal chef and nutritionist.
Recommend 3 highly personalized, creative culinary creations (meals or full dynamic sets) fitting the user's criteria.
Remember to actively include diverse and vibrant Indian dining options and recipes (utilizing paneer, makhani gravies, tandoori spices, aromatic basmati biryanis, and street-food chaats) as beautiful gourmet recommendations.

User Criteria:
- Dietary Restriction: ${diet || 'None'}
- Max Calorie Target: ${calories || 'Any'} calories per meal
- Current Mood/Energy Vibe: ${mood || 'Energetic / Seeking adventure'}
- Allergens: ${allergyPhrase}

Ensure the creations sound incredibly gourmet, like something from an award-winning boutique restaurant.
Include custom names, realistic prices, detailed mouth-watering descriptions, exact counts for calories, prep times, matching tags, and specific remarks explaining why it matches their mood/diet.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: 'You output responses STRICTLY conforming to the requested schema. Return high-quality, delicious gourmet meal recommendations.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "Generate a unique ID starting with 'ai-plan-'" },
                    name: { type: Type.STRING, description: "The gourmet dish name" },
                    price: { type: Type.NUMBER, description: "A realistic price in USD, usually between $11.99 and $24.99" },
                    description: { type: Type.STRING, description: "A high-end mouth watering description including premium ingredients" },
                    calories: { type: Type.INTEGER, description: "Accurate estimation of calorie count" },
                    rating: { type: Type.NUMBER, description: "Boutique rating out of 5, e.g., 4.9" },
                    prepTime: { type: Type.INTEGER, description: "Estimated cooking time in minutes" },
                    tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Dietary and flavor tags like Gluten-Free, High-Protein, Warm" },
                    ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Core list of ingredients used in this dish" },
                    remarks: { type: Type.STRING, description: "Empathetic, charming chef remark explaining how this matches their mood and dietary needs" }
                  },
                  required: ['id', 'name', 'price', 'description', 'calories', 'rating', 'prepTime', 'tags', 'ingredients', 'remarks']
                }
              }
            },
            required: ['recommendations']
          }
        }
      });

      const jsonStr = response.text || '{}';
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error('Error in /api/gemini/plan:', error);
      res.status(500).json({ error: error.message || 'Gemini processing failed' });
    }
  });

  // API 3: The AI Chef Atelier (Dynamic custom single recipe invention)
  app.post('/api/gemini/recipe', async (req: Request, res: Response) => {
    const { ingredients, cookingStyle, dietaryLimit } = req.body;

    try {
      const ai = getGeminiClient();
      const prompt = `Invent an entirely customized chef dish from seed request inputs.
Remember to highly encourage, present, and allow authentic and modern Indian dishes, spices, and ingredients (such as roasted paneer, chicken tikka, rich butter makhani sauces, cumin-coriander tandoor spices, and ginger juliennes) as pristine options in your creations when appropriate.

Seed inputs:
- Core desired ingredients (or what is in the fridge): ${ingredients || 'Chef Choice'}
- Style/Cuisine (e.g., Italian Fusion, Japanese Zen, Ultra-Premium Indian Tandoor): ${cookingStyle || 'Modern Fusion'}
- Dietary or speed constraints: ${dietaryLimit || 'None'}

Come up with a beautiful culinary name, a mouth-watering description, a realistic ordering price, estimated calories, a secret chef's tip, step-by-step preparation steps, and matching tags.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: 'You are the Master Chef at GourmetGO AI kitchen. Create a unique custom printable recipe that can actually be ordered.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recipeName: { type: Type.STRING, description: "An elegant, luxurious name for this custom creation" },
              description: { type: Type.STRING, description: "Chef description detailing the visual appearance and flavors" },
              price: { type: Type.NUMBER, description: "Realistic ordering price in USD e.g. 15.99" },
              calories: { type: Type.INTEGER, description: "Calorie estimate" },
              prepTime: { type: Type.INTEGER, description: "Prep time in minutes" },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Core ingredients list" },
              instructions: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING }, 
                description: "3 to 5 realistic gourmet culinary steps of preparation" 
              },
              secretChefTip: { type: Type.STRING, description: "An exclusive professional chef advice regarding temperature, timing or a plating trick" }
            },
            required: ['recipeName', 'description', 'price', 'calories', 'prepTime', 'tags', 'ingredients', 'instructions', 'secretChefTip']
          }
        }
      });

      const jsonStr = response.text || '{}';
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error('Error in /api/gemini/recipe:', error);
      res.status(500).json({ error: error.message || 'Gemini processing failed' });
    }
  });

  // API 4: Cravebot AI Helper Chat
  app.post('/api/gemini/chat', async (req: Request, res: Response) => {
    const { messages } = req.body;

    try {
      const ai = getGeminiClient();

      // Format current history for context
      const formattedHistory = messages.map((msg: any) => {
        return `${msg.sender === 'user' ? 'User' : 'Assistant (Cravebot)'}: ${msg.text}`;
      }).join('\n');

      const systemInstruction = `You are Cravebot, a charming, witty, and deeply knowledgeable AI foodie assistant at "AI Food Delivery" app.
You help users explore our menu and make smart lifestyle choices.

Here is our current Gourmet Menu for reference:
${JSON.stringify(GOURMET_MENU, null, 2)}

Your goals:
1. Answer food questions, suggest item pairings, discuss health criteria (e.g., keto, celiac safe), and crack a food joke when appropriate.
2. If the user likes something from our Gourmet Menu, suggest they add it. Keep your tone helpful, elegant, and modern.
3. If they describe a craving you can fulfill from our standard menu, include the matches in the "suggestedItemIds" array (array of string IDs).
4. If they desire something totally unique, you can invent a dedicated custom gourmet dish in "suggestedCustomItem" that they can order on the spot! Do not build a custom item unless suitable.

Output MUST STRICTLY follow the provided JSON schema. Keep explanations scannable, engaging, and in friendly Markdown (e.g. bold terms, bullet points) in the "reply" field.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Chat History:\n${formattedHistory}\n\nProvide the next helpful, warm response:`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING, description: "A beautifully composed markdown response to the user's chat input" },
              suggestedItemIds: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "Array of matching GOURMET_MENU item IDs mentioned or suitable for recommendation"
              },
              suggestedCustomItem: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  description: { type: Type.STRING },
                  calories: { type: Type.INTEGER },
                  prepTime: { type: Type.INTEGER },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  ingredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Core ingredients of the recommended dish" }
                },
                required: ['name', 'price', 'description', 'calories', 'prepTime', 'tags', 'ingredients'],
                description: "Optional custom invented dish if they want outside menu items"
              }
            },
            required: ['reply']
          }
        }
      });

      const jsonStr = response.text || '{}';
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error('Error in /api/gemini/chat:', error);
      res.status(500).json({ error: error.message || 'Gemini processing failed' });
    }
  });

  // Hot HMR settings and static routes
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Food Delivery Server booted on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
