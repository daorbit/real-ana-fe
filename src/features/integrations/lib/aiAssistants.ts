export type AssistantId = "claude" | "chatgpt" | "claude-code" | "codex" | "gemini" | "cursor" | "vscode" | "windsurf";

export type AssistantGroup = "chat" | "developer";

export interface AssistantSetup {
  label: string;
  file: string;
  snippet: (url: string) => string;
}

export interface AssistantInfo {
  id: AssistantId;
  name: string;
  group: AssistantGroup;
  surface: string;
  logo: string;
  hosts: string[];
  nameHints: string[];
  description: string;
  connectorsUrl?: string;
  connectorsLabel?: string;
  installUrl?: (url: string) => string;
  installLabel?: string;
  setup?: AssistantSetup;
  steps: string[];
  note?: string;
}

const SERVER_NAME = "quantalog";

const mcpServersJson = (key: string, server: Record<string, string>) =>
  JSON.stringify({ [key]: { [SERVER_NAME]: server } }, null, 2);

export const AI_ASSISTANTS: AssistantInfo[] = [
  {
    id: "claude",
    name: "Claude",
    group: "chat",
    surface: "Web, desktop and mobile app",
    logo: "/apps/claude.svg",
    hosts: ["claude.ai", "claude.com"],
    nameHints: ["claude", "anthropic"],
    description: "Ask Claude about your forms, leads, bookings and traffic, and have it add or update tasks and notes. Works across all your workspaces.",
    connectorsUrl: "https://claude.ai/settings/connectors",
    connectorsLabel: "Open Claude",
    steps: [
      "In Claude, open Settings → Connectors.",
      "Choose Add custom connector, name it Quantalog and paste the URL above.",
      "Click Connect, sign in to Quantalog and choose All workspaces or one workspace.",
      "Ask Claude about your forms, leads, bookings or traffic, or ask it to add a task or note.",
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    group: "chat",
    surface: "Web and desktop app",
    logo: "/apps/openai-chatgpt.svg",
    hosts: ["chatgpt.com", "chat.openai.com"],
    nameHints: ["chatgpt", "openai"],
    description: "Ask ChatGPT about your forms, leads, bookings and traffic, and have it add or update tasks and notes. Works across all your workspaces.",
    connectorsUrl: "https://chatgpt.com/#settings/Connectors",
    connectorsLabel: "Open ChatGPT",
    steps: [
      "In ChatGPT, open Settings → Apps & Connectors → Advanced and turn on Developer mode.",
      "Back in Apps & Connectors, choose Create, name it Quantalog, paste the URL above and pick OAuth.",
      "Click Connect, sign in to Quantalog and choose All workspaces or one workspace.",
      "In a new chat, add Quantalog from the + menu and ask about your forms, leads or traffic.",
    ],
    note: "Custom connectors need a ChatGPT plan that includes developer mode, such as Plus, Pro, Business or Enterprise.",
  },
  {
    id: "claude-code",
    name: "Claude Code",
    group: "developer",
    surface: "Terminal",
    logo: "/apps/claude-code.svg",
    hosts: [],
    nameHints: ["claude code", "claude-code"],
    description: "Use your Quantalog workspaces from Claude Code in the terminal.",
    setup: {
      label: "Command",
      file: "Terminal",
      snippet: (url) => `claude mcp add --transport http ${SERVER_NAME} ${url}`,
    },
    steps: [
      "Run the command above in your terminal.",
      "Start Claude Code, type /mcp, pick quantalog and choose Authenticate.",
      "Sign in to Quantalog in the browser tab that opens and choose All workspaces or one workspace.",
    ],
  },
  {
    id: "codex",
    name: "Codex",
    group: "developer",
    surface: "Terminal",
    logo: "/apps/codex.svg",
    hosts: [],
    nameHints: ["codex"],
    description: "Use your Quantalog workspaces from the Codex CLI.",
    setup: {
      label: "Command",
      file: "Terminal",
      snippet: (url) => `codex mcp add ${SERVER_NAME} --url ${url}\ncodex mcp login ${SERVER_NAME}`,
    },
    steps: [
      "Run the two commands above in your terminal.",
      "Sign in to Quantalog in the browser tab that opens and choose All workspaces or one workspace.",
      "Start Codex and ask about your forms, leads or traffic.",
    ],
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    group: "developer",
    surface: "Terminal",
    logo: "/apps/gemini.svg",
    hosts: [],
    nameHints: ["gemini"],
    description: "Use your Quantalog workspaces from the Gemini CLI.",
    setup: {
      label: "Command",
      file: "Terminal",
      snippet: (url) => `gemini mcp add --transport http ${SERVER_NAME} ${url}`,
    },
    steps: [
      "Run the command above in your terminal.",
      "Start Gemini CLI and type /mcp auth quantalog.",
      "Sign in to Quantalog in the browser tab that opens and choose All workspaces or one workspace.",
    ],
  },
  {
    id: "cursor",
    name: "Cursor",
    group: "developer",
    surface: "Code editor",
    logo: "/apps/cursor.svg",
    hosts: [],
    nameHints: ["cursor"],
    description: "Use your Quantalog workspaces from Cursor's agent.",
    installUrl: (url) =>
      `cursor://anysphere.cursor-deeplink/mcp/install?name=${SERVER_NAME}&config=${btoa(JSON.stringify({ url }))}`,
    installLabel: "Add to Cursor",
    setup: {
      label: "Or add it by hand",
      file: "~/.cursor/mcp.json",
      snippet: (url) => mcpServersJson("mcpServers", { url }),
    },
    steps: [
      "Click Add to Cursor, or paste the config above into ~/.cursor/mcp.json.",
      "In Cursor, open Settings → MCP and click Connect next to quantalog.",
      "Sign in to Quantalog in the browser and choose All workspaces or one workspace.",
    ],
  },
  {
    id: "vscode",
    name: "VS Code",
    group: "developer",
    surface: "Code editor with GitHub Copilot",
    logo: "/apps/vscode.svg",
    hosts: ["vscode.dev", "insiders.vscode.dev"],
    nameHints: ["visual studio code", "vs code", "vscode"],
    description: "Use your Quantalog workspaces from GitHub Copilot's agent mode in VS Code.",
    installUrl: (url) => `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: SERVER_NAME, type: "http", url }))}`,
    installLabel: "Add to VS Code",
    setup: {
      label: "Or add it by hand",
      file: ".vscode/mcp.json",
      snippet: (url) => mcpServersJson("servers", { type: "http", url }),
    },
    steps: [
      "Click Add to VS Code, or paste the config above into .vscode/mcp.json.",
      "Start the quantalog server and choose Allow when VS Code asks to sign in.",
      "Sign in to Quantalog and approve access, then use it from Copilot Chat in agent mode.",
    ],
  },
  {
    id: "windsurf",
    name: "Windsurf",
    group: "developer",
    surface: "Code editor",
    logo: "/apps/windsurf.svg",
    hosts: [],
    nameHints: ["windsurf", "codeium"],
    description: "Use your Quantalog workspaces from Windsurf's Cascade.",
    setup: {
      label: "Config",
      file: "~/.codeium/windsurf/mcp_config.json",
      snippet: (url) => mcpServersJson("mcpServers", { serverUrl: url }),
    },
    steps: [
      "In Windsurf, open Cascade → MCP servers → View raw config and paste the config above.",
      "Refresh the MCP servers and choose Sign in next to quantalog.",
      "Sign in to Quantalog in the browser and choose All workspaces or one workspace.",
    ],
  },
];

export const CHAT_ASSISTANTS = AI_ASSISTANTS.filter((a) => a.group === "chat");

export const ASSISTANT_GROUPS: { id: AssistantGroup; label: string }[] = [
  { id: "chat", label: "Chat apps" },
  { id: "developer", label: "Developer tools" },
];

export const ASSISTANT_PROMPTS = [
  "Which of my forms got the most responses this month?",
  "Show my 10 newest leads from the contact form.",
  "How many bookings are coming up this week?",
  "How did my Google Analytics users and sessions change over the last 28 days?",
  "Which pages lost the most Google search clicks this month?",
  "Which Search Console queries are close to page one that I should improve?",
  "Summarise my website traffic for the last 7 days.",
  "What tasks are due this week, and which are assigned to me?",
  "Turn these meeting notes into tasks and save them as a note.",
];

export const ASSISTANT_CAN_DO = [
  "Every workspace you belong to, your role and tracked sites",
  "Forms, their questions and form analytics",
  "Form responses and the lead pipeline",
  "Booking counts and upcoming booked slots",
  "Website traffic summaries",
  "Google Analytics (GA4) reports and realtime users",
  "Search Console clicks, queries, pages and rankings",
  "Read, add and update tasks (editors and above)",
  "Read, add and update your personal notes",
];

export function assistantMcpUrl(baseUrl: string, assistant: AssistantId): string {
  return baseUrl ? `${baseUrl.replace(/\/+$/, "")}/${assistant}` : baseUrl;
}

export function assistantForHost(host: string): AssistantInfo | undefined {
  const bare = host.toLowerCase().replace(/:\d+$/, "");
  return AI_ASSISTANTS.find((a) => a.hosts.includes(bare));
}

const BY_HINT_LENGTH = AI_ASSISTANTS.flatMap((a) => a.nameHints.map((hint) => ({ hint, assistant: a }))).sort(
  (a, b) => b.hint.length - a.hint.length,
);

export function assistantForApp(app: {
  assistant: AssistantId | null;
  clientHost: string;
  clientName: string;
}): AssistantInfo | undefined {
  if (app.assistant) return AI_ASSISTANTS.find((a) => a.id === app.assistant);
  const byHost = assistantForHost(app.clientHost);
  if (byHost) return byHost;
  const name = app.clientName.toLowerCase();
  return BY_HINT_LENGTH.find(({ hint }) => name.includes(hint))?.assistant;
}
