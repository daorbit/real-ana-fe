import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ActionIcon, Anchor } from "@mantine/core";
import { ChevronLeft } from "lucide-react";
import { Wordmark } from "@/shared/ui/Brand";
import { ProfileStep } from "@/features/auth/components/ProfileStep";
import { BillingStep } from "@/features/auth/components/onboarding/BillingStep";
import { Stepper, SetupRail } from "@/features/auth/components/onboarding/Stepper";
import { ReferralStepBody, ReferralStepFooter } from "@/features/auth/components/onboarding/ReferralStep";
import { WorkspaceStepBody, WorkspaceStepFooter } from "@/features/auth/components/onboarding/WorkspaceStep";
import { UseCaseStepBody, UseCaseStepFooter } from "@/features/auth/components/onboarding/UseCaseStep";
import { SiteStepBody, SiteStepFooter } from "@/features/auth/components/onboarding/SiteStep";
import { FrameworkStepBody, FrameworkStepFooter } from "@/features/auth/components/onboarding/FrameworkStep";
import { ReadyStepBody, ReadyStepFooter } from "@/features/auth/components/onboarding/ReadyStep";
import { useCreateWorkspaceMutation, useCreateSiteMutation, useGenerateOnboardingCopyMutation, useUpdateWorkspaceSetupMutation } from "@/app/store";
import { useWorkspace } from "@/features/workspace/context";
import { getFramework } from "@/features/workspace/frameworks";
import type { FrameworkId } from "@/features/workspace/frameworks";
import * as v from "@/shared/lib/validate";
import { notifyError } from "@/shared/lib/notify";
import { useAuth } from "@/features/auth/context";
import type { ReferralSource, Site, UseCaseId } from "@/shared/types";
import { WELCOME_PENDING_KEY } from "@/shared/ui/welcomePending";
import s from "@/features/auth/components/onboarding/Onboarding.module.css";
import { useTitle } from "@/shared/lib/useTitle";
import { useClaimPendingReferral } from "@/features/referrals/hooks/useClaimPendingReferral";

const STEPS = [
  {
    label: "Your details",
    hint: "Name, mobile and photo",
    title: "Tell us who you are",
    lede: "This is the name your teammates see on reports and comments.",
  },
  {
    label: "Workspace",
    hint: "Where your work lives",
    title: "Name your workspace",
    lede: "A workspace holds your sites, forms and reports together — usually your company, or one client.",
  },
  {
    label: "Use cases",
    hint: "What it's for",
    title: "What do you want Quantalog for?",
    lede: "We'll put those pages first and give you a short checklist to get going.",
  },
  {
    label: "Your site",
    hint: "What Quantalog watches",
    title: "Add your first site",
    lede: "The site Quantalog watches — its traffic, its SEO, and where your forms get embedded.",
  },
  {
    label: "Built with",
    hint: "For the install snippet",
    title: "What's it built with?",
    lede: "Only changes the install snippet you get next — pick the closest match.",
    wide: true,
    /** Taller than the viewport: it scrolls, so its footer sticks. */
    tall: true,
  },
  {
    label: "Install",
    hint: "One script tag",
    title: "You're ready",
    lede: "Add this to your site and the numbers start arriving.",
    wide: true,
  },
  {
    label: "About you",
    hint: "How you found us",
    title: "One last thing — how did you hear about us?",
    lede: "Pick everything that applies. It helps us know where to focus.",
  },
  {
    label: "Plan",
    hint: "Upgrade or stay free",
    title: "Pick a plan",
    lede: "Free works forever — upgrade now or later from Billing, whenever it's useful.",
  },
];

const WORKSPACE_STEP = 1;
const USE_CASE_STEP = 2;
const SITE_STEP = 3;
const FRAMEWORK_STEP = 4;
const INSTALL_STEP = 5;
const REFERRAL_STEP = 6;
const BILLING_STEP = 7;

const FIRST_SKIPPABLE_STEP = 1;

const SLUGS = [
  "details", "workspace", "use-case", "site", "framework", "install", "referral", "billing",
];


function furthestReachable(step: number, wsId: string | null, site: Site | null): number {

  if (step >= INSTALL_STEP && !site) return wsId ? FRAMEWORK_STEP : WORKSPACE_STEP;
  if (step >= WORKSPACE_STEP && !wsId) return WORKSPACE_STEP;
  return step;
}

/** What the flow keeps across a reload. Cleared once setup is finished. */
const PROGRESS_KEY = "quantalog_onboarding_progress";

type Progress = { wsId: string | null; site: Site | null };

