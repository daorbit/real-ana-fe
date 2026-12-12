import { BarChart3, Inbox, ListChecks, Mail, Megaphone, MousePointerClick, ReceiptText, Search, Star, Briefcase } from "lucide-react";
import type { UseCaseId } from "@/shared/types";

export type UseCaseInfo = {
  id: UseCaseId;
  label: string;
  description: string;
  icon: typeof BarChart3;
};

export const USE_CASES: UseCaseInfo[] = [
  {
    id: "traffic",
    label: "Website traffic",
    description: "Live visitors, sources and monthly goals.",
    icon: BarChart3,
  },
  {
    id: "seo",
    label: "Google rankings",
    description: "Search Console, SEO audits and competitors.",
    icon: Search,
  },
  {
    id: "leads",
    label: "Leads and bookings",
    description: "Forms, booked calls and where leads came from.",
    icon: Inbox,
  },
  {
    id: "conversion",
    label: "More sales from my site",
    description: "Funnels, A/B tests and popups.",
    icon: MousePointerClick,
  },
  {
    id: "social",
    label: "Social posts",
    description: "Schedule Instagram and LinkedIn posts.",
    icon: Megaphone,
  },
  {
    id: "reviews",
    label: "Google reviews",
    description: "Read and reply to reviews in one place.",
    icon: Star,
  },
  {
    id: "email",
    label: "Email campaigns",
    description: "Send updates and offers to your leads.",
    icon: Mail,
  },
  {
    id: "invoices",
    label: "Quotes and invoices",
    description: "GST invoices with a UPI QR code.",
    icon: ReceiptText,
  },
  {
    id: "agency",
    label: "Client reporting",
    description: "Scheduled reports and shared audits.",
    icon: Briefcase,
  },
  {
    id: "team",
    label: "Team tasks",
    description: "A task board and weekly insights.",
    icon: ListChecks,
  },
];

const ORDER = USE_CASES.map((u) => u.id);

export function sortUseCases(ids: UseCaseId[]): UseCaseId[] {
  return ORDER.filter((id) => ids.includes(id));
}

export function useCaseLabels(ids: UseCaseId[]): string {
  return sortUseCases(ids)
    .map((id) => USE_CASES.find((u) => u.id === id)?.label.toLowerCase())
    .filter(Boolean)
    .join(", ");
}
