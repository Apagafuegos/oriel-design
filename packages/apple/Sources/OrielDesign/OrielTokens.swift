// Do not edit. Generated from tokens/ by Style Dictionary.
// Change the token sources, then run `pnpm tokens:build`.

import SwiftUI

/// Semantic colors of one mode.
public struct OrielColors: Sendable, Equatable {
    /// Window and page background.
    public let surfaceBase: Color
    /// Cards, dialogs, popovers and fields.
    public let surfaceRaised: Color
    /// Hovered rows, input wells and badges.
    public let surfaceSubtle: Color
    /// The current row or choice.
    public let surfaceSelected: Color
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
    /// Ground of the app icon. The same in every mode.
    public let brandAnchor: Color
    /// The two side panes of the logo on its ground.
    public let brandPane: Color
    /// The middle pane of the logo on its ground.
    public let brandLight: Color
    /// The navigation rail.
    public let railBase: Color
    /// The current place in the rail.
    public let railActive: Color
    /// Icon of the current place in the rail.
    public let railFg: Color
    /// Icons of the other places in the rail.
    public let railMuted: Color
}

extension OrielColors {
    /// Colors that follow the light or dark appearance of the view they are used in.
    public init(light: OrielColors, dark: OrielColors) {
        self.surfaceBase = Color(orielLight: light.surfaceBase, dark: dark.surfaceBase)
        self.surfaceRaised = Color(orielLight: light.surfaceRaised, dark: dark.surfaceRaised)
        self.surfaceSubtle = Color(orielLight: light.surfaceSubtle, dark: dark.surfaceSubtle)
        self.surfaceSelected = Color(orielLight: light.surfaceSelected, dark: dark.surfaceSelected)
        self.textDefault = Color(orielLight: light.textDefault, dark: dark.textDefault)
        self.textMuted = Color(orielLight: light.textMuted, dark: dark.textMuted)
        self.textBrand = Color(orielLight: light.textBrand, dark: dark.textBrand)
        self.actionPrimaryBg = Color(orielLight: light.actionPrimaryBg, dark: dark.actionPrimaryBg)
        self.actionPrimaryFg = Color(orielLight: light.actionPrimaryFg, dark: dark.actionPrimaryFg)
        self.actionPrimaryHover = Color(orielLight: light.actionPrimaryHover, dark: dark.actionPrimaryHover)
        self.actionPrimaryPressed = Color(orielLight: light.actionPrimaryPressed, dark: dark.actionPrimaryPressed)
        self.borderControl = Color(orielLight: light.borderControl, dark: dark.borderControl)
        self.borderDivider = Color(orielLight: light.borderDivider, dark: dark.borderDivider)
        self.statusDangerFg = Color(orielLight: light.statusDangerFg, dark: dark.statusDangerFg)
        self.statusWarningFg = Color(orielLight: light.statusWarningFg, dark: dark.statusWarningFg)
        self.focusIndicator = Color(orielLight: light.focusIndicator, dark: dark.focusIndicator)
        self.focusGlow = Color(orielLight: light.focusGlow, dark: dark.focusGlow)
        self.brandAnchor = Color(orielLight: light.brandAnchor, dark: dark.brandAnchor)
        self.brandPane = Color(orielLight: light.brandPane, dark: dark.brandPane)
        self.brandLight = Color(orielLight: light.brandLight, dark: dark.brandLight)
        self.railBase = Color(orielLight: light.railBase, dark: dark.railBase)
        self.railActive = Color(orielLight: light.railActive, dark: dark.railActive)
        self.railFg = Color(orielLight: light.railFg, dark: dark.railFg)
        self.railMuted = Color(orielLight: light.railMuted, dark: dark.railMuted)
    }
}

/// Durations and easings.
public struct OrielMotion: Sendable, Equatable {
    /// Hover, press and selection color changes.
    public let durationState: Duration
    /// Surfaces that fade, slide or scale in.
    public let durationEnter: Duration
    /// Surfaces that leave.
    public let durationExit: Duration
    /// Elements that change position or size.
    public let durationMove: Duration
    /// Movement that starts and ends on screen.
    public let easingStandard: OrielCubicBezier
    /// Decelerates into place.
    public let easingEnter: OrielCubicBezier
    /// Accelerates away.
    public let easingExit: OrielCubicBezier
}

