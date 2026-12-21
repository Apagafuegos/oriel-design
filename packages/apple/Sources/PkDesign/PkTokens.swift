// Do not edit. Generated from tokens/ by Style Dictionary.
// Change the token sources, then run `pnpm tokens:build`.

import SwiftUI

/// Semantic colors of one mode.
public struct PkColors: Sendable, Equatable {
    /// Window and page background.
    public let surfaceBase: Color
    /// Cards, dialogs, popovers and sidebars.
    public let surfaceRaised: Color
    /// Hovered or selected rows, input wells and badges.
    public let surfaceSubtle: Color
    /// Primary text and icons.
    public let textDefault: Color
    /// Secondary text, placeholders and hints.
    public let textMuted: Color
    /// Links and brand-colored text or icons.
    public let textBrand: Color
    /// Primary button background.
    public let actionPrimaryBg: Color
    /// Text and icons on every primary button state.
    public let actionPrimaryFg: Color
    /// Primary button background while hovered.
    public let actionPrimaryHover: Color
    /// Primary button background while pressed.
    public let actionPrimaryPressed: Color
    /// Boundary of inputs, checkboxes and outlined buttons.
    public let borderControl: Color
    /// Decorative separator between already distinct regions.
    public let borderDivider: Color
    /// Errors and destructive-action text or icons.
    public let statusDangerFg: Color
    /// Warning text or icons.
    public let statusWarningFg: Color
    /// Solid focus ring. Carries the focus contrast requirement.
    public let focusIndicator: Color
    /// Translucent halo outside the focus ring. Never the only focus cue.
    public let focusGlow: Color
    /// Logo and large decorative fills. Never a background for body text.
    public let brandAnchor: Color
}

extension PkColors {
    /// Colors that follow the light or dark appearance of the view they are used in.
    public init(light: PkColors, dark: PkColors) {
        self.surfaceBase = Color(pkLight: light.surfaceBase, dark: dark.surfaceBase)
        self.surfaceRaised = Color(pkLight: light.surfaceRaised, dark: dark.surfaceRaised)
        self.surfaceSubtle = Color(pkLight: light.surfaceSubtle, dark: dark.surfaceSubtle)
        self.textDefault = Color(pkLight: light.textDefault, dark: dark.textDefault)
        self.textMuted = Color(pkLight: light.textMuted, dark: dark.textMuted)
        self.textBrand = Color(pkLight: light.textBrand, dark: dark.textBrand)
        self.actionPrimaryBg = Color(pkLight: light.actionPrimaryBg, dark: dark.actionPrimaryBg)
        self.actionPrimaryFg = Color(pkLight: light.actionPrimaryFg, dark: dark.actionPrimaryFg)
        self.actionPrimaryHover = Color(pkLight: light.actionPrimaryHover, dark: dark.actionPrimaryHover)
        self.actionPrimaryPressed = Color(pkLight: light.actionPrimaryPressed, dark: dark.actionPrimaryPressed)
        self.borderControl = Color(pkLight: light.borderControl, dark: dark.borderControl)
        self.borderDivider = Color(pkLight: light.borderDivider, dark: dark.borderDivider)
        self.statusDangerFg = Color(pkLight: light.statusDangerFg, dark: dark.statusDangerFg)
        self.statusWarningFg = Color(pkLight: light.statusWarningFg, dark: dark.statusWarningFg)
        self.focusIndicator = Color(pkLight: light.focusIndicator, dark: dark.focusIndicator)
        self.focusGlow = Color(pkLight: light.focusGlow, dark: dark.focusGlow)
        self.brandAnchor = Color(pkLight: light.brandAnchor, dark: dark.brandAnchor)
    }
}

/// Durations and easings.
public struct PkMotion: Sendable, Equatable {
    /// Hover, press and selection color changes.
    public let durationState: Duration
    /// Surfaces that fade, slide or scale in.
    public let durationEnter: Duration
    /// Surfaces that leave.
    public let durationExit: Duration
    /// Elements that change position or size.
    public let durationMove: Duration
    /// Movement that starts and ends on screen.
    public let easingStandard: PkCubicBezier
    /// Decelerates into place.
    public let easingEnter: PkCubicBezier
    /// Accelerates away.
    public let easingExit: PkCubicBezier
}

/// Every design token.
public enum PkTokens {
    /// Light mode.
    public static let light = PkColors(
        surfaceBase: Color(pkRGBA: 0xFFFFFFFF),
        surfaceRaised: Color(pkRGBA: 0xFAFAFAFF),
        surfaceSubtle: Color(pkRGBA: 0xF4F4F5FF),
        textDefault: Color(pkRGBA: 0x09090BFF),
        textMuted: Color(pkRGBA: 0x52525BFF),
        textBrand: Color(pkRGBA: 0x15803DFF),
        actionPrimaryBg: Color(pkRGBA: 0x15803DFF),
        actionPrimaryFg: Color(pkRGBA: 0xFFFFFFFF),
        actionPrimaryHover: Color(pkRGBA: 0x166534FF),
        actionPrimaryPressed: Color(pkRGBA: 0x14532DFF),
        borderControl: Color(pkRGBA: 0x71717AFF),
        borderDivider: Color(pkRGBA: 0xE4E4E7FF),
        statusDangerFg: Color(pkRGBA: 0xB91C1CFF),
        statusWarningFg: Color(pkRGBA: 0xB45309FF),
        focusIndicator: Color(pkRGBA: 0x15803DFF),
        focusGlow: Color(pkRGBA: 0x16A34A66),
        brandAnchor: Color(pkRGBA: 0x16A34AFF)
    )

