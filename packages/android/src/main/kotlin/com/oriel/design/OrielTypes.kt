package com.oriel.design

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit

/** A cubic Bézier easing curve through (0, 0), ([x1], [y1]), ([x2], [y2]) and (1, 1). */
public data class OrielCubicBezier(
    val x1: Float,
    val y1: Float,
    val x2: Float,
    val y2: Float,
)

/** A drop shadow. */
public data class OrielShadow(
    val color: Color,
    val offsetX: Dp,
    val offsetY: Dp,
    val blur: Dp,
    val spread: Dp,
)

/** A text style. The app supplies the font files that [fontFamily] names. */
public data class OrielTextStyle(
    /** Font families in order of preference. */
    val fontFamily: List<String>,
    val fontSize: TextUnit,
    val fontWeight: FontWeight,
    val lineHeight: TextUnit,
    val letterSpacing: TextUnit,
    /** Value for `TextStyle.fontFeatureSettings`. */
    val fontFeatures: String,
)
