import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Palette, Sparkles, CalendarDays, Lightbulb, HelpCircle, Combine } from 'lucide-react';
import Image from 'next/image';

export const metadata = {
  title: 'StyleAI - Home',
  description: 'Welcome to StyleAI, your personal AI stylist for smart men\'s fashion recommendations and outfit planning.',
};

const features = [
  {
    title: "Your Men's Style Profile",
    description: "Define your taste, age, body type, and skin tone for personalized men's advice.",
    href: "/style-profile",
    icon: Palette,
    cta: "Create Profile",
    image: "https://picsum.photos/seed/menstyleprofilefashion/600/400",
    imageHint: "men fashion"
  },
  {
    title: "AI Men's Recommendations",
    description: "Get smart outfit and accessory suggestions for men, tailored to you and current trends.",
    href: "/recommendations",
    icon: Sparkles,
    cta: "Discover Looks",
    image: "https://picsum.photos/seed/menfashionlook/600/400",
    imageHint: "men style"
  },
  {
    title: "Outfit Planner",
    description: "Organize your men's wardrobe and plan outfits for specific events or days.",
    href: "/outfit-planner",
    icon: CalendarDays,
    cta: "Start Planning",
    image: "https://picsum.photos/seed/menwardrobeplanner/600/400",
    imageHint: "fashion planner"
  },
   {
    title: "Outfit Studio",
    description: "Craft your own men's outfits and get AI-powered feedback on your creations.",
    href: "/outfit-studio",
    icon: Combine,
    cta: "Create Outfits",
    image: "https://picsum.photos/seed/menfashionstudio/600/400",
    imageHint: "men design"
  },
  {
    title: "Fashion Trends",
    description: "Explore the latest AI-curated fashion trends and styles for men.",
    href: "/fashion-trends",
    icon: Lightbulb,
    cta: "See Trends",
    image: "https://picsum.photos/seed/latestmenstrends/600/400",
    imageHint: "fashion trends"
  },
  {
    title: "Style Quiz",
    description: "Test your men's fashion knowledge with our fun and informative AI quizzes.",
    href: "/style-quiz",
    icon: HelpCircle,
    cta: "Take Quiz",
    image: "https://picsum.photos/seed/menstylechallenge/600/400",
    imageHint: "style quiz"
  },
];

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8 sm:py-16">
      <section className="text-center mb-16">
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
          Elevate Your Style with <span className="text-primary">StyleAI</span> for Men
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
          Your intelligent partner for men&apos;s fashion. Discover tailored outfits, explore trends, plan your looks, and test your style IQ.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        {features.map((feature) => (
          <Card key={feature.title} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="relative h-48 w-full">
              <Image
                src={feature.image}
                alt={feature.title}
                layout="fill"
                objectFit="cover"
                data-ai-hint={feature.imageHint}
              />
            </div>
            <CardHeader>
              <div className="flex items-center mb-2">
                <feature.icon className="h-7 w-7 text-primary mr-3" />
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </div>
              <CardDescription className="text-sm min-h-[3.5em]">{feature.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col justify-end pt-2">
              <Button asChild className="w-full mt-auto">
                <Link href={feature.href}>
                  {feature.cta} <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="text-center py-12 bg-secondary/50 rounded-lg">
        <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Wardrobe?</h2>
        <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
          Join StyleAI today. It&apos;s simple, smart, and designed for the modern man.
        </p>
        <Button size="lg" asChild>
          <Link href="/signup">
            Sign Up & Get Started <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
