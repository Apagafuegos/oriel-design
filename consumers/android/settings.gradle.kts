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
            forRepository { maven(uri("../release/pk-design-android")) }
            filter { includeGroup("com.pk") }
        }
        google()
        mavenCentral()
    }
}

rootProject.name = "pk-design-consumer"
