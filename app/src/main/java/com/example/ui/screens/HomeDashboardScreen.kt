package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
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
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.DarkMode
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.FlashOn
import androidx.compose.material.icons.filled.LightMode
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SportsMartialArts
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.UserSettings
import com.example.ui.theme.ArenaColors
import com.example.ui.theme.ArenaObsidian
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.HongRed
import com.example.ui.theme.MedalGold
import com.example.ui.theme.OnDarkWhite

@Composable
fun HomeDashboardScreen(
    settings: UserSettings,
    engineReady: Boolean,
    fps: Int,
    onQuickFight: () -> Unit,
    onMatchSetup: () -> Unit,
    onTournament: () -> Unit,
    onTraining: () -> Unit,
    onKickShowcase: () -> Unit,
    onFighterStudio: () -> Unit,
    onSettings: () -> Unit,
    onToggleDarkMode: (Boolean) -> Unit,
) {
    val c = ArenaColors.current
    val isBright = !settings.darkMode

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    colors = listOf(
                        c.background.copy(alpha = if (isBright) 0.86f else 0.78f),
                        c.background.copy(alpha = if (isBright) 0.94f else 0.90f),
                        c.background.copy(alpha = 0.98f),
                    )
                )
            )
            .statusBarsPadding()
            .navigationBarsPadding(),
        contentAlignment = Alignment.TopCenter,
    ) {
        Column(
            modifier = Modifier
                .widthIn(max = 760.dp)
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // Top Broadcast Header Bar with Bright/Dark Toggle Switch
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f),
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.img_ptf_main_logo),
                        contentDescription = "Pakistan Taekwondo Federation Main Logo",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier
                            .size(46.dp)
                            .clip(CircleShape)
                            .border(2.dp, MedalGold, CircleShape)
                            .testTag("main_federation_logo"),
                    )
                    Spacer(Modifier.width(10.dp))
                    Column {
                        Text(
                            text = "KYORUGI 3D",
                            style = MaterialTheme.typography.headlineMedium,
                            color = c.textPrimary,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(if (engineReady) c.emeraldAccent else c.goldAccent)
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = if (engineReady) "PAKISTAN TAEKWONDO • ${fps} FPS" else "INITIALIZING 3D ARENA",
                                style = MaterialTheme.typography.labelSmall,
                                color = c.textSecondary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    // Explicit Bright / Dark Mode Toggle Pill
                    Surface(
                        color = c.card,
                        shape = RoundedCornerShape(24.dp),
                        border = BorderStroke(1.dp, c.border),
                    ) {
                        Row(
                            modifier = Modifier.padding(start = 10.dp, end = 6.dp, top = 2.dp, bottom = 2.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Icon(
                                imageVector = if (isBright) Icons.Filled.LightMode else Icons.Filled.DarkMode,
                                contentDescription = if (isBright) "Bright Mode Active" else "Dark Mode Active",
                                tint = if (isBright) c.goldAccent else c.chungAccent,
                                modifier = Modifier.size(16.dp),
                            )
                            Text(
                                text = if (isBright) "BRIGHT" else "DARK",
                                style = MaterialTheme.typography.labelSmall,
                                color = c.textPrimary,
                                fontWeight = FontWeight.Bold,
                            )
                            Switch(
                                checked = isBright,
                                onCheckedChange = { bright -> onToggleDarkMode(!bright) },
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .semantics {
                                        contentDescription = "Toggle Bright or Dark Theme"
                                    }
                                    .testTag("dashboard_theme_switch"),
                                colors = SwitchDefaults.colors(
                                    checkedThumbColor = OnDarkWhite,
                                    checkedTrackColor = MedalGold,
                                    uncheckedThumbColor = OnDarkWhite,
                                    uncheckedTrackColor = ChungBlue.copy(alpha = 0.7f),
                                ),
                            )
                        }
                    }

                    IconButton(
                        onClick = onSettings,
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("dashboard_settings_button"),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Settings,
                            contentDescription = "Settings and Rules",
                            tint = c.textPrimary,
                        )
                    }
                }
            }

            // Hero Championship Banner
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = c.surface),
                border = BorderStroke(1.dp, c.border),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(210.dp),
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.img_arena_hero_1796570239500),
                        contentDescription = "Championship Taekwondo Stadium Arena",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize(),
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    colors = listOf(
                                        Color.Transparent,
                                        ArenaObsidian.copy(alpha = 0.65f),
                                        ArenaObsidian.copy(alpha = 0.94f),
                                    )
                                )
                            )
                    )

                    // Corner Athlete Matchup Pill & Official Logo Crest
                    Row(
                        modifier = Modifier
                            .align(Alignment.TopStart)
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Surface(
                            color = ChungBlue.copy(alpha = 0.90f),
                            shape = RoundedCornerShape(8.dp),
                        ) {
                            Text(
                                text = "${settings.blueFighter.country} • ${settings.blueFighter.name}",
                                style = MaterialTheme.typography.labelSmall,
                                color = OnDarkWhite,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                        Surface(
                            color = HongRed.copy(alpha = 0.90f),
                            shape = RoundedCornerShape(8.dp),
                        ) {
                            Text(
                                text = "${settings.redFighter.country} • ${settings.redFighter.name}",
                                style = MaterialTheme.typography.labelSmall,
                                color = OnDarkWhite,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                        }
                    }

                    Image(
                        painter = painterResource(id = R.drawable.img_ptf_main_logo),
                        contentDescription = "Federation Official Emblem",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(12.dp)
                            .size(44.dp)
                            .clip(CircleShape)
                            .border(1.5.dp, MedalGold.copy(alpha = 0.9f), CircleShape),
                    )

                    Column(
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = "WORLD-STYLE KYORUGI ARENA",
                            style = MaterialTheme.typography.labelSmall,
                            color = MedalGold,
                        )
                        Text(
                            text = "Real-Time 3D Sparring & Adaptive AI",
                            style = MaterialTheme.typography.titleLarge,
                            color = OnDarkWhite,
                        )
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Button(
                                onClick = onQuickFight,
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("quick_fight_button"),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = ChungBlue,
                                    contentColor = OnDarkWhite,
                                ),
                                shape = RoundedCornerShape(12.dp),
                                contentPadding = PaddingValues(horizontal = 18.dp, vertical = 10.dp),
                            ) {
                                Icon(
                                    imageVector = Icons.Filled.FlashOn,
                                    contentDescription = null,
                                    modifier = Modifier.size(18.dp),
                                )
                                Spacer(Modifier.width(6.dp))
                                Text(
                                    text = "QUICK FIGHT",
                                    style = MaterialTheme.typography.labelLarge,
                                )
                            }

                            Surface(
                                onClick = onMatchSetup,
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("match_setup_button"),
                                color = c.card.copy(alpha = 0.94f),
                                shape = RoundedCornerShape(12.dp),
                                border = BorderStroke(1.dp, c.border),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 11.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        text = "SETUP MATCH",
                                        style = MaterialTheme.typography.labelLarge,
                                        color = c.textPrimary,
                                    )
                                    Spacer(Modifier.width(4.dp))
                                    Icon(
                                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                                        contentDescription = null,
                                        tint = c.textSecondary,
                                        modifier = Modifier.size(16.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }

            // AI & Performance Telemetry Strip
            Surface(
                color = c.surface,
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, c.border),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f),
                    ) {
                        Icon(
                            imageVector = Icons.Filled.Psychology,
                            contentDescription = null,
                            tint = c.chungAccent,
                            modifier = Modifier.size(20.dp),
                        )
                        Spacer(Modifier.width(10.dp))
                        Column {
                            Text(
                                text = "ADAPTIVE AI • ${settings.difficulty.label.uppercase()}",
                                style = MaterialTheme.typography.labelLarge,
                                color = c.textPrimary,
                            )
                            Text(
                                text = settings.difficulty.summary,
                                style = MaterialTheme.typography.bodyMedium,
                                color = c.textMuted,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                    Surface(
                        color = c.card,
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, c.border),
                    ) {
                        Text(
                            text = "${settings.rules.roundDurationSec}s × ${settings.rules.totalRounds}",
                            style = MaterialTheme.typography.labelSmall,
                            color = c.goldAccent,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                        )
                    }
                }
            }

            // Featured 3D Kyorugi Kick Showcase Section Card
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .minimumInteractiveComponentSize()
                    .clip(RoundedCornerShape(18.dp))
                    .clickable(onClick = onKickShowcase)
                    .testTag("kick_showcase_card"),
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = c.surface),
                border = BorderStroke(1.dp, c.goldAccent.copy(alpha = 0.65f)),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f),
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(c.goldAccent.copy(alpha = 0.16f)),
                            contentAlignment = Alignment.Center,
                        ) {
                            Icon(
                                imageVector = Icons.Filled.SportsMartialArts,
                                contentDescription = "Kyorugi Kick Showcase",
                                tint = c.goldAccent,
                                modifier = Modifier.size(24.dp),
                            )
                        }
                        Spacer(Modifier.width(12.dp))
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(
                                text = "Kyorugi Kick Showcase",
                                style = MaterialTheme.typography.titleLarge,
                                color = c.textPrimary,
                            )
                            Text(
                                text = "3D athlete performs named kicks & punches with slow-mo",
                                style = MaterialTheme.typography.bodyMedium,
                                color = c.textMuted,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }
                    }
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                        contentDescription = null,
                        tint = c.goldAccent,
                        modifier = Modifier.size(20.dp),
                    )
                }
            }

            // Primary Mode Grid
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                ModeActionCard(
                    modifier = Modifier
                        .weight(1f)
                        .testTag("tournament_mode_card"),
                    title = "Championship",
                    subtitle = "3-Stage Knockout Bracket",
                    icon = Icons.Filled.EmojiEvents,
                    accent = c.goldAccent,
                    onClick = onTournament,
                )
                ModeActionCard(
                    modifier = Modifier
                        .weight(1f)
                        .testTag("training_mode_card"),
                    title = "Training Dojo",
                    subtitle = "Kicks, Timing & Hitboxes",
                    icon = Icons.Filled.FitnessCenter,
                    accent = c.emeraldAccent,
                    onClick = onTraining,
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                ModeActionCard(
                    modifier = Modifier
                        .weight(1f)
                        .testTag("fighter_studio_card"),
                    title = "Fighter Studio",
                    subtitle = "Dobok, Gender, Belt & Flag",
                    icon = Icons.Filled.Person,
                    accent = c.chungAccent,
                    onClick = onFighterStudio,
                )
                ModeActionCard(
                    modifier = Modifier
                        .weight(1f)
                        .testTag("rules_settings_card"),
                    title = "Rules & Quality",
                    subtitle = "${settings.graphicsProfile.label} • Theme",
                    icon = Icons.Filled.Settings,
                    accent = c.hongAccent,
                    onClick = onSettings,
                )
            }
        }
    }
}

@Composable
private fun ModeActionCard(
    modifier: Modifier = Modifier,
    title: String,
    subtitle: String,
    icon: ImageVector,
    accent: Color,
    onClick: () -> Unit,
) {
    val c = ArenaColors.current
    Card(
        modifier = modifier
            .minimumInteractiveComponentSize()
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = c.surface),
        border = BorderStroke(1.dp, c.border),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(accent.copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = title,
                    tint = accent,
                    modifier = Modifier.size(22.dp),
                )
            }
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleLarge,
                    color = c.textPrimary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodyMedium,
                    color = c.textMuted,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}
