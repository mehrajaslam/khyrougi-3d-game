package com.example.data

import org.json.JSONArray
import org.json.JSONObject

enum class AiDifficulty(val id: String, val label: String, val summary: String) {
    BEGINNER("beginner", "Beginner", "Single strikes, wider openings, gentle pacing"),
    INTERMEDIATE("intermediate", "Intermediate", "Basic distance control and reactive guard"),
    ADVANCED("advanced", "Advanced", "Counter timing, ring awareness and head kicks"),
    PROFESSIONAL("professional", "Professional", "Tactical pressure and stamina discipline"),
    CHAMPION("champion", "Champion", "Adaptive AI analyzing your combat habits"),
}

enum class CameraMode(val id: String, val label: String) {
    COMPETITION("competition", "Broadcast"),
    DYNAMIC("dynamic", "Dynamic"),
    TRAINING("training", "Close-Up"),
    REPLAY("replay", "Orbit"),
}

enum class GraphicsProfile(val id: String, val label: String, val description: String) {
    MOBILE("mobile", "Mobile Optimized", "Adaptive render scale, 512px shadows, 30-60 FPS"),
    HIGH("high", "High Fidelity", "Full crowd, volumetric spotlights, 1024px shadows"),
}

data class FighterConfig(
    val name: String = "LEE",
    val country: String = "KOR",
    val gender: String = "male",
    val skinTone: String = "medium",
    val belt: String = "black",
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("name", name)
        put("country", country)
        put("gender", gender)
        put("skinTone", skinTone)
        put("belt", belt)
    }
}

data class RulesConfig(
    val roundDurationSec: Int = 60,
    val totalRounds: Int = 3,
    val pointGapLimit: Int = 12,
    val maxGamJeomPerRound: Int = 5,
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("roundDurationSec", roundDurationSec)
        put("totalRounds", totalRounds)
        put("pointGapLimit", pointGapLimit)
        put("maxGamJeomPerRound", maxGamJeomPerRound)
    }
}

data class UserSettings(
    val blueFighter: FighterConfig = FighterConfig("LEE", "KOR", "male", "medium", "black"),
    val redFighter: FighterConfig = FighterConfig("SILVA", "BRA", "male", "fair", "black"),
    val difficulty: AiDifficulty = AiDifficulty.INTERMEDIATE,
    val cameraMode: CameraMode = CameraMode.COMPETITION,
    val graphicsProfile: GraphicsProfile = GraphicsProfile.MOBILE,
    val rules: RulesConfig = RulesConfig(),
    val soundEnabled: Boolean = true,
    val musicEnabled: Boolean = true,
    val showAiTelemetry: Boolean = true,
    val lockLandscapeInMatch: Boolean = false,
    val controlScale: Float = 1.0f,
    val darkMode: Boolean = true,
)

data class MatchEvent(
    val type: String,
    val round: Int,
    val timeLeft: Int,
    val actor: String,
    val detail: String,
    val points: Int,
    val isCounter: Boolean = false,
)

data class FighterStats(
    val strikesThrown: Int = 0,
    val strikesLanded: Int = 0,
    val headHits: Int = 0,
    val bodyHits: Int = 0,
    val blocks: Int = 0,
)

