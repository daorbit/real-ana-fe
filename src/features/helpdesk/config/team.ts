import type { TeamMember } from "../types";
import { SAMPLE_TEAM } from "./sampleTeam";

export const TEAM: TeamMember[] = SAMPLE_TEAM;

export const CURRENT_AGENT: TeamMember = TEAM[0];

export const ASSIGNEE_OPTIONS = TEAM.map(({ id, name }) => ({
  value: id,
  label: id === CURRENT_AGENT.id ? `${name} (you)` : name,
}));

export function teamMember(id: string | null): TeamMember | null {
  return id ? TEAM.find((member) => member.id === id) ?? null : null;
}

export function teamMemberNamed(name: string): TeamMember | null {
  return TEAM.find((member) => member.name === name) ?? null;
}
