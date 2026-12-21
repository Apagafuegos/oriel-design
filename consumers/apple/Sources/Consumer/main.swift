import PkDesign
import SwiftUI

func rgb(_ color: Color) -> [Int] {
    let resolved = color.resolve(in: EnvironmentValues())
    return [resolved.red, resolved.green, resolved.blue].map { Int(($0 * 255).rounded()) }
}

precondition(rgb(PkTokens.light.actionPrimaryBg) == [0x15, 0x80, 0x3D])
precondition(rgb(PkTokens.dark.actionPrimaryBg) == [0x22, 0xC5, 0x5E])
precondition(PkResources.bundle.resourceURL != nil)
