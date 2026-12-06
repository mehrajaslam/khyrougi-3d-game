package com.example.viewmodel

import android.app.Application
import android.webkit.WebView
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.AiDifficulty
import com.example.data.CameraMode
import com.example.data.FighterConfig
import com.example.data.GraphicsProfile
import com.example.data.MatchLiveState
import com.example.data.RulesConfig
import com.example.data.SettingsRepository
import com.example.data.TournamentOpponent
import com.example.data.UserSettings
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.lang.ref.WeakReference

class KyorugiViewModel(application: Application) : AndroidViewModel(application) {

    private val repo = SettingsRepository(application)

    val settings: StateFlow<UserSettings> = repo.settingsFlow.stateIn(
        scope = viewModelScope,
        started = SharingStarted.Eagerly,
        initialValue = UserSettings(),
    )

    private val _liveState = MutableStateFlow(MatchLiveState())
    val liveState: StateFlow<MatchLiveState> = _liveState.asStateFlow()

    private val _engineReady = MutableStateFlow(false)
    val engineReady: StateFlow<Boolean> = _engineReady.asStateFlow()

    private val _trainingDummy = MutableStateFlow(false)
    val trainingDummy: StateFlow<Boolean> = _trainingDummy.asStateFlow()

    private val _tournamentBracket = MutableStateFlow(createDefaultBracket())
    val tournamentBracket: StateFlow<List<TournamentOpponent>> = _tournamentBracket.asStateFlow()

    private val _activeTournamentIndex = MutableStateFlow<Int?>(null)
    val activeTournamentIndex: StateFlow<Int?> = _activeTournamentIndex.asStateFlow()

    private var webViewRef: WeakReference<WebView>? = null
    private var lastRecordedMatchOver = false

    fun attachWebView(webView: WebView) {
        webViewRef = WeakReference(webView)
    }

    fun onEnginePageLoaded() {
        _engineReady.value = true
        val s = settings.value
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setGraphicsProfile('${s.graphicsProfile.id}');")
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setArenaTheme(${s.darkMode});")
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setSoundEnabled(${s.soundEnabled});")
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setMusicEnabled(${s.musicEnabled});")
        evalJs("window.KyorugiEngine && window.KyorugiEngine.rebuildFighter('blue', ${s.blueFighter.toJson()});")
        evalJs("window.KyorugiEngine && window.KyorugiEngine.rebuildFighter('red', ${s.redFighter.toJson()});")
    }

    fun onBridgeMatchState(json: String) {
        val parsed = MatchLiveState.fromJson(json)
        _liveState.value = parsed

        if (parsed.matchPhase == "match_over" && !lastRecordedMatchOver) {
            lastRecordedMatchOver = true
            val idx = _activeTournamentIndex.value
            if (idx != null && parsed.matchMode == "tournament") {
                recordTournamentResult(idx, parsed)
            }
        } else if (parsed.matchPhase == "fighting") {
            lastRecordedMatchOver = false
        }
    }

    private fun evalJs(script: String) {
        val wv = webViewRef?.get() ?: return
        wv.post {
            wv.evaluateJavascript(script, null)
        }
    }

    fun startQuickMatch() {
        _activeTournamentIndex.value = null
        lastRecordedMatchOver = false
        val s = settings.value
        val opts = JSONObject().apply {
            put("mode", "quick")
            put("difficulty", s.difficulty.id)
            put("cameraMode", s.cameraMode.id)
            put("trainingDummy", false)
            put("blue", s.blueFighter.toJson())
            put("red", s.redFighter.toJson())
            put("rules", s.rules.toJson())
        }
        evalJs("window.KyorugiEngine && window.KyorugiEngine.startMatch($opts);")
    }

    fun startTrainingMode() {
        _activeTournamentIndex.value = null
        lastRecordedMatchOver = false
        val s = settings.value
        val opts = JSONObject().apply {
            put("mode", "training")
            put("difficulty", AiDifficulty.INTERMEDIATE.id)
            put("cameraMode", CameraMode.TRAINING.id)
            put("trainingDummy", _trainingDummy.value)
            put("blue", s.blueFighter.toJson())
            put("red", s.redFighter.toJson())
            put("rules", s.rules.toJson())
        }
        evalJs("window.KyorugiEngine && window.KyorugiEngine.startMatch($opts);")
    }

    fun startTournamentMatch(stageIndex: Int) {
        val bracket = _tournamentBracket.value
        val opp = bracket.getOrNull(stageIndex) ?: return
        _activeTournamentIndex.value = stageIndex
        lastRecordedMatchOver = false
        val s = settings.value
        val opts = JSONObject().apply {
            put("mode", "tournament")
            put("difficulty", opp.difficulty.id)
            put("cameraMode", s.cameraMode.id)
            put("trainingDummy", false)
            put("blue", s.blueFighter.toJson())
            put("red", opp.fighter.toJson())
            put("rules", s.rules.toJson())
        }
        evalJs("window.KyorugiEngine && window.KyorugiEngine.startMatch($opts);")
    }

