package com.example.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

@Immutable
data class KyorugiPalette(
    val isDark: Boolean,
    val background: Color,
    val surface: Color,
    val card: Color,
    val cardElevated: Color,
    val border: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textMuted: Color,
    val chungAccent: Color,
    val hongAccent: Color,
    val goldAccent: Color,
    val emeraldAccent: Color,
    val scrim: Color,
)

val DarkKyorugiPalette = KyorugiPalette(
    isDark = true,
    background = ArenaObsidian,
    surface = ArenaSurface,
    card = ArenaCard,
    cardElevated = ArenaCardElevated,
    border = ArenaBorder,
    textPrimary = TextPrimary,
    textSecondary = TextSecondary,
    textMuted = TextMuted,
    chungAccent = ChungBlueBright,
    hongAccent = HongRedBright,
    goldAccent = MedalGold,
    emeraldAccent = EmeraldLive,
    scrim = ArenaObsidian,
)

val BrightKyorugiPalette = KyorugiPalette(
    isDark = false,
    background = ArenaBrightBg,
    surface = ArenaBrightSurface,
    card = ArenaBrightCard,
    cardElevated = ArenaBrightCardElevated,
    border = ArenaBrightBorder,
    textPrimary = TextPrimaryLight,
    textSecondary = TextSecondaryLight,
    textMuted = TextMutedLight,
    chungAccent = ChungBlueTextLight,
    hongAccent = HongRedTextLight,
    goldAccent = MedalGoldTextLight,
    emeraldAccent = EmeraldTextLight,
    scrim = ArenaBrightSurface,
)

val LocalKyorugiPalette = staticCompositionLocalOf { DarkKyorugiPalette }

object ArenaColors {
    val current: KyorugiPalette
        @Composable get() = LocalKyorugiPalette.current
}

private val ArenaDarkColorScheme = darkColorScheme(
    primary = ChungBlue,
    onPrimary = OnDarkWhite,
    primaryContainer = ArenaCardElevated,
    onPrimaryContainer = ChungBlueBright,
    secondary = HongRed,
    onSecondary = OnDarkWhite,
    secondaryContainer = ArenaCard,
    onSecondaryContainer = HongRedBright,
    tertiary = MedalGold,
    onTertiary = ArenaObsidian,
    background = ArenaObsidian,
    onBackground = TextPrimary,
    surface = ArenaSurface,
    onSurface = TextPrimary,
    surfaceVariant = ArenaCard,
    onSurfaceVariant = TextSecondary,
    outline = ArenaBorder,
)

private val ArenaLightColorScheme = lightColorScheme(
    primary = ChungBlue,
    onPrimary = OnDarkWhite,
    primaryContainer = ArenaBrightCardElevated,
    onPrimaryContainer = ChungBlueTextLight,
    secondary = HongRed,
    onSecondary = OnDarkWhite,
    secondaryContainer = ArenaBrightCard,
    onSecondaryContainer = HongRedTextLight,
    tertiary = MedalGoldTextLight,
    onTertiary = OnDarkWhite,
    background = ArenaBrightBg,
    onBackground = TextPrimaryLight,
    surface = ArenaBrightSurface,
    onSurface = TextPrimaryLight,
    surfaceVariant = ArenaBrightCard,
    onSurfaceVariant = TextSecondaryLight,
    outline = ArenaBrightBorder,
)

private val ArenaShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
)

@Composable
fun KyorugiTheme(
    darkTheme: Boolean = true,
    content: @Composable () -> Unit,
) {
    val palette = if (darkTheme) DarkKyorugiPalette else BrightKyorugiPalette
    val colorScheme = if (darkTheme) ArenaDarkColorScheme else ArenaLightColorScheme
    CompositionLocalProvider(LocalKyorugiPalette provides palette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = AppTypography,
            shapes = ArenaShapes,
            content = content,
        )
    }
}
