import { Navigate } from "react-router-dom";
import { DESK_PATH } from "@/features/helpdesk/lib/paths";

export default function SupportPanel() {
  return <Navigate to={DESK_PATH} replace />;
}
