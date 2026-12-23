plugins {
    // AGP 9 compiles Kotlin itself, so there is no separate Kotlin plugin.
    id("com.android.library") version "9.5.3"
    `maven-publish`
}

group = "com.oriel"

android {
    namespace = "com.oriel.design"
    compileSdk = 37

    defaultConfig {
        minSdk = 29
    }

    sourceSets.named("main") {
        kotlin.directories.add("../../generated/kotlin")
        res.directories.add("../../generated/android/res")
    }

    publishing {
        singleVariant("release") { withSourcesJar() }
    }
}

kotlin {
    explicitApi()
}

dependencies {
    api(platform("androidx.compose:compose-bom:2026.12.00"))
    api("androidx.compose.ui:ui-graphics")
    api("androidx.compose.ui:ui-text")
    api("androidx.compose.ui:ui-unit")
}

publishing {
    publications.register<MavenPublication>("release") {
        artifactId = "oriel-design-android"
        afterEvaluate { from(components["release"]) }
    }
    // The release script passes the directory and the version.
    providers.gradleProperty("releaseRepository").orNull?.let { directory ->
        repositories.maven(uri(directory)) { name = "release" }
    }
}
