'use server';
/**
 * @fileOverview Analyzes a user-created outfit for men.
 *
 * - analyzeCreatedOutfit - A function that provides analysis for a collection of outfit items.
 * - AnalyzeCreatedOutfitInput - The input type for the analyzeCreatedOutfit function.
 * - AnalyzeCreatedOutfitOutput - The return type for the analyzeCreatedOutfit function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const WardrobeItemSchema = z.object({
  name: z.string().describe('Name of the clothing item (e.g., "Navy Blazer", "White Oxford Shirt").'),
  category: z.enum(['top', 'bottom', 'outerwear', 'shoes', 'accessory', 'full'])
    .describe('Category of the item (e.g., top, bottom, shoes).'),
});

const AnalyzeCreatedOutfitInputSchema = z.object({
  items: z.array(WardrobeItemSchema).min(1).describe('An array of wardrobe items forming the outfit.'),
  occasion: z.string().optional().describe('Optional: The specific occasion this men\'s outfit is intended for (e.g., "Casual Friday", "Wedding Guest", "Weekend Outing").'),
  userNotes: z.string().optional().describe('Optional: Any specific notes or questions the user has about this men\'s outfit.'),
});
export type AnalyzeCreatedOutfitInput = z.infer<typeof AnalyzeCreatedOutfitInputSchema>;

const AnalyzeCreatedOutfitOutputSchema = z.object({
  analysis: z.string().describe('A comprehensive analysis of the created men\'s outfit, including comments on coherence, suitability for the (optional) occasion, color coordination, and potential improvements or alternative suggestions. The analysis should be constructive and helpful for a man looking to improve his style.'),
  styleRating: z.number().min(1).max(5).optional().describe('An overall style rating for the men\'s outfit from 1 (Needs Improvement) to 5 (Excellent).'),
  suggestions: z.array(z.string()).optional().describe('Specific suggestions to improve or accessorize the men\'s outfit.'),
});
export type AnalyzeCreatedOutfitOutput = z.infer<typeof AnalyzeCreatedOutfitOutputSchema>;

export async function analyzeCreatedOutfit(input: AnalyzeCreatedOutfitInput): Promise<AnalyzeCreatedOutfitOutput> {
  return analyzeCreatedOutfitFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeCreatedOutfitPrompt',
  input: { schema: AnalyzeCreatedOutfitInputSchema },
  output: { schema: AnalyzeCreatedOutfitOutputSchema },
  prompt: `You are an expert AI men's fashion stylist. A user has created an outfit and is looking for your analysis.
The outfit consists of the following items for a man:
{{#each items}}
- {{name}} ({{category}})
{{/each}}

{{#if occasion}}
The outfit is intended for: {{{occasion}}}
{{/if}}

{{#if userNotes}}
User notes/questions: {{{userNotes}}}
{{/if}}

Please provide a comprehensive analysis of this men's outfit. Consider:
- Coherence and how well the items work together.
- Color coordination.
- Suitability for the specified occasion (if provided).
- Potential areas for improvement.
- Specific suggestions for alternative items or accessories that could enhance the look for a man.

Generate an overall analysis, an optional style rating (1-5), and optional specific suggestions.
Be constructive and helpful.
`,
});

const analyzeCreatedOutfitFlow = ai.defineFlow(
  {
    name: 'analyzeCreatedOutfitFlow',
    inputSchema: AnalyzeCreatedOutfitInputSchema,
    outputSchema: AnalyzeCreatedOutfitOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to analyze the created outfit.');
    }
    return output;
  }
);