/// Every design token.
public enum OrielTokens {
    /// Light mode.
    public static let light = OrielColors(
        surfaceBase: Color(orielRGBA: 0xF4F7F9FF),
        surfaceRaised: Color(orielRGBA: 0xFFFFFFFF),
        surfaceSubtle: Color(orielRGBA: 0xE6EDF1FF),
        surfaceSelected: Color(orielRGBA: 0xD3E4EDFF),
        textDefault: Color(orielRGBA: 0x0D2230FF),
        textMuted: Color(orielRGBA: 0x435865FF),
        textBrand: Color(orielRGBA: 0x1E4258FF),
        actionPrimaryBg: Color(orielRGBA: 0x1E4258FF),
        actionPrimaryFg: Color(orielRGBA: 0xFFFFFFFF),
        actionPrimaryHover: Color(orielRGBA: 0x163446FF),
        actionPrimaryPressed: Color(orielRGBA: 0x0F2634FF),
        borderControl: Color(orielRGBA: 0x5F7685FF),
        borderDivider: Color(orielRGBA: 0xD0DBE2FF),
        statusDangerFg: Color(orielRGBA: 0xA8261CFF),
        statusWarningFg: Color(orielRGBA: 0x844400FF),
        focusIndicator: Color(orielRGBA: 0x1E4258FF),
        focusGlow: Color(orielRGBA: 0x6FA3BD66),
        brandAnchor: Color(orielRGBA: 0x1E4258FF),
        brandPane: Color(orielRGBA: 0x8FBDD3FF),
        brandLight: Color(orielRGBA: 0xFFFFFFFF),
        railBase: Color(orielRGBA: 0x1E4258FF),
        railActive: Color(orielRGBA: 0x356079FF),
        railFg: Color(orielRGBA: 0xFFFFFFFF),
        railMuted: Color(orielRGBA: 0xC4DFECFF)
    )

    /// Dark mode.
    public static let dark = OrielColors(
        surfaceBase: Color(orielRGBA: 0x16232CFF),
        surfaceRaised: Color(orielRGBA: 0x1C2D38FF),
        surfaceSubtle: Color(orielRGBA: 0x223642FF),
        surfaceSelected: Color(orielRGBA: 0x2B4757FF),
        textDefault: Color(orielRGBA: 0xF4F7F9FF),
        textMuted: Color(orielRGBA: 0xA6BBC7FF),
        textBrand: Color(orielRGBA: 0xA9D0E3FF),
        actionPrimaryBg: Color(orielRGBA: 0xA9D0E3FF),
        actionPrimaryFg: Color(orielRGBA: 0x0D2230FF),
        actionPrimaryHover: Color(orielRGBA: 0xC4DFECFF),
        actionPrimaryPressed: Color(orielRGBA: 0x8FBDD3FF),
        borderControl: Color(orielRGBA: 0x839BA9FF),
        borderDivider: Color(orielRGBA: 0x35505FFF),
        statusDangerFg: Color(orielRGBA: 0xFF9F96FF),
        statusWarningFg: Color(orielRGBA: 0xF2B661FF),
        focusIndicator: Color(orielRGBA: 0xA9D0E3FF),
        focusGlow: Color(orielRGBA: 0x6FA3BD66),
        brandAnchor: Color(orielRGBA: 0x1E4258FF),
        brandPane: Color(orielRGBA: 0x8FBDD3FF),
        brandLight: Color(orielRGBA: 0xFFFFFFFF),
        railBase: Color(orielRGBA: 0x0E1920FF),
        railActive: Color(orielRGBA: 0x1E4258FF),
        railFg: Color(orielRGBA: 0xFFFFFFFF),
        railMuted: Color(orielRGBA: 0xB9CAD4FF)
    )

    /// High-contrast mode, on black surfaces.
    public static let highContrast = OrielColors(
        surfaceBase: Color(orielRGBA: 0x000000FF),
        surfaceRaised: Color(orielRGBA: 0x070D11FF),
        surfaceSubtle: Color(orielRGBA: 0x0E1920FF),
        surfaceSelected: Color(orielRGBA: 0x0F2634FF),
        textDefault: Color(orielRGBA: 0xFFFFFFFF),
        textMuted: Color(orielRGBA: 0xD0DBE2FF),
        textBrand: Color(orielRGBA: 0xC4DFECFF),
        actionPrimaryBg: Color(orielRGBA: 0xC4DFECFF),
        actionPrimaryFg: Color(orielRGBA: 0x000000FF),
        actionPrimaryHover: Color(orielRGBA: 0xEAF5FAFF),
        actionPrimaryPressed: Color(orielRGBA: 0xA9D0E3FF),
        borderControl: Color(orielRGBA: 0xB9CAD4FF),
        borderDivider: Color(orielRGBA: 0x839BA9FF),
        statusDangerFg: Color(orielRGBA: 0xFFB8B1FF),
        statusWarningFg: Color(orielRGBA: 0xFFCF8AFF),
        focusIndicator: Color(orielRGBA: 0xEAF5FAFF),
        focusGlow: Color(orielRGBA: 0x6FA3BD66),
        brandAnchor: Color(orielRGBA: 0x1E4258FF),
        brandPane: Color(orielRGBA: 0x8FBDD3FF),
        brandLight: Color(orielRGBA: 0xFFFFFFFF),
        railBase: Color(orielRGBA: 0x000000FF),
        railActive: Color(orielRGBA: 0x1E4258FF),
        railFg: Color(orielRGBA: 0xFFFFFFFF),
        railMuted: Color(orielRGBA: 0xD0DBE2FF)
    )

