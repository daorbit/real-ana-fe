import { ActionIcon, Alert, Button, createTheme, Pagination, rem, ThemeIcon } from "@mantine/core";

const DROPDOWN_DEFAULTS = {
  checkIconPosition: "right" as const,
  maxDropdownHeight: 340,
  comboboxProps: {
    radius: "lg",
    shadow: "lg",
    offset: 6,
    transitionProps: { transition: "pop" as const, duration: 140 },
  },
};

const SOFT_HOVER = "color-mix(in srgb, var(--text) 7%, var(--surface-2))";

const DROPDOWN_CLASSES = {
  dropdown: "app-combobox-dropdown",
  option: "app-combobox-option",
  group: "app-combobox-group",
  groupLabel: "app-combobox-group-label",
};

export const theme = createTheme({
  primaryColor: "emerald",
  primaryShade: { light: 6, dark: 6 },
  black: "#1f2937",
  fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontFamilyMonospace: "ui-monospace, 'SF Mono', Menlo, monospace",
  headings: {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter Variable', 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    fontWeight: "600",
    sizes: {
      h1: { fontSize: rem(28), lineHeight: "1.25" },
      h2: { fontSize: rem(24), lineHeight: "1.25" },
      h3: { fontSize: rem(17), lineHeight: "1.4" },
    },
  },
  defaultRadius: "md",
  radius: { xs: rem(4), sm: rem(4), md: rem(8), lg: rem(12), xl: rem(20) },
  spacing: { xs: rem(8), sm: rem(12), md: rem(16), lg: rem(24), xl: rem(32) },
  fontSizes: { xs: rem(12), sm: rem(15), md: rem(17), lg: rem(20), xl: rem(24) },
  cursorType: "pointer",
  colors: {
    gray: [
      "#f8f8fa", "#f2f2f4", "#e9e9ed", "#dedee3", "#d2d2d7",
      "#9ca3af", "#6b7280", "#4b5563", "#374151", "#1f2937",
    ],
    emerald: [
      "#eef2ff", "#e0e7ff", "#c7d2fe", "#a5b4fc", "#818cf8",
      "#7275f4", "#6366f1", "#4f46e5", "#4338ca", "#312e81",
    ],
    dark: [
      "#d1d1d6", "#aeaeb2", "#8e8e93", "#636366", "#333336",
      "#222224", "#1a1a1c", "#121214", "#0b0b0c", "#000000",
    ],
  },
  shadows: {
    md: "var(--shadow)",
    lg: "var(--shadow-lg)",
  },
  components: {
 
    Loader: { defaultProps: { type: "oval" } },
    Alert: Alert.extend({
      defaultProps: { radius: "lg", variant: "light" },
      vars: () => ({
        root: {
          "--alert-bg": "var(--surface-2)",
          "--alert-bd": "1px solid var(--border)",
        },
      }),
    }),
 
    Badge: {
 
      vars: () => ({
        root: {
          "--badge-bg": "transparent",
          "--badge-bd": "none",
          "--badge-radius": "0",
        },
      }),
      styles: {
        root: {
          paddingInline: 0,
          textTransform: "none",
          fontWeight: 650,
 
          height: "auto",
          lineHeight: 1.35,
          letterSpacing: "0.01em",
          fontVariantNumeric: "tabular-nums",
        },
      },
    },
 
    Switch: {
      vars: (_theme: unknown, props: { color?: string }) => ({
        root: {
          "--switch-bg": "color-mix(in srgb, var(--text) 18%, transparent)",
          "--switch-bd": "1px solid transparent",
          "--switch-thumb-bg": "#ffffff",
          ...(props.color ? {} : { "--switch-color": "var(--accent)" }),
        },
      }),
    },
    Slider: {
      vars: (_theme: unknown, props: { color?: string }) => ({
        root: props.color ? {} : { "--slider-color": "var(--accent)" },
      }),
    },
    Checkbox: {
      vars: (_theme: unknown, props: { color?: string }) => ({
        root: {
          "--checkbox-bd": "1px solid var(--border)",
          "--checkbox-icon-color": "var(--accent-contrast)",
          ...(props.color ? {} : { "--checkbox-color": "var(--accent)" }),
        },
      }),
    },
    Radio: {
      vars: (_theme: unknown, props: { color?: string }) => ({
        root: {
          "--radio-bd": "1px solid var(--border)",
          "--radio-icon-color": "var(--accent-contrast)",
          ...(props.color ? {} : { "--radio-color": "var(--accent)" }),
        },
      }),
    },
 
    ThemeIcon: ThemeIcon.extend({
      vars: (_theme, props) =>
        props.variant === "filled"
          ? { root: { "--ti-color": "var(--accent-contrast)" } }
          : { root: {} },
    }),
    Modal: {
      defaultProps: {
        radius: "xl",
        centered: true,
        overlayProps: { backgroundOpacity: 0.4, blur: 6 },
        transitionProps: { transition: "pop", duration: 180 },
      },
    },
    PinInput: { defaultProps: { placeholder: "" } },
    Drawer: { defaultProps: { overlayProps: { backgroundOpacity: 0.4, blur: 6 } } },
    Menu: {
      defaultProps: {
        radius: "lg",
        shadow: "lg",
        transitionProps: { transition: "pop", duration: 140 },
      },
    },
    Popover: { defaultProps: { radius: "lg", shadow: "lg" } },
    Tooltip: { defaultProps: { radius: "sm", openDelay: 300 } },
    Card: { defaultProps: { radius: "md" } },
    Anchor: { defaultProps: { c: "var(--accent-text)" } },
    Button: Button.extend({
      defaultProps: { radius: "md" },
      classNames: { root: "app-button" },
      styles: { label: { fontWeight: 550, letterSpacing: "-0.01em" } },
      vars: (_theme, props) => {
        if (props.color && props.color !== "emerald") return { root: {} };
        if (props.variant === undefined || props.variant === "filled") {
          return {
            root: {
              "--button-bg": "var(--cta)",
              "--button-hover": "var(--cta-hover)",
              "--button-color": "var(--cta-fg)",
              "--button-hover-color": "var(--cta-fg)",
              "--button-bd": "var(--cta-bd)",
            },
          };
        }
        if (props.variant === "light") {
          return {
            root: {
              "--button-bg": "var(--surface-2)",
              "--button-hover": SOFT_HOVER,
              "--button-color": "var(--text)",
              "--button-hover-color": "var(--text)",
              "--button-bd": "1px solid var(--border)",
            },
          };
        }
        if (props.variant === "outline") {
          return {
            root: {
              "--button-bg": "var(--surface)",
              "--button-hover": "var(--accent-soft)",
              "--button-color": "var(--accent-text)",
              "--button-hover-color": "var(--accent-text)",
              "--button-bd": "1px solid var(--border)",
            },
          };
        }
        return { root: {} };
      },
    }),
    ActionIcon: ActionIcon.extend({
      vars: (_theme, props) => {
        if (props.color && props.color !== "emerald") return { root: {} };
        if (props.variant === undefined || props.variant === "filled") {
          return {
            root: {
              "--ai-bg": "var(--cta)",
              "--ai-hover": "var(--cta-hover)",
              "--ai-color": "var(--cta-fg)",
              "--ai-hover-color": "var(--cta-fg)",
              "--ai-bd": "var(--cta-bd)",
            },
          };
        }
        if (props.variant === "light") {
          return {
            root: {
              "--ai-bg": "var(--surface-2)",
              "--ai-hover": SOFT_HOVER,
              "--ai-color": "var(--text)",
              "--ai-hover-color": "var(--text)",
              "--ai-bd": "1px solid var(--border)",
            },
          };
        }
        return { root: {} };
      },
    }),
    Pagination: Pagination.extend({
      vars: (_theme, props) =>
        !props.color || props.color === "emerald"
          ? {
              root: {
                "--pagination-active-bg": "var(--cta)",
                "--pagination-active-color": "var(--cta-fg)",
              },
            }
          : { root: {} },
    }),
    Paper: { defaultProps: { radius: "md" } },
    Input: { defaultProps: { radius: 8 } },
    TextInput: { defaultProps: { radius: 8 } },
    PasswordInput: { defaultProps: { radius: 8 } },
    Select: { defaultProps: { radius: 8, ...DROPDOWN_DEFAULTS }, classNames: DROPDOWN_CLASSES },
    MultiSelect: { defaultProps: DROPDOWN_DEFAULTS, classNames: DROPDOWN_CLASSES },
    Autocomplete: { defaultProps: { comboboxProps: DROPDOWN_DEFAULTS.comboboxProps }, classNames: DROPDOWN_CLASSES },
    TagsInput: { defaultProps: { comboboxProps: DROPDOWN_DEFAULTS.comboboxProps }, classNames: DROPDOWN_CLASSES },
  },
});
