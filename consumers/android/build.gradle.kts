plugins {
    id("com.android.application") version "9.5.3"
}

android {
    namespace = "com.pk.consumer"
    compileSdk = 37

    defaultConfig {
        minSdk = 29
    }
}

dependencies {
    implementation("com.pk:pk-design-android:${providers.gradleProperty("pkDesignVersion").get()}")
    testImplementation("junit:junit:4.13.2")
}
