'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useState, useCallback } from 'react';
import type { StyleProfile } from '@/lib/types';

interface StyleProfileContextType {
  profile: StyleProfile | null;
  setProfileData: (profileData: StyleProfile) => void;
  clearProfile: () => void;
}

const StyleProfileContext = createContext<StyleProfileContextType | undefined>(undefined);

export function StyleProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<StyleProfile | null>(null);

  const setProfileData = useCallback((profileData: StyleProfile) => {
    setProfile(profileData);
  }, []);

  const clearProfile = useCallback(() => {
    setProfile(null);
  }, []);

  return (
    <StyleProfileContext.Provider value={{ profile, setProfileData, clearProfile }}>
      {children}
    </StyleProfileContext.Provider>
  );
}

export function useStyleProfile() {
  const context = useContext(StyleProfileContext);
  if (context === undefined) {
    throw new Error('useStyleProfile must be used within a StyleProfileProvider');
  }
  return context;
}
