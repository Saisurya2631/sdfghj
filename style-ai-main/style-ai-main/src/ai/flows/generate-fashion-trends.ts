'use server';
/**
 * @fileOverview Generates a list of current fashion trends for men.
 *
 * - generateFashionTrends - A function that generates fashion trend information.
 * - GenerateFashionTrendsInput - The input type for the generateFashionTrends function.
 * - GenerateFashionTrendsOutput - The return type for the generateFashionTrends function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { FashionTrend } from '@/lib/types';

const GenerateFashionTrendsInputSchema = z.object({
  count: z.number().optional().default(5).describe('Number of trends to generate.'),
  season: z.string().optional().describe('Optional season to focus on (e.g., Spring/Summer, Fall/Winter).'),
});
export type GenerateFashionTrendsInput = z.infer<typeof GenerateFashionTrendsInputSchema>;

const TrendSchema = z.object({
  title: z.string().describe('The concise title of the fashion trend (e.g., "Utility Wear", "Monochromatic Dressing").'),
  description: z.string().describe('A brief explanation of the trend, highlighting key elements and how to wear it for men.'),
  // imagePrompt: z.string().describe('A detailed prompt for an image generation model to create a visual representation of a man showcasing this trend.'),
});

const GenerateFashionTrendsOutputSchema = z.object({
  trends: z.array(TrendSchema).describe('An array of generated fashion trends for men.'),
});
export type GenerateFashionTrendsOutput = z.infer<typeof GenerateFashionTrendsOutputSchema>;

export async function generateFashionTrends(input: GenerateFashionTrendsInput): Promise<FashionTrend[]> {
  const result = await generateFashionTrendsFlow(input);
  // Add placeholder image URLs and IDs for now
  return result.trends.map((trend, index) => ({
    ...trend,
    id: `trend-${Date.now()}-${index}`,
    imageUrl: `https://picsum.photos/seed/menfashiontrend${index}/${index % 2 === 0 ? '600/400' : '400/600'}`,
    aiHint: trend.title.toLowerCase().split(' ').slice(0,2).join(' '),
  }));
}

const prompt = ai.definePrompt({
  name: 'generateFashionTrendsPrompt',
  input: { schema: GenerateFashionTrendsInputSchema },
  output: { schema: GenerateFashionTrendsOutputSchema },
  prompt: `You are a men's fashion trend analyst. Generate a list of {{count}} current fashion trends for men.
{{#if season}}Focus on trends relevant for the {{{season}}} season.{{/if}}
For each trend, provide a title and a concise description suitable for a men's fashion app.
The description should explain what the trend is and offer brief advice on how men can incorporate it into their wardrobe.
`,
});

const generateFashionTrendsFlow = ai.defineFlow(
  {
    name: 'generateFashionTrendsFlow',
    inputSchema: GenerateFashionTrendsInputSchema,
    outputSchema: GenerateFashionTrendsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate fashion trends.');
    }
    return output;
  }
);
