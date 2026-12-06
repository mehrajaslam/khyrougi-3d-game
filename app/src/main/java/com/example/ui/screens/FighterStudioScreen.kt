package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.FighterConfig
import com.example.data.UserSettings
import com.example.ui.theme.ArenaColors
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.HongRed
import com.example.ui.theme.OnDarkWhite

@Composable
fun FighterStudioScreen(
    settings: UserSettings,
    onUpdateFighter: (corner: String, FighterConfig) -> Unit,
    onStartFight: () -> Unit,
    onBack: () -> Unit,
) {
    val c = ArenaColors.current
    var selectedCorner by remember { mutableStateOf("blue") }
    val activeFighter = if (selectedCorner == "blue") settings.blueFighter else settings.redFighter

    Box(
        modifier = Modifier
            .fillMaxSize()
            .statusBarsPadding()
            .navigationBarsPadding(),
    ) {
        // Top Header floating over live 3D arena
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        listOf(c.scrim.copy(alpha = 0.90f), Color.Transparent)
                    )
                )
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .testTag("studio_back_button"),
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                        contentDescription = "Back",
                        tint = c.textPrimary,
                    )
                }
                Text(
                    text = "FIGHTER STUDIO",
                    style = MaterialTheme.typography.headlineMedium,
                    color = c.textPrimary,
                )
            }

            Button(
                onClick = onStartFight,
                colors = ButtonDefaults.buttonColors(
                    containerColor = ChungBlue,
                    contentColor = OnDarkWhite,
                ),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .testTag("studio_fight_button"),
            ) {
                Text("ENTER RING", style = MaterialTheme.typography.labelLarge)
            }
        }

        // Bottom Customization Sheet leaving upper 3D viewport clearly visible!
        Card(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .widthIn(max = 760.dp)
                .fillMaxWidth()
                .padding(12.dp),
            shape = RoundedCornerShape(22.dp),
            colors = CardDefaults.cardColors(containerColor = c.surface.copy(alpha = 0.95f)),
            border = BorderStroke(1.dp, c.border),
        ) {
            Column(
                modifier = Modifier
                    .verticalScroll(rememberScrollState())
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                // Corner Switcher (Blue Chung vs Red Hong)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    listOf("blue" to "CHUNG (BLUE)", "red" to "HONG (RED)").forEach { (id, label) ->
                        val isSel = selectedCorner == id
                        val tint = if (id == "blue") ChungBlue else HongRed
                        Surface(
                            onClick = { selectedCorner = id },
                            modifier = Modifier
                                .weight(1f)
                                .minimumInteractiveComponentSize()
                                .testTag("corner_tab_$id"),
                            color = if (isSel) tint else c.card,
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, if (isSel) tint else c.border),
                        ) {
                            Box(
                                modifier = Modifier.padding(vertical = 11.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelLarge,
                                    color = if (isSel) OnDarkWhite else c.textPrimary,
                                )
                            }
                        }
                    }
                }

                // Name & Country Code
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    OutlinedTextField(
                        value = activeFighter.name,
                        onValueChange = { v ->
                            onUpdateFighter(
                                selectedCorner,
                                activeFighter.copy(name = v.take(10).uppercase()),
                            )
                        },
                        label = { Text("Athlete Name") },
                        singleLine = true,
                        modifier = Modifier
                            .weight(1.4f)
                            .testTag("fighter_name_input"),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = ChungBlue,
                            unfocusedBorderColor = c.border,
                            focusedTextColor = c.textPrimary,
                            unfocusedTextColor = c.textPrimary,
                            focusedLabelColor = c.textSecondary,
                            unfocusedLabelColor = c.textMuted,
                        ),
                    )
                    OutlinedTextField(
                        value = activeFighter.country,
                        onValueChange = { v ->
                            onUpdateFighter(
                                selectedCorner,
                                activeFighter.copy(country = v.take(3).uppercase()),
                            )
                        },
                        label = { Text("NOC") },
                        singleLine = true,
                        modifier = Modifier
                            .weight(0.7f)
                            .testTag("fighter_country_input"),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = ChungBlue,
                            unfocusedBorderColor = c.border,
                            focusedTextColor = c.textPrimary,
                            unfocusedTextColor = c.textPrimary,
                            focusedLabelColor = c.textSecondary,
                            unfocusedLabelColor = c.textMuted,
                        ),
                    )
                }

                // Athlete Division Build (Male / Female)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text("Division Build", style = MaterialTheme.typography.titleMedium, color = c.textSecondary)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf("male" to "Male", "female" to "Female").forEach { (g, label) ->
                            FilterChip(
                                selected = activeFighter.gender == g,
                                onClick = {
                                    onUpdateFighter(selectedCorner, activeFighter.copy(gender = g))
                                },
                                label = { Text(label) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = ChungBlue,
                                    selectedLabelColor = OnDarkWhite,
                                ),
                                modifier = Modifier.testTag("gender_chip_$g"),
                            )
                        }
                    }
                }

                // Skin Tone Selector
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
                    Text("Skin Tone", style = MaterialTheme.typography.titleMedium, color = c.textSecondary)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        listOf(
                            "fair" to Color(0xFFF0C4A8),
                            "medium" to Color(0xFFDCA57E),
                            "olive" to Color(0xFFC28A5E),
                            "deep" to Color(0xFF7C4E32),
                        ).forEach { (tone, color) ->
                            val selected = activeFighter.skinTone == tone
                            Box(
                                modifier = Modifier
                                    .size(38.dp)
                                    .clip(CircleShape)
                                    .background(color)
                                    .border(
                                        width = if (selected) 3.dp else 1.dp,
                                        color = if (selected) c.chungAccent else c.border,
                                        shape = CircleShape,
                                    )
                                    .clickable {
                                        onUpdateFighter(selectedCorner, activeFighter.copy(skinTone = tone))
                                    }
                                    .testTag("skin_$tone"),
                            )
                        }
                    }
                }

                // Belt Rank Selector
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Belt Rank", style = MaterialTheme.typography.titleMedium, color = c.textSecondary)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        listOf(
                            "white" to Color(0xFFF1F5F9),
                            "yellow" to Color(0xFFFACC15),
                            "green" to Color(0xFF16A34A),
                            "blue" to Color(0xFF2563EB),
                            "red" to Color(0xFFDC2626),
                            "black" to Color(0xFF111827),
                        ).forEach { (beltId, beltColor) ->
                            val selected = activeFighter.belt == beltId
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .height(34.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(beltColor)
                                    .border(
                                        width = if (selected) 2.5.dp else 1.dp,
                                        color = if (selected) c.chungAccent else c.border,
                                        shape = RoundedCornerShape(8.dp),
                                    )
                                    .clickable {
                                        onUpdateFighter(selectedCorner, activeFighter.copy(belt = beltId))
                                    }
                                    .testTag("belt_$beltId"),
                            )
                        }
                    }
                }
            }
        }
    }
}
