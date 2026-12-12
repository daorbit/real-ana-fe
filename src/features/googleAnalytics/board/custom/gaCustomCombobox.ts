import classes from "@/features/googleAnalytics/board/custom/gaCustom.module.css";

export const GA_INPUT_CLASSES = { input: classes.input };

export const GA_SELECT_CLASSES = {
  input: classes.input,
  dropdown: classes.dropdown,
  groupLabel: classes.groupLabel,
  option: classes.option,
  empty: classes.empty,
};

export const GA_MULTI_CLASSES = { ...GA_SELECT_CLASSES, pill: classes.pill };

export const GA_COMBO_PROPS = { withinPortal: true, shadow: "none" } as const;
