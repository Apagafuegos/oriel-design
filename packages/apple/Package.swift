// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "PkDesign",
    defaultLocalization: "en",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "PkDesign", targets: ["PkDesign"])
    ],
    targets: [
        .target(
            name: "PkDesign",
            resources: [.process("Resources")]
        )
    ]
)
