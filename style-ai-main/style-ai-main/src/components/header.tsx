'use client';

import Link from 'next/link';
import { Palette, Sparkles, CalendarDays, Home, History as HistoryIcon, Lightbulb, HelpCircle, Combine } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
// Removed useAuth and related imports

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/style-profile', label: 'Style Profile', icon: Palette },
  { href: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { href: '/outfit-planner', label: 'Outfit Planner', icon: CalendarDays },
  { href: '/outfit-studio', label: 'Outfit Studio', icon: Combine },
  { href: '/fashion-trends', label: 'Trends', icon: Lightbulb },
  { href: '/style-quiz', label: 'Style Quiz', icon: HelpCircle },
  { href: '/history', label: 'History', icon: HistoryIcon },
];

export function Header() {
  const pathname = usePathname();
  // Removed currentUser, loading, logout from useAuth()

  // Removed getInitials function

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Palette className="h-6 w-6 text-primary" />
          <span className="font-bold sm:inline-block text-lg">StyleAI</span>
        </Link>
        <nav className="flex flex-1 items-center space-x-1 sm:space-x-2 overflow-x-auto">
          {navItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              asChild
              className={cn(
                'px-2 py-1 sm:px-3 sm:py-2 text-sm font-medium transition-colors hover:text-primary shrink-0',
                pathname === item.href ? 'text-primary bg-accent/50' : 'text-muted-foreground'
              )}
            >
              <Link href={item.href} className="flex items-center">
                <item.icon className="mr-0 h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            </Button>
          ))}
        </nav>

        {/* Removed authentication-related buttons and user dropdown menu */}
        {/* <div className="flex items-center space-x-2 pl-2"> ... </div> */}
      </div>
    </header>
  );
}
