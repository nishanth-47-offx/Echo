package com.echo.music.core.ui

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

enum class EchoThemeId(
    val displayName: String,
    val background: Color,
    val surface: Color,
    val accent: Color,
    val accentSecondary: Color,
    val onAccent: Color,
) {
    BURGUNDY(
        displayName = "Burgundy & Black",
        background = Color(0xFF050306),
        surface = Color(0xFF140A0E),
        accent = Color(0xFFD72E5A),
        accentSecondary = Color(0xFF1C080F),
        onAccent = Color.White,
    ),
    CORAL(
        displayName = "Coral & Amber",
        background = Color(0xFF070405),
        surface = Color(0xFF170D0B),
        accent = Color(0xFFFF6B81),
        accentSecondary = Color(0xFFF59E0B),
        onAccent = Color(0xFF0A0607),
    ),
    MINT(
        displayName = "Mint & Violet",
        background = Color(0xFF040708),
        surface = Color(0xFF0A1415),
        accent = Color(0xFF34F5B5),
        accentSecondary = Color(0xFF8B5CF6),
        onAccent = Color(0xFF04110D),
    ),
}

@Composable
fun EchoTheme(
    themeId: EchoThemeId = EchoThemeId.BURGUNDY,
    content: @Composable () -> Unit,
) {
    val scheme = darkColorScheme(
        primary = themeId.accent,
        onPrimary = themeId.onAccent,
        secondary = themeId.accentSecondary,
        background = themeId.background,
        surface = themeId.surface,
        onBackground = Color.White,
        onSurface = Color.White,
    )
    MaterialTheme(
        colorScheme = scheme,
        content = content,
    )
}