    /// Dark mode.
    public static let dark = PkColors(
        surfaceBase: Color(pkRGBA: 0x09090BFF),
        surfaceRaised: Color(pkRGBA: 0x18181BFF),
        surfaceSubtle: Color(pkRGBA: 0x27272AFF),
        textDefault: Color(pkRGBA: 0xFAFAFAFF),
        textMuted: Color(pkRGBA: 0xA1A1AAFF),
        textBrand: Color(pkRGBA: 0x22C55EFF),
        actionPrimaryBg: Color(pkRGBA: 0x22C55EFF),
        actionPrimaryFg: Color(pkRGBA: 0x052E16FF),
        actionPrimaryHover: Color(pkRGBA: 0x4ADE80FF),
        actionPrimaryPressed: Color(pkRGBA: 0x16A34AFF),
        borderControl: Color(pkRGBA: 0x71717AFF),
        borderDivider: Color(pkRGBA: 0x3F3F46FF),
        statusDangerFg: Color(pkRGBA: 0xF87171FF),
        statusWarningFg: Color(pkRGBA: 0xFBBF24FF),
        focusIndicator: Color(pkRGBA: 0x22C55EFF),
        focusGlow: Color(pkRGBA: 0x16A34A66),
        brandAnchor: Color(pkRGBA: 0x16A34AFF)
    )

    /// High-contrast mode, on black surfaces.
    public static let highContrast = PkColors(
        surfaceBase: Color(pkRGBA: 0x000000FF),
        surfaceRaised: Color(pkRGBA: 0x09090BFF),
        surfaceSubtle: Color(pkRGBA: 0x18181BFF),
        textDefault: Color(pkRGBA: 0xFFFFFFFF),
        textMuted: Color(pkRGBA: 0xD4D4D8FF),
        textBrand: Color(pkRGBA: 0x4ADE80FF),
        actionPrimaryBg: Color(pkRGBA: 0x4ADE80FF),
        actionPrimaryFg: Color(pkRGBA: 0x000000FF),
        actionPrimaryHover: Color(pkRGBA: 0x86EFACFF),
        actionPrimaryPressed: Color(pkRGBA: 0x22C55EFF),
        borderControl: Color(pkRGBA: 0xD4D4D8FF),
        borderDivider: Color(pkRGBA: 0x71717AFF),
        statusDangerFg: Color(pkRGBA: 0xFCA5A5FF),
        statusWarningFg: Color(pkRGBA: 0xFCD34DFF),
        focusIndicator: Color(pkRGBA: 0x86EFACFF),
        focusGlow: Color(pkRGBA: 0x16A34A66),
        brandAnchor: Color(pkRGBA: 0x16A34AFF)
    )

    /// Default motion.
    public static let motion = PkMotion(
        durationState: Duration.milliseconds(80),
        durationEnter: Duration.milliseconds(160),
        durationExit: Duration.milliseconds(120),
        durationMove: Duration.milliseconds(200),
        easingStandard: PkCubicBezier(x1: 0.2, y1: 0, x2: 0, y2: 1),
        easingEnter: PkCubicBezier(x1: 0, y1: 0, x2: 0, y2: 1),
        easingExit: PkCubicBezier(x1: 0.3, y1: 0, x2: 1, y2: 1)
    )

    /// Motion when the system asks to reduce it.
    public static let reducedMotion = PkMotion(
        durationState: Duration.milliseconds(0),
        durationEnter: Duration.milliseconds(0),
        durationExit: Duration.milliseconds(0),
        durationMove: Duration.milliseconds(0),
        easingStandard: PkCubicBezier(x1: 0, y1: 0, x2: 1, y2: 1),
        easingEnter: PkCubicBezier(x1: 0, y1: 0, x2: 1, y2: 1),
        easingExit: PkCubicBezier(x1: 0, y1: 0, x2: 1, y2: 1)
    )

