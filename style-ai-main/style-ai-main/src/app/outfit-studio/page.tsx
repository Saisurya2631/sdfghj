'use client';

// Removed useEffect and useRouter
import { OutfitCreatorBoard } from '@/components/outfit-creator/outfit-creator-board';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Combine } from 'lucide-react';
// Removed useAuth, Link, Alert related imports, Loader2

export default function OutfitStudioPage() {
  // Removed useAuth, router, useEffect, and conditional returns for loading/access denied

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <Card className="shadow-xl mb-8">
        <CardHeader className="bg-secondary/30">
          <div className="flex items-center mb-2">
            <Combine className="h-8 w-8 text-primary mr-3" />
            <CardTitle className="text-3xl font-semibold">Outfit Studio</CardTitle>
          </div>
          <CardDescription className="text-base">
            Create your own men&apos;s outfits using items from your wardrobe or new discoveries. Get AI analysis on your creations!
          </CardDescription>
        </CardHeader>
      </Card>
      <OutfitCreatorBoard />
    </div>
  );
}
