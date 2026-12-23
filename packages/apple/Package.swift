// swift-tools-version: 6.0

import PackageDescription

let package = Package(
    name: "OrielDesign",
    defaultLocalization: "en",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "OrielDesign", targets: ["OrielDesign"])
    ],
    targets: [
        .target(
            name: "OrielDesign",
            resources: [.process("Resources")]
        )
    ]
)
