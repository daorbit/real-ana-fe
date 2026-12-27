import { useState } from "react";
import { BarChart3, Share2, Users } from "lucide-react";
import * as v from "@/shared/lib/validate";
import { BigField } from "./BigField";
import { SetupPanel } from "./SetupPanel";
import { StepFooter } from "./StepFooter";
import f from "./FormSteps.module.css";

const WHY = [
  { icon: BarChart3, term: "Everything in one place", gloss: "Analytics, forms, SEO and scheduling" },
  { icon: Users, term: "Scoped access", gloss: "Invite teammates to just this workspace" },
  { icon: Share2, term: "Switch any time", gloss: "Move between workspaces from the sidebar" },
];

const checkName = v.all(v.required("Workspace name"), v.maxLength("Workspace name", 60));

type Props = {
  initialName: string;
  initialDomain: string;
  saving: boolean;
  onSubmit: (name: string, domain: string) => void;
};

export function WorkspaceStep({ initialName, initialDomain, saving, onSubmit }: Props) {
  const [name, setName] = useState(initialName);
  const [domain, setDomain] = useState(initialDomain);
  const [nameError, setNameError] = useState<string | null>(null);
  const [domainError, setDomainError] = useState<string | null>(null);

  const submit = () => {
    if (saving) return;
    const badName = checkName(name);
    const badDomain = domain.trim() ? v.domain(domain) : null;
    setNameError(badName);
    setDomainError(badDomain);
    if (!badName && !badDomain) onSubmit(name.trim(), v.normalizeDomain(domain));
  };

  return (
    <SetupPanel
      title="Name your workspace"
      lede="A workspace holds your sites, forms and reports together. Usually your company, or one client."
      footer={<StepFooter onSubmit={submit} loading={saving} />}
    >
      <div className={f.bigFields}>
        <BigField
          id="onb-ws-name"
          label="Workspace name"
          placeholder="Acme Inc"
          hint="Usually your company or team. You can rename it later."
          error={nameError}
          value={name}
          autoComplete="organization"
          data-autofocus
          onValue={(value) => {
            setName(value);
            setNameError(null);
          }}
          onEnter={submit}
        />
        <BigField
          id="onb-ws-site"
          label="Website"
          placeholder="acme.com"
          hint="Leave it empty if you don't have one yet."
          error={domainError}
          value={domain}
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          onValue={(value) => {
            setDomain(value);
            setDomainError(null);
          }}
          onEnter={submit}
        />
      </div>

      <ul className={f.perks}>
        {WHY.map(({ icon: Icon, term, gloss }) => (
          <li key={term} className={f.perk}>
            <div className={f.perkIcon}>
              <Icon size={16} aria-hidden />
            </div>
            <div className={f.perkTerm}>{term}</div>
            <div className={f.perkGloss}>{gloss}</div>
          </li>
        ))}
      </ul>
    </SetupPanel>
  );
}
