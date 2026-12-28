package com.echo.music

import com.echo.music.core.player.AutoMixPlanner
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AutoMixPlannerTest {
    @Test
    fun gatesOutWhenKaraokeIsActive() {
        val result = AutoMixPlanner.plan(118, 122, karaokeActive = true, isVideo = false)
        assertFalse(result.eligible)
    }

    @Test
    fun computesHighMatchForCloseBpms() {
        val result = AutoMixPlanner.plan(118, 122, karaokeActive = false, isVideo = false)
        assertTrue(result.eligible)
        assertEquals(4, result.bpmDelta)
        assertTrue(result.compatibilityScore >= 82)
    }
}
