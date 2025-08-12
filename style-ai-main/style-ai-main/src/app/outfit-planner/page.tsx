'use client';

// Removed useEffect and useRouter
import { OutfitPlannerBoard } from '@/components/outfit-planner/planner-board';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CalendarCheck2 } from 'lucide-react';
// Removed useAuth, Link, Alert related imports, Loader2

export default function OutfitPlannerPage() {
  // Removed useAuth, router, useEffect, and conditional returns for loading/access denied

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <Card className="shadow-xl mb-8">
        <CardHeader className="bg-secondary/30">
          <div className="flex items-center mb-2">
            <CalendarCheck2 className="h-8 w-8 text-primary mr-3" />
            <CardTitle className="text-3xl font-semibold">Outfit Planner</CardTitle>
          </div>
          <CardDescription className="text-base">
            Organize your looks for any occasion. Drag and drop items from your wardrobe to events, or add new items as you discover them.
          </CardDescription>
        </CardHeader>
      </Card>
      <OutfitPlannerBoard />
    </div>
  );
}
