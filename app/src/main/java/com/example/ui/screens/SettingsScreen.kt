package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.example.data.GraphicsProfile
import com.example.data.UserSettings
import com.example.ui.theme.ArenaColors
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.MedalGold
import com.example.ui.theme.OnDarkWhite

@Composable
fun SettingsScreen(
    settings: UserSettings,
    onGraphicsProfile: (GraphicsProfile) -> Unit,
    onDarkModeToggle: (Boolean) -> Unit,
    onSoundToggle: (Boolean) -> Unit,
    onMusicToggle: (Boolean) -> Unit,
    onAiTelemetryToggle: (Boolean) -> Unit,
    onLockLandscapeToggle: (Boolean) -> Unit,
    onControlScale: (Float) -> Unit,
    onBack: () -> Unit,
) {
    val c = ArenaColors.current
    val isBright = !settings.darkMode

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background.copy(alpha = 0.94f))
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
                        .testTag("settings_back_button"),
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = c.textPrimary,
                    )
                }
                Text(
                    text = "SETTINGS & RULES",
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
                Text(
                    "Performance & Graphics Profile",
                    style = MaterialTheme.typography.titleLarge,
                    color = c.textPrimary,
                )
                GraphicsProfile.entries.forEach { profile ->
                    val selected = settings.graphicsProfile == profile
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(14.dp))
                            .clickable { onGraphicsProfile(profile) }
                            .testTag("gfx_${profile.id}"),
                        color = if (selected) ChungBlue.copy(alpha = if (isBright) 0.12f else 0.22f) else c.surface,
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.5.dp, if (selected) ChungBlue else c.border),
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text(
                                profile.label,
                                style = MaterialTheme.typography.titleMedium,
                                color = if (selected) c.chungAccent else c.textPrimary,
                            )
                            Text(
                                profile.description,
                                style = MaterialTheme.typography.bodyMedium,
                                color = c.textMuted,
                            )
                        }
                    }
                }

                Card(
                    colors = CardDefaults.cardColors(containerColor = c.surface),
                    border = BorderStroke(1.dp, c.border),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        SettingSwitchRow(
                            title = "Bright Mode",
                            subtitle = if (isBright) "Bright daylight arena & crisp light UI" else "Dark championship arena theme",
                            checked = isBright,
                            onCheckedChange = { bright -> onDarkModeToggle(!bright) },
                            tag = "switch_dark_mode",
                            activeTrackColor = MedalGold,
                        )
                        SettingSwitchRow(
                            title = "Combat, Referee & PSS Audio",
                            subtitle = "Kick impacts, referee commands, sensor chirps & round bell",
                            checked = settings.soundEnabled,
                            onCheckedChange = onSoundToggle,
                            tag = "switch_sound",
                        )
                        SettingSwitchRow(
                            title = "Arena Fight Music",
                            subtitle = "Dynamic 128 BPM competition synth beat during matches",
                            checked = settings.musicEnabled,
                            onCheckedChange = onMusicToggle,
                            tag = "switch_music",
                        )
                        SettingSwitchRow(
                            title = "Live AI Tactical Telemetry",
                            subtitle = "Show AI FSM state and adaptive counter insights in match",
                            checked = settings.showAiTelemetry,
                            onCheckedChange = onAiTelemetryToggle,
                            tag = "switch_ai_telemetry",
                        )
                        SettingSwitchRow(
                            title = "Lock Landscape During Matches",
                            subtitle = "Automatically orient wide competition view during fights",
                            checked = settings.lockLandscapeInMatch,
                            onCheckedChange = onLockLandscapeToggle,
                            tag = "switch_landscape",
                        )

                        Column {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                            ) {
                                Text(
                                    "Touch Control Pad Scale",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = c.textPrimary,
                                )
                                Text(
                                    "${(settings.controlScale * 100).toInt()}%",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = c.chungAccent,
                                )
                            }
                            Slider(
                                value = settings.controlScale,
                                onValueChange = onControlScale,
                                valueRange = 0.8f..1.25f,
                                colors = SliderDefaults.colors(
                                    thumbColor = ChungBlue,
                                    activeTrackColor = ChungBlue,
                                ),
                                modifier = Modifier.testTag("slider_control_scale"),
                            )
                        }
                    }
                }

                // Configurable WT-Style Scoring Guide
                Card(
                    colors = CardDefaults.cardColors(containerColor = c.surface),
                    border = BorderStroke(1.dp, c.border),
                    shape = RoundedCornerShape(16.dp),
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Text(
                            "WT-STYLE KYORUGI SCORING ENGINE (v2025.1)",
                            style = MaterialTheme.typography.labelLarge,
                            color = c.goldAccent,
                        )
                        RuleRow("Straight Punch to Hogu (Body)", "+1 pt")
                        RuleRow("Valid Kick to Hogu (Body)", "+2 pts")
                        RuleRow("Valid Kick to Headgear", "+3 pts")
                        RuleRow("Turning Kick to Hogu (Dwi Chagi)", "+4 pts")
                        RuleRow("Turning Kick to Head (Spin Hook)", "+5 pts")
                        RuleRow("Gam-jeom Penalty (Boundary Exit)", "+1 pt to Opponent")
                        Text(
                            "Simulation rules are configurable and inspired by World Taekwondo Kyorugi standards. Not an official WT-certified scoring system.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = c.textMuted,
                            modifier = Modifier.padding(top = 4.dp),
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SettingSwitchRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit,
    tag: String,
    activeTrackColor: androidx.compose.ui.graphics.Color = ChungBlue,
) {
    val c = ArenaColors.current
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium, color = c.textPrimary)
            Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = c.textMuted)
        }
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            colors = SwitchDefaults.colors(
                checkedThumbColor = OnDarkWhite,
                checkedTrackColor = activeTrackColor,
            ),
            modifier = Modifier
                .minimumInteractiveComponentSize()
                .semantics { contentDescription = title }
                .testTag(tag),
        )
    }
}

@Composable
private fun RuleRow(label: String, value: String) {
    val c = ArenaColors.current
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(label, style = MaterialTheme.typography.bodyMedium, color = c.textSecondary)
        Text(value, style = MaterialTheme.typography.labelSmall, color = c.textPrimary)
    }
}
