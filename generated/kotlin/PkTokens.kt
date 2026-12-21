// Do not edit. Generated from tokens/ by Style Dictionary.
// Change the token sources, then run `pnpm tokens:build`.

package com.pk.design

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds

/** Semantic colors of one mode. */
public data class PkColors(
    /** Window and page background. */
    val surfaceBase: Color,
    /** Cards, dialogs, popovers and sidebars. */
    val surfaceRaised: Color,
    /** Hovered or selected rows, input wells and badges. */
    val surfaceSubtle: Color,
    /** Primary text and icons. */
    val textDefault: Color,
    /** Secondary text, placeholders and hints. */
    val textMuted: Color,
    /** Links and brand-colored text or icons. */
    val textBrand: Color,
    /** Primary button background. */
    val actionPrimaryBg: Color,
    /** Text and icons on every primary button state. */
    val actionPrimaryFg: Color,
    /** Primary button background while hovered. */
    val actionPrimaryHover: Color,
    /** Primary button background while pressed. */
    val actionPrimaryPressed: Color,
    /** Boundary of inputs, checkboxes and outlined buttons. */
    val borderControl: Color,
    /** Decorative separator between already distinct regions. */
    val borderDivider: Color,
    /** Errors and destructive-action text or icons. */
    val statusDangerFg: Color,
    /** Warning text or icons. */
    val statusWarningFg: Color,
    /** Solid focus ring. Carries the focus contrast requirement. */
    val focusIndicator: Color,
    /** Translucent halo outside the focus ring. Never the only focus cue. */
    val focusGlow: Color,
    /** Logo and large decorative fills. Never a background for body text. */
    val brandAnchor: Color,
)

/** Durations and easings. */
public data class PkMotion(
    /** Hover, press and selection color changes. */
    val durationState: Duration,
    /** Surfaces that fade, slide or scale in. */
    val durationEnter: Duration,
    /** Surfaces that leave. */
    val durationExit: Duration,
    /** Elements that change position or size. */
    val durationMove: Duration,
    /** Movement that starts and ends on screen. */
    val easingStandard: PkCubicBezier,
    /** Decelerates into place. */
    val easingEnter: PkCubicBezier,
    /** Accelerates away. */
    val easingExit: PkCubicBezier,
)

/** Every design token. */
public object PkTokens {
    /** Light mode. */
    public val light: PkColors = PkColors(
        surfaceBase = Color(0xFFFFFFFF),
        surfaceRaised = Color(0xFFFAFAFA),
        surfaceSubtle = Color(0xFFF4F4F5),
        textDefault = Color(0xFF09090B),
        textMuted = Color(0xFF52525B),
        textBrand = Color(0xFF15803D),
        actionPrimaryBg = Color(0xFF15803D),
        actionPrimaryFg = Color(0xFFFFFFFF),
        actionPrimaryHover = Color(0xFF166534),
        actionPrimaryPressed = Color(0xFF14532D),
        borderControl = Color(0xFF71717A),
        borderDivider = Color(0xFFE4E4E7),
        statusDangerFg = Color(0xFFB91C1C),
        statusWarningFg = Color(0xFFB45309),
        focusIndicator = Color(0xFF15803D),
        focusGlow = Color(0x6616A34A),
        brandAnchor = Color(0xFF16A34A),
    )

    /** Dark mode. */
    public val dark: PkColors = PkColors(
        surfaceBase = Color(0xFF09090B),
        surfaceRaised = Color(0xFF18181B),
        surfaceSubtle = Color(0xFF27272A),
        textDefault = Color(0xFFFAFAFA),
        textMuted = Color(0xFFA1A1AA),
        textBrand = Color(0xFF22C55E),
        actionPrimaryBg = Color(0xFF22C55E),
        actionPrimaryFg = Color(0xFF052E16),
        actionPrimaryHover = Color(0xFF4ADE80),
        actionPrimaryPressed = Color(0xFF16A34A),
        borderControl = Color(0xFF71717A),
        borderDivider = Color(0xFF3F3F46),
        statusDangerFg = Color(0xFFF87171),
        statusWarningFg = Color(0xFFFBBF24),
        focusIndicator = Color(0xFF22C55E),
        focusGlow = Color(0x6616A34A),
        brandAnchor = Color(0xFF16A34A),
    )

