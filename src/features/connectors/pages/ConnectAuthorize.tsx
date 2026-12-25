import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Button, Loader, Title, Text } from "@mantine/core";
import { Bot, TriangleAlert } from "lucide-react";
import { useAuth } from "@/features/auth/context";
import { AuthBrand } from "@/features/auth/components/AuthBrand";
import { useAuthorizationRequest } from "@/features/connectors/hooks/useAuthorizationRequest";
import { PermissionList } from "@/features/connectors/components/PermissionList";
import { WorkspaceSelect } from "@/features/connectors/components/WorkspaceSelect";
import { workspaceOptions } from "@/features/connectors/lib/workspaceOptions";
import { accessSummary } from "@/features/connectors/lib/scopeAccess";
import { assistantForApp } from "@/features/integrations/lib/aiAssistants";
import { rememberReturnPath } from "@/shared/lib/session";
import { useTitle } from "@/shared/lib/useTitle";
import classes from "./ConnectAuthorize.module.css";

const PENDING_KEY = "pendingInvite";

function setPending(path: string | null) {
  try {
    if (path) sessionStorage.setItem(PENDING_KEY, path);
    else sessionStorage.removeItem(PENDING_KEY);
  } catch {
    /* private mode */
  }
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="auth-split">
      <AuthBrand />
      <div className="auth-panel">
        <motion.div
          className={`auth-form ${classes.form}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

function Problem({ title, body }: { title: string; body: string }) {
  return (
    <div className={classes.problem}>
      <span className={classes.problemIcon}>
        <TriangleAlert size={22} />
      </span>
      <Title order={2}>{title}</Title>
      <Text mt={8}>{body}</Text>
      <Button component={Link} to="/app" variant="default" fullWidth mt={28}>
        Go to Quantalog
      </Button>
    </div>
  );
}

function ClientMark({ host, name }: { host: string; name: string }) {
  const assistant = assistantForApp({ assistant: null, clientHost: host, clientName: name });
  return (
    <span className={classes.mark}>
      {assistant ? <img src={assistant.logo} alt="" className={classes.markImage} /> : <Bot size={26} />}
    </span>
  );
}

export default function ConnectAuthorize() {
  useTitle("Connect an app");
  const { user, loading: authLoading, logout } = useAuth();
  const location = useLocation();
  const [params] = useSearchParams();
  const requestId = params.get("request") ?? "";
  const signedIn = Boolean(user) && !user?.demo && !user?.impersonating;

  const { request, loadError, loading, deciding, decide } = useAuthorizationRequest(requestId, signedIn);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const options = useMemo(() => (request ? workspaceOptions(request) : []), [request]);

  useEffect(() => {
    if (signedIn) setPending(null);
  }, [signedIn]);

  useEffect(() => {
    if (options.length && !workspaceId) setWorkspaceId(options[0].id);
  }, [options, workspaceId]);

  useEffect(() => {
    if (authLoading || user) return;
    const here = location.pathname + location.search;
    rememberReturnPath(here);
    setPending(here);
  }, [authLoading, user, location.pathname, location.search]);

  if (authLoading) {
    return (
      <Shell>
        <div className={classes.loading}>
          <Loader size="sm" />
        </div>
      </Shell>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (!requestId) return <Shell><Problem title="Nothing to connect" body="Start the connection again from Claude." /></Shell>;
  if (!signedIn) {
    return (
      <Shell>
        <Problem title="Use your own account" body="Apps can't be connected from the demo or a support session." />
      </Shell>
    );
  }
  if (loading) {
    return (
      <Shell>
        <div className={classes.loading}>
          <Loader size="sm" />
        </div>
      </Shell>
    );
  }
  if (loadError || !request) {
    return <Shell><Problem title="This link has expired" body={loadError ?? "Start the connection again from Claude."} /></Shell>;
  }
  if (request.workspaces.length === 0) {
    return <Shell><Problem title="No workspace yet" body="Create a workspace first, then connect again from Claude." /></Shell>;
  }

  const clientName = request.client.name;
  const busy = deciding !== null;

  return (
    <Shell>
      <div className={classes.marks} aria-hidden>
        <ClientMark host={request.client.redirectHost} name={request.client.name} />
        <span className={classes.dots}>
          <i />
          <i />
          <i />
        </span>
        <span className={classes.mark}>
          <img src="/brand-mark.png?v=2" alt="" className={classes.markImage} />
        </span>
      </div>

      <h1 className={classes.title}>Connect {clientName}</h1>
      <p className={classes.lead}>{accessSummary(request.scopes)}</p>

      <section className={classes.section}>
        <p className={classes.label}>Workspace</p>
        <WorkspaceSelect
          workspaces={options}
          value={workspaceId}
          disabled={busy}
          onChange={setWorkspaceId}
        />
      </section>

      <section className={classes.section}>
        <p className={classes.label}>{clientName} will be able to use</p>
        <PermissionList scopes={request.scopes} />
      </section>

      <div className={classes.actions}>
        <Button
          className="auth-submit"
          fullWidth
          loading={deciding === "approve"}
          disabled={!workspaceId || busy}
          onClick={() => workspaceId && decide("approve", workspaceId)}
        >
          Allow access
        </Button>
        <button type="button" className={classes.cancel} disabled={busy} onClick={() => decide("deny")}>
          {deciding === "deny" ? "Cancelling…" : "Cancel"}
        </button>
      </div>

      <p className={classes.meta}>
        {user.email} ·{" "}
        <button type="button" className={classes.switch} onClick={logout} disabled={busy}>
          Not you?
        </button>
      </p>
    </Shell>
  );
}
