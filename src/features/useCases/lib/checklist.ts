import type { UseCaseId } from "@/shared/types";
import type { EnabledApps } from "@/features/workspace/useWorkspaceApps";
import { appsPath } from "@/features/integrations/lib/appsPath";

export type ChecklistContext = { installed: boolean; apps: EnabledApps };

export type ChecklistItem = {
  id: string;
  title: string;
  body: string;
  href: string;
  action: string;
  useCases: UseCaseId[] | "all";
  auto?: (ctx: ChecklistContext) => boolean;
};

const ITEMS: ChecklistItem[] = [
  {
    id: "install",
    title: "Install the tracking script",
    body: "Visits start arriving once the script is on your site.",
    href: "/app/workspaces",
    action: "Open",
    useCases: "all",
    auto: (ctx) => ctx.installed,
  },
  {
    id: "searchConsole",
    title: "Connect Google Search Console",
    body: "See the searches that bring people to your site.",
    href: "/app/search-visibility",
    action: "Connect",
    useCases: ["traffic", "seo", "agency"],
  },
  {
    id: "seoAudit",
    title: "Run an SEO audit",
    body: "Find broken links, missing titles and slow pages.",
    href: "/app/seo",
    action: "Audit",
    useCases: ["seo"],
  },
  {
    id: "competitor",
    title: "Add a competitor",
    body: "Compare their pages and rankings with yours.",
    href: "/app/compare",
    action: "Add",
    useCases: ["seo"],
  },
  {
    id: "goal",
    title: "Set a monthly goal",
    body: "Pick a target for visitors or signups and track your pace.",
    href: "/app/goals",
    action: "Set goal",
    useCases: ["traffic", "conversion"],
  },
  {
    id: "form",
    title: "Build your first form",
    body: "A contact, enquiry or application form you can embed anywhere.",
    href: "/app/lead-capture",
    action: "Build",
    useCases: ["leads", "email"],
  },
  {
    id: "funnel",
    title: "Build a funnel",
    body: "See the step where visitors drop off before they buy.",
    href: "/app/funnels",
    action: "Build",
    useCases: ["conversion"],
  },
  {
    id: "experiment",
    title: "Start an A/B test",
    body: "Try two versions of a page and keep the one that sells more.",
    href: "/app/experiments",
    action: "Start",
    useCases: ["conversion"],
  },
  {
    id: "socialConnect",
    title: "Connect Instagram or LinkedIn",
    body: "Post and schedule from the same workspace.",
    href: "/app/social",
    action: "Connect",
    useCases: ["social"],
  },
  {
    id: "socialPost",
    title: "Schedule your first post",
    body: "Pick a time and Quantalog publishes it for you.",
    href: "/app/social",
    action: "Schedule",
    useCases: ["social"],
  },
  {
    id: "reviewsApp",
    title: "Turn on Reviews",
    body: "Bring your Google reviews into Quantalog.",
    href: appsPath("quantalog-reviews"),
    action: "Open",
    useCases: ["reviews"],
    auto: (ctx) => ctx.apps.reviews,
  },
  {
    id: "reviewsConnect",
    title: "Connect your Google Business Profile",
    body: "New reviews show up here so you can reply.",
    href: "/app/reviews",
    action: "Connect",
    useCases: ["reviews"],
  },
  {
    id: "campaignsApp",
    title: "Turn on Campaigns",
    body: "Email the leads your forms collect.",
    href: appsPath("quantalog-campaigns"),
    action: "Open",
    useCases: ["email"],
    auto: (ctx) => ctx.apps.campaigns,
  },
  {
    id: "campaign",
    title: "Send your first campaign",
    body: "Write it once and send it to a list of leads.",
    href: "/app/campaigns",
    action: "Write",
    useCases: ["email"],
  },
  {
    id: "booking",
    title: "Let people book a call",
    body: "Add a booking field so visitors pick a time from your Google Calendar.",
    href: "/app/lead-capture",
    action: "Open",
    useCases: ["leads"],
  },
  {
    id: "leadAlerts",
    title: "Get new leads on Telegram or WhatsApp",
    body: "Hear about every new response on your phone.",
    href: appsPath("telegram"),
    action: "Connect",
    useCases: ["leads"],
  },
  {
    id: "invoicing",
    title: "Turn on Invoicing",
    body: "Quotations and GST invoices in the same workspace as your leads.",
    href: appsPath("quantalog-invoicing"),
    action: "Open",
    useCases: ["invoices"],
    auto: (ctx) => ctx.apps.invoicing,
  },
  {
    id: "quote",
    title: "Send your first quotation",
    body: "When the client accepts, it becomes an invoice in one click.",
    href: "/app/invoices",
    action: "Create",
    useCases: ["invoices"],
  },
  {
    id: "formPayments",
    title: "Take payments on a form",
    body: "Connect Razorpay so paid responses land in your own account.",
    href: appsPath("razorpay"),
    action: "Connect",
    useCases: ["invoices"],
  },
  {
    id: "report",
    title: "Schedule a client report",
    body: "Send the numbers to your client every week or month.",
    href: "/app/reports",
    action: "Schedule",
    useCases: ["agency"],
  },
  {
    id: "seoShare",
    title: "Run an SEO audit to share",
    body: "Every audit gets a link your client can open without an account.",
    href: "/app/seo",
    action: "Audit",
    useCases: ["agency"],
  },
  {
    id: "teammate",
    title: "Invite a teammate or client",
    body: "Give them their own login with the access they need.",
    href: "/app/members",
    action: "Invite",
    useCases: ["agency", "team"],
  },
  {
    id: "tasksApp",
    title: "Turn on Tasks",
    body: "A shared board for everything your team is working on.",
    href: appsPath("quantalog-tasks"),
    action: "Open",
    useCases: ["team"],
    auto: (ctx) => ctx.apps.tasks,
  },
  {
    id: "task",
    title: "Add your first task",
    body: "Give it an owner and a due date.",
    href: "/app/tasks",
    action: "Add",
    useCases: ["team"],
  },
];

export function checklistFor(useCases: UseCaseId[]): ChecklistItem[] {
  return ITEMS.filter((item) => item.useCases === "all" || item.useCases.some((u) => useCases.includes(u)));
}

export function isItemDone(item: ChecklistItem, done: string[], ctx: ChecklistContext): boolean {
  return item.auto ? item.auto(ctx) : done.includes(item.id);
}
