import SwiftUI

/// A cubic Bézier easing curve through (0, 0), (`x1`, `y1`), (`x2`, `y2`) and (1, 1).
public struct OrielCubicBezier: Sendable, Equatable {
    public let x1: Double
    public let y1: Double
    public let x2: Double
    public let y2: Double
}

/// A drop shadow.
public struct OrielShadow: Sendable, Equatable {
    public let color: Color
    public let offsetX: CGFloat
    public let offsetY: CGFloat
    public let blur: CGFloat
    public let spread: CGFloat
}

/// A text style. The app supplies the font files that `fontFamily` names.
public struct OrielTextStyle: Sendable, Equatable {
    /// Font families in order of preference. "SF Pro" means the system font.
    public let fontFamily: [String]
    /// Font size at the default text size.
    public let fontSize: CGFloat
    public let fontWeight: Font.Weight
    /// Line height as a multiple of the font size.
    public let lineHeight: CGFloat
    public let letterSpacing: CGFloat
    /// OpenType feature tags to set, such as `["liga": 0]` to turn ligatures off.
    public let fontFeatures: [String: Int]
}

extension OrielTokens {
    /// Colors that follow the light or dark appearance of the view they are used in.
    public static let adaptive = OrielColors(light: light, dark: dark)
}

extension Color {
    /// An sRGB color written as `0xRRGGBBAA`.
    init(orielRGBA rgba: UInt32) {
        func channel(_ shift: UInt32) -> Double {
            Double((rgba >> shift) & 0xFF) / 255
        }
        self.init(
            .sRGB, red: channel(24), green: channel(16), blue: channel(8), opacity: channel(0))
    }

    /// A color that resolves by appearance, without an asset catalog.
    init(orielLight light: Color, dark: Color) {
        #if canImport(UIKit)
            self.init(
                uiColor: UIColor { traits in
                    UIColor(traits.userInterfaceStyle == .dark ? dark : light)
                })
        #else
            self.init(
                nsColor: NSColor(name: nil) { appearance in
                    let isDark = appearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua
                    return NSColor(isDark ? dark : light)
                })
        #endif
    }
}
