import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/app/AppShell";
import { useTitle } from "@/shared/lib/useTitle";
import { DeskLayout } from "../components/admin/DeskLayout";
import { useSupportDeskAccess } from "../hooks/useSupportDeskAccess";
import { DESK_PATH } from "../lib/paths";
import { BoardPage } from "./admin/BoardPage";
import { InboxPage } from "./admin/InboxPage";

export default function SupportDesk() {
  useTitle("Support tickets");
  const allowed = useSupportDeskAccess();

  if (!allowed) return <Navigate to="/app" replace />;

  return (
    <AppShell>
      <Routes>
        <Route element={<DeskLayout />}>
          <Route index element={<InboxPage />} />
          <Route path="tickets/:id" element={<InboxPage />} />
          <Route path="board" element={<BoardPage />} />
        </Route>
        <Route path="*" element={<Navigate to={DESK_PATH} replace />} />
      </Routes>
    </AppShell>
  );
}
