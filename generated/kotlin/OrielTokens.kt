// Do not edit. Generated from tokens/ by Style Dictionary.
// Change the token sources, then run `pnpm tokens:build`.

package com.oriel.design

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import kotlin.time.Duration
import kotlin.time.Duration.Companion.milliseconds

/** Semantic colors of one mode. */
public data class OrielColors(
    /** Window and page background. */
    val surfaceBase: Color,
    /** Cards, dialogs, popovers and fields. */
    val surfaceRaised: Color,
    /** Hovered rows, input wells and badges. */
    val surfaceSubtle: Color,
    /** The current row or choice. */
    val surfaceSelected: Color,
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
    /** Ground of the app icon. The same in every mode. */
    val brandAnchor: Color,
    /** The two side panes of the logo on its ground. */
    val brandPane: Color,
    /** The middle pane of the logo on its ground. */
    val brandLight: Color,
    /** The navigation rail. */
    val railBase: Color,
    /** The current place in the rail. */
    val railActive: Color,
    /** Icon of the current place in the rail. */
    val railFg: Color,
    /** Icons of the other places in the rail. */
    val railMuted: Color,
)

/** Durations and easings. */
public data class OrielMotion(
    /** Hover, press and selection color changes. */
    val durationState: Duration,
    /** Surfaces that fade, slide or scale in. */
    val durationEnter: Duration,
    /** Surfaces that leave. */
    val durationExit: Duration,
    /** Elements that change position or size. */
    val durationMove: Duration,
    /** Movement that starts and ends on screen. */
    val easingStandard: OrielCubicBezier,
    /** Decelerates into place. */
    val easingEnter: OrielCubicBezier,
    /** Accelerates away. */
    val easingExit: OrielCubicBezier,
)

/** Every design token. */
public object OrielTokens {
    /** Light mode. */
    public val light: OrielColors = OrielColors(
        surfaceBase = Color(0xFFF4F7F9),
        surfaceRaised = Color(0xFFFFFFFF),
        surfaceSubtle = Color(0xFFE6EDF1),
        surfaceSelected = Color(0xFFD3E4ED),
        textDefault = Color(0xFF0D2230),
        textMuted = Color(0xFF435865),
        textBrand = Color(0xFF1E4258),
        actionPrimaryBg = Color(0xFF1E4258),
        actionPrimaryFg = Color(0xFFFFFFFF),
        actionPrimaryHover = Color(0xFF163446),
        actionPrimaryPressed = Color(0xFF0F2634),
        borderControl = Color(0xFF5F7685),
        borderDivider = Color(0xFFD0DBE2),
        statusDangerFg = Color(0xFFA8261C),
        statusWarningFg = Color(0xFF844400),
        focusIndicator = Color(0xFF1E4258),
        focusGlow = Color(0x666FA3BD),
        brandAnchor = Color(0xFF1E4258),
        brandPane = Color(0xFF8FBDD3),
        brandLight = Color(0xFFFFFFFF),
        railBase = Color(0xFF1E4258),
        railActive = Color(0xFF356079),
        railFg = Color(0xFFFFFFFF),
        railMuted = Color(0xFFC4DFEC),
    )

    /** Dark mode. */
    public val dark: OrielColors = OrielColors(
        surfaceBase = Color(0xFF16232C),
        surfaceRaised = Color(0xFF1C2D38),
        surfaceSubtle = Color(0xFF223642),
        surfaceSelected = Color(0xFF2B4757),
        textDefault = Color(0xFFF4F7F9),
        textMuted = Color(0xFFA6BBC7),
        textBrand = Color(0xFFA9D0E3),
        actionPrimaryBg = Color(0xFFA9D0E3),
        actionPrimaryFg = Color(0xFF0D2230),
        actionPrimaryHover = Color(0xFFC4DFEC),
        actionPrimaryPressed = Color(0xFF8FBDD3),
        borderControl = Color(0xFF839BA9),
        borderDivider = Color(0xFF35505F),
        statusDangerFg = Color(0xFFFF9F96),
        statusWarningFg = Color(0xFFF2B661),
        focusIndicator = Color(0xFFA9D0E3),
        focusGlow = Color(0x666FA3BD),
        brandAnchor = Color(0xFF1E4258),
        brandPane = Color(0xFF8FBDD3),
        brandLight = Color(0xFFFFFFFF),
        railBase = Color(0xFF0E1920),
        railActive = Color(0xFF1E4258),
        railFg = Color(0xFFFFFFFF),
        railMuted = Color(0xFFB9CAD4),
    )