    private fun recordTournamentResult(stageIndex: Int, state: MatchLiveState) {
        val playerWon = state.winner == "blue"
        val updated = _tournamentBracket.value.mapIndexed { index, item ->
            if (index == stageIndex) {
                item.copy(
                    completed = true,
                    won = playerWon,
                    scoreSummary = "${state.blueRounds}-${state.redRounds} Rds (${state.blueScore}:${state.redScore})",
                )
            } else {
                item
            }
        }
        _tournamentBracket.value = updated
    }

    fun resetTournament() {
        _tournamentBracket.value = createDefaultBracket()
        _activeTournamentIndex.value = null
    }

    fun setPreviewMode() {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setPreviewMode();")
    }

    fun startShowcase(techId: String = "dollyo_chagi") {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.startShowcase('$techId');")
    }

    fun playShowcaseTech(techId: String) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.playShowcaseTech('$techId');")
    }

    fun setShowcaseSpeed(speed: Float) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setShowcaseSpeed($speed);")
    }

    fun setShowcaseAutoCycle(enabled: Boolean) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setShowcaseAutoCycle($enabled);")
    }

    fun pauseMatch() {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.pauseMatch();")
    }

    fun resumeMatch() {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.resumeMatch();")
    }

    fun restartMatch() {
        lastRecordedMatchOver = false
        evalJs("window.KyorugiEngine && window.KyorugiEngine.restartMatch();")
    }

    fun sendTouchMove(x: Float, z: Float) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setTouchMove($x, $z);")
    }

    fun triggerAction(actionId: String) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.triggerAction('$actionId');")
    }

    fun setBlock(active: Boolean) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setBlock($active);")
    }

    fun toggleTrainingDummy() {
        val next = !_trainingDummy.value
        _trainingDummy.value = next
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setTrainingDummy($next);")
    }

    fun setPracticeGuideOpen(open: Boolean) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setPracticeGuideOpen($open);")
    }

    fun setCameraMode(mode: CameraMode) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setCameraMode('${mode.id}');")
        viewModelScope.launch {
            repo.updateSettings { it.copy(cameraMode = mode) }
        }
    }

    fun updateFighter(corner: String, config: FighterConfig) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.rebuildFighter('$corner', ${config.toJson()});")
        viewModelScope.launch {
            repo.updateSettings {
                if (corner == "blue") it.copy(blueFighter = config)
                else it.copy(redFighter = config)
            }
        }
    }

    fun updateDifficulty(difficulty: AiDifficulty) {
        viewModelScope.launch {
            repo.updateSettings { it.copy(difficulty = difficulty) }
        }
    }

    fun updateGraphicsProfile(profile: GraphicsProfile) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setGraphicsProfile('${profile.id}');")
        viewModelScope.launch {
            repo.updateSettings { it.copy(graphicsProfile = profile) }
        }
    }

    fun updateRules(rules: RulesConfig) {
        viewModelScope.launch {
            repo.updateSettings { it.copy(rules = rules) }
        }
    }

    fun updateSoundEnabled(enabled: Boolean) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setSoundEnabled($enabled);")
        viewModelScope.launch {
            repo.updateSettings { it.copy(soundEnabled = enabled) }
        }
    }

    fun updateMusicEnabled(enabled: Boolean) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setMusicEnabled($enabled);")
        viewModelScope.launch {
            repo.updateSettings { it.copy(musicEnabled = enabled) }
        }
    }

    fun updateAiTelemetryVisible(visible: Boolean) {
        viewModelScope.launch {
            repo.updateSettings { it.copy(showAiTelemetry = visible) }
        }
    }

    fun updateLockLandscape(lock: Boolean) {
        viewModelScope.launch {
            repo.updateSettings { it.copy(lockLandscapeInMatch = lock) }
        }
    }

    fun updateControlScale(scale: Float) {
        viewModelScope.launch {
            repo.updateSettings { it.copy(controlScale = scale.coerceIn(0.8f, 1.25f)) }
        }
    }

    fun updateDarkMode(darkMode: Boolean) {
        evalJs("window.KyorugiEngine && window.KyorugiEngine.setArenaTheme($darkMode);")
        viewModelScope.launch {
            repo.updateSettings { it.copy(darkMode = darkMode) }
        }
    }

    private fun createDefaultBracket(): List<TournamentOpponent> = listOf(
        TournamentOpponent(
            roundTitle = "Quarterfinal",
            fighter = FighterConfig("TANAKA", "JPN", "male", "fair", "red"),
            difficulty = AiDifficulty.INTERMEDIATE,
        ),
        TournamentOpponent(
            roundTitle = "Semifinal",
            fighter = FighterConfig("MORENO", "ESP", "female", "olive", "black"),
            difficulty = AiDifficulty.ADVANCED,
        ),
        TournamentOpponent(
            roundTitle = "Grand Final",
            fighter = FighterConfig("JANG", "KOR", "male", "medium", "black"),
            difficulty = AiDifficulty.CHAMPION,
        ),
    )
}
