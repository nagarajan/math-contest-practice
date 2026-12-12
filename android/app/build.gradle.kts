plugins {
    id("com.android.application")
}

android {
    namespace = "net.motleytech.math"
    compileSdk = 36

    defaultConfig {
        applicationId = "net.motleytech.math"
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
        buildConfigField("String", "HOME_URL", "\"https://www.motleytech.net/math/\"")
    }

    buildFeatures {
        buildConfig = true
    }

    buildTypes {
        debug {
            // The Vite dev server on the host machine, as seen from the Android emulator.
            buildConfigField("String", "HOME_URL", "\"http://10.0.2.2:5180/\"")
            applicationIdSuffix = ".dev"
        }
        release {
            isMinifyEnabled = false
            // Personal sideloaded app: signed with this machine's debug key so updates install over it.
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
