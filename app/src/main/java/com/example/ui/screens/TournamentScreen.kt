package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.TournamentOpponent
import com.example.data.UserSettings
import com.example.ui.theme.ArenaColors
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.OnDarkWhite

@Composable
fun TournamentScreen(
    settings: UserSettings,
    bracket: List<TournamentOpponent>,
    onPlayStage: (Int) -> Unit,
    onResetBracket: () -> Unit,
    onBack: () -> Unit,
) {
    val c = ArenaColors.current
    val allWon = bracket.isNotEmpty() && bracket.all { it.won == true }
    val eliminated = bracket.any { it.won == false }
    val nextPlayableIndex = bracket.indexOfFirst { !it.completed }.takeIf { !eliminated && it >= 0 }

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
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(
                        onClick = onBack,
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("tournament_back_button"),
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = c.textPrimary,
                        )
                    }
                    Text(
                        text = "GRAND PRIX BRACKET",
                        style = MaterialTheme.typography.headlineMedium,
                        color = c.textPrimary,
                    )
                }

                IconButton(
                    onClick = onResetBracket,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("tournament_reset_button"),
                ) {
                    Icon(
                        imageVector = Icons.Filled.Refresh,
                        contentDescription = "Reset Bracket",
                        tint = c.textSecondary,
                    )
                }
            }

            if (allWon) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = c.goldAccent.copy(alpha = 0.14f)),
                    border = BorderStroke(1.5.dp, c.goldAccent),
                    shape = RoundedCornerShape(18.dp),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            imageVector = Icons.Filled.EmojiEvents,
                            contentDescription = "Champion Trophy",
                            tint = c.goldAccent,
                            modifier = Modifier.size(38.dp),
                        )
                        Spacer(Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                "KYORUGI GRAND CHAMPION",
                                style = MaterialTheme.typography.titleLarge,
                                color = c.goldAccent,
                            )
                            Text(
                                "${settings.blueFighter.name} (${settings.blueFighter.country}) swept the 3-round bracket!",
                                style = MaterialTheme.typography.bodyMedium,
                                color = c.textPrimary,
                            )
                        }
                    }
                }
            } else if (eliminated) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = c.hongAccent.copy(alpha = 0.12f)),
                    border = BorderStroke(1.dp, c.hongAccent),
                    shape = RoundedCornerShape(18.dp),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text("ELIMINATED FROM BRACKET", style = MaterialTheme.typography.titleLarge, color = c.hongAccent)
                            Text("Reset the Grand Prix to challenge again.", style = MaterialTheme.typography.bodyMedium, color = c.textSecondary)
                        }
                        OutlinedButton(onClick = onResetBracket) {
                            Text("NEW BRACKET")
                        }
                    }
                }
            }

            Column(
                modifier = Modifier
                    .weight(1f)
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                bracket.forEachIndexed { index, stage ->
                    val isUnlocked = index == nextPlayableIndex
                    val isWin = stage.won == true
                    val isLoss = stage.won == false
                    val borderColor = when {
                        isWin -> c.emeraldAccent
                        isLoss -> c.hongAccent
                        isUnlocked -> ChungBlue
                        else -> c.border
                    }

                    Card(
                        colors = CardDefaults.cardColors(containerColor = c.surface),
                        border = BorderStroke(if (isUnlocked) 1.5.dp else 1.dp, borderColor),
                        shape = RoundedCornerShape(18.dp),
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Surface(
                                    color = borderColor.copy(alpha = 0.16f),
                                    shape = RoundedCornerShape(8.dp),
                                ) {
                                    Text(
                                        text = stage.roundTitle.uppercase(),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = borderColor,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                    )
                                }
                                Text(
                                    text = "AI: ${stage.difficulty.label.uppercase()}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = c.textMuted,
                                )
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Column {
                                    Text(
                                        text = "${settings.blueFighter.name} vs ${stage.fighter.name}",
                                        style = MaterialTheme.typography.titleLarge,
                                        color = c.textPrimary,
                                    )
                                    Text(
                                        text = "${settings.blueFighter.country} vs ${stage.fighter.country} • ${stage.fighter.gender.replaceFirstChar { it.uppercase() }}",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = c.textSecondary,
                                    )
                                    if (stage.scoreSummary.isNotEmpty()) {
                                        Text(
                                            text = "Result: ${stage.scoreSummary}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = if (isWin) c.emeraldAccent else c.hongAccent,
                                        )
                                    }
                                }

                                when {
                                    isWin -> Icon(
                                        imageVector = Icons.Filled.CheckCircle,
                                        contentDescription = "Won",
                                        tint = c.emeraldAccent,
                                        modifier = Modifier.size(30.dp),
                                    )
                                    isUnlocked -> Button(
                                        onClick = { onPlayStage(index) },
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = ChungBlue,
                                            contentColor = OnDarkWhite,
                                        ),
                                        shape = RoundedCornerShape(12.dp),
                                        modifier = Modifier
                                            .minimumInteractiveComponentSize()
                                            .testTag("play_stage_$index"),
                                    ) {
                                        Icon(Icons.Filled.PlayArrow, contentDescription = null)
                                        Spacer(Modifier.width(4.dp))
                                        Text("FIGHT", style = MaterialTheme.typography.labelLarge)
                                    }
                                    !stage.completed -> Icon(
                                        imageVector = Icons.Filled.Lock,
                                        contentDescription = "Locked",
                                        tint = c.textMuted,
                                        modifier = Modifier.size(24.dp),
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