data class MatchLiveState(
    val matchMode: String = "idle",
    val matchPhase: String = "preview",
    val cameraMode: String = "competition",
    val graphicsProfile: String = "mobile",
    val fps: Int = 60,
    val round: Int = 1,
    val totalRounds: Int = 3,
    val timeLeft: Int = 60,
    val blueScore: Int = 0,
    val redScore: Int = 0,
    val blueHealth: Int = 100,
    val redHealth: Int = 100,
    val blueRounds: Int = 0,
    val redRounds: Int = 0,
    val blueGamJeom: Int = 0,
    val redGamJeom: Int = 0,
    val blueStamina: Int = 100,
    val redStamina: Int = 100,
    val blueState: String = "stance",
    val bluePhase: String = "none",
    val redState: String = "stance",
    val aiDifficulty: String = "intermediate",
    val aiFsmState: String = "IDLE",
    val aiIntent: String = "Observing stance",
    val aiAdaptation: String = "Learning opponent rhythm",
    val refCommand: String = "READY",
    val pssStatus: String = "PSS E-HOGU ARMED",
    val pssForce: Int = 0,
    val winner: String? = null,
    val winReason: String = "",
    val events: List<MatchEvent> = emptyList(),
    val blueStats: FighterStats = FighterStats(),
    val redStats: FighterStats = FighterStats(),
    val showcaseTechId: String = "dollyo_chagi",
    val showcasePhase: String = "none",
    val showcaseSpeed: Float = 1.0f,
    val showcaseAutoCycle: Boolean = true,
) {
    companion object {
        fun fromJson(raw: String): MatchLiveState {
            return try {
                val obj = JSONObject(raw)
                val evArray = obj.optJSONArray("events") ?: JSONArray()
                val events = buildList {
                    for (i in 0 until evArray.length()) {
                        val e = evArray.optJSONObject(i) ?: continue
                        val type = e.optString("type", "score")
                        val actor = if (type == "gamjeom") {
                            e.optString("offender", "blue")
                        } else {
                            e.optString("attacker", "blue")
                        }
                        val detail = if (type == "gamjeom") {
                            e.optString("reason", "Penalty")
                        } else {
                            "${e.optString("technique", "Kick")} (${e.optString("target", "body").uppercase()})"
                        }
                        add(
                            MatchEvent(
                                type = type,
                                round = e.optInt("round", 1),
                                timeLeft = e.optInt("timeLeft", 0),
                                actor = actor,
                                detail = detail,
                                points = e.optInt("points", 0),
                                isCounter = e.optBoolean("isCounter", false),
                            )
                        )
                    }
                }
                val statsObj = obj.optJSONObject("stats")
                val bStats = parseStats(statsObj?.optJSONObject("blue"))
                val rStats = parseStats(statsObj?.optJSONObject("red"))
                val winnerStr = if (obj.isNull("winner")) null else obj.optString("winner", "").takeIf { it.isNotEmpty() }

                MatchLiveState(
                    matchMode = obj.optString("matchMode", "idle"),
                    matchPhase = obj.optString("matchPhase", "preview"),
                    cameraMode = obj.optString("cameraMode", "competition"),
                    graphicsProfile = obj.optString("graphicsProfile", "mobile"),
                    fps = obj.optInt("fps", 60),
                    round = obj.optInt("round", 1),
                    totalRounds = obj.optInt("totalRounds", 3),
                    timeLeft = obj.optInt("timeLeft", 60),
                    blueScore = obj.optInt("blueScore", 0),
                    redScore = obj.optInt("redScore", 0),
                    blueHealth = obj.optInt("blueHealth", 100),
                    redHealth = obj.optInt("redHealth", 100),
                    blueRounds = obj.optInt("blueRounds", 0),
                    redRounds = obj.optInt("redRounds", 0),
                    blueGamJeom = obj.optInt("blueGamJeom", 0),
                    redGamJeom = obj.optInt("redGamJeom", 0),
                    blueStamina = obj.optInt("blueStamina", 100),
                    redStamina = obj.optInt("redStamina", 100),
                    blueState = obj.optString("blueState", "stance"),
                    bluePhase = obj.optString("bluePhase", "none"),
                    redState = obj.optString("redState", "stance"),
                    aiDifficulty = obj.optString("aiDifficulty", "intermediate"),
                    aiFsmState = obj.optString("aiFsmState", "IDLE"),
                    aiIntent = obj.optString("aiIntent", "Observing stance"),
                    aiAdaptation = obj.optString("aiAdaptation", "Learning rhythm"),
                    refCommand = obj.optString("refCommand", "READY"),
                    pssStatus = obj.optString("pssStatus", "PSS E-HOGU ARMED"),
                    pssForce = obj.optInt("pssForce", 0),
                    winner = winnerStr,
                    winReason = obj.optString("winReason", ""),
                    events = events,
                    blueStats = bStats,
                    redStats = rStats,
                    showcaseTechId = obj.optString("showcaseTechId", "dollyo_chagi"),
                    showcasePhase = obj.optString("showcasePhase", "none"),
                    showcaseSpeed = obj.optDouble("showcaseSpeed", 1.0).toFloat(),
                    showcaseAutoCycle = obj.optBoolean("showcaseAutoCycle", true),
                )
            } catch (_: Exception) {
                MatchLiveState()
            }
        }

        private fun parseStats(o: JSONObject?): FighterStats {
            if (o == null) return FighterStats()
            return FighterStats(
                strikesThrown = o.optInt("strikesThrown", 0),
                strikesLanded = o.optInt("strikesLanded", 0),
                headHits = o.optInt("headHits", 0),
                bodyHits = o.optInt("bodyHits", 0),
                blocks = o.optInt("blocks", 0),
            )
        }
    }
}

