import { lazy, Suspense, useState, type ComponentProps } from "react";
import type AvatarCropperType from "@/shared/ui/AvatarCropper";

const AvatarCropper = lazy(() => import("@/shared/ui/AvatarCropper"));

type Props = ComponentProps<typeof AvatarCropperType>;

export function LazyAvatarCropper(props: Props) {
  const [wanted, setWanted] = useState(false);
  if (props.file && !wanted) setWanted(true);
  if (!wanted) return null;

  return (
    <Suspense fallback={null}>
      <AvatarCropper {...props} />
    </Suspense>
  );
}
