package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.changedToUpIgnoreConsumed
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.ui.theme.ChungBlue
import com.example.ui.theme.ChungBlueBright
import com.example.ui.theme.TextPrimary
import kotlin.math.hypot

@Composable
fun VirtualJoystick(
    size: Dp = 132.dp,
    onMove: (x: Float, z: Float) -> Unit,
    modifier: Modifier = Modifier,
) {
    var knobOffset by remember { mutableStateOf(Offset.Zero) }
    var activePointerId by remember { mutableStateOf<Long?>(null) }

    val c = com.example.ui.theme.ArenaColors.current
    Canvas(
        modifier = modifier
            .size(size)
            .testTag("virtual_joystick")
            .pointerInput(Unit) {
                awaitPointerEventScope {
                    while (true) {
                        val event = awaitPointerEvent(PointerEventPass.Main)
                        val center = Offset(this.size.width / 2f, this.size.height / 2f)
                        val maxRadius = (this.size.width / 2f) * 0.72f

                        val currentId = activePointerId
                        if (currentId == null) {
                            val down = event.changes.firstOrNull { it.pressed }
                            if (down != null) {
                                activePointerId = down.id.value
                                down.consume()
                                val delta = down.position - center
                                val dist = hypot(delta.x, delta.y)
                                val clamped = if (dist > maxRadius && dist > 0.001f) {
                                    delta * (maxRadius / dist)
                                } else {
                                    delta
                                }
                                knobOffset = clamped
                                onMove(
                                    (clamped.x / maxRadius).coerceIn(-1f, 1f),
                                    (-clamped.y / maxRadius).coerceIn(-1f, 1f),
                                )
                            }
                        } else {
                            val tracked = event.changes.firstOrNull { it.id.value == currentId }
                            if (tracked == null || tracked.changedToUpIgnoreConsumed() || !tracked.pressed) {
                                activePointerId = null
                                knobOffset = Offset.Zero
                                onMove(0f, 0f)
                            } else {
                                tracked.consume()
                                val delta = tracked.position - center
                                val dist = hypot(delta.x, delta.y)
                                val clamped = if (dist > maxRadius && dist > 0.001f) {
                                    delta * (maxRadius / dist)
                                } else {
                                    delta
                                }
                                knobOffset = clamped
                                onMove(
                                    (clamped.x / maxRadius).coerceIn(-1f, 1f),
                                    (-clamped.y / maxRadius).coerceIn(-1f, 1f),
                                )
                            }
                        }
                    }
                }
            },
    ) {
        val center = Offset(this.size.width / 2f, this.size.height / 2f)
        val outerRadius = this.size.width * 0.46f
        val knobRadius = this.size.width * 0.20f

        // Outer translucent pad
        drawCircle(
            color = c.scrim.copy(alpha = 0.72f),
            radius = outerRadius,
            center = center,
        )
        drawCircle(
            color = c.chungAccent.copy(alpha = 0.45f),
            radius = outerRadius,
            center = center,
            style = Stroke(width = 2.5f),
        )

        // Subtle crosshairs
        drawLine(
            color = c.textPrimary.copy(alpha = 0.16f),
            start = Offset(center.x - outerRadius * 0.65f, center.y),
            end = Offset(center.x + outerRadius * 0.65f, center.y),
            strokeWidth = 2f,
        )
        drawLine(
            color = c.textPrimary.copy(alpha = 0.16f),
            start = Offset(center.x, center.y - outerRadius * 0.65f),
            end = Offset(center.x, center.y + outerRadius * 0.65f),
            strokeWidth = 2f,
        )

        // Movable thumb puck
        val knobCenter = center + knobOffset
        drawCircle(
            color = ChungBlue.copy(alpha = if (activePointerId != null) 0.92f else 0.76f),
            radius = knobRadius,
            center = knobCenter,
        )
        drawCircle(
            color = Color.White.copy(alpha = 0.85f),
            radius = knobRadius,
            center = knobCenter,
            style = Stroke(width = 2.5f),
        )
    }
}
