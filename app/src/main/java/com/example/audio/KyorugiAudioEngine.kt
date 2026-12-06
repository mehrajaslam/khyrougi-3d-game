package com.example.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.media.PlaybackParams
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import java.util.Locale
import java.util.concurrent.Executors
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin
import kotlin.random.Random

class KyorugiAudioEngine(context: Context) {

    private val sampleRate = 22050
    private val executor = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())

    @Volatile
    var soundEnabled: Boolean = true
        private set

    @Volatile
    var musicEnabled: Boolean = true
        private set

    private var tts: TextToSpeech? = null
    @Volatile
    private var ttsReady = false

    private val clips = HashMap<String, ShortArray>()
    private var musicTrack: AudioTrack? = null
    private var musicBuffer: ShortArray? = null

    init {
        executor.execute {
            prepareClips()
            prepareFightMusicLoop()
        }
        mainHandler.post {
            tts = TextToSpeech(context.applicationContext) { status ->
                if (status == TextToSpeech.SUCCESS) {
                    tts?.language = Locale.US
                    tts?.setSpeechRate(1.12f)
                    tts?.setPitch(0.95f)
                    ttsReady = true
                }
            }
        }
    }

    fun setSoundEnabled(enabled: Boolean) {
        soundEnabled = enabled
        if (!enabled) {
            tts?.stop()
        }
    }

    fun setMusicEnabled(enabled: Boolean) {
        musicEnabled = enabled
        if (!enabled) {
            stopMusic()
        }
    }

    fun startMusic() {
        if (!musicEnabled) return
        executor.execute {
            if (!musicEnabled) return@execute
            val existing = musicTrack
            if (existing != null) {
                if (existing.playState != AudioTrack.PLAYSTATE_PLAYING) {
                    try {
                        existing.setVolume(0.45f)
                        existing.play()
                    } catch (_: Exception) {}
                }
                return@execute
            }
            val buf = musicBuffer ?: return@execute
            val track = createStaticTrack(buf, loop = true) ?: return@execute
            track.setVolume(0.45f)
            try {
                track.play()
                musicTrack = track
            } catch (_: Exception) {
                track.release()
            }
        }
    }

    fun stopMusic() {
        executor.execute {
            musicTrack?.let { track ->
                try {
                    if (track.playState == AudioTrack.PLAYSTATE_PLAYING) {
                        track.pause()
                        track.flush()
                    }
                } catch (_: Exception) {}
            }
        }
    }

    fun setMusicIntensity(intensity: Float) {
        val clamped = intensity.coerceIn(0.8f, 1.35f)
        executor.execute {
            musicTrack?.let { track ->
                try {
                    val vol = (0.40f * clamped).coerceIn(0.25f, 0.68f)
                    track.setVolume(vol)
                    if (track.playState == AudioTrack.PLAYSTATE_PLAYING) {
                        val speed = if (clamped > 1.15f) 1.07f else 1.0f
                        track.playbackParams = PlaybackParams().setSpeed(speed)
                    }
                } catch (_: Exception) {}
            }
        }
    }

    fun playClip(name: String, volume: Float = 0.9f) {
        if (!soundEnabled) return
        executor.execute {
            val buf = clips[name] ?: return@execute
            val track = createStaticTrack(buf, loop = false) ?: return@execute
            track.setVolume(volume.coerceIn(0.1f, 1.0f))
            try {
                track.play()
                val durationMs = ((buf.size.toLong() * 1000L) / sampleRate) + 120L
                mainHandler.postDelayed({
                    try {
                        track.stop()
                    } catch (_: Exception) {}
                    track.release()
                }, durationMs)
            } catch (_: Exception) {
                track.release()
            }
        }
    }

    fun speakReferee(text: String) {
        if (!soundEnabled || !ttsReady || text.isBlank()) return
        mainHandler.post {
            try {
                tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "ref_${System.currentTimeMillis()}")
            } catch (_: Exception) {}
        }
    }

    fun release() {
        stopMusic()
        executor.execute {
            musicTrack?.release()
            musicTrack = null
        }
        mainHandler.post {
            tts?.stop()
            tts?.shutdown()
            tts = null
            ttsReady = false
        }
        executor.shutdown()
    }

    private fun createStaticTrack(samples: ShortArray, loop: Boolean): AudioTrack? {
        val bytes = samples.size * 2
        val attrs = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_GAME)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        val format = AudioFormat.Builder()
            .setSampleRate(sampleRate)
            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
            .build()
        return try {
            val track = AudioTrack.Builder()
                .setAudioAttributes(attrs)
                .setAudioFormat(format)
                .setTransferMode(AudioTrack.MODE_STATIC)
                .setBufferSizeInBytes(bytes)
                .build()
            track.write(samples, 0, samples.size)
            if (loop) {
                track.setLoopPoints(0, samples.size, -1)
            }
            track
        } catch (_: Exception) {
            null
        }
    }

    private fun prepareClips() {
        clips["whoosh"] = synthWhoosh(0.15)
        clips["hit_body"] = synthHit(isHead = false, isBlocked = false, isTurning = false)
        clips["hit_head"] = synthHit(isHead = true, isBlocked = false, isTurning = false)
        clips["hit_turning"] = synthHit(isHead = true, isBlocked = false, isTurning = true)
        clips["hit_blocked"] = synthHit(isHead = false, isBlocked = true, isTurning = false)
        clips["whistle_start"] = synthWhistle(doublePulse = true, duration = 0.24)
        clips["whistle_break"] = synthWhistle(doublePulse = false, duration = 0.16)
        clips["whistle_end"] = synthWhistle(doublePulse = false, duration = 0.34)
        clips["bell_start"] = synthBell(floatArrayOf(880f, 1175f))
        clips["bell_end"] = synthBell(floatArrayOf(784f, 587f))
        clips["buzzer"] = synthBuzzer()
        clips["victory"] = synthFanfare()
    }

    private fun synthWhoosh(durationSec: Double): ShortArray {
        val n = (sampleRate * durationSec).toInt()
        val out = ShortArray(n)
        var lp = 0.0
        for (i in 0 until n) {
            val t = i.toDouble() / n
            val env = sin(t * PI)
            val noise = Random.nextDouble(-1.0, 1.0)
            val cutoff = 0.14 + t * 0.45
            lp += cutoff * (noise - lp)
            val v = (noise - lp * 0.6) * env * 0.52
            out[i] = (v.coerceIn(-1.0, 1.0) * 32767).toInt().toShort()
        }
        return out
    }

    private fun synthHit(isHead: Boolean, isBlocked: Boolean, isTurning: Boolean): ShortArray {
        val n = (sampleRate * 0.20).toInt()
        val out = ShortArray(n)
        var phase = 0.0
        var chirpPhase = 0.0
        for (i in 0 until n) {
            val t = i.toDouble() / sampleRate
            val startFreq = if (isHead) 210.0 else 145.0
            val freq = 42.0 + (startFreq - 42.0) * exp(-t * 28.0)
            phase += 2.0 * PI * freq / sampleRate
            val thump = sin(phase) * exp(-t * (if (isBlocked) 22.0 else 15.0)) * (if (isBlocked) 0.55 else 0.85)
            val crack = if (t < 0.025) Random.nextDouble(-1.0, 1.0) * exp(-t * 95.0) * 0.45 else 0.0

            var chirp = 0.0
            if (!isBlocked && t >= 0.02) {
                val chirpFreq = when {
                    isTurning && t >= 0.08 -> 1640.0
                    isHead -> 1380.0
                    else -> 1040.0
                }
                chirpPhase += 2.0 * PI * chirpFreq / sampleRate
                chirp = sin(chirpPhase) * exp(-(t - 0.02) * 18.0) * 0.34
            }
            val mixed = thump + crack + chirp
            out[i] = (mixed.coerceIn(-1.0, 1.0) * 32767).toInt().toShort()
        }
        return out
    }

    private fun synthWhistle(doublePulse: Boolean, duration: Double): ShortArray {
        val n = (sampleRate * duration).toInt()
        val out = ShortArray(n)
        var p1 = 0.0
        var p2 = 0.0
        for (i in 0 until n) {
            val t = i.toDouble() / sampleRate
            val norm = i.toDouble() / n
            val env = when {
                doublePulse && norm > 0.38 && norm < 0.48 -> 0.15
                else -> sin(norm * PI)
            }
            val f1 = if (doublePulse && norm > 0.45) 2840.0 else 2660.0
            p1 += 2.0 * PI * f1 / sampleRate
            p2 += 2.0 * PI * (f1 * 1.015) / sampleRate
            val trill = 0.8 + 0.2 * sin(2.0 * PI * 38.0 * t)
            val v = (sin(p1) * 0.6 + sin(p2) * 0.4) * env * trill * 0.34
            out[i] = (v.coerceIn(-1.0, 1.0) * 32767).toInt().toShort()
        }
        return out
    }

    private fun synthBell(freqs: FloatArray): ShortArray {
        val n = (sampleRate * 0.42).toInt()
        val out = ShortArray(n)
        freqs.forEachIndexed { idx, freq ->
            val start = (idx * 0.11 * sampleRate).toInt()
            for (i in start until n) {
                val t = (i - start).toDouble() / sampleRate
                val s = (sin(2.0 * PI * freq * t) + 0.35 * sin(2.0 * PI * freq * 2.0 * t)) * exp(-t * 9.0) * 0.42
                val sum = out[i] / 32767.0 + s
                out[i] = (sum.coerceIn(-1.0, 1.0) * 32767).toInt().toShort()
            }
        }
        return out
    }

    private fun synthBuzzer(): ShortArray {
        val n = (sampleRate * 0.25).toInt()
        val out = ShortArray(n)
        for (i in 0 until n) {
            val t = i.toDouble() / sampleRate
            val saw = ((t * 210.0) % 1.0) * 2.0 - 1.0
            val v = saw * exp(-t * 6.0) * 0.36
            out[i] = (v.coerceIn(-1.0, 1.0) * 32767).toInt().toShort()
        }
        return out
    }

    private fun synthFanfare(): ShortArray {
        val notes = doubleArrayOf(523.25, 659.25, 783.99, 1046.50)
        val n = (sampleRate * 0.85).toInt()
        val out = ShortArray(n)
        notes.forEachIndexed { idx, freq ->
            val start = (idx * 0.12 * sampleRate).toInt()
            for (i in start until n) {
                val t = (i - start).toDouble() / sampleRate
                val env = exp(-t * 5.2)
                val v = (sin(2.0 * PI * freq * t) * 0.7 + sin(2.0 * PI * freq * 1.5 * t) * 0.2) * env * 0.35
                val sum = out[i] / 32767.0 + v
                out[i] = (sum.coerceIn(-1.0, 1.0) * 32767).toInt().toShort()
            }
        }
        return out
    }

    private fun prepareFightMusicLoop() {
        // 16 sixteenth-note steps @ 128 BPM (each step = 0.1171875s -> total = 1.875s)
        val stepSec = 60.0 / 128.0 / 4.0
        val stepSamples = (sampleRate * stepSec).toInt()
        val total = stepSamples * 16
        val buf = DoubleArray(total)

        val bassNotes = doubleArrayOf(55.0, 55.0, 65.41, 55.0, 73.42, 55.0, 82.41, 65.41)
        val leadNotes = doubleArrayOf(
            220.0, 0.0, 261.63, 293.66, 329.63, 0.0, 392.0, 329.63,
            220.0, 0.0, 293.66, 329.63, 440.0, 392.0, 329.63, 261.63
        )

        for (step in 0 until 16) {
            val start = step * stepSamples
            // Kick on 0, 4, 8, 12
            if (step % 4 == 0) {
                val len = (sampleRate * 0.11).toInt()
                var ph = 0.0
                for (i in 0 until len) {
                    val idx = (start + i) % total
                    val t = i.toDouble() / sampleRate
                    val f = 42.0 + 92.0 * exp(-t * 36.0)
                    ph += 2.0 * PI * f / sampleRate
                    buf[idx] += sin(ph) * exp(-t * 20.0) * 0.42
                }
            }
            // Hi-hat on offbeats
            if (step % 2 == 1) {
                val len = (sampleRate * 0.035).toInt()
                for (i in 0 until len) {
                    val idx = (start + i) % total
                    val t = i.toDouble() / sampleRate
                    buf[idx] += Random.nextDouble(-1.0, 1.0) * exp(-t * 85.0) * 0.08
                }
            }
            // Snare on 4 & 12
            if (step == 4 || step == 12) {
                val len = (sampleRate * 0.09).toInt()
                for (i in 0 until len) {
                    val idx = (start + i) % total
                    val t = i.toDouble() / sampleRate
                    val tone = sin(2.0 * PI * 190.0 * t) * 0.3 + Random.nextDouble(-1.0, 1.0) * 0.45
                    buf[idx] += tone * exp(-t * 28.0) * 0.24
                }
            }
            // Driving bass on 8th notes
            if (step % 2 == 0) {
                val freq = bassNotes[(step / 2) % bassNotes.size]
                val len = (sampleRate * 0.18).toInt()
                for (i in 0 until len) {
                    val idx = (start + i) % total
                    val t = i.toDouble() / sampleRate
                    val wave = sin(2.0 * PI * freq * t) * 0.7 + sin(2.0 * PI * freq * 2.0 * t) * 0.25
                    buf[idx] += wave * exp(-t * 9.5) * 0.20
                }
            }
            // Synth pulse
            val lFreq = leadNotes[step]
            if (lFreq > 0.0) {
                val len = (sampleRate * 0.10).toInt()
                for (i in 0 until len) {
                    val idx = (start + i) % total
                    val t = i.toDouble() / sampleRate
                    buf[idx] += sin(2.0 * PI * lFreq * t) * exp(-t * 16.0) * 0.11
                }
            }
        }

        val out = ShortArray(total)
        for (i in 0 until total) {
            out[i] = (buf[i].coerceIn(-1.0, 1.0) * 32767).toInt().toShort()
        }
        musicBuffer = out
    }
}
