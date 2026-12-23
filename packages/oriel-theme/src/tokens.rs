// Do not edit. Generated from tokens/ by Style Dictionary.
// Change the token sources, then run `pnpm tokens:build`.

use core::time::Duration;

use crate::{CubicBezier, Rgba8};

/// Semantic colors of one mode.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Theme {
    /// Window and page background.
    pub surface_base: Rgba8,
    /// Cards, dialogs, popovers and fields.
    pub surface_raised: Rgba8,
    /// Hovered rows, input wells and badges.
    pub surface_subtle: Rgba8,
    /// The current row or choice.
    pub surface_selected: Rgba8,
    /// Primary text and icons.
    pub text_default: Rgba8,
    /// Secondary text, placeholders and hints.
    pub text_muted: Rgba8,
    /// Links and brand-colored text or icons.
    pub text_brand: Rgba8,
    /// Primary button background.
    pub action_primary_bg: Rgba8,
    /// Text and icons on every primary button state.
    pub action_primary_fg: Rgba8,
    /// Primary button background while hovered.
    pub action_primary_hover: Rgba8,
    /// Primary button background while pressed.
    pub action_primary_pressed: Rgba8,
    /// Boundary of inputs, checkboxes and outlined buttons.
    pub border_control: Rgba8,
    /// Decorative separator between already distinct regions.
    pub border_divider: Rgba8,
    /// Errors and destructive-action text or icons.
    pub status_danger_fg: Rgba8,
    /// Warning text or icons.
    pub status_warning_fg: Rgba8,
    /// Solid focus ring. Carries the focus contrast requirement.
    pub focus_indicator: Rgba8,
    /// Translucent halo outside the focus ring. Never the only focus cue.
    pub focus_glow: Rgba8,
    /// Ground of the app icon. The same in every mode.
    pub brand_anchor: Rgba8,
    /// The two side panes of the logo on its ground.
    pub brand_pane: Rgba8,
    /// The middle pane of the logo on its ground.
    pub brand_light: Rgba8,
    /// The navigation rail.
    pub rail_base: Rgba8,
    /// The current place in the rail.
    pub rail_active: Rgba8,
    /// Icon of the current place in the rail.
    pub rail_fg: Rgba8,
    /// Icons of the other places in the rail.
    pub rail_muted: Rgba8,
}

/// Light mode.
pub const LIGHT: Theme = Theme {
    surface_base: Rgba8::new(0xf4, 0xf7, 0xf9, 0xff),
    surface_raised: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    surface_subtle: Rgba8::new(0xe6, 0xed, 0xf1, 0xff),
    surface_selected: Rgba8::new(0xd3, 0xe4, 0xed, 0xff),
    text_default: Rgba8::new(0x0d, 0x22, 0x30, 0xff),
    text_muted: Rgba8::new(0x43, 0x58, 0x65, 0xff),
    text_brand: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    action_primary_bg: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    action_primary_fg: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    action_primary_hover: Rgba8::new(0x16, 0x34, 0x46, 0xff),
    action_primary_pressed: Rgba8::new(0x0f, 0x26, 0x34, 0xff),
    border_control: Rgba8::new(0x5f, 0x76, 0x85, 0xff),
    border_divider: Rgba8::new(0xd0, 0xdb, 0xe2, 0xff),
    status_danger_fg: Rgba8::new(0xa8, 0x26, 0x1c, 0xff),
    status_warning_fg: Rgba8::new(0x84, 0x44, 0x00, 0xff),
    focus_indicator: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    focus_glow: Rgba8::new(0x6f, 0xa3, 0xbd, 0x66),
    brand_anchor: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    brand_pane: Rgba8::new(0x8f, 0xbd, 0xd3, 0xff),
    brand_light: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    rail_base: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    rail_active: Rgba8::new(0x35, 0x60, 0x79, 0xff),
    rail_fg: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    rail_muted: Rgba8::new(0xc4, 0xdf, 0xec, 0xff),
};

