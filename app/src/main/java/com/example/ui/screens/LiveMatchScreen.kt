package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Cameraswitch
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Gamepad
import androidx.compose.material.icons.filled.OpenWith
import androidx.compose.material.icons.filled.Pause
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Shield
import androidx.compose.material.icons.filled.SportsMartialArts
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.CameraMode
import com.example.data.MatchLiveState
import com.example.data.UserSettings
import com.example.ui.components.VirtualJoystick
import com.example.ui.theme.ArenaColors
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.MedalGold
import com.example.ui.theme.OnDarkWhite

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun LiveMatchScreen(
    settings: UserSettings,
    liveState: MatchLiveState,
    isTrainingDummy: Boolean,
    onMove: (Float, Float) -> Unit,
    onAction: (String) -> Unit,
    onBlock: (Boolean) -> Unit,
    onPause: () -> Unit,
    onResume: () -> Unit,
    onRestart: () -> Unit,
    onCycleCamera: () -> Unit,
    onToggleTrainingDummy: () -> Unit,
    onPracticeGuideOpenChange: (Boolean) -> Unit = {},
    onExitToDashboard: () -> Unit,
    onOpenBracket: () -> Unit,
) {
    val c = ArenaColors.current
    val isTraining = liveState.matchMode == "training"
    val scale = settings.controlScale
    var showPracticeControlsOverlay by remember { mutableStateOf(false) }
    var hasAutoShownPracticeOverlay by remember { mutableStateOf(false) }

    LaunchedEffect(isTraining) {
        if (isTraining && !hasAutoShownPracticeOverlay) {
            showPracticeControlsOverlay = true
            hasAutoShownPracticeOverlay = true
        } else if (!isTraining) {
            showPracticeControlsOverlay = false
        }
    }

    LaunchedEffect(showPracticeControlsOverlay) {
        onPracticeGuideOpenChange(showPracticeControlsOverlay)
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding(),
    ) {
        val isCompactPortrait = maxWidth < 520.dp

        // 1. COMPACT SECONDARY TELEMETRY & UTILITY BAR (positioned cleanly below index.html HTML/CSS HUD + PSS strip)
        Column(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .fillMaxWidth()
                .padding(top = 104.dp, start = 12.dp, end = 12.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            SecondaryMatchBar(
                liveState = liveState,
                isTraining = isTraining,
                onPause = onPause,
                onCycleCamera = onCycleCamera,
            )

            // Training Mode Helper Strip OR AI Telemetry Pill
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (isTraining) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        FilterChip(
                            selected = isTrainingDummy,
                            onClick = onToggleTrainingDummy,
                            colors = FilterChipDefaults.filterChipColors(
                                containerColor = c.scrim.copy(alpha = 0.85f),
                                labelColor = c.textPrimary,
                                selectedContainerColor = ChungBlue,
                                selectedLabelColor = OnDarkWhite,
                            ),
                            label = {
                                Text(
                                    if (isTrainingDummy) "Dummy: Static" else "Dummy: Sparring",
                                    style = MaterialTheme.typography.labelSmall,
                                )
                            },
                            modifier = Modifier.testTag("training_dummy_chip"),
                        )
                        FilterChip(
                            selected = showPracticeControlsOverlay,
                            onClick = { showPracticeControlsOverlay = !showPracticeControlsOverlay },
                            colors = FilterChipDefaults.filterChipColors(
                                containerColor = c.scrim.copy(alpha = 0.85f),
                                labelColor = c.textPrimary,
                                selectedContainerColor = ChungBlue,
                                selectedLabelColor = OnDarkWhite,
                            ),
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Filled.Gamepad,
                                    contentDescription = null,
                                    modifier = Modifier.size(15.dp),
                                )
                            },
                            label = {
                                Text(
                                    text = "Controls",
                                    style = MaterialTheme.typography.labelSmall,
                                )
                            },
                            modifier = Modifier.testTag("training_controls_chip"),
                        )
                        Surface(
                            color = c.scrim.copy(alpha = 0.85f),
                            shape = RoundedCornerShape(10.dp),
                            border = BorderStroke(1.dp, c.border),
                        ) {
                            Text(
                                text = "PHASE: ${liveState.bluePhase.uppercase()}",
                                style = MaterialTheme.typography.labelSmall,
                                color = when (liveState.bluePhase) {
                                    "active" -> c.emeraldAccent
                                    "startup" -> c.goldAccent
                                    "recovery" -> c.hongAccent
                                    else -> c.textSecondary
                                },
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                            )
                        }
                    }
                } else if (settings.showAiTelemetry) {
                    Surface(
                        color = c.scrim.copy(alpha = 0.82f),
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, c.border.copy(alpha = 0.85f)),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Psychology,
                                contentDescription = null,
                                tint = c.chungAccent,
                                modifier = Modifier.size(15.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = "AI [${liveState.aiFsmState}] • ${liveState.aiAdaptation}",
                                style = MaterialTheme.typography.labelSmall,
                                color = c.textSecondary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }
            }
        }

        // 2. ERGONOMIC MULTI-TOUCH GAMEPLAY CONTROLS
        if (liveState.matchPhase == "fighting") {
            val joySize = (if (isCompactPortrait) 118f else 132f) * scale
            val btnSize = (if (isCompactPortrait) 54f else 60f) * scale

            // Left Thumb: Virtual Joystick
            VirtualJoystick(
                size = joySize.dp,
                onMove = onMove,
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(start = 14.dp, bottom = 14.dp),
            )

            // Right Thumb: Kicks, Punch, Guard & Evade Cluster
            Column(
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .padding(end = 12.dp, bottom = 12.dp),
                horizontalAlignment = Alignment.End,
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                // Row 1: High / Turning Kicks (+3 to +5 pts)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CombatButton(
                        label = "AXE",
                        sub = "3P",
                        accent = c.goldAccent,
                        size = btnSize.dp,
                        tag = "btn_axe_kick",
                        onClick = { onAction("naeryo_chagi") },
                    )
                    CombatButton(
                        label = "BACK",
                        sub = "4P",
                        accent = c.goldAccent,
                        size = btnSize.dp,
                        tag = "btn_back_kick",
                        onClick = { onAction("dwi_chagi") },
                    )
                    CombatButton(
                        label = "HOOK",
                        sub = "5P",
                        accent = c.hongAccent,
                        size = btnSize.dp,
                        tag = "btn_hook_kick",
                        onClick = { onAction("huryeo_chagi") },
                    )
                }

                // Row 2: Core Kyorugi Kicks (+2 pts)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    CombatButton(
                        label = "FRONT",
                        sub = "AP",
                        accent = c.chungAccent,
                        size = btnSize.dp,
                        tag = "btn_front_kick",
                        onClick = { onAction("ap_chagi") },
                    )
                    CombatButton(
                        label = "ROUND",
                        sub = "2P",
                        accent = ChungBlue,
                        size = btnSize.dp,
                        tag = "btn_round_kick",
                        onClick = { onAction("dollyo_chagi") },
                    )
                    CombatButton(
                        label = "SIDE",
                        sub = "YOP",
                        accent = c.chungAccent,
                        size = btnSize.dp,
                        tag = "btn_side_kick",
                        onClick = { onAction("yop_chagi") },
                    )
                }

                // Row 3: Punch, Evade & Hold-to-Block Guard
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    CombatButton(
                        label = "EVADE",
                        sub = "SLIP",
                        accent = c.textSecondary,
                        size = (btnSize * 0.9f).dp,
                        tag = "btn_evade",
                        onClick = { onAction("evade") },
                    )
                    CombatButton(
                        label = "PUNCH",
                        sub = "1P",
                        accent = c.emeraldAccent,
                        size = (btnSize * 0.95f).dp,
                        tag = "btn_punch",
                        onClick = { onAction("jireugi") },
                    )
                    HoldGuardButton(
                        size = (btnSize * 1.05f).dp,
                        onHoldChange = onBlock,
                    )
                }
            }
        }

        // 3. ROUND TRANSITION BANNER
        AnimatedVisibility(
            visible = liveState.matchPhase == "round_end",
            modifier = Modifier.align(Alignment.Center),
        ) {
            Card(
                colors = CardDefaults.cardColors(containerColor = c.surface.copy(alpha = 0.95f)),
                border = BorderStroke(1.5.dp, c.goldAccent),
                shape = RoundedCornerShape(18.dp),
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 28.dp, vertical = 18.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text(
                        "ROUND ${liveState.round} COMPLETE",
                        style = MaterialTheme.typography.headlineMedium,
                        color = c.goldAccent,
                    )
                    Text(
                        "CHUNG ${liveState.blueScore} — ${liveState.redScore} HONG",
                        style = MaterialTheme.typography.titleLarge,
                        color = c.textPrimary,
                    )
                }
            }
        }

        // 4. PAUSE MODAL
        if (liveState.matchPhase == "paused") {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(c.background.copy(alpha = 0.78f)),
                contentAlignment = Alignment.Center,
            ) {
                Card(
                    modifier = Modifier
                        .widthIn(max = 360.dp)
                        .fillMaxWidth()
                        .padding(20.dp),
                    colors = CardDefaults.cardColors(containerColor = c.surface),
                    border = BorderStroke(1.dp, c.border),
                    shape = RoundedCornerShape(20.dp),
                ) {
                    Column(
                        modifier = Modifier.padding(20.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        Text("MATCH PAUSED", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
                        Button(
                            onClick = onResume,
                            modifier = Modifier.fillMaxWidth().minimumInteractiveComponentSize().testTag("pause_resume_btn"),
                            colors = ButtonDefaults.buttonColors(containerColor = ChungBlue, contentColor = OnDarkWhite),
                        ) {
                            Icon(Icons.Filled.PlayArrow, contentDescription = null)
                            Spacer(Modifier.width(6.dp))
                            Text("RESUME")
                        }
                        OutlinedButton(
                            onClick = onRestart,
                            modifier = Modifier.fillMaxWidth().minimumInteractiveComponentSize().testTag("pause_restart_btn"),
                        ) {
                            Icon(Icons.Filled.Refresh, contentDescription = null)
                            Spacer(Modifier.width(6.dp))
                            Text("RESTART MATCH")
                        }
                        OutlinedButton(
                            onClick = onCycleCamera,
                            modifier = Modifier.fillMaxWidth().minimumInteractiveComponentSize(),
                        ) {
                            Icon(Icons.Filled.Cameraswitch, contentDescription = null)
                            Spacer(Modifier.width(6.dp))
                            Text("CAMERA: ${CameraMode.entries.find { it.id == liveState.cameraMode }?.label ?: "Broadcast"}")
                        }
                        OutlinedButton(
                            onClick = onExitToDashboard,
                            modifier = Modifier.fillMaxWidth().minimumInteractiveComponentSize().testTag("pause_exit_btn"),
                        ) {
                            Text("EXIT TO MENU", color = c.hongAccent)
                        }
                    }
                }
            }
        }

        // 5. POST-MATCH RESULTS & STATS OVERLAY
        if (liveState.matchPhase == "match_over") {
            MatchResultsOverlay(
                settings = settings,
                liveState = liveState,
                onRematch = onRestart,
                onOpenBracket = onOpenBracket,
                onExitToDashboard = onExitToDashboard,
            )
        }

        // 6. PRACTICE SECTION CONTROL SCHEME OVERLAY (Punches, Kicks, Movement)
        AnimatedVisibility(
            visible = isTraining && showPracticeControlsOverlay && liveState.matchPhase == "fighting",
            enter = fadeIn(),
            exit = fadeOut(),
            modifier = Modifier.fillMaxSize(),
        ) {
            PracticeControlSchemeOverlay(
                onDismiss = { showPracticeControlsOverlay = false },
            )
        }
    }
}

