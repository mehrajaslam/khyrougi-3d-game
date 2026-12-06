package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.FlashOn
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.AiDifficulty
import com.example.data.CameraMode
import com.example.data.RulesConfig
import com.example.data.UserSettings
import com.example.ui.theme.ArenaColors
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.OnDarkWhite

@Composable
fun MatchSetupScreen(
    settings: UserSettings,
    onSelectDifficulty: (AiDifficulty) -> Unit,
    onSelectCamera: (CameraMode) -> Unit,
    onUpdateRules: (RulesConfig) -> Unit,
    onLaunchMatch: () -> Unit,
    onBack: () -> Unit,
) {
    val c = ArenaColors.current

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background.copy(alpha = 0.93f))
            .statusBarsPadding()
            .navigationBarsPadding(),
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 720.dp)
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("setup_back_button"),
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = c.textPrimary,
                    )
                }
                Text(
                    text = "MATCH SETUP",
                    style = MaterialTheme.typography.headlineMedium,
                    color = c.textPrimary,
                )
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                // Tale of the Tape Card
                Card(
                    colors = CardDefaults.cardColors(containerColor = c.surface),
                    border = BorderStroke(1.dp, c.border),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column {
                            Text("CHUNG (YOU)", style = MaterialTheme.typography.labelSmall, color = c.chungAccent)
                            Text(
                                "${settings.blueFighter.name} (${settings.blueFighter.country})",
                                style = MaterialTheme.typography.titleLarge,
                                color = c.textPrimary,
                            )
                            Text(
                                "${settings.blueFighter.gender.replaceFirstChar { it.uppercase() }} • ${settings.blueFighter.belt.uppercase()} Belt",
                                style = MaterialTheme.typography.bodyMedium,
                                color = c.textMuted,
                            )
                        }
                        Text("VS", style = MaterialTheme.typography.headlineMedium, color = c.goldAccent)
                        Column(horizontalAlignment = Alignment.End) {
                            Text("HONG (AI)", style = MaterialTheme.typography.labelSmall, color = c.hongAccent)
                            Text(
                                "${settings.redFighter.name} (${settings.redFighter.country})",
                                style = MaterialTheme.typography.titleLarge,
                                color = c.textPrimary,
                            )
                            Text(
                                "${settings.redFighter.gender.replaceFirstChar { it.uppercase() }} • ${settings.redFighter.belt.uppercase()} Belt",
                                style = MaterialTheme.typography.bodyMedium,
                                color = c.textMuted,
                            )
                        }
                    }
                }

                // AI Opponent Difficulty (5 Levels)
                Text("AI Opponent Intelligence", style = MaterialTheme.typography.titleLarge, color = c.textPrimary)
                AiDifficulty.entries.forEach { diff ->
                    val selected = settings.difficulty == diff
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .clickable { onSelectDifficulty(diff) }
                            .testTag("diff_${diff.id}"),
                        color = if (selected) ChungBlue.copy(alpha = if (c.isDark) 0.22f else 0.12f) else c.surface,
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.5.dp, if (selected) ChungBlue else c.border),
                    ) {
                        Row(
                            modifier = Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    diff.label,
                                    style = MaterialTheme.typography.titleMedium,
                                    color = if (selected) c.chungAccent else c.textPrimary,
                                )
                                Text(
                                    diff.summary,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = c.textMuted,
                                )
                            }
                            if (selected) {
                                Surface(
                                    color = ChungBlue,
                                    shape = RoundedCornerShape(6.dp),
                                ) {
                                    Text(
                                        "ACTIVE",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = OnDarkWhite,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                    )
                                }
                            }
                        }
                    }
                }

                // Round Format & Duration
                Text("WT-Style Competition Rules", style = MaterialTheme.typography.titleLarge, color = c.textPrimary)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    listOf(30, 60, 90, 120).forEach { secs ->
                        FilterChip(
                            selected = settings.rules.roundDurationSec == secs,
                            onClick = { onUpdateRules(settings.rules.copy(roundDurationSec = secs)) },
                            label = { Text("${secs}s") },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = ChungBlue,
                                selectedLabelColor = OnDarkWhite,
                            ),
                            modifier = Modifier.weight(1f),
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    listOf(1 to "1 Round", 3 to "Best of 3").forEach { (rds, label) ->
                        FilterChip(
                            selected = settings.rules.totalRounds == rds,
                            onClick = { onUpdateRules(settings.rules.copy(totalRounds = rds)) },
                            label = { Text(label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = ChungBlue,
                                selectedLabelColor = OnDarkWhite,
                            ),
                            modifier = Modifier.weight(1f),
                        )
                    }
                }

                // Camera Mode
                Text("Broadcast Camera", style = MaterialTheme.typography.titleLarge, color = c.textPrimary)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    listOf(CameraMode.COMPETITION, CameraMode.DYNAMIC, CameraMode.TRAINING).forEach { cam ->
                        FilterChip(
                            selected = settings.cameraMode == cam,
                            onClick = { onSelectCamera(cam) },
                            label = { Text(cam.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = ChungBlue,
                                selectedLabelColor = OnDarkWhite,
                            ),
                            modifier = Modifier.weight(1f),
                        )
                    }
                }
            }

            Button(
                onClick = onLaunchMatch,
                modifier = Modifier
                    .fillMaxWidth()
                    .minimumInteractiveComponentSize()
                    .testTag("launch_match_button"),
                colors = ButtonDefaults.buttonColors(
                    containerColor = ChungBlue,
                    contentColor = OnDarkWhite,
                ),
                shape = RoundedCornerShape(14.dp),
            ) {
                Icon(Icons.Filled.FlashOn, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("START KYORUGI MATCH", style = MaterialTheme.typography.titleLarge)
            }
        }
    }
}