function readProgress(): Progress {
  try {
    const raw = sessionStorage.getItem(PROGRESS_KEY);
    if (raw) return JSON.parse(raw) as Progress;
  } catch {
    // A malformed or unreadable entry is the same as no entry: the flow falls
    // back to a step whose data it does have.
  }
  return { wsId: null, site: null };
}

/**
 * The bar across the top of setup. On a phone it reads like an app's
 * navigation bar: a back chevron, the progress pills, and Skip — the wordmark
 * drops out to give the pills the room.
 */
function SetupBar({
  step,
  steps,
  onBack,
  onSkip,
}: {
  step: number;
  steps: typeof STEPS;
  onBack?: () => void;
  onSkip?: () => void;
}) {
  return (
    <header className={s.bar}>
      <div className={s.barStart}>
        {onBack ? (
          <ActionIcon
            className={s.barBack}
            variant="subtle"
            color="gray"
            size={40}
            radius="xl"
            onClick={onBack}
            aria-label="Back"
          >
            <ChevronLeft size={22} />
          </ActionIcon>
        ) : (
          <span className={s.barBack} aria-hidden="true" />
        )}
        <div className={s.barBrand}>
          <Wordmark />
        </div>
      </div>
      <Stepper step={step} steps={steps} />
      <div className={s.barEnd}>
        {onSkip && (
          <Anchor component="button" type="button" c="dimmed" size="sm" onClick={onSkip}>
            <span className={s.skipLong}>Skip for now</span>
            <span className={s.skipShort}>Skip</span>
          </Anchor>
        )}
      </div>
    </header>
  );
}

