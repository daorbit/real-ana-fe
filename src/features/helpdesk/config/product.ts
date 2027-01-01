import type { Topic } from "../types";

export const PRODUCT = {
  id: "quantalog",
  name: "Quantalog",
  assistantName: "Orbit",
} as const;

export const TOPICS: Topic[] = [
  { id: "tracking", label: "Tracking" },
  { id: "google", label: "Google" },
  { id: "forms", label: "Forms" },
  { id: "billing", label: "Billing" },
  { id: "invoicing", label: "Invoicing" },
  { id: "account", label: "Account" },
  { id: "other", label: "Other" },
];

export const TOPIC_OPTIONS = TOPICS.map(({ id, label }) => ({ value: id, label }));

export const SUGGESTED_QUESTIONS = [
  "My visitors aren't showing up",
  "How do I connect Google Analytics?",
  "How do I connect Search Console?",
  "How do I make a form?",
  "Send leads to Google Sheets",
  "Where is my receipt?",
  "How do I add my team?",
  "Something is broken",
];

export const ASK_FOR_PERSON = "I'd like to talk to a person";

export const STILL_BROKEN = "Still not working";

export function topicLabel(id: string): string {
  return TOPICS.find((topic) => topic.id === id)?.label ?? "Other";
}