@Composable
private fun SecondaryMatchBar(
    liveState: MatchLiveState,
    isTraining: Boolean,
    onPause: () -> Unit,
    onCycleCamera: () -> Unit,
) {
    val c = ArenaColors.current
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        // Player Stamina & Gam-jeom
        Surface(
            color = c.scrim.copy(alpha = 0.82f),
            shape = RoundedCornerShape(10.dp),
            border = BorderStroke(1.dp, c.border.copy(alpha = 0.8f)),
            modifier = Modifier.weight(1f),
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Text("STM", style = MaterialTheme.typography.labelSmall, color = c.chungAccent)
                LinearProgressIndicator(
                    progress = { (liveState.blueStamina / 100f).coerceIn(0f, 1f) },
                    color = c.chungAccent,
                    trackColor = c.card,
                    modifier = Modifier
                        .weight(1f)
                        .height(5.dp)
                        .clip(RoundedCornerShape(3.dp)),
                )
                if (liveState.blueGamJeom > 0) {
                    Text("GJ:${liveState.blueGamJeom}", style = MaterialTheme.typography.labelSmall, color = c.goldAccent)
                }
            }
        }

        // Compact Pause, FPS & Camera Controls
        Surface(
            color = c.scrim.copy(alpha = 0.85f),
            shape = RoundedCornerShape(10.dp),
            border = BorderStroke(1.dp, c.border.copy(alpha = 0.85f)),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.padding(horizontal = 4.dp),
            ) {
                IconButton(
                    onClick = onPause,
                    modifier = Modifier.size(34.dp).testTag("hud_pause_button"),
                ) {
                    Icon(Icons.Filled.Pause, contentDescription = "Pause", tint = c.textPrimary, modifier = Modifier.size(17.dp))
                }
                Text(
                    text = if (isTraining) "${liveState.fps}FPS" else "${liveState.fps}",
                    style = MaterialTheme.typography.labelSmall,
                    color = c.textMuted,
                )
                IconButton(
                    onClick = onCycleCamera,
                    modifier = Modifier.size(34.dp).testTag("hud_camera_button"),
                ) {
                    Icon(Icons.Filled.Cameraswitch, contentDescription = "Switch Camera", tint = c.textSecondary, modifier = Modifier.size(17.dp))
                }
            }
        }

        // AI Stamina & Gam-jeom
        Surface(
            color = c.scrim.copy(alpha = 0.82f),
            shape = RoundedCornerShape(10.dp),
            border = BorderStroke(1.dp, c.border.copy(alpha = 0.8f)),
            modifier = Modifier.weight(1f),
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                if (liveState.redGamJeom > 0) {
                    Text("GJ:${liveState.redGamJeom}", style = MaterialTheme.typography.labelSmall, color = c.goldAccent)
                }
                LinearProgressIndicator(
                    progress = { (liveState.redStamina / 100f).coerceIn(0f, 1f) },
                    color = c.hongAccent,
                    trackColor = c.card,
                    modifier = Modifier
                        .weight(1f)
                        .height(5.dp)
                        .clip(RoundedCornerShape(3.dp)),
                )
                Text("STM", style = MaterialTheme.typography.labelSmall, color = c.hongAccent)
            }
        }
    }
}

