import { Link } from "react-router-dom";
import { Button } from "@mantine/core";
import { RotateCw } from "lucide-react";

export function NoticeLink({ to, label }: { to: string; label: string }) {
  return (
    <Button component={Link} to={to} size="xs" variant="outline">
      {label}
    </Button>
  );
}

export function NoticeRetry({ onRetry, label = "Try again" }: { onRetry: () => void; label?: string }) {
  return (
    <Button size="xs" variant="outline" leftSection={<RotateCw size={13} />} onClick={onRetry}>
      {label}
    </Button>
  );
}