/// Dark mode.
pub const DARK: Theme = Theme {
    surface_base: Rgba8::new(0x16, 0x23, 0x2c, 0xff),
    surface_raised: Rgba8::new(0x1c, 0x2d, 0x38, 0xff),
    surface_subtle: Rgba8::new(0x22, 0x36, 0x42, 0xff),
    surface_selected: Rgba8::new(0x2b, 0x47, 0x57, 0xff),
    text_default: Rgba8::new(0xf4, 0xf7, 0xf9, 0xff),
    text_muted: Rgba8::new(0xa6, 0xbb, 0xc7, 0xff),
    text_brand: Rgba8::new(0xa9, 0xd0, 0xe3, 0xff),
    action_primary_bg: Rgba8::new(0xa9, 0xd0, 0xe3, 0xff),
    action_primary_fg: Rgba8::new(0x0d, 0x22, 0x30, 0xff),
    action_primary_hover: Rgba8::new(0xc4, 0xdf, 0xec, 0xff),
    action_primary_pressed: Rgba8::new(0x8f, 0xbd, 0xd3, 0xff),
    border_control: Rgba8::new(0x83, 0x9b, 0xa9, 0xff),
    border_divider: Rgba8::new(0x35, 0x50, 0x5f, 0xff),
    status_danger_fg: Rgba8::new(0xff, 0x9f, 0x96, 0xff),
    status_warning_fg: Rgba8::new(0xf2, 0xb6, 0x61, 0xff),
    focus_indicator: Rgba8::new(0xa9, 0xd0, 0xe3, 0xff),
    focus_glow: Rgba8::new(0x6f, 0xa3, 0xbd, 0x66),
    brand_anchor: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    brand_pane: Rgba8::new(0x8f, 0xbd, 0xd3, 0xff),
    brand_light: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    rail_base: Rgba8::new(0x0e, 0x19, 0x20, 0xff),
    rail_active: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    rail_fg: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    rail_muted: Rgba8::new(0xb9, 0xca, 0xd4, 0xff),
};

/// High-contrast mode, on black surfaces.
pub const HIGH_CONTRAST: Theme = Theme {
    surface_base: Rgba8::new(0x00, 0x00, 0x00, 0xff),
    surface_raised: Rgba8::new(0x07, 0x0d, 0x11, 0xff),
    surface_subtle: Rgba8::new(0x0e, 0x19, 0x20, 0xff),
    surface_selected: Rgba8::new(0x0f, 0x26, 0x34, 0xff),
    text_default: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    text_muted: Rgba8::new(0xd0, 0xdb, 0xe2, 0xff),
    text_brand: Rgba8::new(0xc4, 0xdf, 0xec, 0xff),
    action_primary_bg: Rgba8::new(0xc4, 0xdf, 0xec, 0xff),
    action_primary_fg: Rgba8::new(0x00, 0x00, 0x00, 0xff),
    action_primary_hover: Rgba8::new(0xea, 0xf5, 0xfa, 0xff),
    action_primary_pressed: Rgba8::new(0xa9, 0xd0, 0xe3, 0xff),
    border_control: Rgba8::new(0xb9, 0xca, 0xd4, 0xff),
    border_divider: Rgba8::new(0x83, 0x9b, 0xa9, 0xff),
    status_danger_fg: Rgba8::new(0xff, 0xb8, 0xb1, 0xff),
    status_warning_fg: Rgba8::new(0xff, 0xcf, 0x8a, 0xff),
    focus_indicator: Rgba8::new(0xea, 0xf5, 0xfa, 0xff),
    focus_glow: Rgba8::new(0x6f, 0xa3, 0xbd, 0x66),
    brand_anchor: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    brand_pane: Rgba8::new(0x8f, 0xbd, 0xd3, 0xff),
    brand_light: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    rail_base: Rgba8::new(0x00, 0x00, 0x00, 0xff),
    rail_active: Rgba8::new(0x1e, 0x42, 0x58, 0xff),
    rail_fg: Rgba8::new(0xff, 0xff, 0xff, 0xff),
    rail_muted: Rgba8::new(0xd0, 0xdb, 0xe2, 0xff),
};

/// Durations and easings.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Motion {
    /// Hover, press and selection color changes.
    pub duration_state: Duration,
    /// Surfaces that fade, slide or scale in.
    pub duration_enter: Duration,
    /// Surfaces that leave.
    pub duration_exit: Duration,
    /// Elements that change position or size.
    pub duration_move: Duration,
    /// Movement that starts and ends on screen.
    pub easing_standard: CubicBezier,
    /// Decelerates into place.
    pub easing_enter: CubicBezier,
    /// Accelerates away.
    pub easing_exit: CubicBezier,
}

