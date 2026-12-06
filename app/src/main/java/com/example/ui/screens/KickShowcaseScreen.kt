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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Autorenew
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.SlowMotionVideo
import androidx.compose.material.icons.filled.SportsMartialArts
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.KyorugiTechniqueCatalog
import com.example.data.KyorugiTechniqueInfo
import com.example.data.MatchLiveState
import com.example.ui.theme.ArenaColors
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.MedalGold
import com.example.ui.theme.OnDarkWhite

@Composable
fun KickShowcaseScreen(
    liveState: MatchLiveState,
    onSelectTech: (String) -> Unit,
    onReplayTech: (String) -> Unit,
    onToggleSlowMo: (Boolean) -> Unit,
    onToggleAutoCycle: (Boolean) -> Unit,
    onBack: () -> Unit,
) {
    val c = ArenaColors.current
    val activeTech = KyorugiTechniqueCatalog.findById(liveState.showcaseTechId)
    val isSlowMo = liveState.showcaseSpeed < 0.8f
    val autoCycle = liveState.showcaseAutoCycle
    val phase = liveState.showcasePhase

    Box(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding(),
    ) {
        // Top Header & Technique Name Banner (leaves center 3D athlete completely clear)
        Column(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .widthIn(max = 760.dp)
                .fillMaxWidth()
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f),
                ) {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .clip(CircleShape)
                            .background(c.scrim.copy(alpha = 0.86f))
                            .testTag("showcase_back_button"),
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back to Dashboard",
                            tint = c.textPrimary,
                        )
                    }
                    Spacer(Modifier.width(8.dp))
                    Image(
                        painter = painterResource(id = R.drawable.img_ptf_main_logo),
                        contentDescription = "Pakistan Taekwondo Federation Logo",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .border(1.5.dp, MedalGold, CircleShape),
                    )
                    Spacer(Modifier.width(8.dp))
                    Column {
                        Text(
                            text = "KYORUGI KICK LAB",
                            style = MaterialTheme.typography.titleMedium,
                            color = c.textPrimary,
                            fontWeight = FontWeight.Bold,
                            maxLines = 1,
                        )
                        Text(
                            text = "3D Athlete Technique Demonstration",
                            style = MaterialTheme.typography.labelSmall,
                            color = c.textSecondary,
                            maxLines = 1,
                        )
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    FilterChip(
                        selected = isSlowMo,
                        onClick = { onToggleSlowMo(!isSlowMo) },
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("showcase_slowmo_button"),
                        label = {
                            Text(
                                text = if (isSlowMo) "0.5x" else "1.0x",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                            )
                        },
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Filled.SlowMotionVideo,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                            )
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            containerColor = c.scrim.copy(alpha = 0.86f),
                            labelColor = c.textPrimary,
                            selectedContainerColor = ChungBlue,
                            selectedLabelColor = OnDarkWhite,
                        ),
                    )

                    FilterChip(
                        selected = autoCycle,
                        onClick = { onToggleAutoCycle(!autoCycle) },
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("showcase_auto_button"),
                        label = {
                            Text(
                                text = "AUTO",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Bold,
                            )
                        },
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Filled.Autorenew,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                            )
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            containerColor = c.scrim.copy(alpha = 0.86f),
                            labelColor = c.textPrimary,
                            selectedContainerColor = c.emeraldAccent.copy(alpha = 0.20f),
                            selectedLabelColor = c.emeraldAccent,
                        ),
                    )
                }
            }

            // Active Kick Name & Phase Card
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = c.scrim.copy(alpha = 0.90f)),
                border = BorderStroke(1.dp, ChungBlue.copy(alpha = 0.55f)),
            ) {
                Column(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = activeTech.koreanName.uppercase(),
                                style = MaterialTheme.typography.titleLarge,
                                color = c.goldAccent,
                                fontWeight = FontWeight.ExtraBold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = "${activeTech.englishName} • ${activeTech.targetZone}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = c.textPrimary,
                                fontWeight = FontWeight.SemiBold,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }

                        Row(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Surface(
                                color = ChungBlue.copy(alpha = if (c.isDark) 0.28f else 0.14f),
                                shape = RoundedCornerShape(8.dp),
                                border = BorderStroke(1.dp, c.chungAccent.copy(alpha = 0.6f)),
                            ) {
                                Text(
                                    text = activeTech.pointsLabel,
                                    style = MaterialTheme.typography.labelSmall,
                                    color = c.chungAccent,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                )
                            }

                            Surface(
                                onClick = { onReplayTech(activeTech.id) },
                                modifier = Modifier
                                    .minimumInteractiveComponentSize()
                                    .testTag("showcase_replay_button"),
                                color = ChungBlue,
                                shape = RoundedCornerShape(10.dp),
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Icon(
                                        imageVector = Icons.Filled.PlayArrow,
                                        contentDescription = "Perform Kick Again",
                                        tint = OnDarkWhite,
                                        modifier = Modifier.size(16.dp),
                                    )
                                    Spacer(Modifier.width(3.dp))
                                    Text(
                                        text = "PERFORM",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = OnDarkWhite,
                                        fontWeight = FontWeight.Bold,
                                    )
                                }
                            }
                        }
                    }

                    // Live Startup / Active / Recovery Biomechanical Phase Strip
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        PhasePill("STARTUP", phase == "startup", c.goldAccent, Modifier.weight(1f))
                        PhasePill("ACTIVE HIT", phase == "active", c.hongAccent, Modifier.weight(1f))
                        PhasePill("RECOVERY", phase == "recovery", c.emeraldAccent, Modifier.weight(1f))
                    }

                    Text(
                        text = activeTech.formTip,
                        style = MaterialTheme.typography.bodySmall,
                        color = c.textSecondary,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }
        }

        // Bottom Technique Selector Deck
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        colors = listOf(
                            Color.Transparent,
                            c.scrim.copy(alpha = 0.88f),
                            c.scrim.copy(alpha = 0.96f),
                        )
                    )
                )
                .padding(top = 18.dp, bottom = 10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                modifier = Modifier
                    .widthIn(max = 760.dp)
                    .fillMaxWidth()
                    .align(Alignment.CenterHorizontally)
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Filled.SportsMartialArts,
                        contentDescription = null,
                        tint = c.goldAccent,
                        modifier = Modifier.size(16.dp),
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "SELECT KYORUGI TECHNIQUE",
                        style = MaterialTheme.typography.labelSmall,
                        color = c.textSecondary,
                        fontWeight = FontWeight.Bold,
                    )
                }
                Text(
                    text = "${KyorugiTechniqueCatalog.all.indexOfFirst { it.id == activeTech.id } + 1}/${KyorugiTechniqueCatalog.all.size}",
                    style = MaterialTheme.typography.labelSmall,
                    color = c.textMuted,
                )
            }

            LazyRow(
                modifier = Modifier
                    .widthIn(max = 760.dp)
                    .align(Alignment.CenterHorizontally),
                contentPadding = PaddingValues(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                items(KyorugiTechniqueCatalog.all, key = { it.id }) { tech ->
                    TechniqueSelectorCard(
                        tech = tech,
                        selected = tech.id == activeTech.id,
                        onClick = { onSelectTech(tech.id) },
                    )
                }
            }
        }
    }
}

