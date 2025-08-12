'use client';

import { useState, useEffect } from 'react';
import type { WardrobeItem, UserCreatedOutfit } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Trash2, GripVertical, Sparkles, Save, XCircle, Shirt, Star, MessageSquare, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { analyzeCreatedOutfit, AnalyzeCreatedOutfitOutput } from '@/ai/flows/analyze-created-outfit';
import { useToast } from '@/hooks/use-toast';
import NextImage from 'next/image'; // Renamed to avoid conflict with Lucide's Image icon

const WARDROBE_STORAGE_KEY = 'styleAiUserWardrobe';
const CREATED_OUTFITS_STORAGE_KEY = 'styleAiUserCreatedOutfits';

const initialWardrobeItems: WardrobeItem[] = [
  { id: 'item-w1', name: 'Navy Chinos', category: 'bottom', imageUrl: `https://picsum.photos/seed/navychinos/200/300` },
  { id: 'item-w2', name: 'White Linen Shirt', category: 'top', imageUrl: `https://picsum.photos/seed/whiteshirt/200/300` },
  { id: 'item-w3', name: 'Brown Loafers', category: 'shoes', imageUrl: `https://picsum.photos/seed/brownloafers/200/200` },
  { id: 'item-w4', name: 'Olive Bomber Jacket', category: 'outerwear', imageUrl: `https://picsum.photos/seed/bomberjacket/200/300` },
  { id: 'item-w5', name: 'Leather Watch', category: 'accessory', imageUrl: `https://picsum.photos/seed/leatherwatch/200/200` },
];

