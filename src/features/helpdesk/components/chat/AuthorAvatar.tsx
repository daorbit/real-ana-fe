import { OrbitMark } from "@/features/orbit/components/OrbitMark";
import { teamMemberNamed } from "../../config/team";
import type { MessageAuthor, Ticket } from "../../types";
import { Face } from "../ui/Face";

interface Props {
  author: MessageAuthor;
  ticket?: Ticket;
  size?: number;
}

export function AuthorAvatar({ author, ticket, size = 34 }: Props) {
  if (author.type === "assistant") return <OrbitMark size={size} />;
  const src = author.type === "customer" ? ticket?.requester.avatar : teamMemberNamed(author.name)?.avatar;
  return <Face src={src} size={size} />;
}
