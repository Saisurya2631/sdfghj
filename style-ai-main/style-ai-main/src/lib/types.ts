import type { StyleRecommendationsOutput } from '@/ai/flows/generate-style-recommendations';

export interface StyleProfileUserInput {
  stylePreferences: string;
  favoriteColors: string;
  fashionGoals: string;
  age: number;
  bodyType: string; // e.g., Athletic, Slim, Average, Husky
  skinTone: string; // e.g., Fair, Medium, Olive, Dark
}

export interface StyleProfile extends StyleProfileUserInput {
  generatedProfileDescription?: string; // From generateStyleProfile AI
}

export interface RecommendationHistoryItem extends StyleRecommendationsOutput {
  id: string; // A unique ID for the history item, e.g., timestamp as string or UUID
  timestamp: string; // ISO date string
}

export interface WardrobeItem {
  id: string;
  name: string;
  category: 'top' | 'bottom' | 'outerwear' | 'shoes' | 'accessory' | 'full';
  imageUrl?: string; // Optional image URL for the item
}

export interface PlannedOutfitItem extends WardrobeItem {}


export interface PlannedEvent {
  id: string;
  date: string; // Could be Date object, using string for simplicity
  eventName: string;
  outfitItems: PlannedOutfitItem[];
}

// Removed AuthCredentials interface
// export interface AuthCredentials {
//   email: string;
//   password: string;
// }

export interface FashionTrend {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  aiHint: string;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation?: string;
}

export interface UserCreatedOutfit {
  id: string;
  name: string; // User-defined name for the outfit
  items: WardrobeItem[];
  analysis?: string; // AI-generated analysis of the outfit
  createdAt: string; // ISO date string
}
