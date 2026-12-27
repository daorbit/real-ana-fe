import {
  FRAMEWORK_GROUPS,
  frameworksInGroup,
  getFramework,
  type FrameworkGuide,
} from "@/features/workspace/frameworks";

export type FrameworkSection = { id: string; label: string; guides: FrameworkGuide[] };

const ALL: FrameworkSection[] = FRAMEWORK_GROUPS.map(({ id, label }) => ({
  id,
  label,
  guides: frameworksInGroup(id),
}));

const NO_MATCH: FrameworkSection[] = [
  { id: "no-match", label: "No match, use this instead", guides: [getFramework("other")] },
];

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");

export function searchFrameworks(search: string): FrameworkSection[] {
  const query = normalise(search);
  if (!query) return search.trim() ? NO_MATCH : ALL;

  const found = ALL.map((section) => ({
    ...section,
    guides: normalise(section.label).includes(query)
      ? section.guides
      : section.guides.filter((guide) => normalise(guide.label).includes(query)),
  })).filter((section) => section.guides.length > 0);

  return found.length > 0 ? found : NO_MATCH;
}
