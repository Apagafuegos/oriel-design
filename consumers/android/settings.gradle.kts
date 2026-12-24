pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode = RepositoriesMode.FAIL_ON_PROJECT_REPOS
    repositories {
        exclusiveContent {
            forRepository { maven(uri("../release/oriel-design-android")) }
            filter { includeGroup("com.oriel") }
        }
        google()
        mavenCentral()
    }
}

rootProject.name = "oriel-design-consumer"
