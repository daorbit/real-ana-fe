import { ActionIcon, Tooltip, UnstyledButton } from "@mantine/core";
import { X } from "lucide-react";
import { compact } from "@/shared/lib";
import type { SearchTrackedKeyword } from "@/shared/types";
import { keywordChange } from "../../keywords";
import { pagePath } from "../../searchMetrics";
import { ChangeText, PositionChip } from "../SearchCells";
import { PositionSpark } from "./PositionSpark";
import classes from "./keywords.module.css";

export function TrackedKeywordRow({
  keyword,
  dailyDays,
  canEdit,
  onOpen,
  onRemove,
}: {
  keyword: SearchTrackedKeyword;
  dailyDays: number;
  canEdit: boolean;
  onOpen: (query: string) => void;
  onRemove: (query: string) => void;
}) {
  return (
    <UnstyledButton
      component="div"
      role="button"
      tabIndex={0}
      className={classes.row}
      onClick={() => onOpen(keyword.query)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target === e.currentTarget) onOpen(keyword.query);
      }}
    >
      <span className={classes.query} title={keyword.query}>
        {keyword.query}
      </span>
      <PositionChip position={keyword.position} />
      <ChangeText change={keywordChange(keyword)} />
      <PositionSpark
        points={keyword.daily.map((d) => d.position)}
        label={`Google position for ${keyword.query} over the last ${dailyDays} days`}
      />
      <span className={`${classes.num} ${classes.hideNarrow}`}>{compact(keyword.clicks)}</span>
      <span className={classes.page} title={keyword.page ?? undefined}>
        {keyword.page ? pagePath(keyword.page) : "Not ranking yet"}
      </span>
      {canEdit ? (
        <Tooltip label="Stop tracking" withArrow>
          <ActionIcon
            variant="subtle"
            color="gray"
            size="sm"
            aria-label={`Stop tracking ${keyword.query}`}
            onClick={(e) => {
              e.stopPropagation();
              onRemove(keyword.query);
            }}
          >
            <X size={15} />
          </ActionIcon>
        </Tooltip>
      ) : (
        <span />
      )}
    </UnstyledButton>
  );
}