    /// The `space` tokens.
    public enum Space {
        /// No space.
        public static let x0 = CGFloat(0)
        /// 1 spacing unit of 4 px.
        public static let x1 = CGFloat(4)
        /// 2 spacing units of 4 px.
        public static let x2 = CGFloat(8)
        /// 3 spacing units of 4 px.
        public static let x3 = CGFloat(12)
        /// 4 spacing units of 4 px.
        public static let x4 = CGFloat(16)
        /// 5 spacing units of 4 px.
        public static let x5 = CGFloat(20)
        /// 6 spacing units of 4 px.
        public static let x6 = CGFloat(24)
        /// 8 spacing units of 4 px.
        public static let x8 = CGFloat(32)
        /// 10 spacing units of 4 px.
        public static let x10 = CGFloat(40)
        /// 12 spacing units of 4 px.
        public static let x12 = CGFloat(48)
        /// 16 spacing units of 4 px.
        public static let x16 = CGFloat(64)
    }

    /// The `radius` tokens.
    public enum Radius {
        /// Square corners.
        public static let none = CGFloat(0)
        /// Badges and checkboxes.
        public static let sm = CGFloat(4)
        /// Buttons and inputs.
        public static let md = CGFloat(6)
        /// Cards and menus.
        public static let lg = CGFloat(8)
        /// Dialogs and sheets.
        public static let xl = CGFloat(12)
        /// Pills and circles.
        public static let full = CGFloat(9999)
    }

    /// The `stroke` tokens.
    public enum Stroke {
        /// Dividers and control borders.
        public static let thin = CGFloat(1)
        /// Focus ring thickness.
        public static let focus = CGFloat(2)
        /// Gap between a control and its focus ring.
        public static let focusOffset = CGFloat(2)
    }

    /// The `target` tokens.
    public enum Target {
        /// Minimum interactive target for pointer clients (WCAG 2.2, 2.5.8).
        public static let pointer = CGFloat(24)
        /// Minimum touch target on Android.
        public static let touchAndroid = CGFloat(48)
        /// Minimum touch target on Apple platforms.
        public static let touchApple = CGFloat(44)
    }

    /// The `elevation` tokens.
    public enum Elevation {
        /// Flat, no visible shadow.
        public static let none = PkShadow(color: Color(pkRGBA: 0x00000033), offsetX: CGFloat(0), offsetY: CGFloat(0), blur: CGFloat(0), spread: CGFloat(0))
        /// Raised cards and sticky headers.
        public static let low = PkShadow(color: Color(pkRGBA: 0x00000033), offsetX: CGFloat(0), offsetY: CGFloat(1), blur: CGFloat(2), spread: CGFloat(0))
        /// Menus and popovers.
        public static let medium = PkShadow(color: Color(pkRGBA: 0x00000033), offsetX: CGFloat(0), offsetY: CGFloat(4), blur: CGFloat(12), spread: CGFloat(0))
        /// Dialogs and the quick launcher.
        public static let high = PkShadow(color: Color(pkRGBA: 0x0000004D), offsetX: CGFloat(0), offsetY: CGFloat(12), blur: CGFloat(32), spread: CGFloat(0))
    }

    /// The `layer` tokens.
    public enum Layer {
        /// Normal content.
        public static let base = 0
        /// Sticky headers and toolbars.
        public static let sticky = 100
        /// Menus, selects and popovers.
        public static let dropdown = 200
        /// Backdrop behind modal content.
        public static let scrim = 300
        /// Modal dialogs and sheets.
        public static let dialog = 400
        /// Transient notices.
        public static let toast = 500
        /// Tooltips.
        public static let tooltip = 600
        /// Extension overlay on third-party pages, the largest z-index browsers accept.
        public static let pageOverlay = 2147483647
    }

    /// The `typography` tokens.
    public enum Typography {
        /// Hints, timestamps and metadata.
        public static let caption = PkTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(12),
            fontWeight: Font.Weight.regular,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Field labels, buttons and tabs.
        public static let label = PkTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(13),
            fontWeight: Font.Weight.medium,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Default text.
        public static let body = PkTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(14),
            fontWeight: Font.Weight.regular,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Emphasized default text and item names.
        public static let bodyStrong = PkTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(14),
            fontWeight: Font.Weight.semibold,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Section and dialog titles.
        public static let title = PkTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(16),
            fontWeight: Font.Weight.semibold,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Screen headings.
        public static let heading = PkTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(20),
            fontWeight: Font.Weight.semibold,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Onboarding and unlock headline.
        public static let display = PkTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(28),
            fontWeight: Font.Weight.bold,
            lineHeight: CGFloat(1.2),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Secret values. Ligatures are off so every character stays distinct.
        public static let secret = PkTextStyle(
            fontFamily: ["JetBrains Mono", "Menlo"],
            fontSize: CGFloat(14),
            fontWeight: Font.Weight.regular,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(0),
            fontFeatures: ["liga": 0, "clig": 0, "calt": 0]
        )
        /// One-time codes and secrets shown enlarged. Ligatures are off.
        public static let secretLarge = PkTextStyle(
            fontFamily: ["JetBrains Mono", "Menlo"],
            fontSize: CGFloat(20),
            fontWeight: Font.Weight.medium,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(1),
            fontFeatures: ["liga": 0, "clig": 0, "calt": 0]
        )
    }
}
