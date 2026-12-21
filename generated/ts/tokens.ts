// Do not edit. Generated from tokens/ by Style Dictionary.
// Change the token sources, then run `pnpm tokens:build`.

export type HexColor = `#${string}`;
export type Px = `${number}px`;
export type Ms = `${number}ms`;
/** CSS easing function. */
export type Easing = `cubic-bezier(${string})`;

/** Text style whose properties can be assigned to an element's style as they are. */
export interface TextStyle {
  readonly fontFamily: string;
  readonly fontSize: Px;
  readonly fontWeight: number;
  readonly lineHeight: number;
  readonly letterSpacing: Px;
  readonly fontFeatureSettings: string;
}

export interface SemanticColors {
  readonly surface: {
    /** Window and page background. */
    readonly base: HexColor;
    /** Cards, dialogs, popovers and sidebars. */
    readonly raised: HexColor;
    /** Hovered or selected rows, input wells and badges. */
    readonly subtle: HexColor;
  };
  readonly text: {
    /** Primary text and icons. */
    readonly default: HexColor;
    /** Secondary text, placeholders and hints. */
    readonly muted: HexColor;
    /** Links and brand-colored text or icons. */
    readonly brand: HexColor;
  };
  readonly action: {
    readonly primary: {
      /** Primary button background. */
      readonly bg: HexColor;
      /** Text and icons on every primary button state. */
      readonly fg: HexColor;
      /** Primary button background while hovered. */
      readonly hover: HexColor;
      /** Primary button background while pressed. */
      readonly pressed: HexColor;
    };
  };
  readonly border: {
    /** Boundary of inputs, checkboxes and outlined buttons. */
    readonly control: HexColor;
    /** Decorative separator between already distinct regions. */
    readonly divider: HexColor;
  };
  readonly status: {
    readonly danger: {
      /** Errors and destructive-action text or icons. */
      readonly fg: HexColor;
    };
    readonly warning: {
      /** Warning text or icons. */
      readonly fg: HexColor;
    };
  };
  readonly focus: {
    /** Solid focus ring. Carries the focus contrast requirement. */
    readonly indicator: HexColor;
    /** Translucent halo outside the focus ring. Never the only focus cue. */
    readonly glow: HexColor;
  };
  readonly brand: {
    /** Logo and large decorative fills. Never a background for body text. */
    readonly anchor: HexColor;
  };
}

export interface ColorModes {
  readonly light: SemanticColors;
  readonly dark: SemanticColors;
  readonly highContrast: SemanticColors;
}

export const color: ColorModes = {
  light: {
    surface: {
      base: "#ffffff",
      raised: "#fafafa",
      subtle: "#f4f4f5",
    },
    text: {
      default: "#09090b",
      muted: "#52525b",
      brand: "#15803d",
    },
    action: {
      primary: {
        bg: "#15803d",
        fg: "#ffffff",
        hover: "#166534",
        pressed: "#14532d",
      },
    },
    border: {
      control: "#71717a",
      divider: "#e4e4e7",
    },
    status: {
      danger: {
        fg: "#b91c1c",
      },
      warning: {
        fg: "#b45309",
      },
    },
    focus: {
      indicator: "#15803d",
      glow: "#16a34a66",
    },
    brand: {
      anchor: "#16a34a",
    },
  },
  dark: {
    surface: {
      base: "#09090b",
      raised: "#18181b",
      subtle: "#27272a",
    },
    text: {
      default: "#fafafa",
      muted: "#a1a1aa",
      brand: "#22c55e",
    },
    action: {
      primary: {
        bg: "#22c55e",
        fg: "#052e16",
        hover: "#4ade80",
        pressed: "#16a34a",
      },
    },
    border: {
      control: "#71717a",
      divider: "#3f3f46",
    },
    status: {
      danger: {
        fg: "#f87171",
      },
      warning: {
        fg: "#fbbf24",
      },
    },
    focus: {
      indicator: "#22c55e",
      glow: "#16a34a66",
    },
    brand: {
      anchor: "#16a34a",
    },
  },
  highContrast: {
    surface: {
      base: "#000000",
      raised: "#09090b",
      subtle: "#18181b",
    },
    text: {
      default: "#ffffff",
      muted: "#d4d4d8",
      brand: "#4ade80",
    },
    action: {
      primary: {
        bg: "#4ade80",
        fg: "#000000",
        hover: "#86efac",
        pressed: "#22c55e",
      },
    },
    border: {
      control: "#d4d4d8",
      divider: "#71717a",
    },
    status: {
      danger: {
        fg: "#fca5a5",
      },
      warning: {
        fg: "#fcd34d",
      },
    },
    focus: {
      indicator: "#86efac",
      glow: "#16a34a66",
    },
    brand: {
      anchor: "#16a34a",
    },
  },
};