data class TournamentOpponent(
    val roundTitle: String,
    val fighter: FighterConfig,
    val difficulty: AiDifficulty,
    val completed: Boolean = false,
    val won: Boolean? = null,
    val scoreSummary: String = "",
)

data class KyorugiTechniqueInfo(
    val id: String,
    val koreanName: String,
    val englishName: String,
    val targetZone: String,
    val pointsLabel: String,
    val formTip: String,
)

object KyorugiTechniqueCatalog {
    val all: List<KyorugiTechniqueInfo> = listOf(
        KyorugiTechniqueInfo(
            id = "ap_chagi",
            koreanName = "Ap Chagi",
            englishName = "Front Snap Kick",
            targetZone = "Hogu / Trunk",
            pointsLabel = "+2 PTS",
            formTip = "Drive knee up straight, snap ball of foot forward, rechamber fast.",
        ),
        KyorugiTechniqueInfo(
            id = "dollyo_chagi",
            koreanName = "Dollyo Chagi",
            englishName = "Roundhouse Kick",
            targetZone = "Hogu / Head",
            pointsLabel = "+2 / +3 PTS",
            formTip = "Pivot standing foot 90°, rotate hips horizontal, whip instep cleanly.",
        ),
        KyorugiTechniqueInfo(
            id = "yop_chagi",
            koreanName = "Yop Chagi",
            englishName = "Side Thrust Kick",
            targetZone = "Hogu / Trunk",
            pointsLabel = "+2 PTS",
            formTip = "Chamber knee tight to chest, align hip sideways, drive heel linear.",
        ),
        KyorugiTechniqueInfo(
            id = "dwi_chagi",
            koreanName = "Dwi Chagi",
            englishName = "Spinning Back Kick",
            targetZone = "Hogu (Turning)",
            pointsLabel = "+4 PTS",
            formTip = "Pivot 180°, spot target over shoulder, thrust heel straight back.",
        ),
        KyorugiTechniqueInfo(
            id = "naeryo_chagi",
            koreanName = "Naeryo Chagi",
            englishName = "Axe Kick",
            targetZone = "Headgear",
            pointsLabel = "+3 PTS",
            formTip = "Swing leg high above head height, then chop heel forcefully down.",
        ),
        KyorugiTechniqueInfo(
            id = "huryeo_chagi",
            koreanName = "Momdollyo Huryeo Chagi",
            englishName = "Spinning Hook Kick",
            targetZone = "Head (Turning)",
            pointsLabel = "+5 PTS",
            formTip = "Full 360° rotational momentum, whip heel across head and hook.",
        ),
        KyorugiTechniqueInfo(
            id = "jireugi",
            koreanName = "Momtong Jireugi",
            englishName = "Straight Body Punch",
            targetZone = "Hogu / Trunk",
            pointsLabel = "+1 PT",
            formTip = "Drop stance, twist hips forward, drive rear fist with crisp hikite.",
        ),
    )

    fun findById(id: String): KyorugiTechniqueInfo =
        all.firstOrNull { it.id == id } ?: all[1]
}