@Composable
private fun CombatButton(
    label: String,
    sub: String,
    accent: Color,
    size: Dp,
    tag: String,
    onClick: () -> Unit,
) {
    val c = ArenaColors.current
    Surface(
        onClick = onClick,
        shape = CircleShape,
        color = c.scrim.copy(alpha = 0.80f),
        border = BorderStroke(2.dp, accent.copy(alpha = 0.85f)),
        modifier = Modifier
            .size(size)
            .minimumInteractiveComponentSize()
            .testTag(tag),
    ) {
        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp),
                color = c.textPrimary,
                maxLines = 1,
            )
            Text(
                text = sub,
                style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                color = accent,
            )
        }
    }
}

@Composable
private fun HoldGuardButton(
    size: Dp,
    onHoldChange: (Boolean) -> Unit,
) {
    val c = ArenaColors.current
    var held by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .size(size)
            .clip(CircleShape)
            .background(if (held) ChungBlue.copy(alpha = 0.90f) else c.scrim.copy(alpha = 0.82f))
            .border(2.dp, if (held) OnDarkWhite else c.chungAccent, CircleShape)
            .testTag("btn_guard")
            .pointerInput(Unit) {
                awaitEachGesture {
                    awaitFirstDown(requireUnconsumed = false)
                    held = true
                    onHoldChange(true)
                    waitForUpOrCancellation()
                    held = false
                    onHoldChange(false)
                }
            },
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(
                imageVector = Icons.Filled.Shield,
                contentDescription = "Hold to Guard",
                tint = if (held) OnDarkWhite else c.textPrimary,
                modifier = Modifier.size(18.dp),
            )
            Text(
                text = "GUARD",
                style = MaterialTheme.typography.labelSmall.copy(fontSize = 9.sp),
                color = if (held) OnDarkWhite else c.textPrimary,
            )
        }
    }
}

