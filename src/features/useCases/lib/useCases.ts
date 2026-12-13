import { BarChart3, Inbox, ListChecks, Mail, Megaphone, MousePointerClick, ReceiptText, Search, Briefcase } from "lucide-react";
import type { UseCaseId } from "@/shared/types";

export type UseCaseInfo = {
  id: UseCaseId;
  label: string;
  description: string;
  icon: typeof BarChart3;
  tone: UseCaseTone;
};

export type UseCaseTone = "indigo" | "blue" | "teal" | "orange" | "pink" | "yellow" | "violet" | "green" | "cyan" | "grape";

export const USE_CASES: UseCaseInfo[] = [
  {
    id: "traffic",
    label: "Website traffic",
    description: "Live visitors, sources and monthly goals.",
    icon: BarChart3,
    tone: "indigo",
  },
  {
    id: "seo",
    label: "Google rankings",
    description: "Search Console, SEO audits and competitors.",
    icon: Search,
    tone: "blue",
  },
  {
    id: "leads",
    label: "Leads and bookings",
    description: "Forms, booked calls and where leads came from.",
    icon: Inbox,
    tone: "teal",
  },
  {
    id: "conversion",
    label: "More sales from my site",
    description: "Funnels, A/B tests and popups.",
    icon: MousePointerClick,
    tone: "orange",
  },
  {
    id: "social",
    label: "Social posts",
    description: "Schedule Instagram and LinkedIn posts.",
    icon: Megaphone,
    tone: "pink",
  },
  {
    id: "email",
    label: "Email campaigns",
    description: "Send updates and offers to your leads.",
    icon: Mail,
    tone: "violet",
  },
  {
    id: "invoices",
    label: "Quotes and invoices",
    description: "GST invoices with a UPI QR code.",
    icon: ReceiptText,
    tone: "green",
  },
  {
    id: "agency",
    label: "Client reporting",
    description: "Scheduled reports and shared audits.",
    icon: Briefcase,
    tone: "cyan",
  },
  {
    id: "team",
    label: "Team tasks",
    description: "A task board and weekly insights.",
    icon: ListChecks,
    tone: "grape",
  },
];

const ORDER = USE_CASES.map((u) => u.id);

export function useCaseTone(id: UseCaseId): UseCaseTone {
  return USE_CASES.find((u) => u.id === id)?.tone ?? "indigo";
}

export function sortUseCases(ids: UseCaseId[]): UseCaseId[] {
  return ORDER.filter((id) => ids.includes(id));
}

export function toggleUseCase(ids: UseCaseId[], id: UseCaseId): UseCaseId[] {
  return sortUseCases(ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id]);
}

export function useCaseLabels(ids: UseCaseId[]): string {
  return sortUseCases(ids)
    .map((id) => USE_CASES.find((u) => u.id === id)?.label.toLowerCase())
    .filter(Boolean)
    .join(", ");
}
