// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "Consumer",
    platforms: [.macOS(.v14)],
    dependencies: [.package(path: "../release/PkDesign")],
    targets: [
        .executableTarget(
            name: "Consumer",
            dependencies: [.product(name: "PkDesign", package: "PkDesign")]
        )
    ]
)