    /** High-contrast mode, on black surfaces. */
    public val highContrast: PkColors = PkColors(
        surfaceBase = Color(0xFF000000),
        surfaceRaised = Color(0xFF09090B),
        surfaceSubtle = Color(0xFF18181B),
        textDefault = Color(0xFFFFFFFF),
        textMuted = Color(0xFFD4D4D8),
        textBrand = Color(0xFF4ADE80),
        actionPrimaryBg = Color(0xFF4ADE80),
        actionPrimaryFg = Color(0xFF000000),
        actionPrimaryHover = Color(0xFF86EFAC),
        actionPrimaryPressed = Color(0xFF22C55E),
        borderControl = Color(0xFFD4D4D8),
        borderDivider = Color(0xFF71717A),
        statusDangerFg = Color(0xFFFCA5A5),
        statusWarningFg = Color(0xFFFCD34D),
        focusIndicator = Color(0xFF86EFAC),
        focusGlow = Color(0x6616A34A),
        brandAnchor = Color(0xFF16A34A),
    )

    /** Default motion. */
    public val motion: PkMotion = PkMotion(
        durationState = 80.milliseconds,
        durationEnter = 160.milliseconds,
        durationExit = 120.milliseconds,
        durationMove = 200.milliseconds,
        easingStandard = PkCubicBezier(0.2f, 0f, 0f, 1f),
        easingEnter = PkCubicBezier(0f, 0f, 0f, 1f),
        easingExit = PkCubicBezier(0.3f, 0f, 1f, 1f),
    )

    /** Motion when the system asks to reduce it. */
    public val reducedMotion: PkMotion = PkMotion(
        durationState = 0.milliseconds,
        durationEnter = 0.milliseconds,
        durationExit = 0.milliseconds,
        durationMove = 0.milliseconds,
        easingStandard = PkCubicBezier(0f, 0f, 1f, 1f),
        easingEnter = PkCubicBezier(0f, 0f, 1f, 1f),
        easingExit = PkCubicBezier(0f, 0f, 1f, 1f),
    )

    /** The `space` tokens. */
    public object Space {
        /** No space. */
        public val x0: Dp = 0.dp
        /** 1 spacing unit of 4 px. */
        public val x1: Dp = 4.dp
        /** 2 spacing units of 4 px. */
        public val x2: Dp = 8.dp
        /** 3 spacing units of 4 px. */
        public val x3: Dp = 12.dp
        /** 4 spacing units of 4 px. */
        public val x4: Dp = 16.dp
        /** 5 spacing units of 4 px. */
        public val x5: Dp = 20.dp
        /** 6 spacing units of 4 px. */
        public val x6: Dp = 24.dp
        /** 8 spacing units of 4 px. */
        public val x8: Dp = 32.dp
        /** 10 spacing units of 4 px. */
        public val x10: Dp = 40.dp
        /** 12 spacing units of 4 px. */
        public val x12: Dp = 48.dp
        /** 16 spacing units of 4 px. */
        public val x16: Dp = 64.dp
    }

    /** The `radius` tokens. */
    public object Radius {
        /** Square corners. */
        public val none: Dp = 0.dp
        /** Badges and checkboxes. */
        public val sm: Dp = 4.dp
        /** Buttons and inputs. */
        public val md: Dp = 6.dp
        /** Cards and menus. */
        public val lg: Dp = 8.dp
        /** Dialogs and sheets. */
        public val xl: Dp = 12.dp
        /** Pills and circles. */
        public val full: Dp = 9999.dp
    }

    /** The `stroke` tokens. */
    public object Stroke {
        /** Dividers and control borders. */
        public val thin: Dp = 1.dp
        /** Focus ring thickness. */
        public val focus: Dp = 2.dp
        /** Gap between a control and its focus ring. */
        public val focusOffset: Dp = 2.dp
    }

