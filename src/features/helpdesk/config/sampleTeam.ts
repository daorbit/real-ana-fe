import type { TeamMember } from "../types";
import { presetAvatar } from "./avatars";

export const SAMPLE_TEAM: TeamMember[] = [
  { id: "meera", name: "Meera Shah", role: "Support", avatar: presetAvatar("notionists_casey") },
  { id: "rohan", name: "Rohan Iyer", role: "Support", avatar: presetAvatar("lorelei_leo") },
  { id: "tara", name: "Tara Singh", role: "Engineering", avatar: presetAvatar("lorelei_nova") },
];
