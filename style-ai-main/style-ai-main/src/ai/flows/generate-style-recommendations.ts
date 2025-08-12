'use server';

/**
 * @fileOverview Outfit recommendations for men based on style profile, trends, weather, age, body type, and skin tone, including an image of the outfit and accessory.
 *
 * - generateStyleRecommendations - A function that generates style recommendations for men with an outfit image and an accessory image.
 * - StyleRecommendationsInput - The input type for the generateStyleRecommendations function.
 * - StyleRecommendationsOutput - The return type for the generateStyleRecommendations function, including an outfitImageUrl and accessoryImageUrl.
 */

import {ai}from '@/ai/genkit';
import {z} from 'genkit';
import {getWeather, Weather} from '@/services/weather';

const StyleRecommendationsInputSchema = z.object({
  stylePreferences: z
    .string()
    .describe('The man\'s style preferences, e.g. minimalist, casual, formal.'),
  favoriteColors: z
    .string()
    .describe('The man\'s favorite colors, e.g. blue, green, black.'),
  fashionGoals: z
    .string()
    .describe('The man\'s fashion goals, e.g. look professional, be trendy.'),
  age: z.number().describe('The man\'s age.'),
  bodyType: z
    .string()
    .describe('The man\'s body type (e.g., athletic, slim, average, husky).'),
  skinTone: z
    .string()
    .describe('The man\'s skin tone (e.g., fair, medium, olive, dark).'),
});
export type StyleRecommendationsInput = z.infer<
  typeof StyleRecommendationsInputSchema
>;

// Internal schema for text-only recommendations
const TextRecommendationsSchema = z.object({
  outfitRecommendation: z.string().describe('The detailed outfit recommendation for a man, including specific clothing items (e.g., "a navy blue merino wool sweater, dark wash slim-fit jeans, and brown leather chelsea boots").'),
  accessoryRecommendation: z.string().describe('Specific accessory recommendations for a man (e.g., "a stainless steel watch with a black dial and a tan leather belt").'),
  reasoning: z.string().describe('The reasoning behind the outfit and accessory recommendations, considering the man\'s profile (age, body type, skin tone), preferences, and weather (e.g., "This outfit is professional yet comfortable, suitable for the cool weather and your goal to look polished. The navy and brown colors complement your preferences and skin tone. The fit is appropriate for your body type and age.")'),
});

const StyleRecommendationsOutputSchema = z.object({
  outfitRecommendation: z
    .string()
    .describe('The outfit recommendation for a man based on the input.'),
  accessoryRecommendation: z
    .string()
    .describe('The accessory recommendation for a man based on the input.'),
  reasoning: z
    .string()
    .describe('The reasoning behind the outfit and accessory recommendations for a man.'),
  outfitImageUrl: z
    .string()
    .describe('A URL of a generated image representing the outfit recommendation for a man. Expected format: "data:image/png;base64,<b64_encoded_generated_image>" or a placeholder URL.'),
  accessoryImageUrl: z
    .string()
    .describe('A URL of a generated image representing the accessory recommendation for a man. Expected format: "data:image/png;base64,<b64_encoded_generated_image>" or a placeholder URL.'),
});
export type StyleRecommendationsOutput = z.infer<
  typeof StyleRecommendationsOutputSchema
>;

const WeatherSchema = z.object({
    temperatureFahrenheit: z.number(),
    conditions: z.string(),
});

export async function generateStyleRecommendations(
  input: StyleRecommendationsInput
): Promise<StyleRecommendationsOutput> {
  return generateStyleRecommendationsFlow(input);
}

