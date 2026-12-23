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
    /** Cards, dialogs, popovers and fields. */
    readonly raised: HexColor;
    /** Hovered rows, input wells and badges. */
    readonly subtle: HexColor;
    /** The current row or choice. */
    readonly selected: HexColor;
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
    /** Ground of the app icon. The same in every mode. */
    readonly anchor: HexColor;
    /** The two side panes of the logo on its ground. */
    readonly pane: HexColor;
    /** The middle pane of the logo on its ground. */
    readonly light: HexColor;
  };
  readonly rail: {
    /** The navigation rail. */
    readonly base: HexColor;
    /** The current place in the rail. */
    readonly active: HexColor;
    /** Icon of the current place in the rail. */
    readonly fg: HexColor;
    /** Icons of the other places in the rail. */
    readonly muted: HexColor;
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
      base: "#f4f7f9",
      raised: "#ffffff",
      subtle: "#e6edf1",
      selected: "#d3e4ed",
    },
    text: {
      default: "#0d2230",
      muted: "#435865",
      brand: "#1e4258",
    },
    action: {
      primary: {
        bg: "#1e4258",
        fg: "#ffffff",
        hover: "#163446",
        pressed: "#0f2634",
      },
    },
    border: {
      control: "#5f7685",
      divider: "#d0dbe2",
    },
    status: {
      danger: {
        fg: "#a8261c",
      },
      warning: {
        fg: "#844400",
      },
    },
    focus: {
      indicator: "#1e4258",
      glow: "#6fa3bd66",
    },
    brand: {
      anchor: "#1e4258",
      pane: "#8fbdd3",
      light: "#ffffff",
    },
    rail: {
      base: "#1e4258",
      active: "#356079",
      fg: "#ffffff",
      muted: "#c4dfec",
    },
  },
  dark: {
    surface: {
      base: "#16232c",
      raised: "#1c2d38",
      subtle: "#223642",
      selected: "#2b4757",
    },
    text: {
      default: "#f4f7f9",
      muted: "#a6bbc7",
      brand: "#a9d0e3",
    },
    action: {
      primary: {
        bg: "#a9d0e3",
        fg: "#0d2230",
        hover: "#c4dfec",
        pressed: "#8fbdd3",
      },
    },
    border: {
      control: "#839ba9",
      divider: "#35505f",
    },
    status: {
      danger: {
        fg: "#ff9f96",
      },
      warning: {
        fg: "#f2b661",
      },
    },
    focus: {
      indicator: "#a9d0e3",
      glow: "#6fa3bd66",
    },
    brand: {
      anchor: "#1e4258",
      pane: "#8fbdd3",
      light: "#ffffff",
    },
    rail: {
      base: "#0e1920",
      active: "#1e4258",
      fg: "#ffffff",
      muted: "#b9cad4",
    },
  },
  highContrast: {
    surface: {
      base: "#000000",
      raised: "#070d11",
      subtle: "#0e1920",
      selected: "#0f2634",
    },
    text: {
      default: "#ffffff",
      muted: "#d0dbe2",
      brand: "#c4dfec",
    },
    action: {
      primary: {
        bg: "#c4dfec",
        fg: "#000000",
        hover: "#eaf5fa",
        pressed: "#a9d0e3",
      },
    },
    border: {
      control: "#b9cad4",
      divider: "#839ba9",
    },
    status: {
      danger: {
        fg: "#ffb8b1",
      },
      warning: {
        fg: "#ffcf8a",
      },
    },
    focus: {
      indicator: "#eaf5fa",
      glow: "#6fa3bd66",
    },
    brand: {
      anchor: "#1e4258",
      pane: "#8fbdd3",
      light: "#ffffff",
    },
    rail: {
      base: "#000000",
      active: "#1e4258",
      fg: "#ffffff",
      muted: "#d0dbe2",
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
  sm: "5px",
  md: "8px",
  lg: "10px",
  xl: "14px",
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
  none: "0px 0px 0px 0px #07151d33",
  low: "0px 1px 2px 0px #07151d33",
  medium: "0px 4px 12px 0px #07151d33",
  high: "0px 12px 32px 0px #07151d4d",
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
    fontFamily: "\"Albert Sans\", system-ui, sans-serif",
    fontSize: "13px",
    fontWeight: 400,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  label: {
    fontFamily: "\"Albert Sans\", system-ui, sans-serif",
    fontSize: "14px",
    fontWeight: 500,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  body: {
    fontFamily: "\"Albert Sans\", system-ui, sans-serif",
    fontSize: "15px",
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  bodyStrong: {
    fontFamily: "\"Albert Sans\", system-ui, sans-serif",
    fontSize: "15px",
    fontWeight: 600,
    lineHeight: 1.5,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  title: {
    fontFamily: "\"Albert Sans\", system-ui, sans-serif",
    fontSize: "18px",
    fontWeight: 600,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  heading: {
    fontFamily: "\"Albert Sans\", system-ui, sans-serif",
    fontSize: "22px",
    fontWeight: 600,
    lineHeight: 1.35,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  display: {
    fontFamily: "\"Albert Sans\", system-ui, sans-serif",
    fontSize: "30px",
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: "0px",
    fontFeatureSettings: "normal",
  },
  secret: {
    fontFamily: "\"JetBrains Mono\", ui-monospace, monospace",
    fontSize: "15px",
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: "0px",
    fontFeatureSettings: "\"liga\" 0, \"clig\" 0, \"calt\" 0",
  },
  secretLarge: {
    fontFamily: "\"JetBrains Mono\", ui-monospace, monospace",
    fontSize: "22px",
    fontWeight: 500,
    lineHeight: 1.5,
    letterSpacing: "1px",
    fontFeatureSettings: "\"liga\" 0, \"clig\" 0, \"calt\" 0",
  },
} as const satisfies Record<string, TextStyle>;
