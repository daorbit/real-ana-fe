export type TicketStatus = "assistant" | "open" | "progress" | "waiting" | "closed";

export type TicketPriority = "low" | "normal" | "high" | "urgent";

export type CloseReason = "solved" | "no_reply" | "duplicate" | "out_of_scope";

export type RatingScore = "bad" | "okay" | "great";

export type AuthorType = "customer" | "assistant" | "agent" | "system";

export interface MessageAuthor {
  type: AuthorType;
  name: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  preview?: string;
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface TicketMessage {
  id: string;
  kind: "reply" | "note" | "event";
  audience: "all" | "team";
  author: MessageAuthor;
  body: string;
  at: number;
  attachments?: Attachment[];
  sources?: SourceLink[];
  confident?: boolean;
  handOver?: boolean;
}

export interface Requester {
  id: string;
  name: string;
  email: string;
  workspace: string;
  plan: string;
  avatar?: string;
}

export interface TicketRating {
  score: RatingScore;
  comment: string;
  at: number;
}

export interface Ticket {
  id: string;
  number: number;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  topic: string;
  requester: Requester;
  assigneeId: string | null;
  tags: string[];
  messages: TicketMessage[];
  summary: string;
  createdAt: number;
  updatedAt: number;
  handedOffAt: number | null;
  closedAt: number | null;
  closeReason: CloseReason | null;
  rating: TicketRating | null;
  unreadByCustomer: boolean;
  unreadByTeam: boolean;
}

export interface Topic {
  id: string;
  label: string;
}

export interface AnswerEntry {
  question: string;
  keywords: string[];
  hints: string[];
  answer: string;
  sources: SourceLink[];
  topic: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
}
