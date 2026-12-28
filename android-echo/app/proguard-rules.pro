# Keep Echo data models, Retrofit/Gson, Room, Hilt, Media3, and Google Sign-In safe on R8 minify.
-keepattributes Signature, *Annotation*, EnclosingMethod, InnerClasses

# Retrofit & Gson
-keepclassmembers,allowshrinking,allowobfuscation interface * {
    @retrofit2.http.* <methods>;
}
-keep class com.echo.music.core.network.** { *; }

# Room entities
-keep class com.echo.music.core.database.** { *; }

# Media3 / ExoPlayer
-keep class androidx.media3.** { *; }
-dontwarn androidx.media3.**

# Google Sign-In
-keep class com.google.android.gms.auth.** { *; }
-keep class com.google.android.gms.common.** { *; }
-dontwarn com.google.errorprone.annotations.**