@Composable
private fun MatchResultsOverlay(
    settings: UserSettings,
    liveState: MatchLiveState,
    onRematch: () -> Unit,
    onOpenBracket: () -> Unit,
    onExitToDashboard: () -> Unit,
) {
    val c = ArenaColors.current
    val playerWon = liveState.winner == "blue"
    val accent = if (playerWon) c.chungAccent else c.hongAccent

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background.copy(alpha = 0.86f)),
        contentAlignment = Alignment.Center,
    ) {
        Card(
            modifier = Modifier
                .widthIn(max = 460.dp)
                .fillMaxWidth()
                .padding(16.dp),
            colors = CardDefaults.cardColors(containerColor = c.surface),
            border = BorderStroke(1.5.dp, accent),
            shape = RoundedCornerShape(22.dp),
        ) {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Icon(
                    imageVector = Icons.Filled.EmojiEvents,
                    contentDescription = "Match Result",
                    tint = if (playerWon) c.goldAccent else c.hongAccent,
                    modifier = Modifier.size(40.dp),
                )
                Text(
                    text = if (playerWon) "CHUNG VICTORY!" else "HONG VICTORY",
                    style = MaterialTheme.typography.headlineLarge,
                    color = accent,
                )
                Text(
                    text = "${liveState.winReason} • Rounds ${liveState.blueRounds} - ${liveState.redRounds}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = c.textSecondary,
                )

                // Explicit Winner & Loser Summary Cards
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    val winName = if (playerWon) settings.blueFighter.name else settings.redFighter.name
                    val winCorner = if (playerWon) "CHUNG" else "HONG"
                    val winPts = if (playerWon) liveState.blueScore else liveState.redScore
                    val loseName = if (playerWon) settings.redFighter.name else settings.blueFighter.name
                    val loseCorner = if (playerWon) "HONG" else "CHUNG"
                    val losePts = if (playerWon) liveState.redScore else liveState.blueScore

                    Surface(
                        color = c.goldAccent.copy(alpha = 0.14f),
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, c.goldAccent),
                        modifier = Modifier.weight(1f),
                    ) {
                        Column(
                            modifier = Modifier.padding(10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Text("WINNER", style = MaterialTheme.typography.labelSmall, color = c.goldAccent)
                            Text(winName, style = MaterialTheme.typography.titleMedium, color = c.textPrimary, maxLines = 1)
                            Text("$winCorner • $winPts PTS", style = MaterialTheme.typography.labelSmall, color = c.textSecondary)
                        }
                    }

                    Surface(
                        color = c.card,
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, c.border),
                        modifier = Modifier.weight(1f),
                    ) {
                        Column(
                            modifier = Modifier.padding(10.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Text("LOSER", style = MaterialTheme.typography.labelSmall, color = c.hongAccent)
                            Text(loseName, style = MaterialTheme.typography.titleMedium, color = c.textPrimary, maxLines = 1)
                            Text("$loseCorner • $losePts PTS", style = MaterialTheme.typography.labelSmall, color = c.textMuted)
                        }
                    }
                }

                // Match Stats Grid
                Surface(
                    color = c.card,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, c.border),
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        StatCompareRow("Strikes Landed", "${liveState.blueStats.strikesLanded}", "${liveState.redStats.strikesLanded}")
                        StatCompareRow("Head Kicks", "${liveState.blueStats.headHits}", "${liveState.redStats.headHits}")
                        StatCompareRow("Body Hits", "${liveState.blueStats.bodyHits}", "${liveState.redStats.bodyHits}")
                        StatCompareRow("Clean Blocks", "${liveState.blueStats.blocks}", "${liveState.redStats.blocks}")
                    }
                }

                if (liveState.events.isNotEmpty()) {
                    Column(
                        modifier = Modifier.fillMaxWidth(),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Text("KEY MATCH EVENTS", style = MaterialTheme.typography.labelSmall, color = c.textMuted)
                        liveState.events.take(4).forEach { ev ->
                            Text(
                                text = "R${ev.round} ${formatClock(ev.timeLeft)} • ${ev.actor.uppercase()}: ${ev.detail} (+${ev.points})",
                                style = MaterialTheme.typography.bodyMedium,
                                color = if (ev.actor == "blue") c.chungAccent else c.hongAccent,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedButton(
                        onClick = onExitToDashboard,
                        modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("result_menu_btn"),
                    ) {
                        Text("MENU")
                    }
                    if (liveState.matchMode == "tournament") {
                        Button(
                            onClick = onOpenBracket,
                            modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("result_bracket_btn"),
                            colors = ButtonDefaults.buttonColors(containerColor = MedalGold, contentColor = Color(0xFF070B14)),
                        ) {
                            Text("BRACKET")
                        }
                    } else {
                        Button(
                            onClick = onRematch,
                            modifier = Modifier.weight(1f).minimumInteractiveComponentSize().testTag("result_rematch_btn"),
                            colors = ButtonDefaults.buttonColors(containerColor = ChungBlue, contentColor = OnDarkWhite),
                        ) {
                            Text("REMATCH")
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun StatCompareRow(label: String, blueVal: String, redVal: String) {
    val c = ArenaColors.current
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(blueVal, style = MaterialTheme.typography.labelLarge, color = c.chungAccent)
        Text(label, style = MaterialTheme.typography.bodyMedium, color = c.textSecondary)
        Text(redVal, style = MaterialTheme.typography.labelLarge, color = c.hongAccent)
    }
}

private fun formatClock(seconds: Int): String {
    val s = seconds.coerceAtLeast(0)
    return "%d:%02d".format(s / 60, s % 60)
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun PracticeControlSchemeOverlay(
    onDismiss: () -> Unit,
) {
    val c = ArenaColors.current
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background.copy(alpha = 0.72f))
            .testTag("practice_controls_overlay"),
        contentAlignment = Alignment.Center,
    ) {
        Card(
            modifier = Modifier
                .widthIn(max = 560.dp)
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 20.dp),
            colors = CardDefaults.cardColors(containerColor = c.surface.copy(alpha = 0.97f)),
            border = BorderStroke(1.5.dp, c.chungAccent.copy(alpha = 0.7f)),
            shape = RoundedCornerShape(22.dp),
        ) {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(ChungBlue.copy(alpha = 0.18f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = Icons.Filled.SportsMartialArts,
                                contentDescription = null,
                                tint = c.chungAccent,
                                modifier = Modifier.size(22.dp),
                            )
                        }
                        Column {
                            Text(
                                text = "TAEKWONDO CONTROL SCHEME",
                                style = MaterialTheme.typography.titleMedium,
                                color = c.textPrimary,
                                fontWeight = FontWeight.ExtraBold,
                            )
                            Text(
                                text = "Practice Dojo • Movement, Punches & Kicks",
                                style = MaterialTheme.typography.labelSmall,
                                color = c.goldAccent,
                            )
                        }
                    }

                    IconButton(
                        onClick = onDismiss,
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("close_controls_overlay_btn"),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Close,
                            contentDescription = "Close Controls Guide",
                            tint = c.textSecondary,
                        )
                    }
                }

                // Movement & Defense Section
                ControlSectionCard(
                    title = "MOVEMENT & DEFENSE",
                    accent = c.chungAccent,
                    icon = Icons.Filled.OpenWith,
                ) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        ControlBindingBadge(
                            control = "Left Joystick",
                            action = "Advance / Retreat / Step",
                            detail = "Keys: W A S D or Arrows",
                            accent = c.chungAccent,
                        )
                        ControlBindingBadge(
                            control = "GUARD (Hold)",
                            action = "Double Forearm Block",
                            detail = "Keys: Shift / H",
                            accent = ChungBlue,
                        )
                        ControlBindingBadge(
                            control = "EVADE (SLIP)",
                            action = "Quick Back-Slip Dodge",
                            detail = "8 Stamina",
                            accent = c.textSecondary,
                        )
                    }
                }

                // Punches Section
                ControlSectionCard(
                    title = "PUNCHES",
                    accent = c.emeraldAccent,
                    icon = Icons.Filled.Shield,
                ) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        ControlBindingBadge(
                            control = "PUNCH (1P)",
                            action = "Momtong Jireugi • Straight Hogu Punch",
                            detail = "+1 PT • Key: Space",
                            accent = c.emeraldAccent,
                        )
                    }
                }

                // Kicks Section
                ControlSectionCard(
                    title = "KYORUGI KICKS",
                    accent = c.goldAccent,
                    icon = Icons.Filled.SportsMartialArts,
                ) {
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        ControlBindingBadge(
                            control = "FRONT (AP)",
                            action = "Ap Chagi • Front Snap",
                            detail = "+2 PTS • Key: J",
                            accent = c.chungAccent,
                        )
                        ControlBindingBadge(
                            control = "ROUND (2P)",
                            action = "Dollyo Chagi • Roundhouse",
                            detail = "+2 / +3 PTS • Key: K",
                            accent = ChungBlue,
                        )
                        ControlBindingBadge(
                            control = "SIDE (YOP)",
                            action = "Yop Chagi • Side Thrust",
                            detail = "+2 PTS • Key: L",
                            accent = c.chungAccent,
                        )
                        ControlBindingBadge(
                            control = "AXE (3P)",
                            action = "Naeryo Chagi • Head Chop",
                            detail = "+3 PTS • Key: I",
                            accent = c.goldAccent,
                        )
                        ControlBindingBadge(
                            control = "BACK (4P)",
                            action = "Dwi Chagi • Spinning Back",
                            detail = "+4 PTS • Key: U",
                            accent = c.goldAccent,
                        )
                        ControlBindingBadge(
                            control = "HOOK (5P)",
                            action = "Huryeo Chagi • Spin Hook",
                            detail = "+5 PTS • Key: O",
                            accent = c.hongAccent,
                        )
                    }
                }

                Button(
                    onClick = onDismiss,
                    modifier = Modifier
                        .fillMaxWidth()
                        .minimumInteractiveComponentSize()
                        .testTag("dismiss_controls_overlay_btn"),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = ChungBlue,
                        contentColor = OnDarkWhite,
                    ),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Icon(
                        imageVector = Icons.Filled.PlayArrow,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp),
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "GOT IT — START PRACTICE",
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }
        }
    }
}

