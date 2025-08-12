'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Loader2, Lightbulb, AlertTriangle, RefreshCw } from 'lucide-react';
import type { FashionTrend } from '@/lib/types';
import { generateFashionTrends } from '@/ai/flows/generate-fashion-trends';
// Removed useAuth, useRouter, Link

export default function FashionTrendsPage() {
  const [trends, setTrends] = useState<FashionTrend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Removed currentUser, authLoading, router

  const fetchTrends = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedTrends = await generateFashionTrends({ count: 6 }); 
      setTrends(fetchedTrends);
    } catch (err) {
      console.error('Failed to fetch fashion trends:', err);
      setError('Could not load fashion trends. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Removed auth checks
    fetchTrends();
  }, []); // Fetch trends on initial load

  // Removed authLoading and !currentUser checks

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <Card className="shadow-xl mb-8">
        <CardHeader className="bg-secondary/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center mb-2">
              <Lightbulb className="h-8 w-8 text-primary mr-3" />
              <CardTitle className="text-3xl font-semibold">Men&apos;s Fashion Trends</CardTitle>
            </div>
            <Button onClick={fetchTrends} disabled={isLoading} variant="outline" size="sm">
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh Trends
            </Button>
          </div>
          <CardDescription className="text-base">
            Stay updated with the latest AI-curated fashion trends for men.
          </CardDescription>
        </CardHeader>
      </Card>

      {isLoading && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      )}

      {error && !isLoading && (
        <Alert variant="destructive" className="max-w-2xl mx-auto">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Error Fetching Trends</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!isLoading && !error && trends.length === 0 && (
        <Alert className="max-w-2xl mx-auto">
          <Lightbulb className="h-5 w-5" />
          <AlertTitle>No Trends Available</AlertTitle>
          <AlertDescription>
            We couldn&apos;t fetch any trends right now. Please try refreshing.
          </AlertDescription>
        </Alert>
      )}

      {!isLoading && !error && trends.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trends.map((trend) => (
            <Card key={trend.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="relative h-60 w-full">
                <Image
                  src={trend.imageUrl}
                  alt={trend.title}
                  layout="fill"
                  objectFit="cover"
                  data-ai-hint={trend.aiHint || "fashion trend"}
                  className="bg-muted"
                />
              </div>
              <CardHeader>
                <CardTitle className="text-xl">{trend.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-muted-foreground">{trend.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
