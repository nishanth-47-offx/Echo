pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "Echo"

include(
    ":app",
    ":core-ui",
    ":core-data",
    ":core-player",
    ":core-network",
    ":core-database",
    ":feature-home",
    ":feature-explore",
    ":feature-search",
    ":feature-library",
    ":feature-radio",
    ":feature-player",
    ":feature-settings",
    ":feature-downloads"
)
