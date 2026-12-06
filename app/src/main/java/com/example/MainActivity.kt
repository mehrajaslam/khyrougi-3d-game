package com.example

import android.content.pm.ActivityInfo
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.example.data.CameraMode
import com.example.ui.components.ThreeArenaWebView
import com.example.ui.screens.FighterStudioScreen
import com.example.ui.screens.HomeDashboardScreen
import com.example.ui.screens.KickShowcaseScreen
import com.example.ui.screens.LiveMatchScreen
import com.example.ui.screens.MatchSetupScreen
import com.example.ui.screens.SettingsScreen
import com.example.ui.screens.TournamentScreen
import com.example.ui.theme.KyorugiTheme
import com.example.viewmodel.KyorugiViewModel

object Routes {
    const val DASHBOARD = "dashboard"
    const val STUDIO = "fighter_studio"
    const val MATCH_SETUP = "match_setup"
    const val TOURNAMENT = "tournament"
    const val SETTINGS = "settings"
    const val SHOWCASE = "kick_showcase"
    const val LIVE_MATCH = "live_match"
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val vm: KyorugiViewModel = viewModel()
            val settings by vm.settings.collectAsStateWithLifecycle()
            val liveState by vm.liveState.collectAsStateWithLifecycle()
            val engineReady by vm.engineReady.collectAsStateWithLifecycle()
            val trainingDummy by vm.trainingDummy.collectAsStateWithLifecycle()
            val bracket by vm.tournamentBracket.collectAsStateWithLifecycle()

            val view = LocalView.current
            if (!view.isInEditMode) {
                SideEffect {
                    val controller = WindowCompat.getInsetsController(window, view)
                    controller.isAppearanceLightStatusBars = !settings.darkMode
                    controller.isAppearanceLightNavigationBars = !settings.darkMode
                }
            }