    /// Default motion.
    public static let motion = OrielMotion(
        durationState: Duration.milliseconds(80),
        durationEnter: Duration.milliseconds(160),
        durationExit: Duration.milliseconds(120),
        durationMove: Duration.milliseconds(200),
        easingStandard: OrielCubicBezier(x1: 0.2, y1: 0, x2: 0, y2: 1),
        easingEnter: OrielCubicBezier(x1: 0, y1: 0, x2: 0, y2: 1),
        easingExit: OrielCubicBezier(x1: 0.3, y1: 0, x2: 1, y2: 1)
    )

    /// Motion when the system asks to reduce it.
    public static let reducedMotion = OrielMotion(
        durationState: Duration.milliseconds(0),
        durationEnter: Duration.milliseconds(0),
        durationExit: Duration.milliseconds(0),
        durationMove: Duration.milliseconds(0),
        easingStandard: OrielCubicBezier(x1: 0, y1: 0, x2: 1, y2: 1),
        easingEnter: OrielCubicBezier(x1: 0, y1: 0, x2: 1, y2: 1),
        easingExit: OrielCubicBezier(x1: 0, y1: 0, x2: 1, y2: 1)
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
        public static let sm = CGFloat(5)
        /// Buttons and inputs.
        public static let md = CGFloat(8)
        /// Cards and menus.
        public static let lg = CGFloat(10)
        /// Dialogs and sheets.
        public static let xl = CGFloat(14)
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
        public static let none = OrielShadow(color: Color(orielRGBA: 0x07151D33), offsetX: CGFloat(0), offsetY: CGFloat(0), blur: CGFloat(0), spread: CGFloat(0))
        /// Raised cards and sticky headers.
        public static let low = OrielShadow(color: Color(orielRGBA: 0x07151D33), offsetX: CGFloat(0), offsetY: CGFloat(1), blur: CGFloat(2), spread: CGFloat(0))
        /// Menus and popovers.
        public static let medium = OrielShadow(color: Color(orielRGBA: 0x07151D33), offsetX: CGFloat(0), offsetY: CGFloat(4), blur: CGFloat(12), spread: CGFloat(0))
        /// Dialogs and the quick launcher.
        public static let high = OrielShadow(color: Color(orielRGBA: 0x07151D4D), offsetX: CGFloat(0), offsetY: CGFloat(12), blur: CGFloat(32), spread: CGFloat(0))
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
        public static let caption = OrielTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(13),
            fontWeight: Font.Weight.regular,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Field labels, buttons and tabs.
        public static let label = OrielTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(14),
            fontWeight: Font.Weight.medium,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Default text.
        public static let body = OrielTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(15),
            fontWeight: Font.Weight.regular,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Emphasized default text and item names.
        public static let bodyStrong = OrielTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(15),
            fontWeight: Font.Weight.semibold,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Section and dialog titles.
        public static let title = OrielTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(18),
            fontWeight: Font.Weight.semibold,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Screen headings.
        public static let heading = OrielTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(22),
            fontWeight: Font.Weight.semibold,
            lineHeight: CGFloat(1.35),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Onboarding and unlock headline.
        public static let display = OrielTextStyle(
            fontFamily: ["SF Pro", "Helvetica Neue"],
            fontSize: CGFloat(30),
            fontWeight: Font.Weight.bold,
            lineHeight: CGFloat(1.2),
            letterSpacing: CGFloat(0),
            fontFeatures: [:]
        )
        /// Secret values. Ligatures are off so every character stays distinct.
        public static let secret = OrielTextStyle(
            fontFamily: ["JetBrains Mono", "Menlo"],
            fontSize: CGFloat(15),
            fontWeight: Font.Weight.regular,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(0),
            fontFeatures: ["liga": 0, "clig": 0, "calt": 0]
        )
        /// One-time codes and secrets shown enlarged. Ligatures are off.
        public static let secretLarge = OrielTextStyle(
            fontFamily: ["JetBrains Mono", "Menlo"],
            fontSize: CGFloat(22),
            fontWeight: Font.Weight.medium,
            lineHeight: CGFloat(1.5),
            letterSpacing: CGFloat(1),
            fontFeatures: ["liga": 0, "clig": 0, "calt": 0]
        )
    }
}
