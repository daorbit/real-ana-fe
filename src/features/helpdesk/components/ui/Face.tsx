import { UserRound } from "lucide-react";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import classes from "./Face.module.css";

interface Props {
  src?: string;
  size?: number;
}

export function Face({ src, size = 34 }: Props) {
  return (
    <UserAvatar src={src} size={size} radius="xl" alt="" classNames={{ root: classes.root, placeholder: classes.placeholder }}>
      <UserRound size={Math.round(size * 0.5)} strokeWidth={1.8} aria-hidden />
    </UserAvatar>
  );
}
