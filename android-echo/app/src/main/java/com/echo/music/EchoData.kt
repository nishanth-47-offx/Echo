package com.echo.music

import androidx.compose.ui.graphics.Color

data class EchoTrack(
    val id: String,
    val title: String,
    val artist: String,
    val album: String,
    val genre: String,
    val mood: String,
    val bpm: Int,
    val durationSec: Int,
    val accentHex: Long,
    val baseFreqHz: Double,
    val lyrics: List<String>,
)

data class EchoMoodCard(
    val title: String,
    val subtitle: String,
    val startColor: Color,
    val endColor: Color,
)

data class EchoRadioStation(
    val id: String,
    val title: String,
    val frequency: String,
    val description: String,
    val rotationCount: Int,
    val accentColor: Color,
    val seedTrackId: String,
)

data class EchoPlaylist(
    val id: String,
    val name: String,
    val owner: String,
    val trackIds: List<String>,
    val accentColor: Color,
)

object EchoCatalog {
    val moodChips = listOf("All", "Podcasts", "Romance", "Feel good", "Relax", "Workout", "Focus")

    val tracks = listOf(
        EchoTrack(
            id = "midnight-velvet",
            title = "Midnight Velvet",
            artist = "Kira & The Waves",
            album = "Afterglow Sessions",
            genre = "Dream Pop",
            mood = "Romance",
            bpm = 112,
            durationSec = 214,
            accentHex = 0xFFD72E5A,
            baseFreqHz = 220.0,
            lyrics = listOf(
                "City lights melt into burgundy skies",
                "Echoes hold the hush between every beat",
                "Slow down the night till the rhythm aligns",
                "Velvet silhouettes drift down the street",
            ),
        ),
        EchoTrack(
            id = "velvet-drift",
            title = "Velvet Drift",
            artist = "Soraia",
            album = "Glass Horizon",
            genre = "Alt R&B",
            mood = "Relax",
            bpm = 108,
            durationSec = 198,
            accentHex = 0xFF9E1B43,
            baseFreqHz = 196.0,
            lyrics = listOf(
                "Breathing in the static of a quiet room",
                "Silver shadows climb across the windowpane",
                "Let the low bass carry out the heavy gloom",
                "Warm analog rain washes out the strain",
            ),
        ),
        EchoTrack(
            id = "coral-pulse",
            title = "Coral Pulse",
            artist = "Nova Meridian",
            album = "Solar Drift EP",
            genre = "Electronic",
            mood = "Workout",
            bpm = 128,
            durationSec = 186,
            accentHex = 0xFFFF6B81,
            baseFreqHz = 261.63,
            lyrics = listOf(
                "Feel the horizon ignite under neon",
                "Step into tempo and never look back",
                "Every heartbeat runs right on the kick drum",
                "Chasing the sunrise across a clear track",
            ),
        ),
        EchoTrack(
            id = "obsidian-rain",
            title = "Obsidian Rain",
            artist = "Elias & Co.",
            album = "Nocturne Tape",
            genre = "Lo-Fi Chill",
            mood = "Focus",
            bpm = 88,
            durationSec = 228,
            accentHex = 0xFF5D2A6E,
            baseFreqHz = 174.61,
            lyrics = listOf(
                "Drops on the rooftop keep steady time",
                "Notebook open under amber lamp light",
                "Thoughts settle down to a gentle chime",
                "Quiet momentum through the midnight",
            ),
        ),
        EchoTrack(
            id = "amber-highway",
            title = "Amber Highway",
            artist = "Tarek Sol",
            album = "Late Commute",
            genre = "Indie Synth",
            mood = "Feel good",
            bpm = 120,
            durationSec = 205,
            accentHex = 0xFFF59E0B,
            baseFreqHz = 246.94,
            lyrics = listOf(
                "Windows halfway down into the warm breeze",
                "Golden taillights stretching past the bay",
                "Turn up the chorus and put the mind at ease",
                "Every mile sounds brighter than yesterday",
            ),
        ),
        EchoTrack(
            id = "mint-static",
            title = "Mint Static",
            artist = "Auren",
            album = "Digital Bloom",
            genre = "Chillwave",
            mood = "Focus",
            bpm = 100,
            durationSec = 192,
            accentHex = 0xFF34F5B5,
            baseFreqHz = 293.66,
            lyrics = listOf(
                "Soft synths shimmer like frost on the glass",
                "Hold to the melody bright and clear",
                "Hours slip quietly as the clouds pass",
                "Everything slows when the sound is near",
            ),
        ),
    )