export function OutfitCreatorBoard() {
  const [wardrobeItems, setWardrobeItems] = useState<WardrobeItem[]>([]);
  const [currentOutfitItems, setCurrentOutfitItems] = useState<WardrobeItem[]>([]);
  const [draggedItem, setDraggedItem] = useState<WardrobeItem | null>(null);
  const [outfitAnalysis, setOutfitAnalysis] = useState<AnalyzeCreatedOutfitOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [occasion, setOccasion] = useState('');
  const [userNotes, setUserNotes] = useState('');
  const { toast } = useToast();

  // Item Management
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState<WardrobeItem['category']>('top');
  const [newItemImageUrl, setNewItemImageUrl] = useState('');


  useEffect(() => {
    const storedWardrobe = localStorage.getItem(WARDROBE_STORAGE_KEY);
    if (storedWardrobe) {
      setWardrobeItems(JSON.parse(storedWardrobe));
    } else {
      setWardrobeItems(initialWardrobeItems);
      localStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(initialWardrobeItems));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify(wardrobeItems));
  }, [wardrobeItems]);

  const handleAddNewWardrobeItem = () => {
    if (!newItemName.trim()) return;
    const newItem: WardrobeItem = {
      id: `wardrobe-${Date.now()}`,
      name: newItemName.trim(),
      category: newItemCategory,
      imageUrl: newItemImageUrl.trim() || `https://picsum.photos/seed/${newItemName.trim().replace(/\s+/g, '-')}/200/300`
    };
    setWardrobeItems(prev => [...prev, newItem]);
    setNewItemName('');
    setNewItemImageUrl('');
  };
  
  const deleteWardrobeItem = (itemId: string) => {
    setWardrobeItems(prev => prev.filter(item => item.id !== itemId));
    setCurrentOutfitItems(prev => prev.filter(item => item.id !== itemId)); // Also remove from current outfit if present
  };

  const handleDragStart = (item: WardrobeItem) => {
    setDraggedItem(item);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDropOnOutfit = () => {
    if (!draggedItem) return;
    if (!currentOutfitItems.find(item => item.id === draggedItem.id)) {
      setCurrentOutfitItems(prev => [...prev, draggedItem]);
    }
    setDraggedItem(null);
  };

  const removeItemFromOutfit = (itemId: string) => {
    setCurrentOutfitItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleAnalyzeOutfit = async () => {
    if (currentOutfitItems.length === 0) {
      toast({ title: "Outfit Empty", description: "Add some items to your outfit first.", variant: "destructive" });
      return;
    }
    setIsAnalyzing(true);
    setOutfitAnalysis(null);
    try {
      const analysis = await analyzeCreatedOutfit({
        items: currentOutfitItems.map(({ id, imageUrl, ...item }) => item), // Strip id and imageUrl for flow
        occasion: occasion,
        userNotes: userNotes,
      });
      setOutfitAnalysis(analysis);
      toast({ title: "Outfit Analyzed!", description: "Check out the AI's feedback below." });
    } catch (error) {
      console.error("Failed to analyze outfit:", error);
      toast({ title: "Analysis Failed", description: "Could not get AI feedback. Please try again.", variant: "destructive" });
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  // TODO: Implement saving created outfits functionality (e.g., to local storage or backend)
  // const handleSaveOutfit = () => { ... };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4">
      {/* Wardrobe Items Column */}
      <Card className="w-full lg:w-1/3 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl">My Wardrobe</CardTitle>
          <CardDescription>Drag items to the outfit canvas.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="space-y-2 mb-4 p-3 border rounded-md">
             <h3 className="font-semibold">Add New Wardrobe Item</h3>
             <Input placeholder="Item Name" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} className="mb-1" />
             <Select value={newItemCategory} onValueChange={(value) => setNewItemCategory(value as WardrobeItem['category'])}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="top">Top</SelectItem>
                  <SelectItem value="bottom">Bottom</SelectItem>
                  <SelectItem value="outerwear">Outerwear</SelectItem>
                  <SelectItem value="shoes">Shoes</SelectItem>
                  <SelectItem value="accessory">Accessory</SelectItem>
                  <SelectItem value="full">Full Outfit</SelectItem>
                </SelectContent>
              </Select>
             <Input placeholder="Image URL (optional)" value={newItemImageUrl} onChange={(e) => setNewItemImageUrl(e.target.value)} className="my-1" />
             <Button onClick={handleAddNewWardrobeItem} size="sm" className="w-full mt-1">
               <PlusCircle className="mr-2 h-4 w-4"/> Add to Wardrobe
             </Button>
           </div>

          {wardrobeItems.map(item => (
            <div
              key={item.id}
              draggable
              onDragStart={() => handleDragStart(item)}
              className="p-2 border rounded-md bg-background hover:bg-accent/10 cursor-grab flex justify-between items-center"
            >
              <div className="flex items-center space-x-2">
                <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                {item.imageUrl && (
                  <div className="relative w-10 h-12 flex-shrink-0">
                    <NextImage src={item.imageUrl} alt={item.name} layout="fill" objectFit="contain" className="rounded-sm" data-ai-hint="clothing item" />
                  </div>
                )}
                <div className="text-sm">
                  <div>{item.name}</div>
                  <div className="text-xs text-muted-foreground">({item.category})</div>
                </div>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive/70 hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Item: {item.name}?</AlertDialogTitle>
                    <AlertDialogDescription>This will remove the item from your wardrobe and any outfits using it.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => deleteWardrobeItem(item.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
          {wardrobeItems.length === 0 && <p className="text-muted-foreground text-sm p-2">Your wardrobe is empty. Add some items!</p>}
        </CardContent>
      </Card>

      {/* Outfit Canvas & Analysis Column */}
      <div className="w-full lg:w-2/3 space-y-6">
        <Card 
          className="shadow-lg min-h-[300px]"
          onDragOver={handleDragOver}
          onDrop={handleDropOnOutfit}
        >
          <CardHeader>
            <CardTitle className="text-xl">Outfit Canvas</CardTitle>
            <CardDescription>Drag items from your wardrobe here to build an outfit.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentOutfitItems.length === 0 ? (
              <p className="text-muted-foreground text-center py-10">Outfit is empty. Drag items here.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {currentOutfitItems.map(item => (
                  <div key={item.id} className="p-2 border rounded-md bg-secondary/30 relative group">
                     {item.imageUrl && (
                        <div className="relative w-full aspect-[3/4] mb-1">
                           <NextImage src={item.imageUrl} alt={item.name} layout="fill" objectFit="contain" className="rounded-sm" data-ai-hint="clothing item" />
                        </div>
                      )}
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground">({item.category})</p>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-1 right-1 h-6 w-6 text-destructive/50 hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity" 
                      onClick={() => removeItemFromOutfit(item.id)}
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">Outfit Details & Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="occasion">Occasion (Optional)</Label>
              <Input id="occasion" placeholder="e.g., Casual Friday, Date Night" value={occasion} onChange={(e) => setOccasion(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="userNotes">Notes/Questions for AI (Optional)</Label>
              <Textarea id="userNotes" placeholder="e.g., Is this too formal? What shoes would go well?" value={userNotes} onChange={(e) => setUserNotes(e.target.value)} />
            </div>
            <Button onClick={handleAnalyzeOutfit} disabled={isAnalyzing || currentOutfitItems.length === 0} className="w-full">
              {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4"/>}
              {isAnalyzing ? 'Analyzing...' : 'Analyze My Outfit with AI'}
            </Button>
          </CardContent>
        </Card>

        {outfitAnalysis && (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl flex items-center"><Sparkles className="text-primary mr-2 h-5 w-5"/>AI Outfit Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {outfitAnalysis.styleRating && (
                 <div className="flex items-center">
                    <Star className="text-yellow-400 mr-2 h-5 w-5" />
                    <p><strong>Style Rating:</strong> {outfitAnalysis.styleRating} / 5</p>
                 </div>
              )}
              <div>
                <h3 className="font-semibold flex items-center mb-1"><MessageSquare className="text-primary mr-2 h-5 w-5" />Analysis:</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{outfitAnalysis.analysis}</p>
              </div>
              {outfitAnalysis.suggestions && outfitAnalysis.suggestions.length > 0 && (
                <div>
                  <h3 className="font-semibold flex items-center mb-1"><Lightbulb className="text-primary mr-2 h-5 w-5" />Suggestions:</h3>
                  <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                    {outfitAnalysis.suggestions.map((suggestion, index) => (
                      <li key={index}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
