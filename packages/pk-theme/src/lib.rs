//! Password Keeper design tokens as plain constants.
//!
//! The crate has no dependencies, so UI toolkit types stay out of it: convert [`Rgba8`], [`Px`] and
//! [`CubicBezier`] at the edge of the UI crate that consumes them.
#![no_std]

extern crate alloc;

// Generated literals are written as plain digits, one entry per line.
#[allow(clippy::unreadable_literal)]
#[rustfmt::skip]
mod tokens;

#[rustfmt::skip]
mod icons;

pub mod i18n;

pub use tokens::*;

/// Returns the SVG document of a semantic icon such as `item.login`.
///
/// The shapes use `currentColor`, so they take the text color of the element that draws them.
#[must_use]
pub fn icon(name: &str) -> Option<&'static str> {
    let index = icons::ICONS.binary_search_by(|(key, _)| (*key).cmp(name));
    index.ok().map(|index| icons::ICONS[index].1)
}

/// Every semantic icon name, sorted.
pub fn icon_names() -> impl Iterator<Item = &'static str> {
    icons::ICONS.iter().map(|(name, _)| *name)
}

/// An sRGB color with straight (not premultiplied) alpha.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub struct Rgba8 {
    /// Red channel.
    pub r: u8,
    /// Green channel.
    pub g: u8,
    /// Blue channel.
    pub b: u8,
    /// Opacity, where 255 is opaque.
    pub a: u8,
}

impl Rgba8 {
    /// Creates a color from its channels.
    #[must_use]
    pub const fn new(r: u8, g: u8, b: u8, a: u8) -> Self {
        Self { r, g, b, a }
    }
}

/// A length in logical pixels.
#[derive(Clone, Copy, Debug, PartialEq, PartialOrd)]
pub struct Px(pub f32);

/// A cubic Bézier easing curve through (0, 0), `(x1, y1)`, `(x2, y2)` and (1, 1).
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct CubicBezier {
    /// Horizontal position of the first control point.
    pub x1: f32,
    /// Vertical position of the first control point.
    pub y1: f32,
    /// Horizontal position of the second control point.
    pub x2: f32,
    /// Vertical position of the second control point.
    pub y2: f32,
}

impl CubicBezier {
    /// Creates a curve from its two control points.
    #[must_use]
    pub const fn new(x1: f32, y1: f32, x2: f32, y2: f32) -> Self {
        Self { x1, y1, x2, y2 }
    }
}

/// A drop shadow.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Shadow {
    /// Shadow color, including its opacity.
    pub color: Rgba8,
    /// Horizontal offset.
    pub offset_x: Px,
    /// Vertical offset.
    pub offset_y: Px,
    /// Blur radius.
    pub blur: Px,
    /// Growth of the shadow beyond the element.
    pub spread: Px,
}

/// A text style.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct TextStyle {
    /// Font families in order of preference.
    pub font_family: &'static [&'static str],
    /// Font size at the default text scale.
    pub font_size: Px,
    /// Font weight from 100 to 900.
    pub font_weight: u16,
    /// Line height as a multiple of the font size.
    pub line_height: f32,
    /// Extra space between characters.
    pub letter_spacing: Px,
    /// `OpenType` features to set, such as `("liga", 0)` to turn ligatures off.
    pub font_features: &'static [(&'static str, u32)],
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn primary_action_matches_the_agreed_palette() {
        assert_eq!(LIGHT.action_primary_bg, Rgba8::new(0x15, 0x80, 0x3d, 0xff));
        assert_eq!(LIGHT.action_primary_fg, Rgba8::new(0xff, 0xff, 0xff, 0xff));
        assert_eq!(DARK.action_primary_bg, Rgba8::new(0x22, 0xc5, 0x5e, 0xff));
        assert_eq!(DARK.action_primary_fg, Rgba8::new(0x05, 0x2e, 0x16, 0xff));
    }

    #[test]
    fn secrets_use_jetbrains_mono_without_ligatures() {
        assert_eq!(
            typography::SECRET.font_family.first(),
            Some(&"JetBrains Mono")
        );
        assert!(typography::SECRET.font_features.contains(&("calt", 0)));
    }

    #[test]
    fn finds_every_icon_by_its_semantic_name() {
        assert!(icon_names().is_sorted());
        for name in icon_names() {
            assert!(icon(name).is_some_and(|svg| svg.contains("currentColor")));
        }
        assert_eq!(icon("item.unknown"), None);
    }

    #[test]
    fn reduced_motion_takes_no_time() {
        assert!(MOTION_REDUCED.duration_enter.is_zero());
        assert!(!MOTION.duration_enter.is_zero());
    }
}
