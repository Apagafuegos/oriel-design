plugins {
    id("com.android.application") version "9.5.3"
}

android {
    namespace = "com.oriel.consumer"
    compileSdk = 37

    defaultConfig {
        minSdk = 29
    }
}

dependencies {
    implementation("com.oriel:oriel-design-android:${providers.gradleProperty("orielDesignVersion").get()}")
    testImplementation("junit:junit:4.13.2")
}
