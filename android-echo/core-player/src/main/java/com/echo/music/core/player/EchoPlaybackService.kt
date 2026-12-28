package com.echo.music.core.player

import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService

/**
 * Foreground Media3 playback service backing lock-screen controls, Bluetooth,
 * notifications, and Android Auto media browsing.
 */
class EchoPlaybackService : MediaSessionService() {
    private var mediaSession: MediaSession? = null

    override fun onCreate() {
        super.onCreate()
        val audioAttributes = AudioAttributes.Builder()
            .setUsage(C.USAGE_MEDIA)
            .setContentType(C.AUDIO_CONTENT_TYPE_MUSIC)
            .build()

        val player = ExoPlayer.Builder(this)
            .setAudioAttributes(audioAttributes, true)
            .setHandleAudioBecomingNoisy(true)
            .build()

        mediaSession = MediaSession.Builder(this, player).build()
    }

    override fun onGetSession(controllerInfo: MediaSession.ControllerInfo): MediaSession? {
        return mediaSession
    }

    override fun onDestroy() {
        mediaSession?.run {
            player.release()
            release()
            mediaSession = null
        }
        super.onDestroy()
    }
}

data class AutoMixPlan(
    val eligible: Boolean,
    val bpmDelta: Int,
    val compatibilityScore: Int,
    val recommendedCrossfadeSec: Int,
    val reason: String? = null,
)

object AutoMixPlanner {
    fun plan(currentBpm: Int, nextBpm: Int, karaokeActive: Boolean, isVideo: Boolean): AutoMixPlan {
        if (karaokeActive) return AutoMixPlan(false, kotlin.math.abs(currentBpm - nextBpm), 0, 0, "Disabled during Karaoke")
        if (isVideo) return AutoMixPlan(false, kotlin.math.abs(currentBpm - nextBpm), 0, 0, "Unsupported for video")
        val delta = kotlin.math.abs(currentBpm - nextBpm)
        val score = (96 - delta * 1.45).toInt().coerceIn(22, 99)
        val fade = when {
            score >= 82 -> 8
            score >= 58 -> 5
            else -> 3
        }
        return AutoMixPlan(true, delta, score, fade)
    }
}
