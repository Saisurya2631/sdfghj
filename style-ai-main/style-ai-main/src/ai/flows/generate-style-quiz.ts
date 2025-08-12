'use server';
/**
 * @fileOverview Generates style quiz questions for men.
 *
 * - generateStyleQuiz - A function that generates a set of quiz questions.
 * - GenerateStyleQuizInput - The input type for the generateStyleQuiz function.
 * - GenerateStyleQuizOutput - The return type for the generateStyleQuiz function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type { QuizQuestion } from '@/lib/types';

const GenerateStyleQuizInputSchema = z.object({
  numberOfQuestions: z.number().optional().default(5).describe('The number of quiz questions to generate.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('medium').describe('The difficulty level of the quiz.'),
  topic: z.string().optional().describe('Optional specific topic for the quiz (e.g., "Color Coordination", "Formal Wear", "Seasonal Styles for Men").'),
});
export type GenerateStyleQuizInput = z.infer<typeof GenerateStyleQuizInputSchema>;

const QuizQuestionSchema = z.object({
  questionText: z.string().describe("The text of the quiz question, focused on men's style."),
  options: z.array(z.object({
    id: z.string().describe("A unique ID for the option (e.g., 'A', 'B', 'C', 'D')."),
    text: z.string().describe("The text for this answer option."),
  })).length(4).describe("An array of 4 possible answer options."),
  correctOptionId: z.string().describe("The ID of the correct answer option."),
  explanation: z.string().optional().describe("A brief explanation for why the answer is correct, especially if nuanced."),
});

const GenerateStyleQuizOutputSchema = z.object({
  questions: z.array(QuizQuestionSchema).describe('An array of generated quiz questions for men.'),
});
export type GenerateStyleQuizOutput = z.infer<typeof GenerateStyleQuizOutputSchema>;


export async function generateStyleQuiz(input: GenerateStyleQuizInput): Promise<QuizQuestion[]> {
   const result = await generateStyleQuizFlow(input);
   return result.questions.map((q, index) => ({
     ...q,
     id: `quiz-q-${Date.now()}-${index}`,
   }));
}

const prompt = ai.definePrompt({
  name: 'generateStyleQuizPrompt',
  input: { schema: GenerateStyleQuizInputSchema },
  output: { schema: GenerateStyleQuizOutputSchema },
  prompt: `You are an AI Men's Style Quiz Master. Generate {{numberOfQuestions}} multiple-choice quiz questions about men's fashion.
The difficulty level should be {{difficulty}}.
{{#if topic}}The questions should focus on the topic: {{{topic}}}.{{/if}}
Each question must have exactly 4 answer options (A, B, C, D).
Clearly indicate the correct option ID for each question.
If the answer might be nuanced or requires clarification, provide a brief explanation.

Example Question Format (if no specific topic is given):
Question: What is a key characteristic of a "smart casual" dress code for men?
Options:
  A: Always includes a tie
  B: Combines well-fitting, polished casual wear with more formal elements
  C: Strictly athletic wear
  D: Requires a full suit
Correct Option ID: B
Explanation: Smart casual blends comfort with professional polish, avoiding overly formal or very casual items.

Focus on practical and informative men's style knowledge.
`,
});


const generateStyleQuizFlow = ai.defineFlow(
  {
    name: 'generateStyleQuizFlow',
    inputSchema: GenerateStyleQuizInputSchema,
    outputSchema: GenerateStyleQuizOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate style quiz questions.');
    }
    return output;
  }
);