@Composable
private fun PhasePill(
    label: String,
    active: Boolean,
    color: Color,
    modifier: Modifier = Modifier,
) {
    val c = ArenaColors.current
    Surface(
        modifier = modifier.height(22.dp),
        color = if (active) color.copy(alpha = 0.22f) else c.card.copy(alpha = 0.72f),
        shape = RoundedCornerShape(6.dp),
        border = BorderStroke(1.dp, if (active) color else c.border.copy(alpha = 0.55f)),
    ) {
        Box(contentAlignment = Alignment.Center) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = if (active) color else c.textMuted,
                fontWeight = if (active) FontWeight.ExtraBold else FontWeight.Medium,
            )
        }
    }
}

@Composable
private fun TechniqueSelectorCard(
    tech: KyorugiTechniqueInfo,
    selected: Boolean,
    onClick: () -> Unit,
) {
    val c = ArenaColors.current
    Card(
        modifier = Modifier
            .width(154.dp)
            .minimumInteractiveComponentSize()
            .clip(RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .testTag("showcase_tech_${tech.id}"),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(
            containerColor = if (selected) ChungBlue.copy(alpha = if (c.isDark) 0.28f else 0.14f) else c.surface.copy(alpha = 0.94f)
        ),
        border = BorderStroke(
            width = if (selected) 1.6.dp else 1.dp,
            color = if (selected) c.goldAccent else c.border,
        ),
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text(
                    text = tech.pointsLabel,
                    style = MaterialTheme.typography.labelSmall,
                    color = if (selected) c.goldAccent else c.chungAccent,
                    fontWeight = FontWeight.Bold,
                )
                if (selected) {
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(c.emeraldAccent)
                    )
                }
            }
            Text(
                text = tech.koreanName,
                style = MaterialTheme.typography.titleSmall,
                color = c.textPrimary,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                text = tech.englishName,
                style = MaterialTheme.typography.bodySmall,
                color = c.textMuted,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}
