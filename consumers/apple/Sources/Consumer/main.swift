import OrielDesign
import SwiftUI

func rgb(_ color: Color) -> [Int] {
    let resolved = color.resolve(in: EnvironmentValues())
    return [resolved.red, resolved.green, resolved.blue].map { Int(($0 * 255).rounded()) }
}

precondition(rgb(OrielTokens.light.actionPrimaryBg) == [0x1E, 0x42, 0x58])
precondition(rgb(OrielTokens.dark.actionPrimaryBg) == [0xA9, 0xD0, 0xE3])
precondition(OrielResources.bundle.resourceURL != nil)