const generateTextRecommendationsPrompt = ai.definePrompt({
  name: 'generateTextRecommendationsPrompt',
  input: { schema: z.object({ ...StyleRecommendationsInputSchema.shape, weather: WeatherSchema }) },
  output: { schema: TextRecommendationsSchema },
  prompt: `You are a personal stylist AI assistant specializing in men's fashion. You will generate outfit and accessory recommendations for a man based on his style preferences, favorite colors, fashion goals, age, body type, skin tone, and current weather conditions.

User's Age: {{{age}}}
User's Body Type: {{{bodyType}}}
User's Skin Tone: {{{skinTone}}}
User Style Preferences: {{{stylePreferences}}}
User Favorite Colors: {{{favoriteColors}}}
User Fashion Goals: {{{fashionGoals}}}
Current Weather Conditions: {{{weather.conditions}}} and {{{weather.temperatureFahrenheit}}}°F

Provide detailed outfit and accessory recommendations specifically for a man, along with reasoning based on all the above information.
`,
});

const generateStyleRecommendationsFlow = ai.defineFlow(
  {
    name: 'generateStyleRecommendationsFlow',
    inputSchema: StyleRecommendationsInputSchema,
    outputSchema: StyleRecommendationsOutputSchema,
  },
  async (input) => {
    const weather: Weather = await getWeather();
    
    // 1. Generate text recommendations
    const textResponse = await generateTextRecommendationsPrompt({ ...input, weather });
    const textOutput = textResponse.output;

    if (!textOutput) {
      throw new Error("Failed to generate text recommendations.");
    }

    // 2. Generate outfit image
    let outfitImageUrl = `https://picsum.photos/seed/menoutfit${Date.now()}/600/800`; // Default placeholder for men's outfit

    try {
      const outfitImageGenerationResponse = await ai.generate({
        model: 'googleai/gemini-2.0-flash-exp',
        prompt: `Generate a visually appealing fashion image of an outfit for a man around ${input.age} years old with a ${input.bodyType} body type. The outfit is described as: "${textOutput.outfitRecommendation}". The image should be photorealistic and suitable for a men's style recommendation app. Focus on the clothing items. Avoid text or showing detailed human faces if possible.`,
        config: {
          responseModalities: ['TEXT', 'IMAGE'],
        },
      });
      
      if (outfitImageGenerationResponse.media && outfitImageGenerationResponse.media.url) {
           outfitImageUrl = outfitImageGenerationResponse.media.url;
      } else {
          console.warn("Outfit image generation did not return a valid media URL. Using placeholder. Response:", JSON.stringify(outfitImageGenerationResponse));
      }
    } catch (imgErr) {
      console.error("Error generating outfit image:", imgErr);
    }

    // 3. Generate accessory image
    let accessoryImageUrl = `https://picsum.photos/seed/menaccessory${Date.now()}/400/400`; // Default placeholder for men's accessory

    if (textOutput.accessoryRecommendation && textOutput.accessoryRecommendation.toLowerCase() !== 'none' && textOutput.accessoryRecommendation.trim() !== '') {
      try {
        const accessoryImageGenerationResponse = await ai.generate({
          model: 'googleai/gemini-2.0-flash-exp',
          prompt: `Generate a visually appealing fashion image of an accessory for a man. The accessory is described as: "${textOutput.accessoryRecommendation}". The image should be photorealistic, focusing on the accessory item against a clean or simple background. Suitable for a men's style recommendation app. Avoid text or showing human figures if possible, unless the accessory is typically worn (e.g., a watch on a wrist, but focus on the watch).`,
          config: {
            responseModalities: ['TEXT', 'IMAGE'],
          },
        });
        
        if (accessoryImageGenerationResponse.media && accessoryImageGenerationResponse.media.url) {
             accessoryImageUrl = accessoryImageGenerationResponse.media.url;
        } else {
            console.warn("Accessory image generation did not return a valid media URL. Using placeholder. Response:", JSON.stringify(accessoryImageGenerationResponse));
        }
      } catch (imgErr) {
        console.error("Error generating accessory image:", imgErr);
      }
    } else {
        // If no specific accessory, use a generic placeholder or indicate no accessory
        accessoryImageUrl = `https://picsum.photos/seed/noaccessory${Date.now()}/400/400`; 
    }


    return {
      outfitRecommendation: textOutput.outfitRecommendation,
      accessoryRecommendation: textOutput.accessoryRecommendation,
      reasoning: textOutput.reasoning,
      outfitImageUrl,
      accessoryImageUrl,
    };
  }
);
