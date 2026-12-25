const HOST_NAMES: [RegExp, string][] = [
  [/^(mail\.google\.com|outlook\.(live|office|office365)\.com|mail\.yahoo\.com)$/, "Email"],
  [/(^|\.)google\.[a-z.]+$/, "Google"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)search\.yahoo\.com$/, "Yahoo"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, "Facebook"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "X"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"],
  [/(^|\.)(t\.me|telegram\.org)$/, "Telegram"],
  [/(^|\.)pinterest\.[a-z.]+$/, "Pinterest"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)quora\.com$/, "Quora"],
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
];

const SOURCE_NAMES: [RegExp, string][] = [
  [/^(google|googleads|adwords|gads)$/, "Google"],
  [/^(bing|microsoft|msads)$/, "Bing"],
  [/^(instagram|ig|insta)$/, "Instagram"],
  [/^(facebook|fb|meta|messenger)$/, "Facebook"],
  [/^(linkedin|li|lnkd)$/, "LinkedIn"],
  [/^(youtube|yt)$/, "YouTube"],
  [/^(twitter|x|tco)$/, "X"],
  [/^tiktok$/, "TikTok"],
  [/^(whatsapp|wa)$/, "WhatsApp"],
  [/^(telegram|tg)$/, "Telegram"],
  [/^pinterest$/, "Pinterest"],
  [/^reddit$/, "Reddit"],
  [/^quora$/, "Quora"],
  [/^(chatgpt|openai)$/, "ChatGPT"],
  [/^perplexity$/, "Perplexity"],
  [/^duckduckgo$/, "DuckDuckGo"],
  [/^yahoo$/, "Yahoo"],
  [/^(email|e-mail|newsletter|mailchimp|brevo|sendinblue|klaviyo)$/, "Email"],
  [/^sms$/, "SMS"],
  [/^(qr|qrcode|qr-code|qr_code)$/, "QR code"],
];

const PAID_MEDIUM = /^(cpc|ppc|paid|paid[-_ ]?social|paid[-_ ]?search|cpm|cpv|display|ads?|sponsored)$/i;

export function sourceName(source: string): string {
  const host = source.toLowerCase().replace(/^(www|l|m|lm)\./, "");
  const byHost = HOST_NAMES.find(([pattern]) => pattern.test(host));
  if (byHost) return byHost[1];
  const key = host.replace(/\.(com|in|org|net|co|ai|io)$/, "");
  const known = SOURCE_NAMES.find(([pattern]) => pattern.test(key));
  if (known) return known[1];
  return host.includes(".") ? host : source.charAt(0).toUpperCase() + source.slice(1, 40);
}

export function leadChannelOf(sourceMedium: string): string {
  const [rawSource = "", rawMedium = ""] = sourceMedium.split(" / ").map((part) => part.trim());
  if (!rawSource || rawSource === "(direct)") return "Direct";
  if (/^e-?mail$/i.test(rawMedium)) return "Email";
  const name = sourceName(rawSource);
  return PAID_MEDIUM.test(rawMedium) ? `${name} Ads` : name;
}

export function pagePathOf(landingPage: string): string {
  const path = landingPage.split(/[?#]/)[0].replace(/\/+$/, "");
  return path || "/";
}
