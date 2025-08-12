'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { History as HistoryIcon, Shirt, ShoppingBag, Info, Image as ImageIconPackage, Package, CalendarClock, Loader2 } from 'lucide-react';
import type { RecommendationHistoryItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from 'lucide-react';
// Removed useAuth, useRouter, Link, AlertTriangle

const HISTORY_STORAGE_KEY = 'styleAiRecommendationHistory';

export default function HistoryPage() {
  const [historyItems, setHistoryItems] = useState<RecommendationHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  // Removed currentUser, authLoading, router

  useEffect(() => {
    // Removed auth checks
    try {
      const storedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (storedHistory) {
        setHistoryItems(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from localStorage:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  const clearHistory = () => {
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
      setHistoryItems([]);
    } catch (error) {
      console.error("Failed to clear history from localStorage:", error);
    }
  };
  
  const deleteHistoryItem = (itemId: string) => {
    try {
      const updatedHistory = historyItems.filter(item => item.id !== itemId);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
      setHistoryItems(updatedHistory);
    } catch (error) {
      console.error("Failed to delete item from history:", error);
    }
  };

  if (isLoadingHistory) {
    return (
      <div className="container mx-auto px-4 py-8 sm:py-12 flex justify-center items-center min-h-[calc(100vh-4rem)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  // Removed !currentUser check and access denied alert

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <Card className="shadow-xl mb-8">
        <CardHeader className="bg-secondary/30">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <HistoryIcon className="h-8 w-8 text-primary mr-3" />
              <CardTitle className="text-3xl font-semibold">Recommendation History</CardTitle>
            </div>
            {historyItems.length > 0 && (
               <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="mr-2 h-4 w-4" /> Clear All History
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all your recommendation history. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={clearHistory} className="bg-destructive hover:bg-destructive/90">Delete All</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
          <CardDescription className="text-base">
            Review your past AI-generated men&apos;s style recommendations.
          </CardDescription>
        </CardHeader>
      </Card>

      {historyItems.length === 0 ? (
        <Alert className="max-w-2xl mx-auto">
          <HistoryIcon className="h-5 w-5" />
          <AlertTitle>No History Yet</AlertTitle>
          <AlertDescription>
            Your past recommendations will appear here once you generate some.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-8">
          {historyItems.map((item) => (
            <Card key={item.id} className="shadow-lg overflow-hidden">
              <CardHeader className="bg-muted/50">
                <div className="flex justify-between items-center">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <CalendarClock className="mr-2 h-4 w-4" />
                    <span>Generated: {new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                   <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="text-destructive/70 hover:text-destructive h-7 w-7">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this history item?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteHistoryItem(item.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="p-4 md:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  {item.outfitImageUrl && (
                    <div className="space-y-2">
                       <h3 className="text-lg font-semibold flex items-center"><ImageIconPackage className="mr-2 h-5 w-5 text-primary" />Men&apos;s Outfit</h3>
                      <div className="relative aspect-[3/4] w-full max-w-sm mx-auto rounded-lg overflow-hidden border">
                        <Image
                          src={item.outfitImageUrl}
                          alt="Past men's outfit recommendation"
                          layout="fill"
                          objectFit="cover"
                          data-ai-hint="men outfit"
                          className="bg-muted"
                        />
                      </div>
                    </div>
                  )}
                  {item.accessoryImageUrl && (
                     <div className="space-y-2">
                      <h3 className="text-lg font-semibold flex items-center"><Package className="mr-2 h-5 w-5 text-primary" />Men&apos;s Accessory</h3>
                      <div className="relative aspect-square w-full max-w-xs mx-auto rounded-lg overflow-hidden border">
                        <Image
                          src={item.accessoryImageUrl}
                          alt="Past men's accessory recommendation"
                          layout="fill"
                          objectFit="cover"
                          data-ai-hint="men accessory"
                          className="bg-muted"
                        />
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold flex items-center mb-1"><Shirt className="mr-2 h-5 w-5 text-primary" />Outfit Details</h3>
                    <p className="text-foreground">{item.outfitRecommendation}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold flex items-center mb-1"><ShoppingBag className="mr-2 h-5 w-5 text-primary" />Accessory Details</h3>
                    <p className="text-foreground">{item.accessoryRecommendation || "No specific accessory recommended."}</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold flex items-center mb-1"><Info className="mr-2 h-5 w-5 text-primary" />Reasoning</h3>
                    <p className="text-muted-foreground">{item.reasoning}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