    /** The `target` tokens. */
    public object Target {
        /** Minimum interactive target for pointer clients (WCAG 2.2, 2.5.8). */
        public val pointer: Dp = 24.dp
        /** Minimum touch target on Android. */
        public val touchAndroid: Dp = 48.dp
        /** Minimum touch target on Apple platforms. */
        public val touchApple: Dp = 44.dp
    }

    /** The `elevation` tokens. */
    public object Elevation {
        /** Flat, no visible shadow. */
        public val none: PkShadow = PkShadow(color = Color(0x33000000), offsetX = 0.dp, offsetY = 0.dp, blur = 0.dp, spread = 0.dp)
        /** Raised cards and sticky headers. */
        public val low: PkShadow = PkShadow(color = Color(0x33000000), offsetX = 0.dp, offsetY = 1.dp, blur = 2.dp, spread = 0.dp)
        /** Menus and popovers. */
        public val medium: PkShadow = PkShadow(color = Color(0x33000000), offsetX = 0.dp, offsetY = 4.dp, blur = 12.dp, spread = 0.dp)
        /** Dialogs and the quick launcher. */
        public val high: PkShadow = PkShadow(color = Color(0x4D000000), offsetX = 0.dp, offsetY = 12.dp, blur = 32.dp, spread = 0.dp)
    }

    /** The `layer` tokens. */
    public object Layer {
        /** Normal content. */
        public val base: Int = 0
        /** Sticky headers and toolbars. */
        public val sticky: Int = 100
        /** Menus, selects and popovers. */
        public val dropdown: Int = 200
        /** Backdrop behind modal content. */
        public val scrim: Int = 300
        /** Modal dialogs and sheets. */
        public val dialog: Int = 400
        /** Transient notices. */
        public val toast: Int = 500
        /** Tooltips. */
        public val tooltip: Int = 600
        /** Extension overlay on third-party pages, the largest z-index browsers accept. */
        public val pageOverlay: Int = 2147483647
    }

    /** The `typography` tokens. */
    public object Typography {
        /** Hints, timestamps and metadata. */
        public val caption: PkTextStyle = PkTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 12.sp,
            fontWeight = FontWeight(400),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Field labels, buttons and tabs. */
        public val label: PkTextStyle = PkTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 13.sp,
            fontWeight = FontWeight(500),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Default text. */
        public val body: PkTextStyle = PkTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 14.sp,
            fontWeight = FontWeight(400),
            lineHeight = 1.5.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Emphasized default text and item names. */
        public val bodyStrong: PkTextStyle = PkTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 14.sp,
            fontWeight = FontWeight(600),
            lineHeight = 1.5.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Section and dialog titles. */
        public val title: PkTextStyle = PkTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 16.sp,
            fontWeight = FontWeight(600),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Screen headings. */
        public val heading: PkTextStyle = PkTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 20.sp,
            fontWeight = FontWeight(600),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Onboarding and unlock headline. */
        public val display: PkTextStyle = PkTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 28.sp,
            fontWeight = FontWeight(700),
            lineHeight = 1.2.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Secret values. Ligatures are off so every character stays distinct. */
        public val secret: PkTextStyle = PkTextStyle(
            fontFamily = listOf("JetBrains Mono", "monospace"),
            fontSize = 14.sp,
            fontWeight = FontWeight(400),
            lineHeight = 1.5.em,
            letterSpacing = 0.sp,
            fontFeatures = "'liga' 0, 'clig' 0, 'calt' 0",
        )
        /** One-time codes and secrets shown enlarged. Ligatures are off. */
        public val secretLarge: PkTextStyle = PkTextStyle(
            fontFamily = listOf("JetBrains Mono", "monospace"),
            fontSize = 20.sp,
            fontWeight = FontWeight(500),
            lineHeight = 1.5.em,
            letterSpacing = 1.sp,
            fontFeatures = "'liga' 0, 'clig' 0, 'calt' 0",
        )
    }
}
