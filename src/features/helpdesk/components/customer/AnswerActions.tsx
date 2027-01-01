import { Button } from "@mantine/core";
import { Check, RotateCcw } from "lucide-react";
import { STILL_BROKEN } from "../../config/product";
import { markSolved, sendCustomerMessage } from "../../data/customerActions";
import classes from "./InChat.module.css";

export function AnswerActions({ ticketId }: { ticketId: string }) {
  return (
    <div className={classes.actions}>
      <Button leftSection={<Check size={16} />} onClick={() => markSolved(ticketId)}>
        That fixed it
      </Button>
      <Button
        variant="default"
        leftSection={<RotateCcw size={15} />}
        onClick={() => sendCustomerMessage(ticketId, STILL_BROKEN, [])}
      >
        {STILL_BROKEN}
      </Button>
    </div>
  );
}
