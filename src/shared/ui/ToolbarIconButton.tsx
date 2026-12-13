import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { ActionIcon, Tooltip } from "@mantine/core";
import type { LucideIcon } from "lucide-react";

type Props = Omit<ComponentPropsWithoutRef<"button">, "children"> & {
  icon: LucideIcon;
  label: string;
  loading?: boolean;
  pressed?: boolean;
  size?: "xs" | "sm";
};

export const ToolbarIconButton = forwardRef<HTMLButtonElement, Props>(function ToolbarIconButton(
  { icon: Icon, label, loading, pressed, size = "xs", ...rest },
  ref,
) {
  return (
    <Tooltip label={label} withArrow>
      <ActionIcon
        {...rest}
        ref={ref}
        variant="default"
        size={`input-${size}`}
        aria-label={label}
        aria-pressed={pressed}
        loading={loading}
      >
        <Icon size={size === "sm" ? 16 : 15} />
      </ActionIcon>
    </Tooltip>
  );
});
