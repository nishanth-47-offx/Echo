import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.hilt)
    alias(libs.plugins.ksp)
}

val keystoreProps = Properties().apply {
    val file = rootProject.file("keystore.properties")
    if (file.exists()) file.inputStream().use { load(it) }
}

fun secretProp(key: String, envKey: String = key): String =
    System.getenv(envKey)?.takeIf { it.isNotBlank() }
        ?: keystoreProps.getProperty(key, "")

val resolvedVersionCode = System.getenv("ECHO_VERSION_CODE")?.toIntOrNull() ?: 1
val resolvedVersionName = System.getenv("ECHO_VERSION_NAME")?.takeIf { it.isNotBlank() } ?: "1.0.0"

android {
    namespace = "com.echo.music"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.echo.music"
        minSdk = 26
        targetSdk = 35
        versionCode = resolvedVersionCode
        versionName = resolvedVersionName
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        val clientId = secretProp("YOUTUBE_OAUTH_CLIENT_ID")
            .replace("\\", "\\\\")
            .replace("\"", "\\\"")
        buildConfigField("String", "YOUTUBE_OAUTH_CLIENT_ID", "\"$clientId\"")
    }

    signingConfigs {
        create("release") {
            val storePath = secretProp("storeFile", "ECHO_STORE_FILE")
            if (storePath.isNotBlank()) {
                storeFile = file(storePath)
                storePassword = secretProp("storePassword", "ECHO_STORE_PASSWORD")
                keyAlias = secretProp("keyAlias", "ECHO_KEY_ALIAS")
                keyPassword = secretProp("keyPassword", "ECHO_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ""
            isDebuggable = true
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            val releaseCfg = signingConfigs.findByName("release")
            if (releaseCfg?.storeFile != null) {
                signingConfig = releaseCfg
            }
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation(project(":core-ui"))
    implementation(project(":core-data"))
    implementation(project(":core-player"))
    implementation(project(":core-network"))
    implementation(project(":core-database"))
    implementation(project(":feature-home"))
    implementation(project(":feature-explore"))
    implementation(project(":feature-search"))
    implementation(project(":feature-library"))
    implementation(project(":feature-radio"))
    implementation(project(":feature-player"))
    implementation(project(":feature-settings"))
    implementation(project(":feature-downloads"))

    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.icons)
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.navigation.compose)
    implementation(libs.androidx.lifecycle.runtime.compose)
    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.google.play.services.auth)
    implementation(libs.hilt.android)
    ksp(libs.hilt.compiler)

    testImplementation(libs.junit)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
}