    /** High-contrast mode, on black surfaces. */
    public val highContrast: OrielColors = OrielColors(
        surfaceBase = Color(0xFF000000),
        surfaceRaised = Color(0xFF070D11),
        surfaceSubtle = Color(0xFF0E1920),
        surfaceSelected = Color(0xFF0F2634),
        textDefault = Color(0xFFFFFFFF),
        textMuted = Color(0xFFD0DBE2),
        textBrand = Color(0xFFC4DFEC),
        actionPrimaryBg = Color(0xFFC4DFEC),
        actionPrimaryFg = Color(0xFF000000),
        actionPrimaryHover = Color(0xFFEAF5FA),
        actionPrimaryPressed = Color(0xFFA9D0E3),
        borderControl = Color(0xFFB9CAD4),
        borderDivider = Color(0xFF839BA9),
        statusDangerFg = Color(0xFFFFB8B1),
        statusWarningFg = Color(0xFFFFCF8A),
        focusIndicator = Color(0xFFEAF5FA),
        focusGlow = Color(0x666FA3BD),
        brandAnchor = Color(0xFF1E4258),
        brandPane = Color(0xFF8FBDD3),
        brandLight = Color(0xFFFFFFFF),
        railBase = Color(0xFF000000),
        railActive = Color(0xFF1E4258),
        railFg = Color(0xFFFFFFFF),
        railMuted = Color(0xFFD0DBE2),
    )

    /** Default motion. */
    public val motion: OrielMotion = OrielMotion(
        durationState = 80.milliseconds,
        durationEnter = 160.milliseconds,
        durationExit = 120.milliseconds,
        durationMove = 200.milliseconds,
        easingStandard = OrielCubicBezier(0.2f, 0f, 0f, 1f),
        easingEnter = OrielCubicBezier(0f, 0f, 0f, 1f),
        easingExit = OrielCubicBezier(0.3f, 0f, 1f, 1f),
    )

    /** Motion when the system asks to reduce it. */
    public val reducedMotion: OrielMotion = OrielMotion(
        durationState = 0.milliseconds,
        durationEnter = 0.milliseconds,
        durationExit = 0.milliseconds,
        durationMove = 0.milliseconds,
        easingStandard = OrielCubicBezier(0f, 0f, 1f, 1f),
        easingEnter = OrielCubicBezier(0f, 0f, 1f, 1f),
        easingExit = OrielCubicBezier(0f, 0f, 1f, 1f),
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
        public val sm: Dp = 5.dp
        /** Buttons and inputs. */
        public val md: Dp = 8.dp
        /** Cards and menus. */
        public val lg: Dp = 10.dp
        /** Dialogs and sheets. */
        public val xl: Dp = 14.dp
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
        public val none: OrielShadow = OrielShadow(color = Color(0x3307151D), offsetX = 0.dp, offsetY = 0.dp, blur = 0.dp, spread = 0.dp)
        /** Raised cards and sticky headers. */
        public val low: OrielShadow = OrielShadow(color = Color(0x3307151D), offsetX = 0.dp, offsetY = 1.dp, blur = 2.dp, spread = 0.dp)
        /** Menus and popovers. */
        public val medium: OrielShadow = OrielShadow(color = Color(0x3307151D), offsetX = 0.dp, offsetY = 4.dp, blur = 12.dp, spread = 0.dp)
        /** Dialogs and the quick launcher. */
        public val high: OrielShadow = OrielShadow(color = Color(0x4D07151D), offsetX = 0.dp, offsetY = 12.dp, blur = 32.dp, spread = 0.dp)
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
        public val caption: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 13.sp,
            fontWeight = FontWeight(400),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Field labels, buttons and tabs. */
        public val label: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 14.sp,
            fontWeight = FontWeight(500),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Default text. */
        public val body: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 15.sp,
            fontWeight = FontWeight(400),
            lineHeight = 1.5.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Emphasized default text and item names. */
        public val bodyStrong: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 15.sp,
            fontWeight = FontWeight(600),
            lineHeight = 1.5.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Section and dialog titles. */
        public val title: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 18.sp,
            fontWeight = FontWeight(600),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Screen headings. */
        public val heading: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 22.sp,
            fontWeight = FontWeight(600),
            lineHeight = 1.35.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Onboarding and unlock headline. */
        public val display: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("Roboto Flex", "sans-serif"),
            fontSize = 30.sp,
            fontWeight = FontWeight(700),
            lineHeight = 1.2.em,
            letterSpacing = 0.sp,
            fontFeatures = "",
        )
        /** Secret values. Ligatures are off so every character stays distinct. */
        public val secret: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("JetBrains Mono", "monospace"),
            fontSize = 15.sp,
            fontWeight = FontWeight(400),
            lineHeight = 1.5.em,
            letterSpacing = 0.sp,
            fontFeatures = "'liga' 0, 'clig' 0, 'calt' 0",
        )
        /** One-time codes and secrets shown enlarged. Ligatures are off. */
        public val secretLarge: OrielTextStyle = OrielTextStyle(
            fontFamily = listOf("JetBrains Mono", "monospace"),
            fontSize = 22.sp,
            fontWeight = FontWeight(500),
            lineHeight = 1.5.em,
            letterSpacing = 1.sp,
            fontFeatures = "'liga' 0, 'clig' 0, 'calt' 0",
        )
    }
}
