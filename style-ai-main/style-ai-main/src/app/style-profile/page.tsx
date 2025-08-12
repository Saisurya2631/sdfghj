'use client';

// Removed useEffect and useRouter
import { StyleProfileForm } from '@/components/style-profile-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Palette, Sparkles } from 'lucide-react'; // Sparkles might not be needed here anymore unless for other UI elements
// Removed useAuth, Link, Alert related imports
import { useStyleProfile } from '@/contexts/style-profile-context';
import { ShareButtons } from '@/components/share-buttons'; 

export default function StyleProfilePage() {
  const { profile } = useStyleProfile(); 
  // Removed useAuth, router, useEffect, and conditional returns for loading/access denied

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <Card className="max-w-3xl mx-auto shadow-xl">
        <CardHeader className="bg-secondary/30">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center">
              <Palette className="h-8 w-8 text-primary mr-3" />
              <CardTitle className="text-3xl font-semibold">Create Your Men&apos;s Style Profile</CardTitle>
            </div>
            {profile?.generatedProfileDescription && (
              <ShareButtons 
                title="My StyleAI Profile" 
                text={profile.generatedProfileDescription} 
              />
            )}
          </div>
          <CardDescription className="text-base">
            Tell us about your style, age, body type, and skin tone. Our AI will help you define your unique men&apos;s style. This profile will be used to personalize your recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <StyleProfileForm />
        </CardContent>
      </Card>
    </div>
  );
}
