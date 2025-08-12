
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { generateStyleProfile } from '@/ai/flows/generate-style-profile';
import type { StyleProfileUserInput } from '@/lib/types';
import { useStyleProfile } from '@/contexts/style-profile-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const styleProfileFormSchema = z.object({
  stylePreferences: z.string().min(3, {
    message: 'Style preferences must be at least 3 characters.',
  }).max(200, { message: 'Style preferences must be at most 200 characters.'}),
  favoriteColors: z.string().min(3, {
    message: 'Favorite colors must be at least 3 characters.',
  }).max(100, { message: 'Favorite colors must be at most 100 characters.'}),
  fashionGoals: z.string().min(10, {
    message: 'Fashion goals must be at least 10 characters.',
  }).max(300, { message: 'Fashion goals must be at most 300 characters.'}),
  age: z.coerce.number().min(1, { message: 'Age must be a positive number.' }).max(120, { message: 'Age seems a bit high, please verify.' }),
  bodyType: z.string().min(3, {
    message: 'Body type must be at least 3 characters.',
  }).max(50, { message: 'Body type must be at most 50 characters.'}),
  skinTone: z.string().min(3, {
    message: 'Skin tone must be at least 3 characters.',
  }).max(50, { message: 'Skin tone must be at most 50 characters.'}),
});

type StyleProfileFormValues = z.infer<typeof styleProfileFormSchema>;

export function StyleProfileForm() {
  const { toast } = useToast();
  const { profile, setProfileData } = useStyleProfile();
  const [isLoading, setIsLoading] = useState(false);
  const [generatedDescription, setGeneratedDescription] = useState<string | null>(profile?.generatedProfileDescription || null);

  const form = useForm<StyleProfileFormValues>({
    resolver: zodResolver(styleProfileFormSchema),
    defaultValues: {
      stylePreferences: profile?.stylePreferences || '',
      favoriteColors: profile?.favoriteColors || '',
      fashionGoals: profile?.fashionGoals || '',
      age: profile?.age ?? '', // Use empty string for undefined age to keep input controlled
      bodyType: profile?.bodyType || '',
      skinTone: profile?.skinTone || '',
    },
    mode: 'onChange',
  });

  async function onSubmit(data: StyleProfileFormValues) {
    setIsLoading(true);
    setGeneratedDescription(null);
    try {
      const userInput: StyleProfileUserInput = {
        stylePreferences: data.stylePreferences,
        favoriteColors: data.favoriteColors,
        fashionGoals: data.fashionGoals,
        age: data.age, // Zod schema ensures this is a number by now
        bodyType: data.bodyType,
        skinTone: data.skinTone,
      };
      const result = await generateStyleProfile(userInput);
      
      setProfileData({
        ...userInput,
        generatedProfileDescription: result.styleProfile,
      });
      setGeneratedDescription(result.styleProfile);

      toast({
        title: 'Men\'s Style Profile Updated!',
        description: 'Your AI-generated style profile is ready.',
      });
    } catch (error) {
      console.error('Failed to generate style profile:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate style profile. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="age"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Age</FormLabel>
                <FormControl>
                  {/* Pass field.value directly. If it's '', input type="number" handles it. */}
                  <Input type="number" placeholder="e.g., 30" {...field} />
                </FormControl>
                <FormDescription>
                  Your current age.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="bodyType"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Body Type</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Athletic, Slim, Average, Husky" {...field} />
                </FormControl>
                <FormDescription>
                  Describe your body type.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="skinTone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Skin Tone</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Fair, Medium, Olive, Dark" {...field} />
                </FormControl>
                <FormDescription>
                  Describe your skin tone.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="stylePreferences"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Style Preferences</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Classic, Casual, Modern, Minimalist" {...field} />
                </FormControl>
                <FormDescription>
                  Describe your general style preferences for men&apos;s fashion.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="favoriteColors"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Favorite Colors</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Navy blue, emerald green, neutrals" {...field} />
                </FormControl>
                <FormDescription>
                  List some of your favorite colors to wear.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="fashionGoals"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg">Fashion Goals</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="e.g., Look more professional, build a versatile wardrobe for men, experiment with new trends"
                    className="resize-none"
                    rows={4}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  What are you hoping to achieve with your style (men&apos;s fashion)?
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Generating Profile...' : 'Generate My Men\'s Style Profile'}
          </Button>
        </form>
      </Form>

      {generatedDescription && (
        <Card className="mt-8 bg-card shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center">
              <Sparkles className="mr-2 h-6 w-6 text-primary" />
              Your AI-Generated Men&apos;s Style Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground whitespace-pre-wrap">{generatedDescription}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

