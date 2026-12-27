import {
  Mail,
  Megaphone,
  MessageCircleMore,
  Mic,
  MoreHorizontal,
  Newspaper,
  PlayCircle,
  Radio,
  Search,
  Share2,
  Star,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReferralSource } from "@/shared/types";

export const REFERRAL_OPTIONS: { value: ReferralSource; label: string; icon: LucideIcon; color: string }[] = [
  { value: "search", label: "Search engines", icon: Search, color: "#4285F4" },
  { value: "social", label: "Social media", icon: Share2, color: "#E1306C" },
  { value: "youtube", label: "YouTube", icon: PlayCircle, color: "#FF0000" },
  { value: "podcast", label: "Podcast or radio", icon: Mic, color: "#8B5CF6" },
  { value: "streaming", label: "Streaming platforms", icon: Radio, color: "#9146FF" },
  { value: "blog_article", label: "A blog or article", icon: Newspaper, color: "#F59E0B" },
  { value: "community", label: "A community", icon: Users, color: "#22C55E" },
  { value: "review_site", label: "A review site", icon: Star, color: "#EAB308" },
  { value: "online_ad", label: "An online ad", icon: Megaphone, color: "#F97316" },
  { value: "email", label: "Email", icon: Mail, color: "#06B6D4" },
  { value: "friend_colleague", label: "A friend or colleague", icon: UserRound, color: "#3B82F6" },
  { value: "word_of_mouth", label: "Word of mouth", icon: MessageCircleMore, color: "#EC4899" },
  { value: "other", label: "Other", icon: MoreHorizontal, color: "#94A3B8" },
];
