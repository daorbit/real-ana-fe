import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/app/AppShell";
import { useTitle } from "@/shared/lib/useTitle";
import { HelpFrame } from "../components/customer/HelpFrame";
import { useHelpdeskAccess } from "../hooks/useHelpdeskAccess";
import { HELP_PATH } from "../lib/paths";
import { ChatPage } from "./customer/ChatPage";
import { NewConversationPage } from "./customer/NewConversationPage";

export default function HelpCentre() {
  useTitle("Help and support");
  const allowed = useHelpdeskAccess();

  if (!allowed) return <Navigate to="/app" replace />;

  return (
    <AppShell>
      <Routes>
        <Route element={<HelpFrame />}>
          <Route index element={<NewConversationPage />} />
          <Route path="tickets" element={<NewConversationPage />} />
          <Route path="tickets/:id" element={<ChatPage />} />
        </Route>
        <Route path="*" element={<Navigate to={HELP_PATH} replace />} />
      </Routes>
    </AppShell>
  );
}
