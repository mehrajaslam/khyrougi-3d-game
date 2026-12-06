package com.example.data

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.floatPreferencesKey
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "kyorugi_prefs")

class SettingsRepository(private val context: Context) {

    private object Keys {
        val BLUE_NAME = stringPreferencesKey("blue_name")
        val BLUE_COUNTRY = stringPreferencesKey("blue_country")
        val BLUE_GENDER = stringPreferencesKey("blue_gender")
        val BLUE_SKIN = stringPreferencesKey("blue_skin")
        val BLUE_BELT = stringPreferencesKey("blue_belt")

        val RED_NAME = stringPreferencesKey("red_name")
        val RED_COUNTRY = stringPreferencesKey("red_country")
        val RED_GENDER = stringPreferencesKey("red_gender")
        val RED_SKIN = stringPreferencesKey("red_skin")
        val RED_BELT = stringPreferencesKey("red_belt")

        val DIFFICULTY = stringPreferencesKey("difficulty")
        val CAMERA_MODE = stringPreferencesKey("camera_mode")
        val GRAPHICS = stringPreferencesKey("graphics_profile")
        val ROUND_SECONDS = intPreferencesKey("round_seconds")
        val TOTAL_ROUNDS = intPreferencesKey("total_rounds")
        val SOUND_ENABLED = booleanPreferencesKey("sound_enabled")
        val MUSIC_ENABLED = booleanPreferencesKey("music_enabled")
        val AI_TELEMETRY = booleanPreferencesKey("ai_telemetry")
        val LOCK_LANDSCAPE = booleanPreferencesKey("lock_landscape")
        val CONTROL_SCALE = floatPreferencesKey("control_scale")
        val DARK_MODE = booleanPreferencesKey("dark_mode")
    }

    val settingsFlow: Flow<UserSettings> = context.dataStore.data.map { prefs ->
        UserSettings(
            blueFighter = FighterConfig(
                name = prefs[Keys.BLUE_NAME] ?: "LEE",
                country = prefs[Keys.BLUE_COUNTRY] ?: "KOR",
                gender = prefs[Keys.BLUE_GENDER] ?: "male",
                skinTone = prefs[Keys.BLUE_SKIN] ?: "medium",
                belt = prefs[Keys.BLUE_BELT] ?: "black",
            ),
            redFighter = FighterConfig(
                name = prefs[Keys.RED_NAME] ?: "SILVA",
                country = prefs[Keys.RED_COUNTRY] ?: "BRA",
                gender = prefs[Keys.RED_GENDER] ?: "male",
                skinTone = prefs[Keys.RED_SKIN] ?: "fair",
                belt = prefs[Keys.RED_BELT] ?: "black",
            ),
            difficulty = AiDifficulty.entries.find { it.id == prefs[Keys.DIFFICULTY] }
                ?: AiDifficulty.INTERMEDIATE,
            cameraMode = CameraMode.entries.find { it.id == prefs[Keys.CAMERA_MODE] }
                ?: CameraMode.COMPETITION,
            graphicsProfile = GraphicsProfile.entries.find { it.id == prefs[Keys.GRAPHICS] }
                ?: GraphicsProfile.MOBILE,
            rules = RulesConfig(
                roundDurationSec = prefs[Keys.ROUND_SECONDS] ?: 60,
                totalRounds = prefs[Keys.TOTAL_ROUNDS] ?: 3,
            ),
            soundEnabled = prefs[Keys.SOUND_ENABLED] ?: true,
            musicEnabled = prefs[Keys.MUSIC_ENABLED] ?: true,
            showAiTelemetry = prefs[Keys.AI_TELEMETRY] ?: true,
            lockLandscapeInMatch = prefs[Keys.LOCK_LANDSCAPE] ?: false,
            controlScale = prefs[Keys.CONTROL_SCALE] ?: 1.0f,
            darkMode = prefs[Keys.DARK_MODE] ?: true,
        )
    }