@Composable
private fun ControlSectionCard(
    title: String,
    accent: Color,
    icon: ImageVector,
    content: @Composable () -> Unit,
) {
    val c = ArenaColors.current
    Surface(
        color = c.card.copy(alpha = 0.90f),
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, c.border),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = accent,
                    modifier = Modifier.size(16.dp),
                )
                Text(
                    text = title,
                    style = MaterialTheme.typography.labelLarge,
                    color = accent,
                    fontWeight = FontWeight.Bold,
                )
            }
            content()
        }
    }
}

@Composable
private fun ControlBindingBadge(
    control: String,
    action: String,
    detail: String,
    accent: Color,
) {
    val c = ArenaColors.current
    Surface(
        color = c.surface.copy(alpha = 0.92f),
        shape = RoundedCornerShape(10.dp),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.45f)),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            Text(
                text = control,
                style = MaterialTheme.typography.labelSmall,
                color = accent,
                fontWeight = FontWeight.ExtraBold,
            )
            Text(
                text = action,
                style = MaterialTheme.typography.bodySmall,
                color = c.textPrimary,
                fontWeight = FontWeight.SemiBold,
            )
            Text(
                text = detail,
                style = MaterialTheme.typography.labelSmall,
                color = c.textMuted,
            )
        }
    }
}