/// Default motion.
pub const MOTION: Motion = Motion {
    duration_state: Duration::from_millis(80),
    duration_enter: Duration::from_millis(160),
    duration_exit: Duration::from_millis(120),
    duration_move: Duration::from_millis(200),
    easing_standard: CubicBezier::new(0.2, 0.0, 0.0, 1.0),
    easing_enter: CubicBezier::new(0.0, 0.0, 0.0, 1.0),
    easing_exit: CubicBezier::new(0.3, 0.0, 1.0, 1.0),
};

/// Motion when the system asks to reduce it.
pub const MOTION_REDUCED: Motion = Motion {
    duration_state: Duration::from_millis(0),
    duration_enter: Duration::from_millis(0),
    duration_exit: Duration::from_millis(0),
    duration_move: Duration::from_millis(0),
    easing_standard: CubicBezier::new(0.0, 0.0, 1.0, 1.0),
    easing_enter: CubicBezier::new(0.0, 0.0, 1.0, 1.0),
    easing_exit: CubicBezier::new(0.0, 0.0, 1.0, 1.0),
};

/// The `space` tokens.
pub mod space {
    use crate::Px;

    /// No space.
    pub const X0: Px = Px(0.0);
    /// 1 spacing unit of 4 px.
    pub const X1: Px = Px(4.0);
    /// 2 spacing units of 4 px.
    pub const X2: Px = Px(8.0);
    /// 3 spacing units of 4 px.
    pub const X3: Px = Px(12.0);
    /// 4 spacing units of 4 px.
    pub const X4: Px = Px(16.0);
    /// 5 spacing units of 4 px.
    pub const X5: Px = Px(20.0);
    /// 6 spacing units of 4 px.
    pub const X6: Px = Px(24.0);
    /// 8 spacing units of 4 px.
    pub const X8: Px = Px(32.0);
    /// 10 spacing units of 4 px.
    pub const X10: Px = Px(40.0);
    /// 12 spacing units of 4 px.
    pub const X12: Px = Px(48.0);
    /// 16 spacing units of 4 px.
    pub const X16: Px = Px(64.0);
}

/// The `radius` tokens.
pub mod radius {
    use crate::Px;

    /// Square corners.
    pub const NONE: Px = Px(0.0);
    /// Badges and checkboxes.
    pub const SM: Px = Px(5.0);
    /// Buttons and inputs.
    pub const MD: Px = Px(8.0);
    /// Cards and menus.
    pub const LG: Px = Px(10.0);
    /// Dialogs and sheets.
    pub const XL: Px = Px(14.0);
    /// Pills and circles.
    pub const FULL: Px = Px(9999.0);
}

/// The `stroke` tokens.
pub mod stroke {
    use crate::Px;

    /// Dividers and control borders.
    pub const THIN: Px = Px(1.0);
    /// Focus ring thickness.
    pub const FOCUS: Px = Px(2.0);
    /// Gap between a control and its focus ring.
    pub const FOCUS_OFFSET: Px = Px(2.0);
}

/// The `target` tokens.
pub mod target {
    use crate::Px;

    /// Minimum interactive target for pointer clients (WCAG 2.2, 2.5.8).
    pub const POINTER: Px = Px(24.0);
    /// Minimum touch target on Android.
    pub const TOUCH_ANDROID: Px = Px(48.0);
    /// Minimum touch target on Apple platforms.
    pub const TOUCH_APPLE: Px = Px(44.0);
}

/// The `elevation` tokens.
pub mod elevation {
    use crate::{Px, Rgba8, Shadow};

    /// Flat, no visible shadow.
    pub const NONE: Shadow = Shadow { color: Rgba8::new(0x07, 0x15, 0x1d, 0x33), offset_x: Px(0.0), offset_y: Px(0.0), blur: Px(0.0), spread: Px(0.0) };
    /// Raised cards and sticky headers.
    pub const LOW: Shadow = Shadow { color: Rgba8::new(0x07, 0x15, 0x1d, 0x33), offset_x: Px(0.0), offset_y: Px(1.0), blur: Px(2.0), spread: Px(0.0) };
    /// Menus and popovers.
    pub const MEDIUM: Shadow = Shadow { color: Rgba8::new(0x07, 0x15, 0x1d, 0x33), offset_x: Px(0.0), offset_y: Px(4.0), blur: Px(12.0), spread: Px(0.0) };
    /// Dialogs and the quick launcher.
    pub const HIGH: Shadow = Shadow { color: Rgba8::new(0x07, 0x15, 0x1d, 0x4d), offset_x: Px(0.0), offset_y: Px(12.0), blur: Px(32.0), spread: Px(0.0) };
}