    suspend fun updateSettings(transform: (UserSettings) -> UserSettings) {
        context.dataStore.edit { prefs ->
            val current = UserSettings(
                blueFighter = FighterConfig(
                    name = prefs[Keys.BLUE_NAME] ?: "LEE",
                    country = prefs[Keys.BLUE_COUNTRY] ?: "KOR",
                    gender = prefs[Keys.BLUE_GENDER] ?: "male",
                    skinTone = prefs[Keys.BLUE_SKIN] ?: "medium",
                    belt = prefs[Keys.BLUE_BELT] ?: "black",
                ),
                redFighter = FighterConfig(
                    name = prefs[Keys.RED_NAME] ?: "SILVA",
                    country = prefs[Keys.RED_COUNTRY] ?: "BRA",
                    gender = prefs[Keys.RED_GENDER] ?: "male",
                    skinTone = prefs[Keys.RED_SKIN] ?: "fair",
                    belt = prefs[Keys.RED_BELT] ?: "black",
                ),
                difficulty = AiDifficulty.entries.find { it.id == prefs[Keys.DIFFICULTY] }
                    ?: AiDifficulty.INTERMEDIATE,
                cameraMode = CameraMode.entries.find { it.id == prefs[Keys.CAMERA_MODE] }
                    ?: CameraMode.COMPETITION,
                graphicsProfile = GraphicsProfile.entries.find { it.id == prefs[Keys.GRAPHICS] }
                    ?: GraphicsProfile.MOBILE,
                rules = RulesConfig(
                    roundDurationSec = prefs[Keys.ROUND_SECONDS] ?: 60,
                    totalRounds = prefs[Keys.TOTAL_ROUNDS] ?: 3,
                ),
                soundEnabled = prefs[Keys.SOUND_ENABLED] ?: true,
                musicEnabled = prefs[Keys.MUSIC_ENABLED] ?: true,
                showAiTelemetry = prefs[Keys.AI_TELEMETRY] ?: true,
                lockLandscapeInMatch = prefs[Keys.LOCK_LANDSCAPE] ?: false,
                controlScale = prefs[Keys.CONTROL_SCALE] ?: 1.0f,
                darkMode = prefs[Keys.DARK_MODE] ?: true,
            )
            val next = transform(current)
            prefs[Keys.BLUE_NAME] = next.blueFighter.name
            prefs[Keys.BLUE_COUNTRY] = next.blueFighter.country
            prefs[Keys.BLUE_GENDER] = next.blueFighter.gender
            prefs[Keys.BLUE_SKIN] = next.blueFighter.skinTone
            prefs[Keys.BLUE_BELT] = next.blueFighter.belt

            prefs[Keys.RED_NAME] = next.redFighter.name
            prefs[Keys.RED_COUNTRY] = next.redFighter.country
            prefs[Keys.RED_GENDER] = next.redFighter.gender
            prefs[Keys.RED_SKIN] = next.redFighter.skinTone
            prefs[Keys.RED_BELT] = next.redFighter.belt

            prefs[Keys.DIFFICULTY] = next.difficulty.id
            prefs[Keys.CAMERA_MODE] = next.cameraMode.id
            prefs[Keys.GRAPHICS] = next.graphicsProfile.id
            prefs[Keys.ROUND_SECONDS] = next.rules.roundDurationSec
            prefs[Keys.TOTAL_ROUNDS] = next.rules.totalRounds
            prefs[Keys.SOUND_ENABLED] = next.soundEnabled
            prefs[Keys.MUSIC_ENABLED] = next.musicEnabled
            prefs[Keys.AI_TELEMETRY] = next.showAiTelemetry
            prefs[Keys.LOCK_LANDSCAPE] = next.lockLandscapeInMatch
            prefs[Keys.CONTROL_SCALE] = next.controlScale
            prefs[Keys.DARK_MODE] = next.darkMode
        }
    }
}
