package com.echo.music

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlin.concurrent.thread
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

/**
 * Lightweight, original AudioTrack chord synthesizer so freshly installed Echo APKs
 * play warm stereo ambient audio immediately with zero external streaming dependencies.
 */
class EchoAudioSynthesizer {
    @Volatile
    private var running = false
    private var worker: Thread? = null

    fun start(baseFreqHz: Double, bpm: Int) {
        stop()
        running = true
        val sampleRate = 22050
        val bufferSamples = 2048
        val minBuf = AudioTrack.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_OUT_MONO,
            AudioFormat.ENCODING_PCM_16BIT,
        ).coerceAtLeast(bufferSamples * 2)

        worker = thread(name = "echo-synth", isDaemon = true) {
            var track: AudioTrack? = null
            try {
                track = AudioTrack.Builder()
                    .setAudioAttributes(
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                            .build(),
                    )
                    .setAudioFormat(
                        AudioFormat.Builder()
                            .setSampleRate(sampleRate)
                            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                            .build(),
                    )
                    .setBufferSizeInBytes(minBuf)
                    .setTransferMode(AudioTrack.MODE_STREAM)
                    .build()

                track.play()
                val buf = ShortArray(bufferSamples)
                val beatSec = 60.0 / bpm.coerceIn(70, 160)
                val chordRatios = arrayOf(
                    doubleArrayOf(1.0, 1.2, 1.5, 1.8),
                    doubleArrayOf(0.89, 1.12, 1.33, 1.68),
                    doubleArrayOf(0.79, 1.0, 1.26, 1.5),
                    doubleArrayOf(0.75, 0.94, 1.19, 1.5),
                )
                var sampleIndex = 0L
                while (running) {
                    for (i in 0 until bufferSamples) {
                        val t = sampleIndex.toDouble() / sampleRate
                        val beatPos = t / beatSec
                        val barIndex = (beatPos / 4.0).toInt() % chordRatios.size
                        val beatFrac = beatPos - beatPos.toInt()
                        val ratios = chordRatios[barIndex]

                        // Warm pad chord
                        var pad = 0.0
                        for (r in ratios) {
                            pad += sin(2.0 * PI * baseFreqHz * r * t) * 0.14
                        }
                        // Soft pulsing sub-kick on beats
                        val kickEnv = exp(-beatFrac * 9.0)
                        val kickFreq = 52.0 + 48.0 * exp(-beatFrac * 24.0)
                        val kick = sin(2.0 * PI * kickFreq * beatFrac * beatSec) * kickEnv * 0.24

                        // Gentle high shimmer pulse
                        val pulseEnv = exp(-(beatFrac % 0.5) * 14.0)
                        val shimmer = sin(2.0 * PI * baseFreqHz * 4.0 * t) * pulseEnv * 0.04

                        val mixed = ((pad + kick + shimmer) * 0.55).coerceIn(-0.92, 0.92)
                        buf[i] = (mixed * Short.MAX_VALUE).toInt().toShort()
                        sampleIndex++
                    }
                    track.write(buf, 0, bufferSamples)
                }
            } catch (_: Throwable) {
                // Safe stop if audio device is unavailable
            } finally {
                try {
                    track?.pause()
                    track?.flush()
                    track?.release()
                } catch (_: Throwable) {
                }
            }
        }
    }

    fun stop() {
        running = false
        worker?.interrupt()
        worker = null
    }
}