export default function Onboarding() {
  useTitle("Set up");
  useClaimPendingReferral();
  const nav = useNavigate();
  const { setActive, workspaces } = useWorkspace();
  const { updateProfile } = useAuth();
  const [params] = useSearchParams();


  const workspaceOnly = params.get("mode") === "workspace";

  // Seeded once: the flow owns its progress from here, and re-reading storage
  // on every render would fight the state it sets.
  const [restored] = useState(readProgress);


  const slugStep = SLUGS.indexOf(params.get("step") ?? "");
  const urlStep = slugStep >= 0 ? slugStep : workspaceOnly ? WORKSPACE_STEP : 0;

  const setStep = (next: number) => {
    const search = new URLSearchParams(params);
    search.set("step", SLUGS[next] ?? SLUGS[0]);
    nav({ search: search.toString() }, { replace: true });
  };
  const [createWorkspace, { isLoading: creatingWs }] = useCreateWorkspaceMutation();
  const [createSite, { isLoading: creatingSite }] = useCreateSiteMutation();
  const [generateOnboardingCopy] = useGenerateOnboardingCopyMutation();
  const [updateSetup, { isLoading: savingUseCases }] = useUpdateWorkspaceSetupMutation();
  const [useCases, setUseCases] = useState<UseCaseId[]>([]);

  const [referralSources, setReferralSources] = useState<ReferralSource[]>([]);

  const [wsName, setWsName] = useState("");
  const [wsId, setWsId] = useState<string | null>(restored.wsId);
  const [wsError, setWsError] = useState<string | null>(null);

  const [siteName, setSiteName] = useState("");
  const [domain, setDomain] = useState("");
  const [framework, setFramework] = useState<FrameworkId>("html");
  const [purpose, setPurpose] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [siteError, setSiteError] = useState<string | null>(null);
  const [domainError, setDomainError] = useState<string | null>(null);

  const [site, setSite] = useState<Site | null>(restored.site);
  const [aiCopy, setAiCopy] = useState<{ readyHeadline: string; readyDescription: string } | null>(null);

  const step = furthestReachable(urlStep, wsId, site);

  const guide = getFramework(framework);

  useEffect(() => {
    try {
      sessionStorage.setItem(PROGRESS_KEY, JSON.stringify({ wsId, site }));
    } catch {
      // Storage being unavailable costs a reload its place, nothing more.
    }
  }, [wsId, site]);


  useEffect(() => {
    if (params.get("step")) return;
    const search = new URLSearchParams(params);
    search.set("step", SLUGS[step] ?? SLUGS[0]);
    nav({ search: search.toString() }, { replace: true });
    // `params` is the dependency that matters; `step` is derived from it.
  }, [params, step, nav]);

  const clearProgress = () => {
    try {
      sessionStorage.removeItem(PROGRESS_KEY);
    } catch {
      // Nothing to do: the entry expires with the tab regardless.
    }
  };


  const skip = () => {
    localStorage.setItem("quantalog_onboarding_skipped", "1");
    if (wsId) localStorage.setItem(WELCOME_PENDING_KEY, "1");
    clearProgress();
    nav(workspaceOnly ? "/app/workspaces" : "/app");
  };

  /** Finished properly — the account has a workspace, so the guard passes. */
  const done = () => {
    localStorage.removeItem("quantalog_onboarding_skipped");
    // Shown every time this flow finishes, first signup or an existing
    // account adding another workspace — each is a "your workspace is ready"
    // moment worth the same landing.
    localStorage.setItem(WELCOME_PENDING_KEY, "1");
    clearProgress();
    nav(workspaceOnly ? "/app/workspaces" : "/app");
  };

  const submitReferral = async () => {
    try {
      if (referralSources.length) await updateProfile({ referralSources });
    } catch {
      // Not worth blocking setup over — the account still gets everything
      // else it needs regardless of whether this saved.
    }
    done();
  };

  const submitWorkspace = async () => {
    const err = v.all(
      v.required("Workspace name"),
      v.maxLength("Workspace name", 60),
    )(wsName);
    setWsError(err);
    if (err) return;

    try {
      const ws = await createWorkspace({ name: wsName.trim() }).unwrap();
      setWsId(ws._id);
      setActive(ws._id);
      setStep(USE_CASE_STEP);
    } catch (e) {
      notifyError(e, "Could not create the workspace.");
    }
  };

  const submitUseCases = async () => {
    if (wsId && useCases.length) {
      try {
        await updateSetup({ workspaceId: wsId, useCases }).unwrap();
      } catch (e) {
        notifyError(e, "Could not save your use cases.");
        return;
      }
    }
    setStep(SITE_STEP);
  };

  const submitSiteDetails = () => {
    const nErr = v.all(v.required("Site name"), v.maxLength("Site name", 60))(siteName);
    const dErr = v.domain(domain);
    setSiteError(nErr);
    setDomainError(dErr);
    if (nErr || dErr) return;
    setStep(FRAMEWORK_STEP);
  };

  const submitFramework = async () => {
    if (!wsId) return;

    try {
      const created = await createSite({
        workspaceId: wsId,
        name: siteName.trim(),
        domain: v.normalizeDomain(domain),
        framework,
        purpose: purpose.trim(),
        logoUrl: logoUrl || undefined,
      }).unwrap();
      setSite(created);
      setStep(INSTALL_STEP);

      // Best-effort: a tailored headline is a nicety, and the step is already
      // on screen and usable without it.
      if (purpose.trim()) {
        generateOnboardingCopy({
          workspaceId: wsId,
          siteName: siteName.trim(),
          domain: v.normalizeDomain(domain),
          framework,
          purpose: purpose.trim(),
        })
          .unwrap()
          .then(setAiCopy)
          .catch((e) => console.error("[onboarding-ai] copy generation failed:", e));
      }
    } catch (e) {
      notifyError(e, "Could not add the site.");
    }
  };


  /** Where the header's back chevron goes — the same place each step's own
   *  Back button does. Absent on the first screen of either path. */
  const afterInstall = workspaceOnly ? BILLING_STEP : REFERRAL_STEP;
  const beforeBilling = workspaceOnly ? INSTALL_STEP : REFERRAL_STEP;

  const PREV: Record<number, number | undefined> = {
    [WORKSPACE_STEP]: workspaceOnly ? undefined : 0,
    [USE_CASE_STEP]: WORKSPACE_STEP,
    [SITE_STEP]: USE_CASE_STEP,
    [FRAMEWORK_STEP]: SITE_STEP,
    [INSTALL_STEP]: FRAMEWORK_STEP,
    [REFERRAL_STEP]: INSTALL_STEP,
    [BILLING_STEP]: beforeBilling,
  };
  const prev = PREV[step];
  const goBack = prev === undefined ? undefined : () => setStep(prev);

  const displaySteps = workspaceOnly
    ? STEPS.filter((_, i) => i !== 0 && i !== REFERRAL_STEP)
    : STEPS.filter((_, i) => i !== BILLING_STEP);
  const displayStep = workspaceOnly
    ? STEPS.slice(0, step).filter((_, i) => i !== 0 && i !== REFERRAL_STEP).length
    : step;

  if (step === BILLING_STEP) {
    const wide = STEPS[step];
    return (
      <div className={`${s.shell} onb-form`}>
        <div className={s.wash} aria-hidden="true" />
        <SetupRail step={displayStep} steps={displaySteps} onSkip={skip} brand={<Wordmark />} />
        <div className={s.main}>
        <SetupBar step={displayStep} steps={displaySteps} onBack={goBack} onSkip={skip} />

        {/* These two steps are full-bleed — a theme picker beside a preview, a
            three-across pricing grid — so they cannot use the centred column
            the other steps put their heading in, and until now they simply had
            no heading at all. Every other screen in the flow says what it is
            asking; landing on a wall of plan cards with nothing above it was
            the one place that did not. */}
        {wide && (
          <div className={s.wideHead}>
            <h1 className={s.wideTitle}>{wide.title}</h1>
            <p className={s.wideLede}>{wide.lede}</p>
          </div>
        )}

        <BillingStep onBack={() => setStep(beforeBilling)} onDone={done} />
        </div>
      </div>
    );
  }

  const canSkip = step >= FIRST_SKIPPABLE_STEP && step < STEPS.length - 1;
  const current = STEPS[step];
  const wide = current?.wide;
  const tall = current?.tall;


  const footer =
    step === REFERRAL_STEP ? (
      <ReferralStepFooter
        onBack={() => setStep(INSTALL_STEP)}
        onSkip={submitReferral}
        onSubmit={submitReferral}
        selectedCount={referralSources.length}
      />
    ) : step === WORKSPACE_STEP ? (
      <WorkspaceStepFooter
        loading={creatingWs}
        onBack={workspaceOnly ? undefined : () => setStep(0)}
        onSubmit={submitWorkspace}
      />
    ) : step === USE_CASE_STEP ? (
      <UseCaseStepFooter
        loading={savingUseCases}
        selectedCount={useCases.length}
        onBack={() => setStep(WORKSPACE_STEP)}
        onSubmit={() => void submitUseCases()}
      />
    ) : step === SITE_STEP ? (
      <SiteStepFooter onBack={() => setStep(USE_CASE_STEP)} onSubmit={submitSiteDetails} />
    ) : step === FRAMEWORK_STEP ? (
      <FrameworkStepFooter loading={creatingSite} onBack={() => setStep(SITE_STEP)} onSubmit={submitFramework} />
    ) : step === INSTALL_STEP && site ? (
      <ReadyStepFooter
        onBack={() => setStep(FRAMEWORK_STEP)}
        onContinue={() => setStep(afterInstall)}
      />
    ) : null;

  return (
    <div className={`${s.shell} onb-form`}>
      <div className={s.wash} aria-hidden="true" />
      <SetupRail step={displayStep} steps={displaySteps} onSkip={canSkip ? skip : undefined} brand={<Wordmark />} />
      <div className={s.main}>
      <SetupBar
        step={displayStep}
        steps={displaySteps}
        onBack={goBack}
        onSkip={canSkip ? skip : undefined}
      />

      <main className={`${s.body} ${tall ? "" : s.bodyCentred}`}>
        <div className={`${s.column} ${wide ? s.columnWide : ""}`}>
          {current && (
            <div>
           
              <h1 className={s.title}>
                {step === INSTALL_STEP ? (aiCopy?.readyHeadline ?? current.title) : current.title}
              </h1>

              <p className={s.lede}>{current.lede}</p>
            </div>
          )}

          <div className={s.controls}>

            {step === 0 && (
              <ProfileStep onDone={() => (workspaces.length ? done() : setStep(WORKSPACE_STEP))} />
            )}

            {step === REFERRAL_STEP && (
              <ReferralStepBody selected={referralSources} onChange={setReferralSources} />
            )}

            {step === WORKSPACE_STEP && (
              <WorkspaceStepBody
                wsName={wsName}
                wsError={wsError}
                onChange={(val) => {
                  setWsName(val);
                  setWsError(null);
                }}
                onSubmit={submitWorkspace}
              />
            )}

            {step === USE_CASE_STEP && <UseCaseStepBody value={useCases} onChange={setUseCases} />}

            {step === SITE_STEP && (
              <SiteStepBody
                siteName={siteName}
                siteError={siteError}
                onSiteNameChange={(val) => {
                  setSiteName(val);
                  setSiteError(null);
                }}
                domain={domain}
                domainError={domainError}
                onDomainChange={(val) => {
                  setDomain(val);
                  setDomainError(null);
                }}
                purpose={purpose}
                onPurposeChange={setPurpose}
                logoUrl={logoUrl}
                onLogoChange={setLogoUrl}
              />
            )}

            {step === FRAMEWORK_STEP && (
              <FrameworkStepBody framework={framework} onFrameworkChange={setFramework} />
            )}

            {step === INSTALL_STEP && site && (
              <ReadyStepBody
                site={site}
                framework={framework}
                guide={guide}
                aiCopy={aiCopy}
                workspaceId={wsId}
              />
            )}
          </div>

          {footer && (
            <div className={tall ? s.footSticky : s.foot}>{footer}</div>
          )}
        </div>
      </main>
      </div>
    </div>
  );
}
