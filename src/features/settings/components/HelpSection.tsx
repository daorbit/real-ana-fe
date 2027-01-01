import { useState } from "react";
import { BookOpen, CalendarClock, FileText, Lightbulb, MessageCircle, ScrollText, ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DemoCallModal } from "@/app/shell/DemoCallModal";
import { MenuVersion } from "@/app/shell/MenuVersion";
import { RequestFeatureModal } from "@/app/shell/RequestFeatureModal";
import { SettingsStack } from "@/features/auth/components/settings/SettingsCard";
import { SettingsLinkRow } from "@/features/auth/components/settings/SettingsLinkRow";
import { SettingsRows } from "@/features/auth/components/settings/SettingsRow";
import { useHelpdeskAccess } from "@/features/helpdesk/hooks/useHelpdeskAccess";
import { HELP_PATH } from "@/features/helpdesk/lib/paths";
import { CONTACT_URL, LEGAL_URLS } from "@/shared/lib/docsSlugs";

const LEGAL = [
  { key: "legal.terms", label: "Terms of Service", href: LEGAL_URLS.terms, icon: FileText },
  { key: "legal.privacy", label: "Privacy Policy", href: LEGAL_URLS.privacy, icon: ShieldCheck },
  { key: "legal.dpa", label: "Data Processing Addendum", href: LEGAL_URLS.dpa, icon: ScrollText },
];

export function HelpSection() {
  const { t } = useTranslation();
  const supportLink = useHelpdeskAccess() ? { to: HELP_PATH } : { href: CONTACT_URL };
  const [callOpen, setCallOpen] = useState(false);
  const [featureOpen, setFeatureOpen] = useState(false);

  return (
    <SettingsStack>
      <SettingsRows>
        <SettingsLinkRow
          icon={CalendarClock}
          label={t("nav.demoCallTitle", "Book a 1:1 demo call")}
          hint={t("nav.demoCallSub", "We’ll set up Quantalog with you")}
          onClick={() => setCallOpen(true)}
        />
        <SettingsLinkRow icon={MessageCircle} label={t("nav.contactSupport", "Contact support")} {...supportLink} />
        <SettingsLinkRow
          icon={Lightbulb}
          label={t("nav.requestFeature", "Request a feature")}
          onClick={() => setFeatureOpen(true)}
        />
        <SettingsLinkRow icon={BookOpen} label={t("nav.whyQuantalog", "Why Quantalog")} to="/app/why-quantalog" />
      </SettingsRows>

      <SettingsRows title={t("nav.legal", "Legal")}>
        {LEGAL.map(({ key, label, href, icon }) => (
          <SettingsLinkRow key={key} icon={icon} label={t(key, label)} href={href} />
        ))}
      </SettingsRows>

      <MenuVersion />

      <DemoCallModal opened={callOpen} onClose={() => setCallOpen(false)} />
      <RequestFeatureModal opened={featureOpen} onClose={() => setFeatureOpen(false)} />
    </SettingsStack>
  );
}