export interface Motion {
  readonly duration: {
    /** Hover, press and selection color changes. */
    readonly state: Ms;
    /** Surfaces that fade, slide or scale in. */
    readonly enter: Ms;
    /** Surfaces that leave. */
    readonly exit: Ms;
    /** Elements that change position or size. */
    readonly move: Ms;
  };
  readonly easing: {
    /** Movement that starts and ends on screen. */
    readonly standard: Easing;
    /** Decelerates into place. */
    readonly enter: Easing;
    /** Accelerates away. */
    readonly exit: Easing;
  };
}

export interface MotionVariants {
  readonly full: Motion;
  readonly reduced: Motion;
}

export const motion: MotionVariants = {
  full: {
    duration: {
      state: "80ms",
      enter: "160ms",
      exit: "120ms",
      move: "200ms",
    },
    easing: {
      standard: "cubic-bezier(0.2, 0, 0, 1)",
      enter: "cubic-bezier(0, 0, 0, 1)",
      exit: "cubic-bezier(0.3, 0, 1, 1)",
    },
  },
  reduced: {
    duration: {
      state: "0ms",
      enter: "0ms",
      exit: "0ms",
      move: "0ms",
    },
    easing: {
      standard: "cubic-bezier(0, 0, 1, 1)",
      enter: "cubic-bezier(0, 0, 1, 1)",
      exit: "cubic-bezier(0, 0, 1, 1)",
    },
  },
};

export const space = {
  x0: "0px",
  x1: "4px",
  x2: "8px",
  x3: "12px",
  x4: "16px",
  x5: "20px",
  x6: "24px",
  x8: "32px",
  x10: "40px",
  x12: "48px",
  x16: "64px",
} as const;

export const radius = {
  none: "0px",
  sm: "4px",
  md: "6px",
  lg: "8px",
  xl: "12px",
  full: "9999px",
} as const;

export const stroke = {
  thin: "1px",
  focus: "2px",
  focusOffset: "2px",
} as const;

export const target = {
  pointer: "24px",
  touchAndroid: "48px",
  touchApple: "44px",
} as const;

export const elevation = {
  none: "0px 0px 0px 0px #00000033",
  low: "0px 1px 2px 0px #00000033",
  medium: "0px 4px 12px 0px #00000033",
  high: "0px 12px 32px 0px #0000004d",
} as const;

export const layer = {
  base: 0,
  sticky: 100,
  dropdown: 200,
  scrim: 300,
  dialog: 400,
  toast: 500,
  tooltip: 600,
  pageOverlay: 2147483647,
} as const;

export const typography = {
  caption: {
    fontFamily: "\"Inter\", system-ui, sans-serif",
    fontSize: "12px",
    fontWeight: 400,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  label: {
    fontFamily: "\"Inter\", system-ui, sans-serif",
    fontSize: "13px",
    fontWeight: 500,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  body: {
    fontFamily: "\"Inter\", system-ui, sans-serif",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  bodyStrong: {
    fontFamily: "\"Inter\", system-ui, sans-serif",
    fontSize: "14px",
    fontWeight: 600,
    lineHeight: 1.5,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  title: {
    fontFamily: "\"Inter\", system-ui, sans-serif",
    fontSize: "16px",
    fontWeight: 600,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  heading: {
    fontFamily: "\"Inter\", system-ui, sans-serif",
    fontSize: "20px",
    fontWeight: 600,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  display: {
    fontFamily: "\"Inter\", system-ui, sans-serif",
    fontSize: "28px",
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  secret: {
    fontFamily: "\"JetBrains Mono\", ui-monospace, monospace",
    fontSize: "14px",
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: "0px",
    fontFeatureSettings: "\"liga\" 0, \"clig\" 0, \"calt\" 0",
  },
  secretLarge: {
    fontFamily: "\"JetBrains Mono\", ui-monospace, monospace",
    fontSize: "20px",
    fontWeight: 500,
    lineHeight: 1.5,
    letterSpacing: "1px",
    fontFeatureSettings: "\"liga\" 0, \"clig\" 0, \"calt\" 0",
  },
} as const satisfies Record<string, TextStyle>;
