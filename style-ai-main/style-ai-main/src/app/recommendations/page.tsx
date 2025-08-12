'use client';

// Removed useEffect and useRouter
import { RecommendationsDisplay } from '@/components/recommendations-display';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles } from 'lucide-react';
// Removed useAuth, Link, Alert related imports

export default function RecommendationsPage() {
  // Removed useAuth, router, useEffect, and conditional returns for loading/access denied
  
  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <Card className="max-w-3xl mx-auto shadow-xl mb-8">
        <CardHeader className="bg-secondary/30">
          <div className="flex items-center mb-2">
            <Sparkles className="h-8 w-8 text-primary mr-3" />
            <CardTitle className="text-3xl font-semibold">Men&apos;s Style Recommendations</CardTitle>
          </div>
          <CardDescription className="text-base">
            Discover outfits and accessories for men, chosen by our AI, just for you. Recommendations are based on your style profile (including age, body type, skin tone), current fashion trends, and local weather conditions.
          </CardDescription>
        </CardHeader>
      </Card>
      <RecommendationsDisplay />
    </div>
  );
}
