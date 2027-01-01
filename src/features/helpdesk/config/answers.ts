import type { AnswerEntry } from "../types";

const DOCS = "https://quantalog.daorbit.in/docs";

export const QUANTALOG_ANSWERS: AnswerEntry[] = [
  {
    question: "My visitors aren't showing up",
    topic: "tracking",
    keywords: ["tracking", "tracker", "script", "pageview", "pageviews", "snippet"],
    hints: ["visitor", "visitors", "traffic", "zero", "install"],
    answer:
      "Let's check the script first.\n\n1. Open your website's page source and search for tracker.js. It should be inside the head of every page.\n2. Make sure data-site holds the site ID from your workspace.\n3. Open your site in a new tab, then look at Live in Quantalog.\n\nIf you passed your monthly event quota, new visits also stop being recorded. Your usage is on the Billing page.",
    sources: [
      { label: "Install the tracker", url: `${DOCS}/tracking` },
      { label: "Event quota", url: `${DOCS}/billing` },
    ],
  },
  {
    question: "How do I connect Google Analytics?",
    topic: "google",
    keywords: ["ga4"],
    hints: ["google", "analytics", "property", "connect", "viewer"],
    answer:
      "You connect it without a Google sign-in.\n\n1. Open Apps, pick Google Analytics and copy the email shown there.\n2. In GA4, open Admin, then Property access management, and add that email as a Viewer.\n3. Back in Quantalog, paste your property ID and press Check access.\n\nOnly a workspace admin can connect it, and the property must belong to a website in your workspace.",
    sources: [{ label: "Connecting Google Analytics", url: `${DOCS}/google-analytics` }],
  },
  {
    question: "Where is my receipt?",
    topic: "billing",
    keywords: ["receipt", "receipts"],
    hints: ["payment", "paid", "download", "bill", "plan"],
    answer:
      "Every receipt is emailed to you as a PDF when the payment clears. You can also download it any time: open Billing and scroll to Billing history, where each payment has a download button.\n\nThese are payment receipts, not GST tax invoices.",
    sources: [{ label: "Receipts", url: `${DOCS}/billing` }],
  },
  {
    question: "Change the logo or details on my invoices",
    topic: "invoicing",
    keywords: ["invoice", "invoices", "invoicing", "quotation", "quotations", "gstin"],
    hints: ["logo", "pdf", "company", "business", "address", "template", "colour", "color", "client", "wrong"],
    answer:
      "Your invoices and quotations use the business details saved for Invoicing.\n\n1. Open Apps and pick Invoicing.\n2. Check your business name, address and GSTIN, then the logo under Logo and style.\n3. Save, then open the invoice again and download a new PDF.\n\nA document that was already sent keeps the details it had, so send the new PDF to your client.",
    sources: [{ label: "Invoicing", url: `${DOCS}/quantalog-invoicing` }],
  },
  {
    question: "Does my plan renew on its own?",
    topic: "billing",
    keywords: ["renew", "renewal", "cancel", "subscription", "expire", "expired"],
    hints: ["plan", "upgrade"],
    answer:
      "No, nothing renews on its own and we don't store your card. Your plan simply ends on its date. To continue, buy the same plan again under Billing.\n\nWhen a plan ends, your data, sites and dashboards stay as they are.",
    sources: [{ label: "Plans and billing", url: `${DOCS}/billing` }],
  },
  {
    question: "How do I add my team?",
    topic: "account",
    keywords: ["team", "member", "members", "invite", "colleague"],
    hints: ["role", "access", "add", "people"],
    answer:
      "Open Settings, then Members, and press Invite someone. Enter their email, pick a role and send the invitation.\n\nEditors can add sites and manage goals, viewers can only look, and admins can also invite people. Only owners and admins can send invites.",
    sources: [{ label: "Workspace members", url: `${DOCS}/workspace-members` }],
  },
  {
    question: "How do I make a form?",
    topic: "forms",
    keywords: ["form", "forms"],
    hints: ["lead", "leads", "field", "embed", "response", "responses"],
    answer:
      "Open Lead capture in the sidebar and choose New form. Add fields from the left, or describe the form to Orbit and it drafts one for you. Then publish it and share the link, or embed it on your site.",
    sources: [{ label: "Lead capture", url: `${DOCS}/lead-capture` }],
  },
  {
    question: "How do I connect Search Console?",
    topic: "google",
    keywords: ["console", "gsc"],
    hints: ["search", "google", "connect", "clicks", "rankings"],
    answer:
      "Search Console connects the same way as Google Analytics, with no Google sign-in.\n\n1. Open Apps, pick Google Search Console and copy the email shown there.\n2. In Search Console, open Settings, then Users and permissions, and add that email with Full access.\n3. Back in Quantalog, pick your site and press Check access.\n\nYour clicks and searches show up on Home within a few minutes.",
    sources: [{ label: "Connecting Search Console", url: `${DOCS}/search-console` }],
  },
  {
    question: "Send leads to Google Sheets",
    topic: "forms",
    keywords: ["sheet", "sheets", "spreadsheet"],
    hints: ["google", "leads", "responses", "export"],
    answer:
      "You can send every new response to a sheet as it arrives.\n\n1. Open Apps and pick Google Sheets.\n2. Share your sheet with the email shown there as an Editor.\n3. Open your form, go to Connections and choose the sheet.\n\nNew responses are added as rows. Older ones can be exported from the Responses tab.",
    sources: [{ label: "Google Sheets", url: `${DOCS}/forms-google-sheets` }],
  },
];
