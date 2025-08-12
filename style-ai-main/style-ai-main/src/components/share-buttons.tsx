'use client';

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Share2, Link as LinkIcon, Twitter, Facebook, Linkedin } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ShareButtonsProps {
  title: string; // Title of the content being shared
  text: string;  // Text content to share (e.g., a description or summary)
  url?: string; // URL to share (defaults to current page URL if not provided)
}

export function ShareButtons({ title, text, url }: ShareButtonsProps) {
  const { toast } = useToast();
  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`${title}\n\n${text}\n\nRead more: ${shareUrl}`)
      .then(() => {
        toast({ title: "Copied to clipboard!", description: "Content ready to be shared." });
      })
      .catch(err => {
        console.error("Failed to copy: ", err);
        toast({ title: "Copy Failed", description: "Could not copy content to clipboard.", variant: "destructive" });
      });
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: text,
          url: shareUrl,
        });
        toast({ title: "Shared successfully!" });
      } catch (error) {
        console.error("Error sharing:", error);
        // Fallback to copy if native share fails or is cancelled by user
        // toast({ title: "Share Canceled", description: "Native share was canceled or failed.", variant: "default" });
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      copyToClipboard();
    }
  };
  
  const canNativeShare = typeof navigator !== "undefined" && !!navigator.share;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="mr-2 h-4 w-4" /> Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canNativeShare && (
          <DropdownMenuItem onClick={nativeShare}>
            <Share2 className="mr-2 h-4 w-4" /> Native Share
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={copyToClipboard}>
          <LinkIcon className="mr-2 h-4 w-4" /> Copy Content & Link
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a 
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title + ": " + text)}&url=${encodeURIComponent(shareUrl)}`} 
            target="_blank" 
            rel="noopener noreferrer"
          >
            <Twitter className="mr-2 h-4 w-4" /> Share on Twitter
          </a>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a 
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(title + ": " + text)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Facebook className="mr-2 h-4 w-4" /> Share on Facebook
          </a>
        </DropdownMenuItem>
         <DropdownMenuItem asChild>
          <a
            href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Linkedin className="mr-2 h-4 w-4" /> Share on LinkedIn
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
