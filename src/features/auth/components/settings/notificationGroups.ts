import type { NotificationPreference, NotificationType } from "@/shared/types";

export type NotificationGroupId = "account" | "billing" | "activity";

export interface NotificationGroup {
  id: NotificationGroupId;
  titleKey: string;
  title: string;
  types: NotificationType[];
}

export const NOTIFICATION_GROUPS: NotificationGroup[] = [
  {
    id: "account",
    titleKey: "activity.prefGroup.account",
    title: "Account & team",
    types: ["invite.received", "invite.accepted", "member.removed", "role.changed", "security.alert", "admin.message"],
  },
  {
    id: "billing",
    titleKey: "activity.prefGroup.billing",
    title: "Billing & usage",
    types: ["plan.ending", "payment.received", "payment.failed", "quota.exceeded", "referral.rewarded"],
  },
  {
    id: "activity",
    titleKey: "activity.prefGroup.activity",
    title: "Activity",
    types: [
      "report.ready",
      "seo.audit.done",
      "seo.rank.changed",
      "tracking.stopped",
      "alert.triggered",
      "social.post.failed",
      "lead.captured",
      "form.submission",
      "task.assigned",
      "insights.ready",
      "radar.opportunity",
    ],
  },
];

export function groupPreferences(items: NotificationPreference[]) {
  const known = new Set(NOTIFICATION_GROUPS.flatMap((g) => g.types));
  return NOTIFICATION_GROUPS.map((group) => ({
    group,
    items: items.filter(
      (item) => group.types.includes(item.type) || (group.id === "activity" && !known.has(item.type)),
    ),
  }));
}