/// The `layer` tokens.
pub mod layer {
    /// Normal content.
    pub const BASE: i32 = 0;
    /// Sticky headers and toolbars.
    pub const STICKY: i32 = 100;
    /// Menus, selects and popovers.
    pub const DROPDOWN: i32 = 200;
    /// Backdrop behind modal content.
    pub const SCRIM: i32 = 300;
    /// Modal dialogs and sheets.
    pub const DIALOG: i32 = 400;
    /// Transient notices.
    pub const TOAST: i32 = 500;
    /// Tooltips.
    pub const TOOLTIP: i32 = 600;
    /// Extension overlay on third-party pages, the largest z-index browsers accept.
    pub const PAGE_OVERLAY: i32 = 2147483647;
}

/// Text styles.
pub mod typography {
    use crate::{Px, TextStyle};

    /// Hints, timestamps and metadata.
    pub const CAPTION: TextStyle = TextStyle {
        font_family: &["Albert Sans", "system-ui", "sans-serif"],
        font_size: Px(13.0),
        font_weight: 400,
        line_height: 1.35,
        letter_spacing: Px(0.0),
        font_features: &[],
    };

    /// Field labels, buttons and tabs.
    pub const LABEL: TextStyle = TextStyle {
        font_family: &["Albert Sans", "system-ui", "sans-serif"],
        font_size: Px(14.0),
        font_weight: 500,
        line_height: 1.35,
        letter_spacing: Px(0.0),
        font_features: &[],
    };

    /// Default text.
    pub const BODY: TextStyle = TextStyle {
        font_family: &["Albert Sans", "system-ui", "sans-serif"],
        font_size: Px(15.0),
        font_weight: 400,
        line_height: 1.5,
        letter_spacing: Px(0.0),
        font_features: &[],
    };

    /// Emphasized default text and item names.
    pub const BODY_STRONG: TextStyle = TextStyle {
        font_family: &["Albert Sans", "system-ui", "sans-serif"],
        font_size: Px(15.0),
        font_weight: 600,
        line_height: 1.5,
        letter_spacing: Px(0.0),
        font_features: &[],
    };

    /// Section and dialog titles.
    pub const TITLE: TextStyle = TextStyle {
        font_family: &["Albert Sans", "system-ui", "sans-serif"],
        font_size: Px(18.0),
        font_weight: 600,
        line_height: 1.35,
        letter_spacing: Px(0.0),
        font_features: &[],
    };

    /// Screen headings.
    pub const HEADING: TextStyle = TextStyle {
        font_family: &["Albert Sans", "system-ui", "sans-serif"],
        font_size: Px(22.0),
        font_weight: 600,
        line_height: 1.35,
        letter_spacing: Px(0.0),
        font_features: &[],
    };

    /// Onboarding and unlock headline.
    pub const DISPLAY: TextStyle = TextStyle {
        font_family: &["Albert Sans", "system-ui", "sans-serif"],
        font_size: Px(30.0),
        font_weight: 700,
        line_height: 1.2,
        letter_spacing: Px(0.0),
        font_features: &[],
    };

    /// Secret values. Ligatures are off so every character stays distinct.
    pub const SECRET: TextStyle = TextStyle {
        font_family: &["JetBrains Mono", "ui-monospace", "monospace"],
        font_size: Px(15.0),
        font_weight: 400,
        line_height: 1.5,
        letter_spacing: Px(0.0),
        font_features: &[("liga", 0), ("clig", 0), ("calt", 0)],
    };

    /// One-time codes and secrets shown enlarged. Ligatures are off.
    pub const SECRET_LARGE: TextStyle = TextStyle {
        font_family: &["JetBrains Mono", "ui-monospace", "monospace"],
        font_size: Px(22.0),
        font_weight: 500,
        line_height: 1.5,
        letter_spacing: Px(1.0),
        font_features: &[("liga", 0), ("clig", 0), ("calt", 0)],
    };
}
