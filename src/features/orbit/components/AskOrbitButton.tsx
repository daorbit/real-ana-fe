import { ActionIcon, Button, Tooltip } from "@mantine/core";
import { useNavigate } from "react-router-dom";
import { useOrbitOptional } from "@/features/orbit/components/OrbitProvider";
import { OrbitMark } from "@/features/orbit/components/OrbitMark";
import classes from "@/features/orbit/components/askOrbitButton.module.css";

export function AskOrbitButton({
  question,
  label = "Ask Orbit",
  size = "compact-xs",
  iconOnly = false,
}: {
  question: string;
  label?: string;
  size?: "compact-xs" | "xs" | "sm";
  iconOnly?: boolean;
}) {
  const orbit = useOrbitOptional();
  const navigate = useNavigate();

  if (!orbit?.chat.available) return null;

  const { chat } = orbit;

  const ask = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate("/app/orbit");
    chat.send(question);
  };

  if (iconOnly) {
    return (
      <Tooltip label={label} withArrow position="left">
        <ActionIcon
          className={`no-print ${classes.icon}`}
          variant="subtle"
          size="sm"
          disabled={chat.thinking}
          onClick={ask}
          aria-label={label}
        >
          <OrbitMark size={14} />
        </ActionIcon>
      </Tooltip>
    );
  }

  return (
    <Tooltip label="Get step-by-step help with this" withArrow position="top">
      <Button
        className={`no-print ${classes.button}`}
        size={size}
        variant="default"
        leftSection={<OrbitMark size={14} />}
        disabled={chat.thinking}
        onClick={ask}
      >
        {label}
      </Button>
    </Tooltip>
  );
}
