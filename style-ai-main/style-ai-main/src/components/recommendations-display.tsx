
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image'; 
import { useStyleProfile } from '@/contexts/style-profile-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Sparkles, AlertTriangle, Shirt, ShoppingBag, Info, Image as ImageIcon, Package } from 'lucide-react'; 
import { generateStyleRecommendations } from '@/ai/flows/generate-style-recommendations';
import type { StyleRecommendationsInput, StyleRecommendationsOutput } from '@/ai/flows/generate-style-recommendations'; 
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from 'next/link';
import { Weather, getWeather } from '@/services/weather';
import type { RecommendationHistoryItem } from '@/lib/types';
import { ShareButtons } from '@/components/share-buttons'; // Import ShareButtons

const MAX_HISTORY_ITEMS = 10;
const HISTORY_STORAGE_KEY = 'styleAiRecommendationHistory';

export function RecommendationsDisplay() {
  const { profile } = useStyleProfile();
  const [recommendations, setRecommendations] = useState<StyleRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentWeather, setCurrentWeather] = useState<Weather | null>(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const weatherData = await getWeather();
        setCurrentWeather(weatherData);
      } catch (err) {
        console.error("Failed to fetch weather:", err);
        setError("Could not load weather information. Recommendations may be less accurate.");
      }
    }
    fetchWeather();
  }, []);

  const saveRecommendationToHistory = (recommendation: StyleRecommendationsOutput) => {
    try {
      const newHistoryItem: RecommendationHistoryItem = {
        ...recommendation,
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
      };

      const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      let history: RecommendationHistoryItem[] = storedHistory ? JSON.parse(storedHistory) : [];
      
      history.unshift(newHistoryItem); 
      history = history.slice(0, MAX_HISTORY_ITEMS); 

      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.error("Failed to save recommendation to history:", e);
    }
  };

  const handleGetRecommendations = async () => {
    if (!profile || profile.age === undefined || !profile.bodyType || !profile.skinTone) { 
      setError('Please complete your style profile, including age, body type, and skin tone, to get recommendations for men.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setRecommendations(null);

    try {
      const userInput: StyleRecommendationsInput = { 
        stylePreferences: profile.stylePreferences,
        favoriteColors: profile.favoriteColors,
        fashionGoals: profile.fashionGoals,
        age: profile.age,
        bodyType: profile.bodyType,
        skinTone: profile.skinTone,
      };
      const result = await generateStyleRecommendations(userInput);
      setRecommendations(result);
      saveRecommendationToHistory(result); 
    } catch (err) {
      console.error('Failed to generate recommendations:', err);
      setError('Failed to generate recommendations for men. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!profile) {
    return (
      <Alert variant="default" className="max-w-2xl mx-auto my-8">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle>No Style Profile Found</AlertTitle>
        <AlertDescription>
          Please <Link href="/style-profile" className="underline text-primary hover:text-accent">create your style profile</Link> first to receive personalized men&apos;s style recommendations.
        </AlertDescription>
      </Alert>
    );
  }
  
   if (profile.age === undefined || !profile.bodyType || !profile.skinTone) {
    return (
      <Alert variant="default" className="max-w-2xl mx-auto my-8">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle>Incomplete Style Profile</AlertTitle>
        <AlertDescription>
          Please update your <Link href="/style-profile" className="underline text-primary hover:text-accent">style profile</Link> with your age, body type, and skin tone to receive personalized men&apos;s style recommendations.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-card shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl flex items-center">
            <Sparkles className="mr-2 h-6 w-6 text-primary" />
            Get Your AI-Powered Men&apos;s Style Recommendations
          </CardTitle>
          {currentWeather && (
            <CardDescription>
              Current weather: {currentWeather.conditions}, {currentWeather.temperatureFahrenheit}°F. Men&apos;s recommendations are tailored accordingly.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <Button onClick={handleGetRecommendations} disabled={isLoading} className="w-full sm:w-auto">
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            {isLoading ? 'Generating...' : 'Get New Men\'s Recommendations'}
          </Button>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {recommendations && (
        <Card className="shadow-xl mt-6">
           <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle className="text-2xl">Today&apos;s Look</CardTitle>
                <ShareButtons 
                    title="StyleAI Outfit Recommendation"
                    text={`Check out this men's outfit: ${recommendations.outfitRecommendation}. Accessory: ${recommendations.accessoryRecommendation || 'None'}.`}
                />
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recommendations.outfitImageUrl && (
                <Card className="shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center">
                      <ImageIcon className="mr-2 h-5 w-5 text-primary" />
                      Men&apos;s Outfit
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative aspect-[3/4] w-full max-w-sm mx-auto rounded-lg overflow-hidden border">
                      <Image
                        src={recommendations.outfitImageUrl}
                        alt="Generated men's outfit recommendation"
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint="men outfit"
                        className="bg-muted"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}

              {recommendations.accessoryImageUrl && (
                <Card className="shadow-md">
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center">
                      <Package className="mr-2 h-5 w-5 text-primary" />
                      Men&apos;s Accessory
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative aspect-square w-full max-w-xs mx-auto rounded-lg overflow-hidden border">
                      <Image
                        src={recommendations.accessoryImageUrl}
                        alt="Generated men's accessory recommendation"
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint="men accessory"
                        className="bg-muted"
                      />
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-4">
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Shirt className="mr-2 h-5 w-5 text-primary" />
                    Outfit Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground">{recommendations.outfitRecommendation}</p>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <ShoppingBag className="mr-2 h-5 w-5 text-primary" />
                    Accessory Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground">{recommendations.accessoryRecommendation || "No specific accessory recommended."}</p>
                </CardContent>
              </Card>

              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Info className="mr-2 h-5 w-5 text-primary" />
                    Reasoning
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{recommendations.reasoning}</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