            KyorugiTheme(darkTheme = settings.darkMode) {

                val navController = rememberNavController()
                val backStackEntry by navController.currentBackStackEntryAsState()
                val currentRoute = backStackEntry?.destination?.route

                // Optional landscape orientation lock during matches
                LaunchedEffect(currentRoute, settings.lockLandscapeInMatch) {
                    requestedOrientation = if (currentRoute == Routes.LIVE_MATCH && settings.lockLandscapeInMatch) {
                        ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                    } else {
                        ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
                    }
                }

                // Keep 3D WebView in preview orbit when not in active fight or showcase
                LaunchedEffect(currentRoute) {
                    if (currentRoute != Routes.LIVE_MATCH && currentRoute != Routes.SHOWCASE && engineReady) {
                        vm.setPreviewMode()
                    }
                }

                Box(modifier = Modifier.fillMaxSize()) {
                    // Persistent hardware-accelerated Three.js WebGL Engine Layer
                    ThreeArenaWebView(
                        modifier = Modifier.fillMaxSize(),
                        onWebViewReady = { vm.attachWebView(it) },
                        onPageLoaded = { vm.onEnginePageLoaded() },
                        onMatchStateJson = { vm.onBridgeMatchState(it) },
                    )

                    // Compose Navigation UI Overlay
                    NavHost(
                        navController = navController,
                        startDestination = Routes.DASHBOARD,
                        modifier = Modifier.fillMaxSize(),
                    ) {
                        composable(Routes.DASHBOARD) {
                            HomeDashboardScreen(
                                settings = settings,
                                engineReady = engineReady,
                                fps = liveState.fps,
                                onQuickFight = {
                                    vm.startQuickMatch()
                                    navController.navigate(Routes.LIVE_MATCH)
                                },
                                onMatchSetup = {
                                    navController.navigate(Routes.MATCH_SETUP)
                                },
                                onTournament = {
                                    navController.navigate(Routes.TOURNAMENT)
                                },
                                onTraining = {
                                    vm.startTrainingMode()
                                    navController.navigate(Routes.LIVE_MATCH)
                                },
                                onKickShowcase = {
                                    vm.startShowcase()
                                    navController.navigate(Routes.SHOWCASE)
                                },
                                onFighterStudio = {
                                    navController.navigate(Routes.STUDIO)
                                },
                                onSettings = {
                                    navController.navigate(Routes.SETTINGS)
                                },
                                onToggleDarkMode = { vm.updateDarkMode(it) },
                            )
                        }

                        composable(Routes.STUDIO) {
                            FighterStudioScreen(
                                settings = settings,
                                onUpdateFighter = { corner, cfg -> vm.updateFighter(corner, cfg) },
                                onStartFight = {
                                    vm.startQuickMatch()
                                    navController.navigate(Routes.LIVE_MATCH)
                                },
                                onBack = { navController.popBackStack() },
                            )
                        }

                        composable(Routes.MATCH_SETUP) {
                            MatchSetupScreen(
                                settings = settings,
                                onSelectDifficulty = { vm.updateDifficulty(it) },
                                onSelectCamera = { vm.setCameraMode(it) },
                                onUpdateRules = { vm.updateRules(it) },
                                onLaunchMatch = {
                                    vm.startQuickMatch()
                                    navController.navigate(Routes.LIVE_MATCH)
                                },
                                onBack = { navController.popBackStack() },
                            )
                        }

                        composable(Routes.TOURNAMENT) {
                            TournamentScreen(
                                settings = settings,
                                bracket = bracket,
                                onPlayStage = { stageIdx ->
                                    vm.startTournamentMatch(stageIdx)
                                    navController.navigate(Routes.LIVE_MATCH)
                                },
                                onResetBracket = { vm.resetTournament() },
                                onBack = { navController.popBackStack() },
                            )
                        }

                        composable(Routes.SETTINGS) {
                            SettingsScreen(
                                settings = settings,
                                onGraphicsProfile = { vm.updateGraphicsProfile(it) },
                                onDarkModeToggle = { vm.updateDarkMode(it) },
                                onSoundToggle = { vm.updateSoundEnabled(it) },
                                onMusicToggle = { vm.updateMusicEnabled(it) },
                                onAiTelemetryToggle = { vm.updateAiTelemetryVisible(it) },
                                onLockLandscapeToggle = { vm.updateLockLandscape(it) },
                                onControlScale = { vm.updateControlScale(it) },
                                onBack = { navController.popBackStack() },
                            )
                        }

                        composable(Routes.SHOWCASE) {
                            BackHandler {
                                vm.setPreviewMode()
                                navController.popBackStack()
                            }
                            KickShowcaseScreen(
                                liveState = liveState,
                                onSelectTech = { techId -> vm.playShowcaseTech(techId) },
                                onReplayTech = { techId -> vm.playShowcaseTech(techId) },
                                onToggleSlowMo = { slow -> vm.setShowcaseSpeed(if (slow) 0.45f else 1.0f) },
                                onToggleAutoCycle = { auto -> vm.setShowcaseAutoCycle(auto) },
                                onBack = {
                                    vm.setPreviewMode()
                                    navController.popBackStack()
                                },
                            )
                        }

                        composable(Routes.LIVE_MATCH) {
                            BackHandler {
                                if (liveState.matchPhase == "fighting") {
                                    vm.pauseMatch()
                                } else {
                                    vm.setPreviewMode()
                                    navController.popBackStack()
                                }
                            }
                            LiveMatchScreen(
                                settings = settings,
                                liveState = liveState,
                                isTrainingDummy = trainingDummy,
                                onMove = { x, z -> vm.sendTouchMove(x, z) },
                                onAction = { action -> vm.triggerAction(action) },
                                onBlock = { active -> vm.setBlock(active) },
                                onPause = { vm.pauseMatch() },
                                onResume = { vm.resumeMatch() },
                                onRestart = { vm.restartMatch() },
                                onCycleCamera = {
                                    val modes = CameraMode.entries
                                    val idx = modes.indexOfFirst { it.id == liveState.cameraMode }
                                    val next = modes[(idx + 1) % modes.size]
                                    vm.setCameraMode(next)
                                },
                                onToggleTrainingDummy = { vm.toggleTrainingDummy() },
                                onPracticeGuideOpenChange = { vm.setPracticeGuideOpen(it) },
                                onExitToDashboard = {
                                    vm.setPreviewMode()
                                    navController.popBackStack(Routes.DASHBOARD, inclusive = false)
                                },
                                onOpenBracket = {
                                    vm.setPreviewMode()
                                    navController.popBackStack(Routes.TOURNAMENT, inclusive = false)
                                },
                            )
                        }
                    }
                }
            }
        }
    }
}
