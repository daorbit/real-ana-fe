import { Button } from "@mantine/core";
import { OrbitMark } from "@/features/orbit/components/OrbitMark";
import { PRODUCT } from "../../../config/product";
import classes from "./Conversation.module.css";

export function DraftBar({ onUse }: { onUse: () => void }) {
  return (
    <div className={classes.draft}>
      <OrbitMark size={22} />
      <span className={classes.draftText}>{PRODUCT.assistantName} wrote a reply</span>
      <Button size="xs" variant="default" onClick={onUse}>
        Use it
      </Button>
    </div>
  );
}
