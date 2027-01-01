import { createHighlightJsAdapter, plainTextAdapter, type CodeHighlightAdapter } from "@mantine/code-highlight";

export const highlightAdapter: CodeHighlightAdapter = {
  loadContext: () =>
    import("highlight.js/lib/common").then((m) => m.default).catch(() => null),
  getHighlighter: (hljs) =>
    hljs ? createHighlightJsAdapter(hljs).getHighlighter(null) : plainTextAdapter.getHighlighter(null),
};