    val moods = listOf(
        EchoMoodCard("Energy", "High BPM boosts", Color(0xFFD72E5A), Color(0xFF4A0A1E)),
        EchoMoodCard("Focus", "Deep work loops", Color(0xFF4B2E83), Color(0xFF140B29)),
        EchoMoodCard("Party", "Club & synth hits", Color(0xFFE11D48), Color(0xFF581C87)),
        EchoMoodCard("Romance", "Warm R&B & pop", Color(0xFFBE185D), Color(0xFF3B0724)),
        EchoMoodCard("Sleep", "Ambient nightfall", Color(0xFF1E3A5F), Color(0xFF060B17)),
        EchoMoodCard("Workout", "Peak tempo sets", Color(0xFFF97316), Color(0xFF431407)),
        EchoMoodCard("Chill", "Laid-back grooves", Color(0xFF0F766E), Color(0xFF042F2E)),
        EchoMoodCard("African", "Afrobeats & soul", Color(0xFFD97706), Color(0xFF451A03)),
    )

    val exploreCategories = listOf(
        EchoMoodCard("Focus", "Clean instrumentals", Color(0xFF4C1D95), Color(0xFF141022)),
        EchoMoodCard("Gaming", "Synthwave overdrive", Color(0xFFBE123C), Color(0xFF1D0B12)),
        EchoMoodCard("Party", "Weekend anthems", Color(0xFFDB2777), Color(0xFF1F0C1A)),
        EchoMoodCard("Romance", "Midnight velvet", Color(0xFF9F1239), Color(0xFF19070D)),
        EchoMoodCard("Sad", "Rainy reflections", Color(0xFF1D4ED8), Color(0xFF0B1325)),
        EchoMoodCard("Sleep", "Soft horizon tones", Color(0xFF312E81), Color(0xFF090B1A)),
        EchoMoodCard("Workout", "128+ BPM rush", Color(0xFFEA580C), Color(0xFF1F0E07)),
        EchoMoodCard("African", "Rhythm & warmth", Color(0xFFB45309), Color(0xFF1C1005)),
        EchoMoodCard("Chill", "Unwind frequencies", Color(0xFF0F766E), Color(0xFF071A19)),
        EchoMoodCard("Commute", "Open road mixes", Color(0xFF0284C7), Color(0xFF071722)),
        EchoMoodCard("Energize", "Bright morning pulse", Color(0xFFCA8A04), Color(0xFF1C1505)),
        EchoMoodCard("Feel Good", "Golden hour pop", Color(0xFF059669), Color(0xFF061B14)),
    )

    val stations = listOf(
        EchoRadioStation(
            id = "prism-night",
            title = "Prism Night Radio",
            frequency = "94.7 FM · NEON",
            description = "Late-night dream pop, burgundy basslines, and atmospheric synths.",
            rotationCount = 42,
            accentColor = Color(0xFFD72E5A),
            seedTrackId = "midnight-velvet",
        ),
        EchoRadioStation(
            id = "velvet-room",
            title = "Velvet Room Live",
            frequency = "98.3 FM · R&B",
            description = "Silky alt R&B cuts and mellow nocturnal grooves around the clock.",
            rotationCount = 36,
            accentColor = Color(0xFF9E1B43),
            seedTrackId = "velvet-drift",
        ),
        EchoRadioStation(
            id = "glass-horizon",
            title = "Glass Horizon FM",
            frequency = "101.5 FM · FOCUS",
            description = "Warm lo-fi textures and minimal chillwave tuned for deep flow.",
            rotationCount = 54,
            accentColor = Color(0xFF6D28D9),
            seedTrackId = "obsidian-rain",
        ),
        EchoRadioStation(
            id = "coral-overdrive",
            title = "Coral Overdrive Radio",
            frequency = "106.1 FM · PULSE",
            description = "High-energy electronic drives and sunset workout momentum.",
            rotationCount = 48,
            accentColor = Color(0xFFFF6B81),
            seedTrackId = "coral-pulse",
        ),
    )

    val defaultPlaylists = listOf(
        EchoPlaylist("pl-midnight", "Late Night Burgundy", "Echo", listOf("midnight-velvet", "velvet-drift", "obsidian-rain"), Color(0xFFD72E5A)),
        EchoPlaylist("pl-drive", "Sunset Drive", "Echo", listOf("amber-highway", "coral-pulse", "mint-static"), Color(0xFFF59E0B)),
        EchoPlaylist("pl-focus", "Deep Focus Flow", "Echo", listOf("obsidian-rain", "mint-static", "velvet-drift"), Color(0xFF6D28D9)),
    )
}

fun formatDuration(sec: Int): String {
    val safe = sec.coerceAtLeast(0)
    val m = safe / 60
    val s = safe % 60
    return "$m:${s.toString().padStart(2, '0')}"
}
